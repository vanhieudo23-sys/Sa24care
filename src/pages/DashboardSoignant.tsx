import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import PlanningPrestations from './PlanningPrestations';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  ChevronLeft, ChevronRight, Timer,
  CheckCircle2, Car, ClipboardList,
  Camera, Heart, X, Save, LogOut,
  Activity, Thermometer, Droplets, Search,
  ArrowRightLeft, User, Users, Shield, Mail, Palette,
  Briefcase, FileText, GraduationCap, Calendar, Phone, MapPin, Clock,
  Languages
} from 'lucide-react';
import ThemeSelector from '../components/ThemeSelector';
import Translator from '../components/Translator';
import { useStaffPlanning } from '../context/StaffPlanningContext';
import { useAuthContext } from '../context/AuthContext';
import type { PrestationWithTracking } from '../types';
import './DashboardSoignant.css';

const DashboardSoignant: React.FC<{ noLayout?: boolean; excludedEmployeeIds?: string[]; activeDate?: string }> = ({ noLayout = false, excludedEmployeeIds, activeDate }) => {
  const navigate = useNavigate();
  const p = useStaffPlanning();
  const { user, logout } = useAuthContext();

  if (!p) {
    return <div className="ds-empty-v8"><h2>Erreur</h2><p>Contexte absent.</p></div>;
  }

  const handleLogout = () => { logout(); navigate('/login'); };

  const [activeTab, setActiveTab] = useState<'tournee' | 'equipe' | 'traducteur'>('tournee');
  const [showProfile, setShowProfile] = useState(false);

  const visibleCaregivers = useMemo(() => {
    const excludeSet = new Set(excludedEmployeeIds || []);
    return p.uniqueCaregivers.filter(c => !excludeSet.has(c.id));
  }, [p.uniqueCaregivers, excludedEmployeeIds]);

  useEffect(() => {
    if (activeDate && p.uniqueDates.includes(activeDate)) p.setSelectedDate(activeDate);
  }, [activeDate]);

  /* Toujours se caler sur la date d'aujourd'hui */
  useEffect(() => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    if (p.uniqueDates.includes(todayStr)) p.setSelectedDate(todayStr);
  }, []);

  useEffect(() => {
    if (excludedEmployeeIds?.includes(p.selectedCaregiverId) && visibleCaregivers.length > 0)
      p.setSelectedCaregiverId(visibleCaregivers[0].id);
  }, [excludedEmployeeIds, p.selectedCaregiverId, visibleCaregivers]);

  const caregiverDisplay = useMemo(() => {
    return visibleCaregivers.find(c => c.id === p.selectedCaregiverId)?.name ?? p.matchedCaregiverName ?? user?.name ?? 'Soignant';
  }, [visibleCaregivers, p.selectedCaregiverId, p.matchedCaregiverName, user]);

  const progressPct = p.grandTotals.count > 0 ? Math.round((p.grandTotals.validated / p.grandTotals.count) * 100) : 0;

  const formatDateSafe = (dateStr: string, formatStr: string) => {
    if (!dateStr) return '';
    try {
      const parsed = parseISO(dateStr);
      if (isNaN(parsed.getTime())) return dateStr; // fallback to raw string if possible
      return format(parsed, formatStr, { locale: fr });
    } catch {
      return dateStr;
    }
  };

  /* ── Modals state ── */
  const [showTime, setShowTime] = useState(false);
  const [showObs, setShowObs] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [editPrest, setEditPrest] = useState<PrestationWithTracking | null>(null);
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [vitals, setVitals] = useState({ temperature: '', bloodPressure: '', heartRate: '', oxygenSaturation: '', weight: '' });
  const [obsText, setObsText] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [transferTarget, setTransferTarget] = useState('');

  /* ── Keyboard shortcuts ── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const idx = parseInt(e.key);
      if (e.altKey && idx >= 1 && idx <= 9 && p.filteredPrestations[idx - 1])
        p.handleValidate(p.filteredPrestations[idx - 1]);
      if (e.key === 'Escape') { setShowTime(false); setShowObs(false); setShowTransfer(false); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [p]);

  const openTime = (pr: PrestationWithTracking) => { setEditPrest(pr); setEditStart(pr.actualStartTime || pr.plannedStartTime); setEditEnd(pr.actualEndTime || pr.plannedEndTime); setShowTime(true); };
  const openObs = (pr: PrestationWithTracking) => { setEditPrest(pr); setVitals(pr.vitalSigns || { temperature: '', bloodPressure: '', heartRate: '', oxygenSaturation: '', weight: '' }); setObsText(pr.observation || ''); setPhoto(pr.photo || null); setShowObs(true); };
  const openTransfer = (pr: PrestationWithTracking) => { setEditPrest(pr); setTransferTarget(''); setShowTransfer(true); };

  const saveTime = () => { if (!editPrest) return; p.saveTimeEdit(editPrest.id, editStart, editEnd); setShowTime(false); };
  const saveObs = () => { if (!editPrest) return; p.saveObservation(editPrest.id, vitals, obsText, photo, editPrest.patientId); setShowObs(false); };
  const saveTransfer = () => { if (!editPrest || !transferTarget) return; const t = visibleCaregivers.find(c => c.id === transferTarget); if (!t) return; p.saveTransfer(editPrest.id, t.id, t.name, editPrest.notes, editPrest.patientId); setShowTransfer(false); };

  const handlePhoto = () => {
    const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*';
    input.onchange = (e) => { const file = (e.target as HTMLInputElement).files?.[0]; if (file) { const r = new FileReader(); r.onload = () => setPhoto(r.result as string); r.readAsDataURL(file); } };
    input.click();
  };

  const prevDate = () => { const idx = p.uniqueDates.indexOf(p.selectedDate); if (idx > 0) p.setSelectedDate(p.uniqueDates[idx - 1]); };
  const nextDate = () => { const idx = p.uniqueDates.indexOf(p.selectedDate); if (idx < p.uniqueDates.length - 1) p.setSelectedDate(p.uniqueDates[idx + 1]); };

  /* ── Render ── */
  if (!p.selectedCaregiverId && activeTab === 'tournee') {
    const e = <div className="ds-empty-v8"><User size={48} /><h2>Aucune prestation</h2><p>Aucune tournée trouvée pour votre profil. Consultez l&apos;onglet Équipe.</p></div>;
    return noLayout ? e : <Layout title="Parcours du jour">{e}</Layout>;
  }

  const main = (
    <div className="ds-v8-root">
      {/* Toast */}
      <AnimatePresence>
        {p.toast && (
          <motion.div className={`ds-toast ${p.toast.type}`} initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -60, opacity: 0 }}>
            {p.toast.type === 'success' ? <CheckCircle2 size={18} /> : <X size={18} />}<span>{p.toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header (shared) */}
      <header className="cf-page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer' }} onClick={() => setShowProfile(true)}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 700 }}>
              {caregiverDisplay[0]}
            </div>
            <div>
              <h1 className="cf-page-title" style={{ fontSize: '1.75rem' }}>{caregiverDisplay}</h1>
              <p className="cf-page-subtitle">{user?.role || 'Soignant'} &middot; {formatDateSafe(p.selectedDate, 'EEEE d MMMM')}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <div className="cf-stat-card" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} color="var(--primary)" />
              <span style={{ fontWeight: 600 }}>{p.grandTotals.actualHours.toFixed(1)}h</span>
            </div>
            <button className="ds-logout-btn" style={{ background: 'white', border: '1px solid var(--border-color)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }} onClick={handleLogout} title="Déconnexion">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Profile Hub (Slide-over panel) */}
      <AnimatePresence>
        {showProfile && (
          <motion.div 
            className="ds-profile-hub-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowProfile(false)}
          >
            <motion.div 
              className="ds-profile-hub"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="ds-hub-header">
                <div className="ds-hub-user">
                  <div className="ds-hub-avatar">{caregiverDisplay.charAt(0) || '?'}</div>
                  <div>
                    <h3>{caregiverDisplay}</h3>
                    <p>{user?.role || 'Soignant'}</p>
                  </div>
                </div>
                <button className="ds-hub-close" onClick={() => setShowProfile(false)}><X size={20} /></button>
              </div>

              <div className="ds-hub-content">
                <div className="ds-hub-section">
                  <h4 className="ds-hub-title"><User size={14} /> Informations Personnelles</h4>
                  <div className="ds-hub-info-grid">
                    <div className="ds-hub-info-item"><span>Email</span><strong>{user?.email || '-'}</strong></div>
                    <div className="ds-hub-info-item"><span>Téléphone</span><strong>+41 7x xxx xx xx</strong></div>
                    <div className="ds-hub-info-item"><span>Adresse</span><strong>Sonceboz-Sombeval</strong></div>
                    <div className="ds-hub-info-item"><span>Entrée</span><strong>01.01.2025</strong></div>
                  </div>
                </div>

                <div className="ds-hub-section">
                  <h4 className="ds-hub-title"><Briefcase size={14} /> Contrats & Engagements</h4>
                  <div className="ds-hub-links">
                    <button className="ds-hub-link" onClick={() => navigate('/contrats-patients')}>
                      <FileText size={16} /> <span>Contrat de Travail</span> <ChevronRight size={14} />
                    </button>
                    <button className="ds-hub-link" onClick={() => navigate('/timesheets')}>
                      <Clock size={16} /> <span>Feuilles de Temps</span> <ChevronRight size={14} />
                    </button>
                    <button className="ds-hub-link" onClick={() => navigate('/absences')}>
                      <Calendar size={16} /> <span>Mes Absences</span> <ChevronRight size={14} />
                    </button>
                    <button className="ds-hub-link" onClick={() => navigate('/gestion-formations')}>
                      <GraduationCap size={16} /> <span>Mes Formations</span> <ChevronRight size={14} />
                    </button>
                  </div>
                </div>

                <div className="ds-hub-section">
                  <h4 className="ds-hub-title"><FileText size={14} /> Mes Documents RH</h4>
                  <div className="ds-hub-links">
                    <div className="ds-hub-link disabled"><FileText size={16} /> <span>Fiches de paie</span> <span className="ds-hub-badge">À venir</span></div>
                    <div className="ds-hub-link disabled"><FileText size={16} /> <span>Certificats</span> <span className="ds-hub-badge">À venir</span></div>
                    <div className="ds-hub-link disabled"><FileText size={16} /> <span>Formulaires</span> <span className="ds-hub-badge">À venir</span></div>
                  </div>
                </div>

                <div className="ds-hub-section">
                  <h4 className="ds-hub-title"><Palette size={14} /> Thèmes & Apparence</h4>
                  <div className="ds-hub-card">
                    <ThemeSelector />
                  </div>
                </div>
              </div>

              <div className="ds-hub-footer">
                <button className="ds-hub-logout" onClick={handleLogout}>
                  <LogOut size={18} /> Déconnexion
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="cf-pills-nav">
        <button className={`cf-pill-btn ${activeTab === 'tournee' ? 'active' : ''}`} onClick={() => setActiveTab('tournee')}>
          <User size={22} />
          Ma tournée
        </button>
        <button className={`cf-pill-btn ${activeTab === 'equipe' ? 'active' : ''}`} onClick={() => setActiveTab('equipe')}>
          <Users size={22} />
          Équipe
        </button>
        <button className={`cf-pill-btn ${activeTab === 'traducteur' ? 'active' : ''}`} onClick={() => setActiveTab('traducteur')}>
          <Languages size={22} />
          Traducteur
        </button>
      </nav>

      {/* Tournée content */}
      {activeTab === 'tournee' && (
        <>
          <div className="ds-progress-wrap"><div className="ds-progress-bar"><div className="ds-progress-fill" style={{ width: `${progressPct}%` }} /></div><span className="ds-progress-label">{p.grandTotals.validated}/{p.grandTotals.count} fait</span></div>
          <div className="ds-kpis">
            <div className="ds-kpi"><Timer size={16} /><span>{p.grandTotals.actualHours.toFixed(1)}h</span></div>
            <div className="ds-kpi" onClick={() => p.setCarType(t => t === 'privee' ? 'fonction' : 'privee')} style={{ cursor: 'pointer' }} title="Cliquer pour changer voiture privée / fonction">
              <Car size={16} />
              <span>{p.grandTotals.km.toFixed(0)} km</span>
              {p.carType === 'privee' ? (
                <span className="ds-car-badge priv">{p.grandTotals.fraisKm.toFixed(2)} CHF</span>
              ) : (
                <span className="ds-car-badge fonc">fonction</span>
              )}
            </div>
            <div className="ds-kpi"><Activity size={16} /><span>{p.grandTotals.count} patients</span></div>
          </div>
          <div className="ds-search-wrap">
            <Search size={16} /><input type="text" placeholder="Rechercher un patient..." value={p.searchQuery} onChange={e => p.setSearchQuery(e.target.value)} />
            {p.searchQuery && <button className="ds-search-clear" onClick={() => p.setSearchQuery('')}><X size={14} /></button>}
          </div>
          <div className="ds-tabs">
            {([{ key: 'all', label: 'Tous' }, { key: 'pending', label: 'À faire' }, { key: 'in_progress', label: 'En cours' }, { key: 'validated', label: 'Fait' }] as const).map(t => (
              <button key={t.key} className={`ds-tab ${p.statusFilter === t.key ? 'active' : ''}`} onClick={() => p.setStatusFilter(t.key as any)}>{t.label}</button>
            ))}
          </div>
          <div className="ds-rounds">
            {p.rounds.map((round, rIdx) => (
              <div key={rIdx} className="ds-round-block">
                <div className="ds-round-label">{round.label} &middot; {round.prestations.length} patient{round.prestations.length > 1 ? 's' : ''} &middot; {Math.round(round.totalPlannedMin / 60)}h{Math.round(round.totalPlannedMin % 60)}</div>
                {round.prestations.map((prest, pIdx) => (
                  <motion.div key={prest.id} className={`ds-card ${prest.status}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: pIdx * 0.04 }}>
                    <div className="ds-card-top" onClick={() => navigate(`/patients/${prest.patientId}`)}>
                      <div className="ds-card-time">{prest.actualStartTime || prest.plannedStartTime}<span className="ds-card-dash">&ndash;</span>{prest.actualEndTime || prest.plannedEndTime}</div>
                      <div className="ds-card-name">{prest.patientName}</div>
                      {prest.code && <span className="ds-card-code">{prest.code}</span>}
                      {prest.status === 'validated' && <CheckCircle2 size={18} className="ds-card-check" />}
                    </div>
                    {pIdx < round.prestations.length - 1 && prest.travelTimeFromPrev > 0 && (
                      <div className="ds-travel-hint"><Car size={12} /> {prest.travelTimeFromPrev} min &middot; {prest.travelKmFromPrev.toFixed(1)} km</div>
                    )}
                  </motion.div>
                ))}
              </div>
            ))}
            {p.rounds.length === 0 && <div className="ds-empty-round"><p>Aucune prestation pour cette date.</p></div>}
          </div>
        </>
      )}

      {/* Équipe content */}
      {activeTab === 'equipe' && (
        <div className="ds-equipe-embed">
          <PlanningPrestations noLayout hideActions externalDate={new Date()} />
        </div>
      )}

      {/* Traducteur content */}
      {activeTab === 'traducteur' && (
        <Translator />
      )}



      {/* Bottom bar (tournée only) */}
      {activeTab === 'tournee' && (
        <div className="ds-bottom-bar">
          <button className="ds-action primary" onClick={() => p.filteredPrestations.forEach(pr => p.handleToggleTimer(pr))}><Timer size={20} /> Démarrer</button>
          <button className="ds-action" onClick={() => p.filteredPrestations.length > 0 && openObs(p.filteredPrestations[0])}><ClipboardList size={20} /> Note</button>
          <button className="ds-action" onClick={() => p.filteredPrestations.length > 0 && openTransfer(p.filteredPrestations[0])}><ArrowRightLeft size={20} /> Transférer</button>
        </div>
      )}

      {/* Modals (tournée only) */}
      {activeTab === 'tournee' && (
        <>
          <AnimatePresence>
            {showTime && editPrest && (
              <motion.div className="ds-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowTime(false)}>
                <motion.div className="ds-modal" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()}>
                  <div className="ds-modal-head"><h3>Horaire</h3><button onClick={() => setShowTime(false)}><X size={20} /></button></div>
                  <div className="ds-modal-body">
                    <p className="ds-modal-patient">{editPrest.patientName}</p>
                    <div className="ds-time-row">
                      <div className="ds-time-field"><label>Début</label><input type="time" value={editStart} onChange={e => setEditStart(e.target.value)} /></div>
                      <div className="ds-time-field"><label>Fin</label><input type="time" value={editEnd} onChange={e => setEditEnd(e.target.value)} /></div>
                    </div>
                  </div>
                  <div className="ds-modal-foot"><button className="ds-btn secondary" onClick={() => setShowTime(false)}>Annuler</button><button className="ds-btn primary" onClick={saveTime}><Save size={16} /> Enregistrer</button></div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {showObs && editPrest && (
              <motion.div className="ds-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowObs(false)}>
                <motion.div className="ds-modal" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()}>
                  <div className="ds-modal-head"><h3>Observation</h3><button onClick={() => setShowObs(false)}><X size={20} /></button></div>
                  <div className="ds-modal-body">
                    <p className="ds-modal-patient">{editPrest.patientName}</p>
                    <div className="ds-vitals-grid">
                      <div className="ds-vital-field"><label><Thermometer size={14} /> T°C</label><input placeholder="36.6" value={vitals.temperature} onChange={e => setVitals({ ...vitals, temperature: e.target.value })} /></div>
                      <div className="ds-vital-field"><label><Heart size={14} /> TA</label><input placeholder="120/80" value={vitals.bloodPressure} onChange={e => setVitals({ ...vitals, bloodPressure: e.target.value })} /></div>
                      <div className="ds-vital-field"><label><Activity size={14} /> Pouls</label><input placeholder="72" value={vitals.heartRate} onChange={e => setVitals({ ...vitals, heartRate: e.target.value })} /></div>
                      <div className="ds-vital-field"><label><Droplets size={14} /> SpO2</label><input placeholder="98" value={vitals.oxygenSaturation} onChange={e => setVitals({ ...vitals, oxygenSaturation: e.target.value })} /></div>
                    </div>
                    <textarea className="ds-obs-textarea" placeholder="Notes d'observation..." value={obsText} onChange={e => setObsText(e.target.value)} rows={3} />
                    <button className="ds-photo-btn" onClick={handlePhoto}><Camera size={18} />{photo ? 'Photo capturée' : 'Ajouter une photo'}</button>
                    {photo && <img src={photo} alt="Capture" className="ds-photo-preview" />}
                  </div>
                  <div className="ds-modal-foot"><button className="ds-btn secondary" onClick={() => setShowObs(false)}>Fermer</button><button className="ds-btn primary" onClick={saveObs}><Save size={16} /> Enregistrer</button></div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {showTransfer && editPrest && (
              <motion.div className="ds-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowTransfer(false)}>
                <motion.div className="ds-modal" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()}>
                  <div className="ds-modal-head"><h3>Transférer</h3><button onClick={() => setShowTransfer(false)}><X size={20} /></button></div>
                  <div className="ds-modal-body">
                    <p className="ds-modal-patient">{editPrest.patientName}</p>
                    <div className="ds-transfer-list">
                      {visibleCaregivers.filter(c => c.id !== p.selectedCaregiverId).map(c => (
                        <label key={c.id} className={`ds-transfer-opt ${transferTarget === c.id ? 'selected' : ''}`}>
                          <input type="radio" name="transfer" value={c.id} checked={transferTarget === c.id} onChange={e => setTransferTarget(e.target.value)} />
                          <span className="ds-transfer-avatar">{c.name.charAt(0)}</span>
                          <span className="ds-transfer-name">{c.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="ds-modal-foot"><button className="ds-btn secondary" onClick={() => setShowTransfer(false)}>Annuler</button><button className="ds-btn primary" onClick={saveTransfer} disabled={!transferTarget}><ArrowRightLeft size={16} /> Confirmer</button></div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );

  return noLayout ? main : <Layout title="Parcours du jour">{main}</Layout>;
};

export default DashboardSoignant;
