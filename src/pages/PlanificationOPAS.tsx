import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Search, Plus, User, FileText, Calendar, CheckCircle2,
  X, Printer, Trash2, Stethoscope, Heart, BarChart4,
  BookOpen, Info, ClipboardList, CreditCard, Filter, Activity,
  MoreVertical, Circle, Edit3, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { OPAS_CATALOG } from '../constants/opasCatalog';
import { usePatientSearch } from '../hooks/usePatientSearch';
import * as nursingDiagService from '../services/nursingDiagnosticService';
import type { NursingDiagnostic, PatientNursingDiagnostic } from '../types';
import './PlanificationOPAS.css';

/* ================================================================
   TABS
   ================================================================ */
const TABS = [
  { key: 'mandat-soins', label: 'Mandat de soins', icon: FileText },
  { key: 'evaluations', label: 'Évaluations', icon: BarChart4 },
  { key: 'plan-soins', label: 'Plan de soins', icon: Heart },
  { key: 'diagnostic', label: 'Diagnostic', icon: Stethoscope },
  { key: 'objectifs', label: 'Objectifs', icon: CheckCircle2 },
  { key: 'mandats', label: 'Mandats', icon: FileText },
  { key: 'facturation', label: 'Facturation', icon: FileText },
];



const domainColorMap: Record<string, string> = { A: '#8b5cf6', B: '#0ea5e9', C: '#10b981', PSY: '#ec4899', N: '#f97316' };
const domainBgMap: Record<string, string> = { A: '#f5f3ff', B: '#eff6ff', C: '#ecfdf5', PSY: '#fdf2f8', N: '#fff7ed' };
function dColor(d: string) { return domainColorMap[d] || '#94a3b8'; }
function dBg(d: string) { return domainBgMap[d] || '#f8fafc'; }

interface PrestationItem {
  code: string;
  label: string;
  domaine: string;
  groupe: string;
  nb: number;
  freq: string;
  dureeMin: number;
  matin: number;
  midi: number;
  soir: number;
  nuit: number;
  qualification: string;
  isCustomPlanning: boolean;
  customDays: number[]; // 0-6 for Sun-Sat
  recurrenceDays: number; // every X days
  commentaire: string;
}

/* ================================================================
   COMPONENT
   ================================================================ */
