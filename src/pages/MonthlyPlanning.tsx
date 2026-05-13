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

import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import { getStaff } from '../services';
import api from '../services/api';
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
  const [availabilities, setAvailabilities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = isStaffView ? 1 : 40; // Increased to show more staff in premium view

  const currentMonthStr = format(currentDate, 'yyyy-MM');
  const days = useMemo(() => eachDayOfInterval({ 
    start: startOfMonth(currentDate), 
    end: endOfMonth(currentDate) 
  }), [currentDate]);

  const fetchPlanningData = async () => {
    setLoading(true);
    try {
      const response = await api.post('/planning/planning-data', { 
        month: currentMonthStr 
      });
      if (response.data.success) {
        setEmployees(response.data.employees.map((emp: any) => ({
          id: emp.id,
          name: `${emp.firstName} ${emp.lastName}`,
          hiringDate: emp.entryDate
        })));
        setAvailabilities(response.data.availabilities);
      }
    } catch (err) {
      console.error('Failed to fetch planning data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlanningData();
  }, [currentDate, debouncedSearch]);

  const availabilityMap = useMemo(() => {
    const map = new Map<string, string>();
    availabilities.forEach((a: any) => {
      const dateStr = format(new Date(a.date), 'yyyy-MM-dd');
      map.set(`${a.employeeId}::${dateStr}`, a.type);
    });
    return map;
  }, [availabilities]);

  const getStatus = useCallback((empId: string, dateStr: string) => {
    const key = `${empId}::${dateStr}`;
    return overrides[key] || availabilityMap.get(key) || '';
  }, [overrides, availabilityMap]);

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
  const handleValidate = async () => {
    const changes = Object.entries(overrides).map(([key, type]) => {
      const [employeeId, date] = key.split('::');
      return { employeeId, date, type };
    });

    if (changes.length === 0) return;

    setLoading(true);
    try {
      await api.post('/planning/save-changes', { changes });
      setShowSaved(true);
      setTimeout(() => setShowSaved(false), 3000);
      setOverrides({});
      fetchPlanningData();
    } catch (err) {
      console.error('Failed to save changes:', err);
    } finally {
      setLoading(false);
    }
  };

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
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="v7-planning-wrapper glass-effect"
    >
      <header className="v7-planning-header">
        <div className="v7-header-left">
           <div className="v7-month-nav">
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setCurrentDate(subMonths(currentDate, 1))}><ChevronLeft size={20}/></motion.button>
              <AnimatePresence mode="wait">
                <motion.h2 
                  key={currentMonthStr}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                >
                  {format(currentDate, 'MMMM yyyy', { locale: fr })}
                </motion.h2>
              </AnimatePresence>
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setCurrentDate(addMonths(currentDate, 1))}><ChevronRight size={20}/></motion.button>
           </div>
           <div className="v7-search-wrap glass-input">
              <Search size={18} />
              <input placeholder="Filtrer collaborateur..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
           </div>
        </div>

        <div className="v7-status-palette">
          {STATUS_LEGEND.map(s => (
            <motion.button 
              key={s.code} 
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              className={`v7-status-pill ${activeStatus === s.code ? 'active' : ''}`}
              style={{'--s-color': s.color} as any} 
              onClick={() => setActiveStatus(s.code)}
            >
              <s.icon size={14}/> <span>{s.label}</span>
            </motion.button>
          ))}
          <button className="v7-status-pill del" onClick={() => setActiveStatus(null)}><X size={14}/><span>Effacer</span></button>
        </div>

        <div className="v7-header-actions">
           <button className="v7-btn-primary" onClick={handleValidate} disabled={Object.keys(overrides).length === 0}>
             <Save size={18}/> Enregistrer {Object.keys(overrides).length > 0 && `(${Object.keys(overrides).length})`}
           </button>
        </div>
      </header>

      <div className="v7-grid-container custom-scrollbar">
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
              <th className="sticky-col-right">T</th>
            </tr>
          </thead>
          <tbody>
            {loading && employees.length === 0 ? (
              <tr><td colSpan={days.length + 2} className="v7-loading-cell"><Activity size={32} className="spinning" /></td></tr>
            ) : (
              <AnimatePresence>
                {employees.map((emp, idx) => (
                  <motion.tr 
                    key={emp.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                  >
                    <td className="sticky-col emp-cell">
                      <div className="emp-info">
                        <strong>{emp.name}</strong>
                        <span>{emp.role || 'Soignant'}</span>
                      </div>
                    </td>
                    {days.map(d => {
                      const ds = format(d, 'yyyy-MM-dd');
                      const status = getStatus(emp.id, ds);
                      return (
                        <motion.td 
                          key={ds} 
                          whileHover={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                          className={`v7-day-cell ${isWeekend(d) ? 'weekend' : ''} ${isToday(d) ? 'today' : ''} ${overrides[`${emp.id}::${ds}`] ? 'changed' : ''}`}
                          onClick={() => handleCellClick(emp.id, ds)}
                        >
                          {status && renderStatusCell(status)}
                        </motion.td>
                      );
                    })}
                    <td className="sticky-col-right total-cell">{calculateTotalT(emp.id)}</td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            )}
          </tbody>
        </table>
      </div>

      <footer className="v7-planning-footer">
        <div className="v7-month-selector glass-pill">
          {MONTHS.map((m, i) => (
            <button key={m} className={currentDate.getMonth() === i ? 'active' : ''}
              onClick={() => setCurrentDate(setMonth(currentDate, i))}>{m.substring(0,3)}</button>
          ))}
        </div>
      </footer>

      {showSaved && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="v7-toast"
        >
          <CheckCircle2 size={20}/> <span>Planning mis à jour avec succès</span>
        </motion.div>
      )}
    </motion.div>
  );

  return noLayout ? content : <Layout title="Planning Mensuel">{content}</Layout>;
};

export default MonthlyPlanning;
