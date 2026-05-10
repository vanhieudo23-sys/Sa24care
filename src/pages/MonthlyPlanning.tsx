import { useState, useMemo, useCallback } from 'react';
import {
  CheckCircle2, FileText, Settings, Zap, Briefcase,
  Umbrella, Heart, Activity, AlertTriangle, Baby, Shield,
  GraduationCap, Truck, Ban, ChevronLeft, ChevronRight, Sparkles, FilePlus
} from 'lucide-react';
import { 
  format, startOfMonth, endOfMonth, eachDayOfInterval, 
  isWeekend, isToday, addMonths, subMonths, setMonth
} from 'date-fns';
import { fr } from 'date-fns/locale';

import Layout from '../components/Layout';
import { YEAR_2026_PRESTATIONS } from '../data/year2026';
import { getStaff } from '../services';
import './MonthlyPlanning.css';

const STATUS_LEGEND = [
  { code: 'T', label: 'Travail', color: '#10b981', icon: Briefcase },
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
  const [activeStatus, setActiveStatus] = useState<string | null>(isStaffView ? 'S' : 'T'); // Default to Souhait for staff
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [absenceModal, setAbsenceModal] = useState<{ isOpen: boolean; empId: string; empName: string } | null>(null);

  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 20; // Fewer items per page in grid view due to column count

  /* --- Data Processing --- */
  const days = useMemo(() => eachDayOfInterval({ 
    start: startOfMonth(currentDate), 
    end: endOfMonth(currentDate) 
  }), [currentDate]);
  
  const fetchEmployees = async (page = 1, search = '') => {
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
  }, [currentPage, debouncedSearch, currentDate]);

  const workDayMap = useMemo(() => {
    const map = new Map<string, Map<string, string>>();
    YEAR_2026_PRESTATIONS.forEach((p: any) => {
      if (p.employeeId && p.date) {
        if (!map.has(p.employeeId)) map.set(p.employeeId, new Map());
        
        let status = 'T';
        const notes = (p.notes || '').toUpperCase();
        const code = (p.code || '').toUpperCase();

        // High priority: Specific codes
        if (code === 'C' || code === 'CONGE') status = 'C';
        else if (code === 'M' || code === 'MALADIE') status = 'M';
        else if (code === 'V' || code === 'VACANCES') status = 'V';
        else if (code === 'A' || code === 'ACCIDENT') status = 'A';
        else if (code === 'MA' || code === 'MATERNITE') status = 'Ma';
        else if (code === 'MI' || code === 'MILITAIRE') status = 'Mi';
        else if (code === 'EC' || code === 'ECOLE') status = 'Ec';
        else if (code === 'D' || code === 'DEMENAGEMENT') status = 'D';
        else if (code === 'I' || code === 'INDISPONIBLE') status = 'I';
        
        // Low priority: Keyword search in notes if status is still T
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
  }, []);

  const dayLoadMap = useMemo(() => {
    const map = new Map<string, Map<string, number>>();
    YEAR_2026_PRESTATIONS.forEach((p: any) => {
      if (p.employeeId && p.date) {
        if (!map.has(p.employeeId)) map.set(p.employeeId, new Map());
        const count = map.get(p.employeeId)!.get(p.date) || 0;
        map.get(p.employeeId)!.set(p.date, count + 1);
      }
    });
    return map;
  }, []);

  /* --- Logic --- */
  const getStatus = useCallback((empId: string, dateStr: string) => {
    const key = `${empId}::${dateStr}`;
    if (overrides[key]) return overrides[key];
    return workDayMap.get(empId)?.get(dateStr) || '';
  }, [overrides, workDayMap]);

  const handleCellClick = (empId: string, dateStr: string) => {
    const targetDate = new Date(dateStr);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Past month restriction
    if (targetDate < today) {
      alert("Les mois passés sont en consultation uniquement. Contactez l'administration pour toute modification.");
      return;
    }

    const diffTime = targetDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // If more than 45 days away, only allow Souhait or Indisponibilité
    if (diffDays >= 45) {
      if (activeStatus === 'T') {
        alert("Pour les dates à plus de 1,5 mois, veuillez déposer un 'Souhait' (S) ou 'Indisponible' (I).");
        return;
      }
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
      return status === 'T' ? acc + 1 : acc;
    }, 0);
  };

  const [showSaved, setShowSaved] = useState(false);

  const handleValidate = () => {
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 3000);
  };

  /* --- Compact Header Rendering --- */
  const integratedHeader = (
    <div className="sa-header-compact">
      <div className="sa-nav-section">
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="zen-btn-icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))}><ChevronLeft size={16}/></button>
          <button className="zen-btn-icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))}><ChevronRight size={16}/></button>
        </div>
        <h2 style={{ fontSize: '1rem', fontWeight: 900, textTransform: 'uppercase', minWidth: 150 }}>
          {format(currentDate, 'MMMM yyyy', { locale: fr })}
        </h2>
        <div className="sa-search-integrated" style={{ marginLeft: 20 }}>
          <input 
            type="text" 
            placeholder="Rechercher collaborateur..." 
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            style={{ padding: '4px 12px', borderRadius: 20, border: '1px solid #e2e8f0', fontSize: '0.8rem', width: 200 }}
          />
        </div>
      </div>

      <div className="sa-palette-integrated">
        {STATUS_LEGEND.map(s => {
          const Icon = s.icon;
          return (
            <div key={s.code} 
              className={`sa-palette-item ${activeStatus === s.code ? 'active' : ''}`}
              onClick={() => setActiveStatus(s.code)}
            >
              <div className="sa-status-dot" style={{ background: s.color }} />
              <Icon size={12} />
              <span>{s.label}</span>
            </div>
          );
        })}
        <div style={{ width: 1, height: 16, background: '#e2e8f0', margin: '0 4px' }} />
        <button className="sa-palette-item del" onClick={() => setActiveStatus(null)} style={{ color: '#ef4444' }}>
          <Ban size={10} /> <span>Effacer</span>
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        {!isStaffView && (
          <>
            <button className="btn-secondary" onClick={() => {
              const emp = employees[0];
              if (emp) setAbsenceModal({ isOpen: true, empId: emp.id, empName: emp.name });
            }} style={{ padding: '6px 12px', fontSize: '0.7rem', background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' }}>
              <FilePlus size={14}/> ABSENCE
            </button>
            <button className="btn-primary" onClick={handleValidate} style={{ padding: '6px 12px', fontSize: '0.7rem' }}>
              <CheckCircle2 size={14}/> VALIDER
            </button>
            <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.7rem' }}>
              <Zap size={14}/> AUTO
            </button>
          </>
        )}
        {isStaffView && (
          <button className="btn-primary" onClick={handleValidate} style={{ padding: '6px 12px', fontSize: '0.7rem' }}>
            <Save size={14}/> ENREGISTRER SOUHAITS
          </button>
        )}
      </div>
    </div>
  );

  const mainGrid = (
    <div className="sa-grid-workspace">
      <table className="sa-master-table">
        <thead>
          <tr>
            <th>Employés</th>
            {days.map(d => (
              <th key={d.toISOString()} className={`${isWeekend(d) ? 'weekend' : ''} ${isToday(d) ? 'today' : ''}`}>
                <div style={{ fontSize: '0.5rem', opacity: 0.5, lineHeight: 1 }}>{format(d, 'EEE', { locale: fr }).substring(0, 2)}</div>
                <div style={{ fontSize: '0.8rem', fontWeight: 900 }}>{format(d, 'd')}</div>
              </th>
            ))}
            <th className="sa-total-col">T</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={days.length + 2} style={{ textAlign: 'center', padding: '100px' }}>Chargement du planning...</td></tr>
          ) : employees.map(emp => {
            const hDate = new Date(emp.hiringDate);
            const eDate = emp.endDate ? new Date(emp.endDate) : null;

            return (
              <tr key={emp.id}>
                <td className="sa-emp-name-cell">
                  <div>{emp.name}</div>
                  <div style={{ fontSize: '0.6rem', color: '#94a3b8' }}>
                    Entrée: {emp.hiringDate ? new Date(emp.hiringDate).toLocaleDateString('fr-CH', { month: 'short', year: '2-digit' }) : '-'}
                  </div>
                </td>
                {days.map(d => {
                  const ds = format(d, 'yyyy-MM-dd');
                  const isBeforeHire = d < hDate && format(d, 'yyyy-MM-dd') !== format(hDate, 'yyyy-MM-dd');
                  const isAfterEnd = eDate && d > eDate;
                  const isInactive = isBeforeHire || isAfterEnd;

                  const status = isInactive ? '' : getStatus(emp.id, ds);
                  const load = isInactive ? 0 : (dayLoadMap.get(emp.id)?.get(ds) || 0);
                  const hasWork = !isInactive && workDayMap.get(emp.id)?.has(ds);

                  return (
                    <td key={ds} 
                      className={`sa-day-cell ${isInactive ? 'sa-day-inactive' : `status-${status}`} ${isWeekend(d) ? 'weekend' : ''} ${isToday(d) ? 'today' : ''} ${hasWork && status === 'T' ? 'has-work' : ''} ${hasWork && !status ? 'has-activity' : ''}`}
                      onClick={() => !isInactive && handleCellClick(emp.id, ds)}
                    >
                      <div className="sa-cell-content">
                        {status === 'M' || status === 'A' ? (
                          <Heart size={10} style={{ color: status === 'M' ? '#ef4444' : '#991b1b' }} />
                        ) : status}
                        {load > 1 && <span className="sa-load-indicator" title={`${load} prestations`}></span>}
                      </div>
                    </td>
                  );
                })}
                <td className="sa-total-col">{calculateTotalT(emp.id)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {totalPages > 1 && (
        <div className="sa-pagination" style={{ display: 'flex', justifyContent: 'center', gap: 10, padding: 10 }}>
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Précédent</button>
          <span>Page {currentPage} sur {totalPages}</span>
          <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Suivant</button>
        </div>
      )}
    </div>
  );

  const content = (
    <div className="sa-planning-container">
      {integratedHeader}
      {mainGrid}
      
      {/* Bottom Month Navigation Bar */}
      <div className="sa-month-nav-bar">
        <button className="sa-year-btn" onClick={() => setCurrentDate(d => subMonths(d, 12))}>
          <ChevronLeft size={14} /> 2025
        </button>
        <div className="sa-month-nav-months">
          {MONTHS.map((m, i) => {
            const isActive = currentDate.getMonth() === i;
            return (
              <button
                key={m}
                className={`sa-month-nav-btn ${isActive ? 'active' : ''}`}
                onClick={() => setCurrentDate(setMonth(currentDate, i))}
              >
                {m.substring(0, 3)}
                {isActive && <span className="sa-month-dot" />}
              </button>
            );
          })}
        </div>
        <button className="sa-year-btn" onClick={() => setCurrentDate(d => addMonths(d, 12))}>
          2027 <ChevronRight size={14} />
        </button>
      </div>

      <div className="sa-grid-footer">
        <div style={{ display: 'flex', gap: 16 }}>
          <span>Total: {employees.length} collaborateurs</span>
          <span>Charge: {employees.reduce((acc, emp) => acc + calculateTotalT(emp.id), 0)} T</span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="sa-footer-btn">EXCEL</button>
          <button className="sa-footer-btn">PDF</button>
        </div>
      </div>
      
      {showSaved && (
        <div className="sa-save-toast">
          <CheckCircle2 size={16} /> Planning mensuel validé et sauvegardé
        </div>
      )}

      {absenceModal && (
        <div className="sa-modal-overlay">
          <div className="sa-modal-card">
            <h3>Enregistrer une absence - {absenceModal.empName}</h3>
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: '0.7rem', marginBottom: 4 }}>Type d'absence</label>
              <select className="sa-input" style={{ width: '100%', padding: 8, borderRadius: 6 }} onChange={(e) => {
                // Handle type change in a local state if needed, or just use a ref
              }} id="absence-type">
                <option value="M">Maladie (M)</option>
                <option value="A">Accident (A)</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.7rem', marginBottom: 4 }}>Du</label>
                <input type="date" className="sa-input" id="absence-start" style={{ width: '100%', padding: 8, borderRadius: 6 }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.7rem', marginBottom: 4 }}>Au</label>
                <input type="date" className="sa-input" id="absence-end" style={{ width: '100%', padding: 8, borderRadius: 6 }} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              <input type="checkbox" id="cert-check" />
              <label htmlFor="cert-check" style={{ fontSize: '0.7rem' }}>Certificat médical fourni</label>
            </div>
            <div className="sa-modal-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn-secondary" onClick={() => setAbsenceModal(null)}>Annuler</button>
              <button className="btn-primary" onClick={() => {
                const type = (document.getElementById('absence-type') as HTMLSelectElement).value;
                const start = (document.getElementById('absence-start') as HTMLInputElement).value;
                const end = (document.getElementById('absence-end') as HTMLInputElement).value;
                if (!start || !end) return alert("Veuillez saisir les dates");
                handleSaveAbsence({ type, startDate: start, endDate: end });
              }}>Enregistrer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return noLayout ? content : <Layout title="Hub Planification - SA24">{content}</Layout>;
};

export default MonthlyPlanning;
