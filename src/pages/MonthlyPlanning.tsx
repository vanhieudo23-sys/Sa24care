import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  CheckCircle2, FileText, Settings, Zap, Briefcase,
  Umbrella, Heart, Activity, AlertTriangle, Baby, Shield,
  GraduationCap, Truck, Ban, ChevronLeft, ChevronRight, Sparkles, FilePlus, Save,
  Clock, Coffee, Sun, Moon, Search, X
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
  { code: 'T', label: 'Travail', color: '#0ea5e9', icon: Briefcase },
  { code: 'C', label: 'Congé', color: '#f59e0b', icon: Coffee },
  { code: 'V', label: 'Vacances', color: '#10b981', icon: Umbrella },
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

  const currentMonthStr = format(currentDate, 'yyyy-MM');
  const days = useMemo(() => eachDayOfInterval({ 
    start: startOfMonth(currentDate), 
    end: endOfMonth(currentDate) 
  }), [currentDate]);

  const monthlyPrestations = useMemo(() => {
    return YEAR_2026_PRESTATIONS.filter(p => p.date.startsWith(currentMonthStr));
  }, [currentMonthStr]);
  
  const fetchEmployees = async (page = 1, search = '') => {
    if (isStaffView && employeeId) {
      setEmployees([{ id: employeeId, name: 'Mon Planning', hiringDate: '2020-01-01' }]);
      setTotalPages(1);
      return;
    }
    setLoading(true);
    try {
      const response = await getStaff({ page, limit: itemsPerPage, search });
      const staffData = Array.isArray(response) ? response : (response.staff || []);
      const totalPagesData = response.pagination?.totalPages || 1;
      setEmployees(staffData.map((emp: any) => ({
        id: emp.id.toString(),
        name: `${emp.firstName} ${emp.lastName}`,
        hiringDate: emp.hiringDate,
        endDate: emp.endDate
      })));
      setTotalPages(totalPagesData);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => { fetchEmployees(currentPage, debouncedSearch); }, [currentPage, debouncedSearch, currentDate, employeeId, isStaffView]);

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
          if (notes.includes('CONGE') || notes.includes('OFF')) status = 'C';
          else if (notes.includes('MALADIE')) status = 'M';
          else if (notes.includes('VACANCES')) status = 'V';
          else if (notes.includes('ACCIDENT')) status = 'A';
          else if (notes.includes('ANNULÉ')) status = 'C';
        }
        map.get(p.employeeId)!.set(p.date, status);
      }
    });
    return map;
  }, [monthlyPrestations]);

  const getStatus = useCallback((empId: string, dateStr: string) => {
    const key = `${empId}::${dateStr}`;
    if (overrides[key]) return overrides[key];
    const dayManual = MANUAL_PLANNING_2026[dateStr];
    if (dayManual && dayManual[empId]) return dayManual[empId];
    return workDayMap.get(empId)?.get(dateStr) || '';
  }, [overrides, workDayMap]);

  const handleCellClick = (empId: string, dateStr: string) => {
    const targetDate = new Date(dateStr);
    const today = new Date(); today.setHours(0,0,0,0);
    if (targetDate < today) return;
    const key = `${empId}::${dateStr}`;
    setOverrides(prev => ({ ...prev, [key]: activeStatus || '' }));
  };

  const calculateTotalT = (empId: string) => {
    return days.reduce((acc, d) => {
      const status = getStatus(empId, format(d, 'yyyy-MM-dd'));
      return (status === 'T') ? acc + 1 : acc;
    }, 0);
  };

  const [showSaved, setShowSaved] = useState(false);
  const handleValidate = () => { setShowSaved(true); setTimeout(() => setShowSaved(false), 3000); };

  const renderStatusCell = (status: string) => {
    const config = STATUS_LEGEND.find(s => s.code === status);
    if (!config) return <div className="v7-status-cell fallback"><span>{status}</span></div>;
    const Icon = config.icon;
    return (
      <div className="v7-status-cell" style={{ '--cell-color': config.color } as any}>
        <Icon size={14} />
        <span>{status}</span>
      </div>
    );
  };

  const content = (
    <div className="v7-planning-wrapper">
      <header className="v7-planning-header">
        <div className="v7-header-left">
           <div className="v7-month-nav">
              <button onClick={() => setCurrentDate(subMonths(currentDate, 1))}><ChevronLeft size={20}/></button>
              <h2>{format(currentDate, 'MMMM yyyy', { locale: fr })}</h2>
              <button onClick={() => setCurrentDate(addMonths(currentDate, 1))}><ChevronRight size={20}/></button>
           </div>
           <div className="v7-search-wrap">
              <Search size={18} />
              <input placeholder="Filtrer collaborateur..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
           </div>
        </div>

        <div className="v7-status-palette">
          {STATUS_LEGEND.map(s => (
            <button key={s.code} className={`v7-status-pill ${activeStatus === s.code ? 'active' : ''}`}
              style={{'--s-color': s.color} as any} onClick={() => setActiveStatus(s.code)}>
              <s.icon size={14}/> <span>{s.label}</span>
            </button>
          ))}
          <button className="v7-status-pill del" onClick={() => setActiveStatus(null)}><X size={14}/><span>Effacer</span></button>
        </div>

        <div className="v7-header-actions">
           <button className="v7-btn-secondary" onClick={() => setAbsenceModal({isOpen:true, empId:'', empName:'Tout le personnel'})}><Plus size={18}/> Absence</button>
           <button className="v7-btn-primary" onClick={handleValidate}><CheckCircle2 size={18}/> Valider</button>
        </div>
      </header>

      <div className="v7-grid-container">
        <table className="v7-planning-table">
          <thead>
            <tr>
              <th className="sticky-col">Collaborateur</th>
              {days.map(d => (
                <th key={d.toISOString()} className={`${isWeekend(d) ? 'weekend' : ''} ${isToday(d) ? 'today' : ''}`}>
                  <div className="v7-date-header">
                    <span className="v7-day-name">{format(d, 'EEE', { locale: fr }).substring(0, 2)}</span>
                    <span className="v7-day-num">{format(d, 'd')}</span>
                  </div>
                </th>
              ))}
              <th className="sticky-col-right">Total T</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={days.length + 2} className="v7-loading-cell"><Activity size={32} className="spinning" /></td></tr> :
              employees.map(emp => (
                <tr key={emp.id}>
                  <td className="sticky-col emp-cell">
                    <strong>{emp.name}</strong>
                    <span>Engagé le {emp.hiringDate ? format(new Date(emp.hiringDate), 'dd.MM.yy') : '-'}</span>
                  </td>
                  {days.map(d => {
                    const ds = format(d, 'yyyy-MM-dd');
                    const status = getStatus(emp.id, ds);
                    return (
                      <td key={ds} className={`v7-day-cell ${isWeekend(d) ? 'weekend' : ''} ${isToday(d) ? 'today' : ''}`}
                        onClick={() => handleCellClick(emp.id, ds)}>
                        {status && renderStatusCell(status)}
                      </td>
                    );
                  })}
                  <td className="sticky-col-right total-cell">{calculateTotalT(emp.id)}</td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>

      <footer className="v7-planning-footer">
        <div className="v7-year-selector">
          {[2025, 2026, 2027].map(y => (
            <button key={y} className={currentDate.getFullYear() === y ? 'active' : ''} 
              onClick={() => setCurrentDate(new Date(y, currentDate.getMonth(), 1))}>{y}</button>
          ))}
        </div>
        <div className="v7-month-selector">
          {MONTHS.map((m, i) => (
            <button key={m} className={currentDate.getMonth() === i ? 'active' : ''}
              onClick={() => setCurrentDate(setMonth(currentDate, i))}>{m.substring(0,3)}</button>
          ))}
        </div>
      </footer>

      {showSaved && <div className="v7-toast"><CheckCircle2 size={20}/> <span>Planning mis à jour</span></div>}
    </div>
  );

  return noLayout ? content : <Layout title="Planning Mensuel">{content}</Layout>;
};

export default MonthlyPlanning;
