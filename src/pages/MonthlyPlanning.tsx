import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  CheckCircle2, FileText, Settings, Zap, Briefcase,
  Umbrella, Heart, Activity, AlertTriangle, Baby, Shield,
  GraduationCap, Truck, Ban, ChevronLeft, ChevronRight, Sparkles, FilePlus, Save
} from 'lucide-react';
import { 
  format, startOfMonth, endOfMonth, eachDayOfInterval, 
  isWeekend, isToday, addMonths, subMonths, setMonth
} from 'date-fns';
import { fr } from 'date-fns/locale';

import Layout from '../components/Layout';
import { YEAR_2026_PRESTATIONS } from '../data/year2026';
import { MANUAL_PLANNING_2026 } from '../data/manualPlanning2026';
import { getStaff } from '../services';
import './MonthlyPlanning.css';

const STATUS_LEGEND = [
  { code: 'T', label: 'Travail', color: 'var(--primary-color)', icon: Briefcase },
  { code: 'C', label: 'Congé', color: '#f59e0b', icon: Umbrella },
  { code: 'V', label: 'Vacances', color: '#3b82f6', icon: Umbrella },
  { code: 'M', label: 'Maladie', color: '#ef4444', icon: Heart },
  { code: 'A', label: 'Accident', color: '#991b1b', icon: AlertTriangle },
  { code: 'Ma', label: 'Maternité', color: '#ec4899', icon: Baby },
  { code: 'Mi', label: 'Militaire', color: '#6366f1', icon: Shield },
  { code: 'Ec', label: 'École', color: '#eab308', icon: GraduationCap },
  { code: 'D', label: 'Déménagement', color: '#8b5cf6', icon: Truck },
  { code: 'I', label: 'Indisponible', color: '#64748b', icon: Ban },
  { code: 'S', label: 'Souhait', color: '#a855f7', icon: Sparkles },
];

const MONTHS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];

