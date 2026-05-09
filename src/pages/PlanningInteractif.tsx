import { useState, useMemo } from 'react';
import {
  Calendar, ChevronLeft, ChevronRight, Plus, Download,
  Search, CheckCircle2, Clock, MapPin,
  RefreshCw, LayoutGrid, GanttChart,
  AlertTriangle, Sparkles, X, Edit2, Trash2,
  UserCheck, Zap
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  addMonths, subMonths, isWeekend
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { ALL_PRESTATIONS } from '../data/allPrestations';
import { PROD_EMPLOYEES } from '../data/prodEmployees';
import './PlanningInteractif.css';

interface Employee {
  id: string; firstName: string; lastName: string; role: string; color: string; team: string;
}
interface Prestation {
  id: string; employeeId: string; employeeName: string;
  patientId: string; patientName: string;
  type: string; code: string;
  date: string; startTime: string; endTime: string; durationMinutes: number;
  status: string; kilometers?: number;
}

interface Props { noLayout?: boolean; }

const PlanningInteractif: React.FC<Props> = ({ noLayout }) => {
  const [viewMode, setViewMode] = useState<'grid' | 'timeline'>('grid');
  const [currentDate, setCurrentDate] = useState(new Date(2026, 1, 1));
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeam, setSelectedTeam] = useState('All');
  const [showAISuggestions, setShowAISuggestions] = useState(false);
  const [selectedPrestation, setSelectedPrestation] = useState<Prestation | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const rangeStart = startOfMonth(currentDate);
  const rangeEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: rangeStart, end: rangeEnd });
  const label = format(currentDate, 'MMMM yyyy', { locale: fr });

  const employees = useMemo(() => {
    const nameMap = new Map<string, string>();
    (ALL_PRESTATIONS as any[]).forEach((p: any) => {
      if (p.employeeId && p.employeeName && !nameMap.has(p.employeeId)) nameMap.set(p.employeeId, p.employeeName);
    });
    return (PROD_EMPLOYEES as any[]).map((e: any, i: number) => {
      const fullName = nameMap.get(e.id);
      const parts = fullName ? fullName.split(' ') : ['', ''];
      return {
        ...e, firstName: parts.pop() || '', lastName: parts.join(' ') || '',
        color: ['#a855f7','#10b981','#3b82f6','#f59e0b','#6366f1','#0ea5e9','#ec4899','#f97316'][i % 8],
        team: ['Nord','Sud','Est','Ouest'][i % 4]
      };
    });
  }, []);

  const prestations = useMemo(() => (ALL_PRESTATIONS as any[]).map((p: any) => ({
    ...p, code: p.code || '', dayNumber: p.dayNumber || 1, kilometers: p.kilometers || 0
  })) as Prestation[], []);

  const filteredPrestations = useMemo(() => {
    return prestations.filter(p => {
      const pDate = new Date(p.date);
      return pDate >= rangeStart && pDate <= rangeEnd;
    });
  }, [prestations, rangeStart, rangeEnd]);

  const filteredEmployees = useMemo(() => {
    let list = employees;
    if (searchQuery) { const q = searchQuery.toLowerCase(); list = list.filter(e => `${e.firstName} ${e.lastName}`.toLowerCase().includes(q)); }
    if (selectedTeam !== 'All') list = list.filter(e => e.team === selectedTeam);
    return list;
  }, [employees, searchQuery, selectedTeam]);

  const conflicts = useMemo(() => {
    const conflictsList: { empId: string; date: string; prestations: Prestation[] }[] = [];
    filteredEmployees.forEach(emp => {
      days.forEach(d => {
        const ds = format(d, 'yyyy-MM-dd');
        const prets = filteredPrestations.filter(p => p.employeeId === emp.id && p.date === ds);
        if (prets.length > 1) {
          // Check for time overlaps
          for (let i = 0; i < prets.length; i++) {
            for (let j = i + 1; j < prets.length; j++) {
              const aStart = prets[i].startTime;
              const aEnd = prets[i].endTime;
              const bStart = prets[j].startTime;
              const bEnd = prets[j].endTime;
              if (aStart < bEnd && bStart < aEnd) {
                conflictsList.push({ empId: emp.id, date: ds, prestations: [prets[i], prets[j]] });
              }
            }
          }
        }
      });
    });
    return conflictsList;
  }, [filteredEmployees, days, filteredPrestations]);

  const stats = useMemo(() => {
    const total = filteredPrestations.length;
    const completed = filteredPrestations.filter(p => p.status === 'completed' || p.status === 'validated').length;
    const totalMin = filteredPrestations.reduce((s, p) => s + p.durationMinutes, 0);
    return { total, completed, totalMin };
  }, [filteredPrestations]);

  const navigate = (dir: 'prev' | 'next') => {
    setCurrentDate(d => dir === 'prev' ? subMonths(d, 1) : addMonths(d, 1));
  };

  const content = (
    <div className={`pi-app ${noLayout ? 'no-layout' : ''}`}>
      {/* Toolbar */}
      <div className="pi-toolbar">
        <div className="pi-nav">
          <button className="pi-nav-btn" onClick={() => navigate('prev')}><ChevronLeft size={16} /></button>
          <span className="pi-month">{label}</span>
          <button className="pi-nav-btn" onClick={() => navigate('next')}><ChevronRight size={16} /></button>
        </div>

        <div className="pi-views">
          {(['grid', 'timeline'] as const).map(v => (
            <button key={v} className={`pi-view-btn ${viewMode === v ? 'active' : ''}`} onClick={() => setViewMode(v)}>
              {v === 'grid' ? <LayoutGrid size={14} /> : <GanttChart size={14} />}
              {v === 'grid' ? 'Grille' : 'Timeline'}
            </button>
          ))}
        </div>

        <select value={selectedTeam} onChange={e => setSelectedTeam(e.target.value)} className="pi-select">
          <option value="All">Toutes équipes</option>
          <option value="Nord">Nord</option><option value="Sud">Sud</option>
          <option value="Est">Est</option><option value="Ouest">Ouest</option>
        </select>

        <div className="pi-search">
          <Search size={12} />
          <input placeholder="Rechercher..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>

        <div className="pi-stats">
          <span><CheckCircle2 size={11} /> {stats.completed}/{stats.total}</span>
          <span><Clock size={11} /> {(stats.totalMin / 60).toFixed(0)}h</span>
          {conflicts.length > 0 && <span className="pi-conflict-badge"><AlertTriangle size={11} /> {conflicts.length} conflit{conflicts.length > 1 ? 's' : ''}</span>}
        </div>

        <button className={`pi-btn ${showAISuggestions ? 'active' : ''}`} onClick={() => setShowAISuggestions(!showAISuggestions)}>
          <Sparkles size={14} /> IA
        </button>
        <button className="pi-btn"><Download size={14} /> Export</button>
      </div>

      {/* AI Suggestions Panel */}
      {showAISuggestions && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pi-ai-panel">
          <div className="pi-ai-header">
            <Sparkles size={16} /> Suggestions d'optimisation
            <button onClick={() => setShowAISuggestions(false)}><X size={14} /></button>
          </div>
          <div className="pi-ai-list">
            {conflicts.length > 0 ? (
              conflicts.slice(0, 5).map((c, i) => (
                <div key={i} className="pi-ai-item">
                  <AlertTriangle size={14} color="#f59e0b" />
                  <span>Conflit le {format(new Date(c.date), 'dd/MM', { locale: fr })} — {c.prestations[0].patientName} vs {c.prestations[1].patientName}</span>
                  <button className="pi-ai-fix">Résoudre</button>
                </div>
              ))
            ) : (
              <div className="pi-ai-ok"><CheckCircle2 size={14} color="#10b981" /> Aucun conflit détecté</div>
            )}
            <div className="pi-ai-suggest">
              <Zap size={14} color="#6366f1" />
              <span>Suggestions de répartition pour optimiser les trajets et la charge de travail.</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="pi-grid-wrapper">
          <div className="pi-grid-header">
            <div className="pi-gh-emp">Soignant</div>
            <div className="pi-gh-days">
              {days.map(d => {
                const ds = format(d, 'yyyy-MM-dd');
                const isToday = ds === format(new Date(), 'yyyy-MM-dd');
                return (
                  <div key={ds} className={`pi-day-hdr ${isWeekend(d) ? 'we' : ''} ${isToday ? 'today' : ''}`}>
                    <span>{format(d, 'd')}</span>
                    <small>{format(d, 'EEE', { locale: fr })}</small>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="pi-grid-body">
            {filteredEmployees.map(emp => (
              <div key={emp.id} className="pi-row">
                <div className="pi-emp-cell">
                  <div className="pi-avatar" style={{ background: emp.color }}>{emp.firstName?.[0]}{emp.lastName?.[0]}</div>
                  <div><strong>{emp.lastName} {emp.firstName}</strong><span>{emp.team}</span></div>
                </div>
                <div className="pi-gh-days">
                  {days.map(d => {
                    const ds = format(d, 'yyyy-MM-dd');
                    const prets = filteredPrestations.filter(p => p.employeeId === emp.id && p.date === ds);
                    const hasConflict = conflicts.some(c => c.empId === emp.id && c.date === ds);
                    return (
                      <div key={ds} className={`pi-cell ${isWeekend(d) ? 'we' : ''} ${hasConflict ? 'conflict' : ''}`}
                        title={hasConflict ? 'Conflit détecté' : undefined}>
                        {prets.map(p => (
                          <div key={p.id} className={`pi-tag ${p.status}`}
                            onClick={() => { setSelectedPrestation(p); setShowDetail(true); }}>
                            <span className="pi-time">{p.startTime}</span>
                            <span className="pi-patient">{p.patientName.split(' ')[0]}</span>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline View */}
      {viewMode === 'timeline' && (
        <div className="pi-timeline">
          {filteredEmployees.slice(0, 8).map(emp => {
            const empPrests = filteredPrestations.filter(p => p.employeeId === emp.id);
            return (
              <div key={emp.id} className="pi-tl-row">
                <div className="pi-tl-emp">
                  <div className="pi-avatar" style={{ background: emp.color }}>{emp.firstName?.[0]}{emp.lastName?.[0]}</div>
                  <strong>{emp.firstName}</strong>
                </div>
                <div className="pi-tl-bar">
                  {empPrests.slice(0, 8).map(p => {
                    const startH = parseInt(p.startTime?.split(':')[0] || '8');
                    const left = ((startH - 6) / 14) * 100;
                    const dur = Math.max(40, p.durationMinutes * 0.3);
                    return (
                      <div key={p.id} className="pi-tl-item" style={{ left: `${left}%`, width: `${dur}px`, background: '#3b82f6' }}
                        onClick={() => { setSelectedPrestation(p); setShowDetail(true); }}>
                        {p.startTime} {p.patientName.split(' ')[0]}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {showDetail && selectedPrestation && (
        <div className="pi-modal-overlay" onClick={() => setShowDetail(false)}>
          <div className="pi-modal" onClick={e => e.stopPropagation()}>
            <div className="pi-modal-header">
              <h3>{selectedPrestation.patientName}</h3>
              <button onClick={() => setShowDetail(false)}><X size={18} /></button>
            </div>
            <div className="pi-modal-body">
              <div className="pi-detail-grid">
                <div><label>Soignant</label><p>{selectedPrestation.employeeName}</p></div>
                <div><label>Type</label><p>{selectedPrestation.type}</p></div>
                <div><label>Date</label><p>{format(new Date(selectedPrestation.date), 'dd MMM yyyy', { locale: fr })}</p></div>
                <div><label>Horaire</label><p>{selectedPrestation.startTime} - {selectedPrestation.endTime}</p></div>
                <div><label>Durée</label><p>{selectedPrestation.durationMinutes} min</p></div>
                <div><label>Statut</label><p>{selectedPrestation.status}</p></div>
              </div>
              <div className="pi-modal-actions">
                <button className="pi-mbtn"><Edit2 size={14} /> Modifier</button>
                <button className="pi-mbtn"><UserCheck size={14} /> Réassigner</button>
                <button className="pi-mbtn danger"><Trash2 size={14} /> Supprimer</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return content;
};

export default PlanningInteractif;