export default function PlanificationOPAS({ noLayout = false }: { noLayout?: boolean }) {
  const [viewMode, setViewMode] = useState<'patients' | 'suivi' | 'facturation'>('patients');
  const { 
    patients, 
    filteredPatients, 
    searchQuery, 
    setSearchQuery, 
    loading,
    refreshPatients 
  } = usePatientSearch();



  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('prestations');
  const [showToast, setShowToast] = useState<string | null>(null);
  
  // ── MANDATE METADATA (Domo-Safety Clone) ──
  const [startDate, setStartDate] = useState<string>('2026-05-01');
  const [endDate, setEndDate] = useState<string>('2026-07-31');
  const [evalType, setEvalType] = useState<'NONE' | 'FIRST' | 'RE_EVAL'>('RE_EVAL');
  const [diagNotes, setDiagNotes] = useState<string>('');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [prestationsList, setPrestationsList] = useState<PrestationItem[]>([]);
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedPrestation, setSelectedPrestation] = useState<PrestationItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  function freqMultiplier(f: string) {
    if (f === '7j') return 7;
    if (f === '6j') return 6;
    if (f === '5j') return 5;
    if (f === '4j') return 4;
    if (f === '3j') return 3;
    if (f === '2j') return 2;
    if (f === '1j') return 1;
    if (f === '2s') return 0.5;
    if (f === '1m') return 1 / 4.33; // Average weeks in month
    return 7;
  }

  const calculatedTotals = useMemo(() => {
    const domains = ['A', 'B', 'C', 'N', 'PSY'];
    return domains.map(dom => {
      const minutes = prestationsList
        .filter(p => p.domaine === dom)
        .reduce((sum, p) => {
          const slotTotal = (p.matin || 0) + (p.midi || 0) + (p.soir || 0) + (p.nuit || 0);
          return sum + Math.round(slotTotal * freqMultiplier(p.freq));
        }, 0);
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      return { domain: dom, hours: `${h}h${m.toString().padStart(2, '0')}`, color: dColor(dom) };
    });
  }, [prestationsList]);

  function addPrestation(item: typeof OPAS_CATALOG[0]) {
    setPrestationsList(prev => {
      const exists = prev.find(p => p.code === item.code);
      if (exists) return prev.map(p => p.code === item.code ? { ...p, nb: p.nb + 1 } : p);
      return [...prev, { 
        code: item.code, 
        label: item.label, 
        domaine: item.domaine, 
        groupe: item.groupe, 
        nb: 1, 
        freq: '7j', 
        dureeMin: item.dureeMin, 
        qualification: item.role === 'Infirmier/ère' ? 'INF' : item.role === 'ASSC' ? 'ASSC' : item.role === 'ASOI' ? 'ASOI' : 'AF',
        isCustomPlanning: false,
        customDays: [1, 2, 3, 4, 5, 6, 0],
        recurrenceDays: 1,
        matin: item.domaine === 'A' ? 0 : item.dureeMin,
        midi: 0, 
        soir: 0, 
        nuit: 0,
        commentaire: '' 
      }];
    });
  }

  const [showPlanningModal, setShowPlanningModal] = useState(false);

  function removePrestation(code: string) {
    setPrestationsList(prev => prev.filter(p => p.code !== code));
  }

  function openDetail(p: PrestationItem) {
    setSelectedPrestation({ ...p });
    setShowDetailModal(true);
  }

  function saveDetail() {
    if (!selectedPrestation) return;
    setPrestationsList(prev => prev.map(p => p.code === selectedPrestation.code ? { ...selectedPrestation } : p));
    setShowDetailModal(false);
  }

  const [opasStatus, setOpasStatus] = useState<'brouillon' | 'publie'>('brouillon');

  // Diagnostic nursing catalog
  const [diagCatalog, setDiagCatalog] = useState<NursingDiagnostic[]>([]);
  const [diagDomainFilter, setDiagDomainFilter] = useState('');
  const [diagSearch, setDiagSearch] = useState('');
  const [patientDiags, setPatientDiags] = useState<PatientNursingDiagnostic[]>([]);
  const [diagLoading, setDiagLoading] = useState(false);
  const [diagViewMode, setDiagViewMode] = useState<'catalog' | 'suivi'>('catalog');
  const [selectedDiag, setSelectedDiag] = useState<NursingDiagnostic | null>(null);
  const [showDiagDetail, setShowDiagDetail] = useState(false);
  const [diagActionLoading, setDiagActionLoading] = useState(false);

  const loadCatalog = useCallback(async () => {
    setDiagLoading(true);
    try {
      const catalog = await nursingDiagService.fetchCatalog();
      setDiagCatalog(catalog);
    } catch {
      // API unavailable, catalog remains empty
    } finally {
      setDiagLoading(false);
    }
  }, []);

  const loadPatientDiags = useCallback(async () => {
    if (!selectedPatient?.id) return;
    try {
      const diags = await nursingDiagService.fetchPatientDiagnostics(selectedPatient.id);
      setPatientDiags(diags);
    } catch {
      setPatientDiags([]);
    }
  }, [selectedPatient?.id]);

  useEffect(() => {
    if (activeTab === 'diagnostic' && diagCatalog.length === 0) {
      loadCatalog();
    }
  }, [activeTab, diagCatalog.length, loadCatalog]);

  useEffect(() => {
    if (selectedPatient?.id) {
      loadPatientDiags();
    } else {
      setPatientDiags([]);
    }
  }, [selectedPatient?.id, loadPatientDiags]);

  const patientDiagMap = useMemo(() => {
    const map: Record<string, PatientNursingDiagnostic> = {};
    for (const pd of patientDiags) {
      map[pd.diagnosticId] = pd;
    }
    return map;
  }, [patientDiags]);

  const isDiagAssigned = (diagId: string) => diagId in patientDiagMap;
  const getDiagStatus = (diagId: string) => patientDiagMap[diagId]?.status;
  const getDiagPatientRecord = (diagId: string) => patientDiagMap[diagId];

  const handleAssignDiag = async (diag: NursingDiagnostic) => {
    if (!selectedPatient?.id) return;
    setDiagActionLoading(true);
    try {
      await nursingDiagService.assignDiagnostic(selectedPatient.id, diag.id);
      await loadPatientDiags();
    } catch {
      // silently fail
    } finally {
      setDiagActionLoading(false);
    }
  };

  const handleRemoveDiag = async (diagId: string) => {
    if (!selectedPatient?.id) return;
    setDiagActionLoading(true);
    try {
      await nursingDiagService.removePatientDiagnostic(selectedPatient.id, diagId);
      await loadPatientDiags();
    } catch {
      // silently fail
    } finally {
      setDiagActionLoading(false);
    }
  };

  const handleUpdateDiagStatus = async (diagId: string, status: 'ACTIVE' | 'RESOLVED' | 'INACTIVE') => {
    if (!selectedPatient?.id) return;
    setDiagActionLoading(true);
    try {
      await nursingDiagService.updatePatientDiagnostic(selectedPatient.id, diagId, { status });
      await loadPatientDiags();
    } catch {
      // silently fail
    } finally {
      setDiagActionLoading(false);
    }
  };

  const openDiagDetail = (diag: NursingDiagnostic) => {
    setSelectedDiag(diag);
    setShowDiagDetail(true);
  };

  function handleValidate() {
    if (prestationsList.length === 0) return;
    setOpasStatus('publie');
    setShowToast('OPAS validée et publiée avec succès');
    setTimeout(() => setShowToast(''), 3000);
  }

  function handleApercu() {
    setShowPrintPreview(true);
    setTimeout(() => { window.print(); setShowPrintPreview(false); }, 300);
  }

  function handleClearAll() {
    if (confirm('Supprimer toutes les prestations ?')) {
      setPrestationsList([]);
      setOpasStatus('brouillon');
    }
  }

  /* ── GLOBAL HUB RENDERING ────────── */
  function renderGlobalHub() {
    return (
      <div className="popas-global-hub">
        <div className="popas-hub-nav">
          <button className={`popas-hub-tab ${viewMode === 'patients' ? 'active' : ''}`} onClick={() => setViewMode('patients')}>
            <User size={18} /> Liste Patients
          </button>
          <button className={`popas-hub-tab ${viewMode === 'suivi' ? 'active' : ''}`} onClick={() => setViewMode('suivi')}>
            <ClipboardList size={18} /> Suivi OPAS
          </button>
          <button className={`popas-hub-tab ${viewMode === 'facturation' ? 'active' : ''}`} onClick={() => setViewMode('facturation')}>
            <CreditCard size={18} /> Facturation
          </button>
        </div>

        <div className="popas-hub-content">
          {viewMode === 'patients' && (
            <div className="popas-patients-view">
              {renderPatientSearch()}
            </div>
          )}

          {viewMode === 'suivi' && (
            <div className="popas-suivi-view">
              <div className="popas-empty-state">
                <ClipboardList size={56} strokeWidth={1} />
                <h2>Suivi OPAS</h2>
                <p>Cette section sera disponible prochainement.</p>
              </div>
            </div>
          )}

          {viewMode === 'facturation' && (
            <div className="popas-facturation-view">
              <div className="popas-empty-state">
                <CreditCard size={56} strokeWidth={1} />
                <h2>Facturation</h2>
                <p>Cette section sera disponible prochainement.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ── PATIENT SEARCH + LIST ────────── */
  function renderPatientSearch() {
    return (
      <div className="popas-hub">
        <div className="popas-hub-header">
          <div className="popas-search-bar">
            <Search size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un patient (nom, AVS...)" 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setShowDropdown(true)}
            />
            {searchQuery && (
              <button className="popas-search-clear" onClick={() => { setSearchQuery(''); setSelectedPatient(null); }}>
                <X size={16} />
              </button>
            )}
          </div>

          {!selectedPatient && (
            <div className="popas-patient-list">
              <div className="popas-patient-list-header">
                <span>{searchQuery ? `${filteredPatients.length} patient${filteredPatients.length !== 1 ? 's' : ''} trouvé${filteredPatients.length !== 1 ? 's' : ''}` : `Tous les patients (${filteredPatients.length})`}</span>
                <button 
                  className={`popas-refresh-btn ${loading ? 'spinning' : ''}`} 
                  onClick={refreshPatients}
                  disabled={loading}
                  title="Actualiser la liste"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
              <div className="popas-patient-list-body">
                {loading ? (
                  <div className="popas-list-loading">
                    <RefreshCw size={32} className="spinning" />
                    <p>Chargement des patients...</p>
                  </div>
                ) : filteredPatients.length > 0 ? (
                  filteredPatients.map(p => (
                    <button
                      key={p.id}
                      className="popas-patient-row"
                      onClick={() => { setSelectedPatient(p); setSearchQuery(''); }}
                    >
                      <div className="popas-patient-avatar-sm"><User size={18} /></div>
                      <div className="popas-patient-row-info">
                        <strong>{p.name}</strong>
                        <span>{p.dob && `Né(e) ${p.dob}`}{p.city && ` · ${p.city}`}{p.zone && ` · ${p.zone}`}</span>
                      </div>
                      <div className="popas-patient-row-meta">
                        {p.avs && <span className="popas-badge-avs">AVS {p.avs.slice(0, 10)}...</span>}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="popas-list-empty">
                    <Search size={32} strokeWidth={1} />
                    <p>{searchQuery ? `Aucun patient trouvé pour "${searchQuery}"` : "La liste des patients est vide."}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ── PATIENT HEADER ──────────────── */
  function renderPatientHeader() {
    if (!selectedPatient) return null;
    return (
      <div className="popas-patient-header">
        <button className="popas-back-btn" onClick={() => { setSelectedPatient(null); setPrestationsList([]); }}>
          ← Retour au Hub
        </button>
        <div className="popas-patient-info">
          <div className="popas-patient-avatar"><User size={24} /></div>
          <div>
            <h2>{selectedPatient.name}</h2>
            <span>Né(e) le {selectedPatient.dob} · {selectedPatient.city}</span>
          </div>
        </div>
      </div>
    );
  }

  function renderPlanningModal() {
    if (!selectedPrestation) return null;
    const days = ['Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa'];
    
    return (
      <AnimatePresence>
        {showPlanningModal && (
          <motion.div className="popas-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowPlanningModal(false)}>
            <motion.div className="popas-modal opas-planning-modal" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()}>
              <div className="popas-modal-header">
                <h3>Planification détaillée : {selectedPrestation.code}</h3>
                <button onClick={() => setShowPlanningModal(false)}><X size={20} /></button>
              </div>
              <div className="popas-detail-body">
                <div className="opas-planning-options">
                  <label className="opas-planning-type">
                    <input type="radio" checked={!selectedPrestation.isCustomPlanning} onChange={() => setSelectedPrestation({...selectedPrestation, isCustomPlanning: false})} />
                    <span>Tous les jours (par défaut)</span>
                  </label>
                  <label className="opas-planning-type">
                    <input type="radio" checked={selectedPrestation.isCustomPlanning} onChange={() => setSelectedPrestation({...selectedPrestation, isCustomPlanning: true})} />
                    <span>Jours spécifiques ou récurrence</span>
                  </label>
                </div>

                {selectedPrestation.isCustomPlanning && (
                  <div className="opas-planning-custom-area">
                    <div className="opas-days-selector">
                      {days.map((d, i) => (
                        <button 
                          key={d} 
                          className={`opas-day-btn ${selectedPrestation.customDays.includes(i) ? 'active' : ''}`}
                          onClick={() => {
                            const newDays = selectedPrestation.customDays.includes(i) 
                              ? selectedPrestation.customDays.filter(day => day !== i)
                              : [...selectedPrestation.customDays, i];
                            setSelectedPrestation({...selectedPrestation, customDays: newDays});
                          }}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                    <div className="opas-recurrence-row">
                      <span>Ou tous les</span>
                      <input 
                        type="number" 
                        value={selectedPrestation.recurrenceDays} 
                        onChange={e => setSelectedPrestation({...selectedPrestation, recurrenceDays: parseInt(e.target.value) || 1})}
                        className="opas-mini-input"
                      />
                      <span>jours</span>
                    </div>
                  </div>
                )}
              </div>
              <div className="popas-modal-footer">
                <button className="popas-btn-primary" onClick={() => {
                  setPrestationsList(prev => prev.map(p => p.code === selectedPrestation.code ? selectedPrestation : p));
                  setShowPlanningModal(false);
                }}>Appliquer</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
  function renderSlotInput(p: PrestationItem, slot: 'matin' | 'midi' | 'soir' | 'nuit', label: string) {
    return (
      <div className="opas-slot-field">
        <span className="opas-slot-label">{label}</span>
        <input 
          type="number"
          className={`opas-mini-input ${(p[slot] || 0) > 0 ? 'has-value' : ''}`}
          value={p[slot] || ''}
          onChange={e => {
            const val = Math.max(0, parseInt(e.target.value) || 0);
            setPrestationsList(prev => prev.map(item => item.code === p.code ? { ...item, [slot]: val } : item));
          }}
          onFocus={e => e.target.select()}
          placeholder="0"
        />
      </div>
    );
  }

  function renderWorkspace() {
    if (!selectedPatient) return renderGlobalHub();

    return (
      <div className="opas-workspace-container">
        {/* SIDE CATALOG */}
        <aside className="opas-side-catalog">
          <div className="catalog-search-area">
            <div className="popas-search-bar" style={{ marginBottom: 0 }}>
              <Search size={16} />
              <input 
                type="text" 
                placeholder="Chercher une prestation..." 
                value={catalogSearch}
                onChange={e => setCatalogSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="catalog-list">
            {OPAS_CATALOG
              .filter(item => 
                item.code.includes(catalogSearch) || 
                item.label.toLowerCase().includes(catalogSearch.toLowerCase())
              )
              .map(item => (
                <div key={item.code} className="catalog-item-v7" onClick={() => addPrestation(item)}>
                  <span className="catalog-code">{item.code}</span>
                  <div className="catalog-info">
                    <span className="catalog-label">{item.label}</span>
                    <span className="catalog-meta">{item.domaine} · {item.role}</span>
                  </div>
                  <Plus size={14} className="text-muted" />
                </div>
              ))
            }
          </div>
        </aside>

        {/* MAIN WORKSTATION */}
        <main className="opas-main-workstation">
          {/* Patient Info & Summary */}
          <div className="opas-summary-bar-v7">
            <div className="popas-patient-info">
              <button className="popas-back-btn" onClick={() => setSelectedPatient(null)} style={{ marginRight: 16 }}>
                <X size={18} />
              </button>
              <div className="popas-patient-avatar"><User size={20} /></div>
              <div>
                <h2 style={{ fontSize: 16, margin: 0 }}>{selectedPatient.name}</h2>
                <span style={{ fontSize: 12, opacity: 0.7 }}>Né(e) le {selectedPatient.dob} · {selectedPatient.city}</span>
              </div>
            </div>

            <div className="opas-summary-stats">
              {calculatedTotals.map(d => (
                <div key={d.domain} className="opas-stat-item">
                  <span className="opas-stat-domain" style={{ background: d.color }}>{d.domain}</span>
                  <span className="opas-stat-value">{d.hours}</span>
                </div>
              ))}
              <div className="popas-summary-divider" style={{ margin: '0 12px' }} />
              <button className="popas-btn-primary" onClick={handleValidate} disabled={prestationsList.length === 0}>
                <CheckCircle2 size={16} /> Valider
              </button>
            </div>
          </div>

          {/* TABS NAVIGATION */}
          <div className="opas-summary-bar-v7" style={{ padding: '0 1.5rem', background: '#fdfdfd', height: 48, gap: 4 }}>
            {[
              { key: 'mandat-soins', label: 'Mandat de soins', icon: FileText },
              { key: 'prestations', label: 'Prestations', icon: BookOpen },
              ...TABS.filter(t => t.key !== 'mandat-soins')
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button 
                  key={tab.key}
                  className={`popas-hub-tab ${activeTab === tab.key ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}
                  style={{ height: '100%', borderRadius: 0, borderBottom: activeTab === tab.key ? '3px solid #0ea5e9' : '3px solid transparent', background: 'transparent', boxShadow: 'none' }}
                >
                  <Icon size={16} /> {tab.label}
                </button>
              );
            })}
          </div>

          <div className="opas-workstation-content">
            {activeTab === 'prestations' || activeTab === 'mandat-soins' ? (
              <>
                <div className="opas-summary-bar-v7" style={{ padding: '8px 1.5rem', gap: '2rem', justifyContent: 'flex-start', borderTop: 'none', borderBottom: '1px solid #e2e8f0' }}>
                  <button className="popas-btn-outline" onClick={handleApercu}><Printer size={14} /> Imprimer</button>
                </div>
                
                {/* Table */}
                <div className="popas-table-wrap" style={{ flex: 1, border: 'none', borderRadius: 0, overflow: 'auto' }}>
            <table className="opas-table-v7">
              <thead>
                <tr>
                  <th style={{ width: 80 }}>Code</th>
                  <th>Désignation</th>
                  <th style={{ width: 80, textAlign: 'center' }}>Qualif.</th>
                  <th style={{ width: 100, textAlign: 'center' }}>Fréquence</th>
                  <th style={{ width: 220, textAlign: 'center' }}>Grille horaire (M | Mi | S | N)</th>
                  <th style={{ width: 60, textAlign: 'center' }}>Planning</th>
                  <th style={{ width: 80, textAlign: 'center' }}>Total Sem.</th>
                  <th style={{ width: 40 }}></th>
                </tr>
              </thead>
              <tbody>
                {prestationsList.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ height: 300 }}>
                      <div className="popas-empty">
                        <Plus size={40} strokeWidth={1} />
                        <p>Sélectionnez des prestations dans le catalogue à gauche</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  prestationsList.map(p => {
                    const weeklyMinutes = Math.round(((p.matin || 0) + (p.midi || 0) + (p.soir || 0) + (p.nuit || 0)) * freqMultiplier(p.freq));
                    const h = Math.floor(weeklyMinutes / 60);
                    const m = weeklyMinutes % 60;
                    return (
                      <tr key={p.code}>
                        <td className="cf-opas-unified-cell-code">{p.code}</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <strong style={{ fontSize: 13 }}>{p.label}</strong>
                            <span className="opas-domain-tag" style={{ background: dColor(p.domaine), width: 'fit-content', marginTop: 4, fontSize: 10 }}>{p.domaine}</span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <select 
                            className="opas-mini-select"
                            value={p.qualification}
                            onChange={e => setPrestationsList(prev => prev.map(item => item.code === p.code ? { ...item, qualification: e.target.value } : item))}
                          >
                            <option value="INF">INF</option>
                            <option value="ASSC">ASSC</option>
                            <option value="ASOI">ASOI</option>
                            <option value="AF">AF</option>
                          </select>
                        </td>
                        <td>
                          <select 
                            className="opas-mini-select"
                            value={p.freq}
                            onChange={e => setPrestationsList(prev => prev.map(item => item.code === p.code ? { ...item, freq: e.target.value } : item))}
                          >
                            <option value="7j">7/7 jours</option>
                            <option value="6j">6/7 jours</option>
                            <option value="5j">5/7 jours</option>
                            <option value="4j">4/7 jours</option>
                            <option value="3j">3/7 jours</option>
                            <option value="2j">2/7 jours</option>
                            <option value="1j">1/7 jour</option>
                            <option value="2s">1x / 2 sem.</option>
                            <option value="1m">1x / mois</option>
                          </select>
                        </td>
                        <td>
                          <div className="opas-slot-input-group">
                            {renderSlotInput(p, 'matin', 'M')}
                            {renderSlotInput(p, 'midi', 'Mi')}
                            {renderSlotInput(p, 'soir', 'S')}
                            {renderSlotInput(p, 'nuit', 'N')}
                          </div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button 
                            className={`opas-planning-btn ${p.isCustomPlanning ? 'active' : ''}`}
                            onClick={() => { setSelectedPrestation(p); setShowPlanningModal(true); }}
                            title="Planification détaillée"
                          >
                            <Calendar size={16} />
                          </button>
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 800, color: dColor(p.domaine), fontSize: 14 }}>
                          {h}h{m.toString().padStart(2, '0')}
                        </td>
                        <td>
                          <button className="popas-btn-icon remove" onClick={() => removePrestation(p.code)}>
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          </>
          ) : (
            <div style={{ flex: 1, background: 'white', borderRadius: 16, border: '1px solid #e2e8f0', padding: '1.5rem', overflow: 'auto' }}>
               {activeTab === 'diagnostic' ? renderCatalogView() : renderPlaceholder(activeTab)}
            </div>
          )}
          </div>
        </main>
      </div>
    );
  }

  /* ── RENDER MAIN (Helper deleted, using final return instead) ── */

  /* ── DIAGNOSTIC INFIRMIER ─────────── */
  const DOMAIN_OPTIONS = [...new Set(diagCatalog.map(d => d.domain).filter(Boolean))].sort();

  const filteredDiagnostics = useMemo(() => {
    let list = diagCatalog;
    if (diagDomainFilter) list = list.filter(d => d.domain === diagDomainFilter);
    if (diagSearch) {
      const s = diagSearch.toLowerCase();
      list = list.filter(d => d.title.toLowerCase().includes(s) || d.code.toLowerCase().includes(s));
    }
    return list;
  }, [diagCatalog, diagDomainFilter, diagSearch]);

  const groupedDiags = useMemo(() => {
    const map: Record<string, NursingDiagnostic[]> = {};
    for (const d of filteredDiagnostics) {
      const key = d.domainName || d.domain || 'Autre';
      if (!map[key]) map[key] = [];
      map[key].push(d);
    }
    return Object.entries(map).sort((a, b) => {
      const aN = parseInt(a[0]) || 99;
      const bN = parseInt(b[0]) || 99;
      return aN - bN;
    });
  }, [filteredDiagnostics]);

  const statusLabel = (s: string) => s === 'ACTIVE' ? 'Actif' : s === 'RESOLVED' ? 'Résolu' : s === 'INACTIVE' ? 'Inactif' : s;
  const statusColor = (s: string) => s === 'ACTIVE' ? '#10b981' : s === 'RESOLVED' ? '#6366f1' : '#94a3b8';

  function renderCatalogView() {
    return (
      <>
        <div className="popas-diag-toolbar">
          <div className="popas-diag-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Rechercher un diagnostic... (ex: mobilité, douleur, chute)"
              value={diagSearch}
              onChange={e => setDiagSearch(e.target.value)}
            />
          </div>
          <select
            className="popas-diag-filter"
            value={diagDomainFilter}
            onChange={e => setDiagDomainFilter(e.target.value)}
          >
            <option value="">Tous les domaines</option>
            {DOMAIN_OPTIONS.map(dom => (
              <option key={dom} value={dom}>{dom}</option>
            ))}
          </select>
          <span className="popas-diag-count">{filteredDiagnostics.length} diagnostic{filteredDiagnostics.length !== 1 ? 's' : ''}</span>
        </div>

        {diagLoading ? (
          <div className="popas-placeholder">
            <Activity size={32} className="spin-icon" />
            <p>Chargement du catalogue...</p>
          </div>
        ) : diagCatalog.length === 0 ? (
          <div className="popas-placeholder">
            <Stethoscope size={40} />
            <h3>Catalogue NANDA-I indisponible</h3>
            <p>Le catalogue de diagnostics infirmiers n'a pas pu être chargé depuis le serveur.</p>
          </div>
        ) : groupedDiags.length === 0 ? (
          <div className="popas-placeholder">
            <Search size={40} />
            <p>Aucun diagnostic trouvé pour les critères sélectionnés.</p>
          </div>
        ) : (
          <div className="popas-diag-list">
            {groupedDiags.map(([domainName, diags]) => (
              <div key={domainName} className="popas-diag-group">
                <h3 className="popas-diag-domain-title">{domainName}</h3>
                <div className="popas-diag-grid">
                  {diags.map(d => {
                    const assigned = isDiagAssigned(d.id);
                    const status = getDiagStatus(d.id);
                    return (
                      <div
                        key={d.id}
                        className={`popas-diag-card ${assigned ? 'assigned' : ''} ${status === 'ACTIVE' ? 'active' : status === 'RESOLVED' ? 'resolved' : ''}`}
                        onClick={() => openDiagDetail(d)}
                      >
                        <div className="popas-diag-card-header">
                          <span className="popas-diag-code">{d.code}</span>
                          {assigned && (
                            <span className="popas-diag-assigned-dot" style={{ background: statusColor(status || 'ACTIVE') }} title={statusLabel(status || 'ACTIVE')}>
                              <Circle size={9} fill="currentColor" />
                            </span>
                          )}
                        </div>
                        <div className="popas-diag-card-title">{d.title}</div>
                        {assigned && (
                          <div className="popas-diag-card-status" style={{ color: statusColor(status || 'ACTIVE') }}>
                            {statusLabel(status || 'ACTIVE')}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    );
  }

  function renderSuiviView() {
    if (!selectedPatient) {
      return (
        <div className="popas-placeholder">
          <Info size={40} />
          <p>Sélectionnez un patient pour voir ses diagnostics assignés.</p>
        </div>
      );
    }

    if (patientDiags.length === 0) {
      return (
        <div className="popas-placeholder">
          <Stethoscope size={40} />
          <h3>Aucun diagnostic assigné</h3>
          <p>Ce patient n'a pas encore de diagnostic infirmier. Utilisez l'onglet « Catalogue » pour en assigner.</p>
        </div>
      );
    }

    return (
      <div className="popas-suivi-table-wrap">
        <table className="popas-suivi-table">
          <thead>
            <tr>
              <th style={{ width: 120 }}>Date</th>
              <th style={{ width: 90 }}>Code</th>
              <th>Titre</th>
              <th style={{ width: 100 }}>Statut</th>
              <th style={{ width: 160 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patientDiags.map(pd => (
              <tr key={pd.id}>
                <td className="popas-suivi-date">
                  {pd.diagnosedAt ? new Date(pd.diagnosedAt).toLocaleDateString('fr-CH') : '—'}
                </td>
                <td className="popas-suivi-code">
                  <span className="popas-diag-code">{pd.diagnostic?.code || '—'}</span>
                </td>
                <td className="popas-suivi-title">{pd.diagnostic?.title || 'Diagnostic'}</td>
                <td>
                  <span className="popas-status-badge" style={{ background: statusColor(pd.status), color: '#fff' }}>
                    {statusLabel(pd.status)}
                  </span>
                </td>
                <td>
                  <div className="popas-suivi-actions">
                    {pd.status === 'ACTIVE' ? (
                      <>
                        <button
                          className="popas-suivi-action-btn resolved"
                          onClick={() => handleUpdateDiagStatus(pd.diagnosticId, 'RESOLVED')}
                          title="Marquer comme résolu"
                        >
                          <CheckCircle2 size={14} /> Résolu
                        </button>
                        <button
                          className="popas-suivi-action-btn inactive"
                          onClick={() => handleUpdateDiagStatus(pd.diagnosticId, 'INACTIVE')}
                          title="Marquer comme inactif"
                        >
                          <X size={14} /> Inactif
                        </button>
                      </>
                    ) : (
                      <button
                        className="popas-suivi-action-btn reactivate"
                        onClick={() => handleUpdateDiagStatus(pd.diagnosticId, 'ACTIVE')}
                        title="Réactiver"
                      >
                        <Circle size={14} /> Réactiver
                      </button>
                    )}
                    <button
                      className="popas-suivi-action-btn remove"
                      onClick={() => {
                        if (confirm(`Retirer le diagnostic « ${pd.diagnostic?.title || ''} » ?`)) {
                          handleRemoveDiag(pd.diagnosticId);
                        }
                      }}
                      title="Retirer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function renderDiagnostic() {
    return (
      <div className="popas-diag-section">
        <div className="popas-diag-view-tabs">
          <button
            className={`popas-diag-view-tab ${diagViewMode === 'catalog' ? 'active' : ''}`}
            onClick={() => setDiagViewMode('catalog')}
          >
            <BookOpen size={15} /> Catalogue NANDA-I
          </button>
          <button
            className={`popas-diag-view-tab ${diagViewMode === 'suivi' ? 'active' : ''}`}
            onClick={() => setDiagViewMode('suivi')}
          >
            <ClipboardList size={15} /> Suivi patient
            {patientDiags.length > 0 && (
              <span className="popas-diag-tab-count">{patientDiags.length}</span>
            )}
          </button>
        </div>

        {diagViewMode === 'catalog' ? renderCatalogView() : renderSuiviView()}

        {/* Detail Modal */}
        <AnimatePresence>
          {showDiagDetail && selectedDiag && (
            <motion.div
              className="popas-modal-overlay"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowDiagDetail(false)}
            >
              <motion.div
                className="popas-modal popas-diag-detail-modal"
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                onClick={e => e.stopPropagation()}
              >
                <div className="popas-modal-header">
                  <div>
                    <span className="popas-diag-code" style={{ fontSize: '0.8rem', marginBottom: '0.5rem', display: 'inline-block' }}>
                      {selectedDiag.code}
                    </span>
                    <h3>{selectedDiag.title}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--cf-text-muted)' }}>
                      {selectedDiag.domainName || selectedDiag.domain} · NANDA-I {selectedDiag.year || ''}
                    </span>
                  </div>
                  <button onClick={() => setShowDiagDetail(false)}><X size={22} /></button>
                </div>

                <div className="popas-diag-detail-body">
                  {selectedDiag.description && (
                    <div className="popas-diag-detail-section">
                      <h4>Description</h4>
                      <p>{selectedDiag.description}</p>
                    </div>
                  )}

                  {selectedPatient ? (
                    <div className="popas-diag-detail-section">
                      <h4>Statut pour {selectedPatient.name}</h4>
                      {isDiagAssigned(selectedDiag.id) ? (
                        <div className="popas-diag-detail-status">
                          <div className="popas-diag-detail-status-row">
                            <span>Statut actuel :</span>
                            <span className="popas-status-badge" style={{ background: statusColor(getDiagStatus(selectedDiag.id) || 'ACTIVE'), color: '#fff' }}>
                              {statusLabel(getDiagStatus(selectedDiag.id) || 'ACTIVE')}
                            </span>
                          </div>
                          <div className="popas-diag-detail-status-row">
                            <span>Assigné le :</span>
                            <span>{getDiagPatientRecord(selectedDiag.id)?.diagnosedAt
                              ? new Date(getDiagPatientRecord(selectedDiag.id)!.diagnosedAt!).toLocaleDateString('fr-CH')
                              : '—'}
                            </span>
                          </div>
                          {getDiagPatientRecord(selectedDiag.id)?.resolvedAt && (
                            <div className="popas-diag-detail-status-row">
                              <span>Résolu le :</span>
                              <span>{new Date(getDiagPatientRecord(selectedDiag.id)!.resolvedAt!).toLocaleDateString('fr-CH')}</span>
                            </div>
                          )}
                          <div className="popas-diag-detail-actions">
                            {getDiagStatus(selectedDiag.id) === 'ACTIVE' ? (
                              <>
                                <button className="popas-btn-outline" onClick={() => { handleUpdateDiagStatus(selectedDiag.id, 'RESOLVED'); setShowDiagDetail(false); }}>
                                  <CheckCircle2 size={15} /> Marquer Résolu
                                </button>
                                <button className="popas-btn-outline" onClick={() => { handleUpdateDiagStatus(selectedDiag.id, 'INACTIVE'); setShowDiagDetail(false); }}>
                                  <X size={15} /> Désactiver
                                </button>
                              </>
                            ) : (
                              <button className="popas-btn-primary" onClick={() => { handleUpdateDiagStatus(selectedDiag.id, 'ACTIVE'); setShowDiagDetail(false); }}>
                                <Circle size={15} /> Réactiver
                              </button>
                            )}
                            <button className="popas-btn-outline" style={{ color: '#ef4444', borderColor: '#ef4444' }} onClick={() => { handleRemoveDiag(selectedDiag.id); setShowDiagDetail(false); }}>
                              <Trash2 size={15} /> Retirer
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="popas-diag-detail-status">
                          <p style={{ color: 'var(--cf-text-muted)', marginBottom: '0.75rem' }}>
                            Ce diagnostic n'est pas encore assigné à ce patient.
                          </p>
                          <button className="popas-btn-primary" onClick={() => { handleAssignDiag(selectedDiag); setShowDiagDetail(false); }}>
                            <Plus size={15} /> Assigner au patient
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="popas-diag-detail-section">
                      <p style={{ color: 'var(--cf-text-muted)', fontSize: '0.85rem' }}>
                        Sélectionnez un patient dans le hub pour assigner des diagnostics.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  /* ── RENDER MAIN ────────────────── */
  return (
    <div className="cf-opas-unified-view" style={{ padding: 0 }}>
      {showToast && (
        <motion.div className="popas-toast" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>
          <CheckCircle2 size={16} /> {showToast}
        </motion.div>
      )}

      {renderWorkspace()}
      {renderPlanningModal()}
      
      {/* Detail Modal (Specific notes) */}
      <AnimatePresence>
        {showDetailModal && selectedPrestation && (
          <motion.div className="popas-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowDetailModal(false)}>
            <motion.div className="popas-modal" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()}>
               <div className="popas-modal-header">
                 <h3>Détails {selectedPrestation.code}</h3>
                 <button onClick={() => setShowDetailModal(false)}><X size={20} /></button>
               </div>
               <div className="popas-detail-body">
                 <textarea 
                    className="popas-textarea" 
                    placeholder="Commentaires pour cette prestation..."
                    value={selectedPrestation.commentaire}
                    onChange={e => setSelectedPrestation({...selectedPrestation, commentaire: e.target.value})}
                    style={{ minHeight: 200 }}
                  />
               </div>
               <div className="popas-modal-footer">
                 <button className="popas-btn-primary" onClick={saveDetail}>Enregistrer</button>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Print Preview (OPAS Prescription) ── */}
      {showPrintPreview && selectedPatient && (
        <div className="opas-print-page">
          {/* Print content... (keeping the existing print logic but inside the main return) */}
          <h1 className="opas-print-title">Prescription médicale OPAS (art. 7)</h1>
          <div className="opas-print-header">
            <div>Patient: <strong>{selectedPatient.name}</strong></div>
            <div>RCC: A907532</div>
          </div>
          <table className="opas-print-summary">
            <thead>
              <tr><th>Prestation</th><th>Total Semaine</th></tr>
            </thead>
            <tbody>
              {prestationsList.map((p, i) => {
                const weeklyMinutes = Math.round(((p.matin || 0) + (p.midi || 0) + (p.soir || 0) + (p.nuit || 0)) * freqMultiplier(p.freq));
                return weeklyMinutes > 0 ? (
                  <tr key={i}>
                    <td>{p.label}</td>
                    <td>{Math.floor(weeklyMinutes/60)}h{ (weeklyMinutes%60).toString().padStart(2,'0') }</td>
                  </tr>
                ) : null;
              })}
            </tbody>
          </table>
          <div style={{ marginTop: 40 }}>Signature: __________________________</div>
        </div>
      )}
    </div>
  );
}