const MonthlyPlanning = ({ 
  noLayout = false, 
  employeeId, 
  isStaffView = false 
}: { 
  noLayout?: boolean; 
  employeeId?: string; 
  isStaffView?: boolean;
}) => {
  /* --- State --- */
  const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 1));
  const [activeStatus, setActiveStatus] = useState<string | null>(isStaffView ? 'S' : 'T');
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [absenceModal, setAbsenceModal] = useState<{ isOpen: boolean; empId: string; empName: string } | null>(null);

  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = isStaffView ? 1 : 20;

  /* --- Data Processing Optimization --- */
  const currentMonthStr = format(currentDate, 'yyyy-MM');
  
  const days = useMemo(() => eachDayOfInterval({ 
    start: startOfMonth(currentDate), 
    end: endOfMonth(currentDate) 
  }), [currentDate]);

  // OPTIMIZATION: Only process prestations for the current month
  const monthlyPrestations = useMemo(() => {
    return YEAR_2026_PRESTATIONS.filter(p => p.date.startsWith(currentMonthStr));
  }, [currentMonthStr]);
  
  const fetchEmployees = async (page = 1, search = '') => {
    if (isStaffView && employeeId) {
      // If staff view, we only care about one employee
      // Note: In a real app, we'd fetch this specific employee
      setEmployees([{ id: employeeId, name: 'Mon Planning', hiringDate: '2020-01-01' }]);
      setTotalPages(1);
      return;
    }

    setLoading(true);
    try {
      const response = await getStaff({
        page,
        limit: itemsPerPage,
        search
      });

      if (response.staff) {
        setEmployees(response.staff.map((emp: any) => ({
          id: emp.id.toString(),
          name: `${emp.firstName} ${emp.lastName}`,
          hiringDate: emp.hiringDate,
          endDate: emp.endDate
        })));
        setTotalPages(response.pagination.totalPages);
      } else {
        setEmployees([]);
      }
    } catch (err) {
      console.error('Failed to fetch staff for planning', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetchEmployees(currentPage, debouncedSearch);
  }, [currentPage, debouncedSearch, currentDate, employeeId, isStaffView]);

  const workDayMap = useMemo(() => {
    const map = new Map<string, Map<string, string>>();
    monthlyPrestations.forEach((p: any) => {
      if (p.employeeId && p.date) {
        if (!map.has(p.employeeId)) map.set(p.employeeId, new Map());
        
        let status = 'T';
        const notes = (p.notes || '').toUpperCase();
        const code = (p.code || '').toUpperCase();

        if (code === 'C' || code === 'CONGE') status = 'C';
        else if (code === 'M' || code === 'MALADIE') status = 'M';
        else if (code === 'V' || code === 'VACANCES') status = 'V';
        else if (code === 'A' || code === 'ACCIDENT') status = 'A';
        else if (code === 'MA' || code === 'MATERNITE') status = 'Ma';
        else if (code === 'MI' || code === 'MILITAIRE') status = 'Mi';
        else if (code === 'EC' || code === 'ECOLE') status = 'Ec';
        else if (code === 'D' || code === 'DEMENAGEMENT') status = 'D';
        else if (code === 'I' || code === 'INDISPONIBLE') status = 'I';
        
        if (status === 'T') {
          if (notes.includes('CONGE') || notes.includes('CONGÉ') || notes.includes('OFF')) status = 'C';
          else if (notes.includes('MALADIE') || notes.includes('MALADE')) status = 'M';
          else if (notes.includes('VACANCES') || notes.includes('VACANCE')) status = 'V';
          else if (notes.includes('ACCIDENT')) status = 'A';
          else if (notes.includes('ECOLE') || notes.includes('ÉCOLE')) status = 'Ec';
          else if (notes.includes('ANNULÉ') || notes.includes('ANNULEE') || notes.includes('ANNULE')) status = 'C';
          else if (notes.includes('ABSENCE') || notes.includes('ABSENT')) status = 'I';
        }
        
        map.get(p.employeeId)!.set(p.date, status);
      }
    });
    return map;
  }, [monthlyPrestations]);

  const dayLoadMap = useMemo(() => {
    const map = new Map<string, Map<string, number>>();
    monthlyPrestations.forEach((p: any) => {
      if (p.employeeId && p.date) {
        if (!map.has(p.employeeId)) map.set(p.employeeId, new Map());
        const count = map.get(p.employeeId)!.get(p.date) || 0;
        map.get(p.employeeId)!.set(p.date, count + 1);
      }
    });
    return map;
  }, [monthlyPrestations]);

  /* --- Logic --- */
  const getStatus = useCallback((empId: string, dateStr: string) => {
    // 1. Check local overrides (user changes in the current session)
    const key = `${empId}::${dateStr}`;
    if (overrides[key]) return overrides[key];

    // 2. Check manual planning data (synced from production)
    if (MANUAL_PLANNING_2026[dateStr] && MANUAL_PLANNING_2026[dateStr][empId]) {
      return MANUAL_PLANNING_2026[dateStr][empId];
    }

    // 3. Fallback to auto-generated prestations
    return workDayMap.get(empId)?.get(dateStr) || '';
  }, [overrides, workDayMap]);

  const handleCellClick = (empId: string, dateStr: string) => {
    const targetDate = new Date(dateStr);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (targetDate < today) {
      alert("Modification impossible sur les dates passées.");
      return;
    }

    const key = `${empId}::${dateStr}`;
    setOverrides(prev => ({ ...prev, [key]: activeStatus || '' }));
  };

  const handleSaveAbsence = (data: any) => {
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    const newOverrides = { ...overrides };
    
    let current = new Date(start);
    while (current <= end) {
      const ds = format(current, 'yyyy-MM-dd');
      const key = `${absenceModal?.empId}::${ds}`;
      newOverrides[key] = data.type;
      current.setDate(current.getDate() + 1);
    }
    
    setOverrides(newOverrides);
    setAbsenceModal(null);
  };

  const calculateTotalT = (empId: string) => {
    return days.reduce((acc, d) => {
      const status = getStatus(empId, format(d, 'yyyy-MM-dd'));
      return (status === 'T' || status.includes('T/')) ? acc + 1 : acc;
    }, 0);
  };

  const [showSaved, setShowSaved] = useState(false);

  const handleValidate = () => {
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 3000);
  };

  /* --- Render Helpers --- */
  const integratedHeader = (
    <div className="sa-header-premium">
      <div className="sa-header-left">
        <div className="sa-month-control">
          <button className="sa-nav-btn" onClick={() => setCurrentDate(subMonths(currentDate, 1))}><ChevronLeft size={20}/></button>
          <h2 className="sa-current-month">{format(currentDate, 'MMMM yyyy', { locale: fr })}</h2>
          <button className="sa-nav-btn" onClick={() => setCurrentDate(addMonths(currentDate, 1))}><ChevronRight size={20}/></button>
        </div>
        {!isStaffView && (
          <div className="sa-search-box">
            <input 
              type="text" 
              placeholder="Rechercher..." 
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>
        )}
      </div>

      <div className="sa-palette-row">
        {STATUS_LEGEND.map(s => {
          const Icon = s.icon;
          return (
            <button key={s.code} 
              className={`sa-status-btn ${activeStatus === s.code ? 'active' : ''}`}
              onClick={() => setActiveStatus(s.code)}
              style={{ '--status-color': s.color } as any}
            >
              <div className="status-indicator" style={{ background: s.color }} />
              <Icon size={14} />
              <span>{s.label}</span>
            </button>
          );
        })}
        <button className="sa-status-btn del" onClick={() => setActiveStatus(null)}>
          <Ban size={14} /> <span>Effacer</span>
        </button>
      </div>

      <div className="sa-header-actions">
        {isStaffView ? (
          <button className="sa-action-btn primary" onClick={handleValidate}>
            <Save size={18}/> Enregistrer
          </button>
        ) : (
          <>
            <button className="sa-action-btn absence" onClick={() => employees[0] && setAbsenceModal({ isOpen: true, empId: employees[0].id, empName: employees[0].name })}>
              <FilePlus size={18}/> Absence
            </button>
            <button className="sa-action-btn primary" onClick={handleValidate}>
              <CheckCircle2 size={18}/> Valider
            </button>
          </>
        )}
      </div>
    </div>
  );

  const mainGrid = (
    <div className="sa-grid-container">
      <table className="sa-planning-table">
        <thead>
          <tr>
            <th className="sa-col-emp">Collaborateur</th>
            {days.map(d => (
              <th key={d.toISOString()} className={`${isWeekend(d) ? 'weekend' : ''} ${isToday(d) ? 'today' : ''}`}>
                <span className="day-name">{format(d, 'EEE', { locale: fr }).substring(0, 2)}</span>
                <span className="day-num">{format(d, 'd')}</span>
              </th>
            ))}
            <th className="sa-col-total">Total T</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={days.length + 2} className="sa-loading-cell">Chargement des données...</td></tr>
          ) : employees.length === 0 ? (
            <tr><td colSpan={days.length + 2} className="sa-empty-cell">Aucun résultat trouvé</td></tr>
          ) : employees.map(emp => {
            const hDate = new Date(emp.hiringDate);
            const eDate = emp.endDate ? new Date(emp.endDate) : null;

            return (
              <tr key={emp.id}>
                <td className="sa-col-emp">
                  <div className="emp-info">
                    <span className="emp-name">{emp.name}</span>
                    <span className="emp-meta">Entrée: {emp.hiringDate ? format(new Date(emp.hiringDate), 'MM/yy') : '-'}</span>
                  </div>
                </td>
                {days.map(d => {
                  const ds = format(d, 'yyyy-MM-dd');
                  const isInactive = (d < hDate && format(d, 'yyyy-MM-dd') !== format(hDate, 'yyyy-MM-dd')) || (eDate && d > eDate);
                  const status = isInactive ? '' : getStatus(emp.id, ds);
                  const load = isInactive ? 0 : (dayLoadMap.get(emp.id)?.get(ds) || 0);
                  const hasWork = !isInactive && workDayMap.get(emp.id)?.has(ds);

                  return (
                    <td key={ds} 
                      className={`sa-day-cell ${isInactive ? 'inactive' : `status-${status}`} ${isWeekend(d) ? 'weekend' : ''} ${isToday(d) ? 'today' : ''} ${hasWork && status === 'T' ? 'work-active' : ''}`}
                      onClick={() => !isInactive && handleCellClick(emp.id, ds)}
                    >
                      <div className="cell-content">
                        {status === 'M' || status === 'A' ? <Heart size={10} fill={status === 'M' ? '#ef4444' : '#991b1b'} /> : status}
                        {load > 1 && <div className="load-dot" />}
                      </div>
                    </td>
                  );
                })}
                <td className="sa-col-total">{calculateTotalT(emp.id)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {totalPages > 1 && !isStaffView && (
        <div className="sa-pagination">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}><ChevronLeft size={16}/></button>
          <span>Page {currentPage} / {totalPages}</span>
          <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}><ChevronRight size={16}/></button>
        </div>
      )}
    </div>
  );

  const content = (
    <div className="sa-monthly-wrapper">
      {integratedHeader}
      {mainGrid}
      
      <div className="sa-bottom-nav">
        <div className="sa-year-switch">
          <button onClick={() => setCurrentDate(subMonths(currentDate, 12))}>2025</button>
          <span className="active">2026</span>
          <button onClick={() => setCurrentDate(addMonths(currentDate, 12))}>2027</button>
        </div>
        <div className="sa-month-strip">
          {MONTHS.map((m, i) => (
            <button
              key={m}
              className={`sa-month-tab ${currentDate.getMonth() === i ? 'active' : ''}`}
              onClick={() => setCurrentDate(setMonth(currentDate, i))}
            >
              {m.substring(0, 3)}
            </button>
          ))}
        </div>
      </div>
      
      {showSaved && (
        <div className="sa-toast-premium">
          <CheckCircle2 size={20} />
          <span>Planning sauvegardé avec succès</span>
        </div>
      )}

      {absenceModal && (
        <div className="sa-modal-overlay">
          <div className="sa-modal-card">
            <header>
              <h3>Enregistrer une absence</h3>
              <p>{absenceModal.empName}</p>
            </header>
            <div className="sa-modal-body">
              <div className="input-group">
                <label>Type</label>
                <select id="absence-type">
                  <option value="M">Maladie (M)</option>
                  <option value="A">Accident (A)</option>
                  <option value="V">Vacances (V)</option>
                </select>
              </div>
              <div className="input-row">
                <div className="input-group">
                  <label>Du</label>
                  <input type="date" id="absence-start" />
                </div>
                <div className="input-group">
                  <label>Au</label>
                  <input type="date" id="absence-end" />
                </div>
              </div>
            </div>
            <footer>
              <button className="sa-btn-cancel" onClick={() => setAbsenceModal(null)}>Annuler</button>
              <button className="sa-btn-save" onClick={() => {
                const type = (document.getElementById('absence-type') as HTMLSelectElement).value;
                const start = (document.getElementById('absence-start') as HTMLInputElement).value;
                const end = (document.getElementById('absence-end') as HTMLInputElement).value;
                if (!start || !end) return alert("Dates manquantes");
                handleSaveAbsence({ type, startDate: start, endDate: end });
              }}>Confirmer</button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );

  return noLayout ? content : <Layout title="Planning Mensuel">{content}</Layout>;
};

export default MonthlyPlanning;
