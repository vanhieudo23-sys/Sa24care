import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Search, Plus, User, FileText, Calendar, CheckCircle2,
  X, Printer, Trash2, Stethoscope, Heart, BarChart4,
  BookOpen, Info, ClipboardList, CreditCard, Filter, Activity,
  MoreVertical, Circle, Edit3
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { OPAS_CATALOG } from '../constants/opasCatalog';
import { PATIENTS as MOCK_PATIENTS } from '../data/patients';
import { getPatients } from '../services';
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
  role: string;
  jours: string[];
  heureDebut: string;
  commentaire: string;
}

/* ================================================================
   COMPONENT
   ================================================================ */
export default function PlanificationOPAS({ noLayout = false }: { noLayout?: boolean }) {
  const [viewMode, setViewMode] = useState<'patients' | 'suivi' | 'facturation'>('patients');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('prestations');
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [prestationsList, setPrestationsList] = useState<PrestationItem[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedPrestation, setSelectedPrestation] = useState<PrestationItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [patients, setPatients] = useState<any[]>([]);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const data = await getPatients();
        const mapped = data.map((p: any) => ({
          ...p,
          name: p.name || `${p.firstName} ${p.lastName}`.trim() || 'Patient Sans Nom',
          dob: p.dob ? format(new Date(p.dob), 'dd.MM.yyyy') : (p.dob || '-')
        }));
        setPatients(mapped);
      } catch (error) {
        setPatients(MOCK_PATIENTS);
      }
    };
    fetchPatients();
  }, []);



  const filteredPatients = (patients.length > 0 ? patients : MOCK_PATIENTS).filter(p => {
    const q = searchQuery.toLowerCase();
    return !q || 
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.avs && p.avs.toLowerCase().includes(q)) ||
      (p.city && p.city.toLowerCase().includes(q)) ||
      (p.id && p.id.toString().toLowerCase().includes(q)) ||
      (p.address && p.address.toLowerCase().includes(q)) ||
      (p.phone && p.phone.includes(q));
  });

  const calculatedTotals = useMemo(() => {
    const domains = ['A', 'B', 'C', 'N', 'PSY'];
    return domains.map(dom => {
      const minutes = prestationsList
        .filter(p => p.domaine === dom)
        .reduce((sum, p) => sum + Math.round(p.dureeMin * p.nb * freqMultiplier(p.freq)), 0);
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      return { domain: dom, minutes, hours: h > 0 || m > 0 ? `${h}h${m.toString().padStart(2, '0')}` : '—', color: dColor(dom) };
    });
  }, [prestationsList]);

  function addPrestation(item: typeof OPAS_CATALOG[0]) {
    setPrestationsList(prev => {
      const exists = prev.find(p => p.code === item.code);
      if (exists) return prev.map(p => p.code === item.code ? { ...p, nb: p.nb + 1 } : p);
      return [...prev, { code: item.code, label: item.label, domaine: item.domaine, groupe: item.groupe, nb: 1, freq: '7s', dureeMin: item.dureeMin, role: item.role, jours: ['lu', 'ma', 'me', 'je', 've', 'sa', 'di'], heureDebut: '08:00', commentaire: '' }];
    });
  }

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

  function freqMultiplier(freq: string): number {
    const m: Record<string, number> = { '1j':7, '2j':7, '3j':7, '4j':7, '5j':7,
      '1s':1, '2s':2, '3s':3, '4s':4, '5s':5, '6s':6, '7s':7,
      'm':0.25, 'u':1 };
    return m[freq] || 1;
  }

  function freqLabel(f: string): string {
    const map: Record<string, string> = {
      '1j': '1× / jour', '2j': '2× / jour', '3j': '3× / jour', '4j': '4× / jour', '5j': '5× / jour',
      '1s': '1× / semaine', '2s': '2× / semaine', '3s': '3× / semaine', '4s': '4× / semaine',
      '5s': '5× / semaine', '6s': '6× / semaine', '7s': '7× / semaine',
      'm': '1× / mois', 'u': 'Unique',
    };
    return map[f] || f;
  }

  const [opasStatus, setOpasStatus] = useState<'brouillon' | 'publie'>('brouillon');
  const [showToast, setShowToast] = useState('');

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
      <div className="popas-search-area">
        <div className="popas-search-bar">
          <Search size={18} />
          <input
            type="text"
            placeholder="Rechercher un patient par nom, AVS, ville, adresse, téléphone ou ID..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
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
            </div>
            <div className="popas-patient-list-body">
              {filteredPatients.map(p => (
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
              ))}
              {filteredPatients.length === 0 && (
                <div className="popas-list-empty">
                  <Search size={32} strokeWidth={1} />
                  <p>Aucun patient trouvé pour "{searchQuery}"</p>
                </div>
              )}
            </div>
          </div>
        )}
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

  /* ── CREATION OPAS (Prestations) ─── */
  function renderPrestations() {
    return (
      <div className="popas-prestations">
        {/* Résumé */}
        <div className="popas-summary-bar">
          <div className="popas-summary-left">
            <div className="popas-summary-item">
              <span className="popas-summary-label">Législation</span>
              <strong>LAMal-SLD</strong>
            </div>
            <div className="popas-summary-item">
              <span className="popas-summary-label">Début</span>
              <input type="date" defaultValue="2026-05-01" className="popas-input-sm" />
            </div>
            <div className="popas-summary-item">
              <span className="popas-summary-label">Fin</span>
              <input type="date" defaultValue="2026-07-31" className="popas-input-sm" />
            </div>
            <div className="popas-summary-item">
              <span className="popas-summary-label">Statut</span>
              <span className={`popas-badge ${opasStatus === 'publie' ? 'popas-badge-active' : 'popas-badge-draft'}`}>
                {opasStatus === 'publie' ? 'Publié' : 'Brouillon'}
              </span>
            </div>
          </div>
          <div className="popas-summary-right">
            <div className="popas-totals">
              {calculatedTotals.map(d => (
                <div key={d.domain} className="popas-total-item">
                  <span className="popas-total-domain" style={{ background: d.color }}>{d.domain}</span>
                  <span className="popas-total-value">{d.hours}</span>
                </div>
              ))}
            </div>
            <div className="popas-summary-divider" />
            <div className="popas-summary-actions">
              <button className="popas-btn-outline" onClick={handleApercu}><Printer size={15} /> Aperçu</button>
              <button className="popas-btn-primary" onClick={handleValidate} disabled={prestationsList.length === 0}>
                <CheckCircle2 size={15} /> Valider & Publier
              </button>
              <div style={{ position: 'relative' }}>
                <button className="popas-btn-outline" onClick={() => setShowDropdown(!showDropdown)}>Actions ▾</button>
                {showDropdown && (
                  <div className="popas-mini-dropdown">
                  <button onClick={() => { handleApercu(); setShowDropdown(false); }}>Imprimer</button>
                  <button onClick={() => { handleClearAll(); setShowDropdown(false); }} style={{ color: '#ef4444' }}>Supprimer tout</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bouton Ajouter + Tableau */}
        <div className="popas-toolbar">
          <h3>Prestations planifiées ({prestationsList.length})</h3>
          <button className="popas-btn-primary" onClick={() => setShowCatalogModal(true)}>
            <Plus size={16} /> Ajouter du catalogue
          </button>
        </div>

        <div className="popas-table-wrap">
          <table className="popas-table">
            <thead>
              <tr>
                <th style={{ width: 70 }}>Code</th>
                <th>Prestation</th>
                <th style={{ width: 70 }}>Domaine</th>
                <th style={{ width: 60 }}>Nb.</th>
                <th style={{ width: 100 }}>Fréquence</th>
                <th style={{ width: 80 }}>Durée</th>
                <th style={{ width: 80 }}>Min/sem</th>
                <th style={{ width: 100 }}>Qualification</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {prestationsList.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="popas-empty">
                      <BookOpen size={32} />
                      <p>Aucune prestation. Cliquez sur "Ajouter du catalogue" pour commencer.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                prestationsList.map((p, i) => (
                  <tr key={i} className="popas-clickable-row" onClick={() => openDetail(p)}>
                    <td className="popas-cell-code">{p.code}</td>
                    <td className="popas-cell-name">{p.label}</td>
                    <td><span className="popas-domain-tag" style={{ background: dColor(p.domaine) }}>{p.domaine}</span></td>
                    <td className="popas-cell-center">{p.nb}×</td>
                    <td className="popas-cell-freq">{freqLabel(p.freq)}</td>
                    <td className="popas-cell-center">{p.dureeMin} min</td>
                    <td className="popas-cell-center" style={{ fontWeight: 700, color: dColor(p.domaine) }}>{Math.round(p.dureeMin * p.nb * freqMultiplier(p.freq))} min</td>
                    <td className="popas-cell-qual">{p.role}</td>
                    <td>
                      <button className="popas-btn-icon" onClick={e => { e.stopPropagation(); removePrestation(p.code); }} title="Supprimer">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Catalogue Modal */}
        <AnimatePresence>
          {showCatalogModal && (
            <motion.div
              className="popas-modal-overlay"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowCatalogModal(false)}
            >
              <motion.div
                className="popas-modal"
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                onClick={e => e.stopPropagation()}
              >
                <div className="popas-modal-header">
                  <h3>Catalogue OPAS</h3>
                  <button onClick={() => setShowCatalogModal(false)}><X size={22} /></button>
                </div>
                <div className="popas-modal-search">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Code ou mot-clé..."
                    value={catalogSearch}
                    onChange={e => setCatalogSearch(e.target.value)}
                  />
                </div>
                <div className="popas-modal-list">
                  {(() => {
                    const filtered = OPAS_CATALOG.filter(item =>
                      item.code.includes(catalogSearch) ||
                      item.label.toLowerCase().includes(catalogSearch.toLowerCase())
                    );
                    const groupes = [...new Set(filtered.map(i => i.groupe))];
                    return groupes.map(groupe => {
                      const items = filtered.filter(i => i.groupe === groupe);
                      return (
                        <div key={groupe} className="popas-catalog-group">
                          <div className="popas-catalog-group-header">{groupe} ({items.length})</div>
                          {items.map(item => (
                            <div key={item.code} className="popas-catalog-item">
                              <div className="popas-catalog-main">
                                <span className="popas-catalog-code">{item.code}</span>
                                <div className="popas-catalog-info">
                                  <strong>{item.label}</strong>
                                  <span>{item.dureeMin} min · {item.role}</span>
                                </div>
                                <span className="popas-domain-tag" style={{ background: dColor(item.domaine) }}>{item.domaine}</span>
                              </div>
                              <button className="popas-btn-primary popas-btn-sm" onClick={() => addPrestation(item)}>
                                <Plus size={14} /> Ajouter
                              </button>
                            </div>
                          ))}
                        </div>
                      );
                    });
                  })()}
                  {OPAS_CATALOG.filter(item =>
                    item.code.includes(catalogSearch) ||
                    item.label.toLowerCase().includes(catalogSearch.toLowerCase())
                  ).length === 0 && (
                    <div className="popas-empty">Aucun résultat</div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Detail Modal */}
        <AnimatePresence>
          {showDetailModal && selectedPrestation && (
            <motion.div
              className="popas-modal-overlay"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowDetailModal(false)}
            >
              <motion.div
                className="popas-modal popas-detail-modal"
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                onClick={e => e.stopPropagation()}
              >
                <div className="popas-modal-header">
                  <div>
                    <h3>{selectedPrestation.code} — {selectedPrestation.label}</h3>
                    <span className="popas-domain-tag" style={{ background: dColor(selectedPrestation.domaine), marginTop: 4, display: 'inline-block' }}>{selectedPrestation.domaine}</span>
                  </div>
                  <button onClick={() => setShowDetailModal(false)}><X size={22} /></button>
                </div>

                <div className="popas-detail-body">
                  <div className="popas-detail-grid">
                    <div className="popas-detail-field">
                      <label>Nombre de passages par jour</label>
                      <input type="number" min={1} value={selectedPrestation.nb}
                        onChange={e => setSelectedPrestation(prev => prev ? { ...prev, nb: Math.max(1, parseInt(e.target.value) || 1) } : null)} />
                    </div>
                    <div className="popas-detail-field">
                      <label>Fréquence</label>
                      <select value={selectedPrestation.freq}
                        onChange={e => setSelectedPrestation(prev => prev ? { ...prev, freq: e.target.value } : null)}>
                        <optgroup label="Par jour">
                          <option value="1j">1× / jour</option>
                          <option value="2j">2× / jour</option>
                          <option value="3j">3× / jour</option>
                          <option value="4j">4× / jour</option>
                          <option value="5j">5× / jour</option>
                        </optgroup>
                        <optgroup label="Par semaine">
                          <option value="1s">1× / semaine</option>
                          <option value="2s">2× / semaine</option>
                          <option value="3s">3× / semaine</option>
                          <option value="4s">4× / semaine</option>
                          <option value="5s">5× / semaine</option>
                          <option value="6s">6× / semaine</option>
                          <option value="7s">7× / semaine</option>
                        </optgroup>
                        <optgroup label="Autre">
                          <option value="m">1× / mois</option>
                          <option value="u">Unique</option>
                        </optgroup>
                      </select>
                    </div>
                    <div className="popas-detail-field">
                      <label>Durée (minutes)</label>
                      <input type="number" min={1} value={selectedPrestation.dureeMin}
                        onChange={e => setSelectedPrestation(prev => prev ? { ...prev, dureeMin: Math.max(1, parseInt(e.target.value) || 1) } : null)} />
                    </div>
                    <div className="popas-detail-field">
                      <label>Heure de début</label>
                      <input type="time" value={selectedPrestation.heureDebut}
                        onChange={e => setSelectedPrestation(prev => prev ? { ...prev, heureDebut: e.target.value } : null)} />
                    </div>
                    <div className="popas-detail-field">
                      <label>Qualification minimale</label>
                      <select value={selectedPrestation.role}
                        onChange={e => setSelectedPrestation(prev => prev ? { ...prev, role: e.target.value } : null)}>
                        <option value="ASOI">ASOI — Aide soignant</option>
                        <option value="ASSC">ASSC — Assistant en soins</option>
                        <option value="INF">INF — Infirmier</option>
                        <option value="INF_PSY">INF_PSY — Infirmier psy</option>
                        <option value="AF">AF — Aide familiale</option>
                        <option value="AD">AD — Aide domestique</option>
                      </select>
                    </div>
                  </div>

                  <div className="popas-detail-field popas-detail-full">
                    <label>Jours de la semaine</label>
                    <div className="popas-jours-grid">
                      {['lu', 'ma', 'me', 'je', 've', 'sa', 'di'].map(j => (
                        <button key={j}
                          className={`popas-jour-btn ${selectedPrestation.jours.includes(j) ? 'active' : ''}`}
                          onClick={() => setSelectedPrestation(prev => {
                            if (!prev) return null;
                            const jours = prev.jours.includes(j)
                              ? prev.jours.filter(x => x !== j)
                              : [...prev.jours, j];
                            return { ...prev, jours };
                          })}
                        >
                          {j === 'lu' ? 'Lun' : j === 'ma' ? 'Mar' : j === 'me' ? 'Mer' : j === 'je' ? 'Jeu' : j === 've' ? 'Ven' : j === 'sa' ? 'Sam' : 'Dim'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="popas-detail-field popas-detail-full">
                    <label>Commentaire / Note interne</label>
                    <textarea rows={3} value={selectedPrestation.commentaire}
                      onChange={e => setSelectedPrestation(prev => prev ? { ...prev, commentaire: e.target.value } : null)}
                      placeholder="Ex: Alterner bras gauche/droit pour la TA..." />
                  </div>

                  <div className="popas-detail-recap">
                    <Calendar size={16} />
                    <span>
                      {selectedPrestation.nb}× · {selectedPrestation.dureeMin} min · {freqLabel(selectedPrestation.freq)} · Total: {Math.round(selectedPrestation.nb * selectedPrestation.dureeMin * freqMultiplier(selectedPrestation.freq))} min/sem
                    </span>
                  </div>
                </div>

                <div className="popas-modal-footer">
                  <button className="popas-btn-outline" onClick={() => { removePrestation(selectedPrestation.code); setShowDetailModal(false); }}>
                    <Trash2 size={15} /> Supprimer
                  </button>
                  <button className="popas-btn-primary" onClick={saveDetail}>
                    <CheckCircle2 size={15} /> Enregistrer
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  /* ── EMPTY TABS (placeholder) ─────── */
  function renderPlaceholder(title: string) {
    return (
      <div className="popas-placeholder">
        <Info size={40} />
        <h3>{title}</h3>
        <p>Cette section sera disponible prochainement.</p>
      </div>
    );
  }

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

  /* ── MAIN ─────────────────────────── */
  const content = selectedPatient ? (
    <div className="popas-detail">
      {showToast && (
        <motion.div className="popas-toast" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>
          <CheckCircle2 size={16} /> {showToast}
        </motion.div>
      )}
      {renderPatientHeader()}
      <div className="popas-tabs-bar">
        {[
          { key: 'prestations', label: 'Prestations', icon: BookOpen },
          ...TABS,
        ].map(tab => (
          <button
            key={tab.key}
            className={`popas-tab ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            <tab.icon size={16} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
      <div className="popas-tab-content">
        {activeTab === 'prestations' && renderPrestations()}
        {activeTab === 'mandat-soins' && renderPlaceholder('Mandat de soins')}
        {activeTab === 'evaluations' && renderPlaceholder('Évaluations')}
        {activeTab === 'plan-soins' && renderPlaceholder('Plan de soins')}
        {activeTab === 'diagnostic' && renderDiagnostic()}
        {activeTab === 'objectifs' && renderPlaceholder('Objectifs de traitement')}
        {activeTab === 'mandats' && renderPlaceholder('Mandats')}
        {activeTab === 'facturation' && renderPlaceholder('Facturation')}
      </div>
    </div>
  ) : (
    renderGlobalHub()
  );

  return (
    <div className="popas-page">
      {content}

      {/* ── Print Preview (OPAS Prescription) ── */}
      {showPrintPreview && selectedPatient && (
        <div className="opas-print-page">
          <h1 className="opas-print-title">Prescription médicale pour les soins à domicile<br/>conformément à l'OPAS (art. 7)</h1>

          <div className="opas-print-header">
            <div className="opas-print-provider">
              <strong>Fournisseur</strong><br/>
              Soins et Accompagnement 24<br/>
              Rue de l'Envers 19<br/>
              2605 Sonceboz-Sombeval<br/>
              +41 79 952 41 22<br/>
              Infos@soins-accompagnement24.ch<br/>
              RCC/GLN : A907532 / 7601001994546<br/>
              Autres prestataires
            </div>
            <div className="opas-print-meta">
              Patient: <strong>{selectedPatient.name}</strong><br/>
              {selectedPatient.address || ''}<br/>
              ID Patient: {selectedPatient.id?.slice(0,8) || '-'}<br/>
              Sexe: {selectedPatient.gender === 'homme' ? 'M.' : selectedPatient.gender === 'femme' ? 'Mme' : '-'}<br/>
              Né(e) le: {selectedPatient.dob || '-'}<br/>
              AVS: {selectedPatient.avs || '-'}<br/>
              No Pat.: {selectedPatient.avs?.replace(/\./g,'')?.slice(0,8) || '-'}
            </div>
          </div>

          <div className="opas-print-grid">
            <div className="opas-print-grid-item"><strong>Validité</strong>01.05.2026 — 31.07.2026</div>
            <div className="opas-print-grid-item"><strong>Type de loi</strong>LAMal — SLD soins de longue durée</div>
            <div className="opas-print-grid-item"><strong>Motif du traitement</strong>Maladie</div>
            <div className="opas-print-grid-item"><strong>Assurance</strong>À compléter</div>
            <div className="opas-print-grid-item"><strong>Prescripteur</strong>—</div>
            <div className="opas-print-grid-item"><strong>GLN prescripteur</strong>—</div>
            <div className="opas-print-grid-item"><strong>Réévaluation du</strong>—</div>
            <div className="opas-print-grid-item"><strong>Carte d'assurance</strong>—</div>
          </div>

          <div className="opas-print-comments">
            <strong>Commentaires / diagnostic</strong><br/>
            {selectedPatient.notes || '—'}
          </div>

          <table className="opas-print-summary">
            <thead>
              <tr><th className="left">Prestations de soins — Résumé</th><th>Quantité (min)</th><th>Quantité (heures)</th></tr>
            </thead>
            <tbody>
              {(['A','B','C'] as const).map(dom => {
                const mins = prestationsList.filter(p => p.domaine === dom).reduce((s,p) => s + Math.round(p.dureeMin * p.nb * freqMultiplier(p.freq)), 0);
                const h = Math.floor(mins/60), m = mins%60;
                const labels: Record<string,string> = {A:'A. Évaluation, conseils et coordination',B:'B. Examens et traitements',C:'C. Soins de base'};
                return mins > 0 ? <tr key={dom}><td className="left">{labels[dom]}</td><td>{mins.toLocaleString()}</td><td>{h}:{m.toString().padStart(2,'0')}</td></tr> : null;
              })}
              {(() => {
                const total = prestationsList.reduce((s,p) => s + Math.round(p.dureeMin * p.nb * freqMultiplier(p.freq)), 0);
                const h = Math.floor(total/60), m = total%60;
                return <tr><td className="left"><strong>Total</strong></td><td><strong>{total.toLocaleString()}</strong></td><td><strong>{h}:{m.toString().padStart(2,'0')}</strong></td></tr>;
              })()}
            </tbody>
          </table>

          <div className="opas-print-legend">
            Légende: Qui: S = prestation du SAD. Educ.: Prestation incluant l'entraînement. Nb: Nombre par unité de temps. Fréq.: 2j-7j = jours/semaine, s = hebdomadaire, m = mensuel, u = unique.
          </div>

          <table className="opas-print-prestations">
            <thead>
              <tr><th>ID</th><th>Prestation</th><th>Qui</th><th>Educ.</th><th>Nb.</th><th>Fréq.</th><th>Dur. (min)</th><th className="domain">Dom.</th><th>Commentaire</th></tr>
            </thead>
            <tbody>
              {prestationsList.map((p, i) => (
                <tr key={i}>
                  <td className="code">{p.code}</td>
                  <td>{p.label}</td>
                  <td style={{textAlign:'center'}}>S</td>
                  <td style={{textAlign:'center'}}>—</td>
                  <td style={{textAlign:'center'}}>{p.nb}</td>
                  <td style={{textAlign:'center'}}>{p.freq}</td>
                  <td style={{textAlign:'center'}}>{p.dureeMin}</td>
                  <td className="domain">{p.domaine === 'C' ? 'c' : p.domaine === 'B' ? 'b' : 'a'}</td>
                  <td>{p.commentaire || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <table className="opas-print-planning">
            <thead>
              <tr><th className="left">Résumé de la planification</th><th>A.</th><th>B.</th><th>C.</th><th>Total</th></tr>
            </thead>
            <tbody>
              {(() => {
                const calc = (filtre: (p:PrestationItem)=>boolean) => {
                  const a = prestationsList.filter(p=>p.domaine==='A'&&filtre(p)).reduce((s,p)=>s+Math.round(p.dureeMin*p.nb*freqMultiplier(p.freq)),0);
                  const b = prestationsList.filter(p=>p.domaine==='B'&&filtre(p)).reduce((s,p)=>s+Math.round(p.dureeMin*p.nb*freqMultiplier(p.freq)),0);
                  const c = prestationsList.filter(p=>p.domaine==='C'&&filtre(p)).reduce((s,p)=>s+Math.round(p.dureeMin*p.nb*freqMultiplier(p.freq)),0);
                  return {a,b,c,total:a+b+c};
                };
                const journalier = calc(p => p.freq.endsWith('j'));
                const hebdo = calc(() => true);
                const mensuel = calc(() => true);
                const total = calc(() => true);
                return <>
                  <tr><td className="left">— par jour</td><td>{journalier.a}</td><td>{journalier.b}</td><td>{journalier.c}</td><td>{journalier.total}</td></tr>
                  <tr><td className="left">— par semaine</td><td>{hebdo.a}</td><td>{hebdo.b}</td><td>{hebdo.c}</td><td>{hebdo.total}</td></tr>
                  <tr><td className="left">— par mois (×4.33)</td><td>{Math.round(mensuel.a*4.33)}</td><td>{Math.round(mensuel.b*4.33)}</td><td>{Math.round(mensuel.c*4.33)}</td><td>{Math.round(mensuel.total*4.33)}</td></tr>
                  <tr><td className="left"><strong>Sur toute la période</strong></td><td><strong>{total.a}</strong></td><td><strong>{total.b}</strong></td><td><strong>{total.c}</strong></td><td><strong>{total.total}</strong></td></tr>
                </>;
              })()}
            </tbody>
          </table>

          <div className="opas-print-signatures">
            <div className="opas-print-sig-block">
              <strong>Médecin</strong>
              <div className="line"></div>
              Lieu, date / signature / cachet
              <div style={{marginTop:8,fontSize:'7pt'}}>Veuillez retourner ce document signé au fournisseur de soins (Infos@soins-accompagnement24.ch).</div>
            </div>
            <div className="opas-print-sig-block">
              <strong>Fournisseur de prestations / référent</strong>
              <div className="line"></div>
              Lieu, date / signature / cachet
            </div>
          </div>

          <div className="opas-print-footer">
            Conformément à la convention administrative AOS, en l'absence de contestation de l'ordonnance par l'assurance dans un délai de 15 jours ouvrés à compter de sa réception, l'obligation d'allouer les prestations s'applique.
          </div>
        </div>
      )}
    </div>
  );
}

