import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import PlanningPrestations from './PlanningPrestations';
import PlanningQuotidien from './PlanningQuotidien';
import { useAuthContext } from '../context/AuthContext';
import {
  Search, Zap, X, Upload,
  Ban, Calendar, CheckCircle, Clock,
  Briefcase, Umbrella, Plane, Heart, AlertTriangle, Baby, Shield,
  GraduationCap, Truck, Maximize2, Minimize2
} from 'lucide-react';
import { usePlanningData, type AbsenceEntry } from '../hooks/usePlanningData';
import './HubPlanification.css';

const MONTHS_SHORT = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

const STATUS_ICONS: Record<string, React.ComponentType<any>> = {
  T: Briefcase, C: Umbrella, V: Plane, M: Heart,
  A: AlertTriangle, Ma: Baby, Mi: Shield, Ec: GraduationCap,
  D: Truck, I: Ban,
};

const HubPlanification = () => {
  const {
    currentDate, activeStatus, setActiveStatus,
    overrides, absences,
    days, employees, employeeGroups,
    STATUS_LEGEND,
    getStatus, handleCellClick, calculateTotalT,
    addAbsence, goToMonth,
    getWorkingEmployees,
  } = usePlanningData();

  const { user } = useAuthContext();
  const isStaff = user?.role === 'STAFF';

  const [activeTab, setActiveTab] = useState<'mensuel' | 'prestations' | 'quotidien'>('mensuel');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSaved, setShowSaved] = useState(false);
  const [showAutoToast, setShowAutoToast] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [showAbsenceModal, setShowAbsenceModal] = useState(false);
  const [absenceForm, setAbsenceForm] = useState({
    employeeId: '', type: 'M' as 'M' | 'A', startDate: '', endDate: '', certificateName: '', notes: '',
  });

  const handleAddAbsence = () => {
    if (!absenceForm.employeeId || !absenceForm.startDate || !absenceForm.endDate) return;
    addAbsence({
      employeeId: absenceForm.employeeId,
      type: absenceForm.type as AbsenceEntry['type'],
      startDate: absenceForm.startDate,
      endDate: absenceForm.endDate,
      certificateName: absenceForm.certificateName,
      notes: absenceForm.notes,
    });
    setShowAbsenceModal(false);
    setAbsenceForm({ employeeId: '', type: 'M', startDate: '', endDate: '', certificateName: '', notes: '' });
  };

  /* Filter employees by search */
  const filteredGroups = useMemo(() => {
    if (!searchQuery) return employeeGroups;
    const q = searchQuery.toLowerCase();
    return {
      active: employeeGroups.active.filter(e => e.name.toLowerCase().includes(q)),
      inactive: employeeGroups.inactive.filter(e => e.name.toLowerCase().includes(q)),
    };
  }, [employeeGroups, searchQuery]);

  /* Employees absent on the currently selected daily date (for propagation to daily/rounds) */
  const absentEmployeeIds = useMemo(() => {
    const today = format(currentDate, 'yyyy-MM-dd');
    return employees
      .filter(e => {
        const s = getStatus(e.id, today);
        return s && s !== 'T';
      })
      .map(e => e.id);
  }, [employees, currentDate, getStatus]);

  /* ── Monthly grid ──────────────────── */
  const renderMensuel = () => (
    <div className="hp-mensuel-wrapper">
      <div className="hp-grid-container hp-grid-scroll">
        <table className="hp-table-v7">
          <thead>
            <tr>
              <th className="hp-col-emp">Collaborateur</th>
              <th className="hp-col-total">Total T</th>
              {days.map(d => (
                <th key={d.toISOString()} className={`hp-col-day ${[0, 6].includes(d.getDay()) ? 'weekend' : ''}`}>
                  <span className="hp-day-num">{format(d, 'd')}</span>
                  <span className="hp-day-name">{format(d, 'eee', { locale: fr }).toUpperCase()}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="hp-row-section">
              <td colSpan={days.length + 2}>Personnel Actif ({filteredGroups.active.length})</td>
            </tr>
            {filteredGroups.active.map(emp => (
              <tr key={emp.id} className="hp-row-active">
                <td className="hp-cell-emp"><div className="hp-emp-name">{emp.name}</div></td>
                <td className="hp-cell-total">{calculateTotalT(emp.id)}</td>
                {days.map(d => {
                  const ds = format(d, 'yyyy-MM-dd');
                  const status = getStatus(emp.id, ds);
                  const color = STATUS_LEGEND.find(s => s.code === status)?.color;
                   return (
                    <td key={ds} className={`hp-cell-day ${[0, 6].includes(d.getDay()) ? 'weekend' : ''}`} onClick={!isStaff ? () => handleCellClick(emp.id, ds) : undefined} style={isStaff ? { cursor: 'default' } : undefined}>
                      <div className="hp-status-blob" style={{ background: color ? `${color}20` : 'transparent', color: color || '#94a3b8' }}>
                        {status}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
            {filteredGroups.inactive.length > 0 && (
              <>
                <tr className="hp-row-section inactive">
                  <td colSpan={days.length + 2}>Autres Collaborateurs ({filteredGroups.inactive.length})</td>
                </tr>
                {filteredGroups.inactive.map(emp => (
                  <tr key={emp.id} className="hp-row-inactive">
                    <td className="hp-cell-emp"><div className="hp-emp-name">{emp.name}</div></td>
                    <td className="hp-cell-total">{calculateTotalT(emp.id)}</td>
                    {days.map(d => {
                      const ds = format(d, 'yyyy-MM-dd');
                      const status = getStatus(emp.id, ds);
                      const color = STATUS_LEGEND.find(s => s.code === status)?.color;
                      return (
                        <td key={ds} className={`hp-cell-day ${[0, 6].includes(d.getDay()) ? 'weekend' : ''}`} onClick={!isStaff ? () => handleCellClick(emp.id, ds) : undefined} style={isStaff ? { cursor: 'default' } : undefined}>
                          <div className="hp-status-blob" style={{ background: color ? `${color}20` : 'transparent', color: color || '#94a3b8' }}>
                            {status}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <Layout title="" showBack>
      <div className="cf-container">
        <header className="cf-page-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '24px' }}>
            <div>
              <h1 className="cf-page-title">Planning Mensuel</h1>
              <p className="cf-page-subtitle">
                {format(currentDate, 'MMMM yyyy', { locale: fr })} • {user?.name || 'Administrateur'}
              </p>
            </div>
            
            <div className="hp-actions-right" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div className="hp-search-v7">
                <Search size={16} />
                <input type="text" placeholder="Rechercher collaborateur..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <button className="hp-btn-v7 outline" onClick={() => setShowAbsenceModal(true)}><Ban size={16}/> ABSENCE</button>
              {!isStaff && <button className="hp-btn-v7 primary" onClick={() => { setShowSaved(true); setTimeout(() => setShowSaved(false), 3000); }}><CheckCircle size={16}/> VALIDER</button>}
              <button className={`hp-zoom-btn ${isZoomed ? 'active' : ''}`} onClick={() => setIsZoomed(!isZoomed)}>
                {isZoomed ? <Minimize2 size={20}/> : <Maximize2 size={20}/>}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginTop: '12px', flexWrap: 'wrap' }}>
            <nav className="cf-pills-nav" style={{ marginBottom: 0, flex: 1 }}>
              <button className={`cf-pill-btn ${activeTab === 'mensuel' ? 'active' : ''}`} onClick={() => setActiveTab('mensuel')}>
                <Calendar size={20} />
                Mensuel
              </button>
              {!isStaff && (
                <button className={`cf-pill-btn ${activeTab === 'prestations' ? 'active' : ''}`} onClick={() => setActiveTab('prestations')}>
                  <Briefcase size={20} />
                  Tâches
                </button>
              )}
              <button className={`cf-pill-btn ${activeTab === 'quotidien' ? 'active' : ''}`} onClick={() => setActiveTab('quotidien')}>
                <Clock size={20} />
                Quotidien
              </button>
            </nav>

            <div className="cf-pills-nav months-nav" style={{ marginBottom: 0 }}>
              {MONTHS_SHORT.map((m, i) => (
                <button 
                  key={m} 
                  className={`cf-pill-btn ${currentDate.getMonth() === i ? 'active' : ''}`} 
                  onClick={() => goToMonth(i)}
                  style={{ padding: '10px 16px', fontSize: '0.85rem' }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </header>

          {activeTab === 'mensuel' && !isStaff && (
            <div className="hp-sub-bar-v7">
              <div className="hp-palette-v7">
                {STATUS_LEGEND.map(s => {
                  const Icon = STATUS_ICONS[s.code] || Briefcase;
                  return (
                    <button key={s.code} className={`hp-palette-chip ${activeStatus === s.code ? 'active' : ''}`} onClick={() => setActiveStatus(prev => prev === s.code ? null : s.code)}>
                      <span className="hp-chip-dot" style={{ background: s.color }} />
                      <Icon size={12} />
                      <span>{s.label}</span>
                    </button>
                  );
                })}
                <div className="hp-palette-sep" />
                <button className="hp-palette-chip del" onClick={() => setActiveStatus(null)}>
                  <Ban size={11} /> <span>Effacer</span>
                </button>
              </div>
            </div>
          )}

        <main className={`hp-content-v7 ${isZoomed ? 'is-zoomed' : ''}`}>
          {isZoomed && (
            <div className="hp-zoom-header">
              <div className="hp-zoom-title">
                <Calendar size={18}/>
                <span>{activeTab === 'mensuel' ? 'Planning Mensuel' : activeTab === 'prestations' ? 'Planning des Tâches' : activeTab === 'quotidien' ? 'Planning Journalier' : 'Tournées Soignant'}</span>
                <span className="hp-zoom-date">• {format(currentDate, 'MMMM yyyy', { locale: fr })}</span>
              </div>
              <button className="hp-zoom-close" onClick={() => setIsZoomed(false)}><X size={20}/></button>
            </div>
          )}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              style={{ height: '100%', width: '100%' }}
            >
              {activeTab === 'mensuel' && renderMensuel()}
              {activeTab === 'prestations' && (
                <div className="hp-prestations-embed">
                  <PlanningPrestations noLayout externalDate={currentDate} excludedEmployeeIds={absentEmployeeIds} />
                </div>
              )}
              {activeTab === 'quotidien' && (
                <div className="hp-prestations-embed">
                  <PlanningQuotidien noLayout externalDate={currentDate} excludedEmployeeIds={absentEmployeeIds} />
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </main>

        {/* Modal Absence */}
        <AnimatePresence>
          {showAbsenceModal && (
            <motion.div className="hp-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAbsenceModal(false)}>
              <motion.div className="hp-modal-content" initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} onClick={e => e.stopPropagation()}>
                <div className="hp-modal-header">
                  <h3>Déclarer une absence</h3>
                  <button onClick={() => setShowAbsenceModal(false)}><X size={18} /></button>
                </div>
                <div className="hp-modal-body">
                  <div className="hp-form-group">
                    <label>Collaborateur</label>
                    <select value={absenceForm.employeeId} onChange={e => setAbsenceForm({ ...absenceForm, employeeId: e.target.value })}>
                      <option value="">Sélectionner...</option>
                      {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                  </div>
                  <div className="hp-form-row">
                    <div className="hp-form-group">
                      <label>Type</label>
                      <select value={absenceForm.type} onChange={e => setAbsenceForm({ ...absenceForm, type: e.target.value as any })}>
                        <option value="M">Maladie</option>
                        <option value="A">Accident</option>
                        <option value="V">Vacances</option>
                        <option value="C">Congé spécial</option>
                      </select>
                    </div>
                    <div className="hp-form-group">
                      <label>Certificat</label>
                      <div className="hp-file-input">
                        <Upload size={14}/>
                        <input type="text" placeholder="Nom du fichier..." value={absenceForm.certificateName} onChange={e => setAbsenceForm({ ...absenceForm, certificateName: e.target.value })} />
                      </div>
                    </div>
                  </div>
                  <div className="hp-form-row">
                    <div className="hp-form-group">
                      <label>Du</label>
                      <input type="date" value={absenceForm.startDate} onChange={e => setAbsenceForm({ ...absenceForm, startDate: e.target.value })} />
                    </div>
                    <div className="hp-form-group">
                      <label>Au</label>
                      <input type="date" value={absenceForm.endDate} onChange={e => setAbsenceForm({ ...absenceForm, endDate: e.target.value })} />
                    </div>
                  </div>
                  <div className="hp-form-group">
                    <label>Notes</label>
                    <textarea rows={3} value={absenceForm.notes} onChange={e => setAbsenceForm({ ...absenceForm, notes: e.target.value })} />
                  </div>
                </div>
                <div className="hp-modal-footer">
                  <button className="hp-btn-v7 outline" onClick={() => setShowAbsenceModal(false)}>ANNULER</button>
                  <button className="hp-btn-v7 primary" onClick={handleAddAbsence}>ENREGISTRER L'ABSENCE</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showSaved && <motion.div className="hp-toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
            <CheckCircle size={16} /> Changements enregistrés
          </motion.div>}
          {showAutoToast && <motion.div className="hp-toast secondary" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
            <Zap size={16} /> Planification automatique générée
          </motion.div>}
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default HubPlanification;
