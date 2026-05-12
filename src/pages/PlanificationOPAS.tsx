import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Search, Plus, User, FileText, Calendar, CheckCircle2,
  X, Printer, Trash2, Stethoscope, Heart, BarChart4,
  Activity, MoreVertical, Edit3, Filter, ClipboardList,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { OPAS_CATALOG } from '../constants/opasCatalog';
import { usePatientSearch } from '../hooks/usePatientSearch';
import * as nursingDiagService from '../services/nursingDiagnosticService';
import type { NursingDiagnostic, PatientNursingDiagnostic } from '../types';
import './PlanificationOPAS.css';

const TABS = [
  { key: 'mandat-soins', label: 'Mandat de soins', icon: FileText },
  { key: 'evaluations', label: 'Évaluations', icon: BarChart4 },
  { key: 'plan-soins', label: 'Plan de soins', icon: Heart },
  { key: 'diagnostic', label: 'Diagnostic', icon: Stethoscope },
  { key: 'objectifs', label: 'Objectifs', icon: CheckCircle2 },
  { key: 'mandats', label: 'Mandats', icon: FileText },
];

const domainColorMap: Record<string, string> = { A: '#8b5cf6', B: '#0ea5e9', C: '#10b981', PSY: '#ec4899', N: '#f97316' };
function dColor(d: string) { return domainColorMap[d] || '#94a3b8'; }

interface PrestationItem {
  code: string;
  label: string;
  domaine: string;
  nb: number;
  freq: string;
  duree: number;
  qualification: string;
  isCustomPlanning: boolean;
  customDays: number[];
  recurrenceDays: number;
  startDate: string;
  endDate: string;
}

export default function PlanificationOPAS() {
  const { filteredPatients, searchQuery, setSearchQuery, loading } = usePatientSearch();
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('mandat-soins');
  const [prestationsList, setPrestationsList] = useState<PrestationItem[]>([]);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [showPlanningModal, setShowPlanningModal] = useState(false);
  const [selectedPrestation, setSelectedPrestation] = useState<PrestationItem | null>(null);
  const [showToast, setShowToast] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Mandate Metadata
  const [mandateStart, setMandateStart] = useState('2026-05-12');
  const [mandateEnd, setMandateEnd] = useState('2026-05-31');
  const [evalType, setEvalType] = useState('NONE');

  const calculatedTotals = useMemo(() => {
    const domains = ['A', 'B', 'C', 'N', 'PSY'];
    return domains.map(dom => {
      const minutes = prestationsList
        .filter(p => p.domaine === dom)
        .reduce((sum, p) => {
          let multiplier = 7;
          if (p.freq === 'u - unique') multiplier = 1;
          else if (p.freq === '7 jours sur 7') multiplier = 7;
          if (p.isCustomPlanning) multiplier = p.customDays.length;
          return sum + (p.nb * p.duree * multiplier);
        }, 0);
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      return { domain: dom, hours: `${h}h${m.toString().padStart(2, '0')}`, color: dColor(dom) };
    });
  }, [prestationsList]);

  function addPrestation(item: any) {
    if (prestationsList.find(p => p.code === item.code)) return;
    setPrestationsList(prev => [...prev, {
      code: item.code, label: item.label, domaine: item.domaine, nb: 1, freq: 'u - unique',
      duree: item.dureeMin || 0, qualification: item.role || 'INF', isCustomPlanning: false,
      customDays: [1,2,3,4,5,6,0], recurrenceDays: 1, startDate: mandateStart, endDate: mandateEnd
    }]);
    setShowToast(`Ajouté: ${item.code}`);
    setTimeout(() => setShowToast(null), 2000);
  }

  const workspace = (
    <div className={`opas-workspace-container ${isSidebarCollapsed ? 'collapsed' : ''}`}>
      <aside className="opas-side-catalog">
        <div className="opas-catalog-header">
           <h3>Catalogue</h3>
           <button className="v7-icon-btn" onClick={() => setIsSidebarCollapsed(true)}><ChevronLeft size={18}/></button>
        </div>
        <div className="catalog-search-area">
          <div className="opas-search-input-v7"><Search size={16}/><input placeholder="Chercher..." value={catalogSearch} onChange={e => setCatalogSearch(e.target.value)} /></div>
        </div>
        <div className="catalog-list-v7">
          {['Psychiatrie', '1. Hygiène et confort', '2. Respiration', '3. Alimentation/diètes', '4. Élimination', '5. Mobilisation', '6. Thérapies sur prescription', '7. Pansements et matériel', '8. Mesures diagnostiques', '9. Clarification, Coordination', '10. Instruction, prévention, conseils', '11. Ménage'].map(group => {
            const items = OPAS_CATALOG.filter(it => it.groupe === group && (it.code.includes(catalogSearch) || it.label.toLowerCase().includes(catalogSearch.toLowerCase())));
            if (items.length === 0) return null;
            return (
              <div key={group} className="catalog-group-v7">
                <div className="catalog-group-title">{group}</div>
                {items.map(it => (
                  <div key={it.code} className="catalog-item-v7-clone" onClick={() => addPrestation(it)}>
                    <div className="catalog-item-text"><span className="catalog-item-code">{it.code}</span><span className="catalog-item-label">{it.label}</span></div>
                    <button className="catalog-add-btn"><Plus size={14}/></button>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </aside>

      {isSidebarCollapsed && (
        <button className="v7-sidebar-expand-btn" onClick={() => setIsSidebarCollapsed(false)}><ChevronRight size={20}/></button>
      )}

      <main className="opas-main-workstation">
        <div className="opas-patient-summary-header">
           <div className="opsh-left">
              <button className="opas-back-link" onClick={() => setSelectedPatient(null)}><ChevronLeft size={20}/></button>
              <div className="opsh-avatar"><User size={22}/></div>
              <div className="opsh-info"><h1>{selectedPatient?.name}</h1><span>{selectedPatient?.dob}</span></div>
           </div>
           <div className="opsh-stats">
              {calculatedTotals.map(t => (
                <div key={t.domain} className="opsh-stat-pill" style={{'--domain-color': t.color} as any}>
                  <span className="opsh-stat-label">{t.domain}</span><span className="opsh-stat-value">{t.hours}</span>
                </div>
              ))}
              <div className="opsh-divider"/>
              <button className="opas-btn-validate" onClick={() => setShowToast('Enregistré')}><CheckCircle2 size={16}/> Enregistrer</button>
           </div>
        </div>

        <div className="opas-workstation-tabs">
          {TABS.map(t => (
            <button key={t.key} className={`opas-tab-btn ${activeTab === t.key ? 'active' : ''}`} onClick={() => setActiveTab(t.key)}>
              <t.icon size={14}/> {t.label}
            </button>
          ))}
        </div>

        <div className="opas-content-scroller">
           <div className="v7-compact-meta">
              <div className="v7-radio-group-compact">
                 {['NONE','FIRST','RE_EVAL'].map(type => (
                    <label key={type} className="v7-compact-radio">
                       <input type="radio" checked={evalType === type} onChange={() => setEvalType(type)} />
                       <span>{type === 'NONE' ? 'Sans évaluation' : type === 'FIRST' ? 'Première éval.' : 'Réévaluation'}</span>
                    </label>
                 ))}
              </div>
              <div className="v7-meta-inputs-compact">
                 <input type="date" value={mandateStart} onChange={e => setMandateStart(e.target.value)} />
                 <input placeholder="Autres fournisseurs..." className="v7-mini-text-input" />
              </div>
           </div>

           <div className="v7-table-wrapper-responsive">
              <table className="v7-domo-table compact">
                 <thead>
                    <tr>
                       <th style={{ width: 60 }}>UID</th>
                       <th>Prestation</th>
                       <th style={{ width: 40, textAlign: 'center' }}>Typ.</th>
                       <th style={{ width: 50, textAlign: 'center' }}>Nb.</th>
                       <th style={{ width: 110 }}>Fréq.</th>
                       <th style={{ width: 40, textAlign: 'center' }}>Pl.</th>
                       <th style={{ width: 60, textAlign: 'center' }}>Dur.</th>
                       <th style={{ width: 140 }}>Qualification</th>
                       <th style={{ width: 30 }}></th>
                    </tr>
                 </thead>
                 <tbody>
                    {prestationsList.length === 0 ? <tr><td colSpan={9} className="v7-empty-table">Ajouter des prestations</td></tr> :
                      prestationsList.map(p => (
                        <tr key={p.code}>
                           <td className="v7-uid-small">{p.code}</td>
                           <td className="v7-label-cell-compact">
                              <strong>{p.label}</strong>
                              <span>{p.startDate} - {p.endDate}</span>
                           </td>
                           <td style={{ textAlign: 'center' }}><span className="v7-type-pill" style={{background: dColor(p.domaine)}}>{p.domaine}</span></td>
                           <td style={{ textAlign: 'center' }}><input type="number" className="v7-tiny-input" value={p.nb} onChange={e => setPrestationsList(prev => prev.map(it => it.code === p.code ? {...it, nb: parseInt(e.target.value) || 1} : it))} /></td>
                           <td>
                              <select className="v7-tiny-select" value={p.freq} onChange={e => setPrestationsList(prev => prev.map(it => it.code === p.code ? {...it, freq: e.target.value} : it))}>
                                 <option>u - unique</option>
                                 <option>7 jours sur 7</option>
                              </select>
                           </td>
                           <td style={{ textAlign: 'center' }}>
                              <button className={`v7-mini-plan-btn ${p.isCustomPlanning ? 'active' : ''}`} onClick={() => { setSelectedPrestation(p); setShowPlanningModal(true); }}>
                                 <Calendar size={14}/>
                              </button>
                           </td>
                           <td style={{ textAlign: 'center' }}>
                              <input type="number" className="v7-tiny-input" value={p.duree} onChange={e => setPrestationsList(prev => prev.map(it => it.code === p.code ? {...it, duree: parseInt(e.target.value) || 0} : it))} />
                           </td>
                           <td>
                              <select className="v7-tiny-select" value={p.qualification} onChange={e => setPrestationsList(prev => prev.map(it => it.code === p.code ? {...it, qualification: e.target.value} : it))}>
                                 <option value="INF">INF - Infirmier</option>
                                 <option value="ASSC">ASSC - Assistant</option>
                                 <option value="ASOI">ASOI - Aide-soig.</option>
                              </select>
                           </td>
                           <td><button className="v7-btn-trash-mini" onClick={() => setPrestationsList(prev => prev.filter(it => it.code !== p.code))}><Trash2 size={14}/></button></td>
                        </tr>
                      ))
                    }
                 </tbody>
              </table>
           </div>
        </div>
      </main>
      {showToast && <div className="v7-toast-mini">{showToast}</div>}
    </div>
  );

  return <div className="cf-opas-unified-view">{selectedPatient ? workspace : (
    <div className="popas-patients-view">
      <div className="popas-hub-header"><div className="opas-search-input-v7" style={{width:'100%',maxWidth:400}}><Search size={18}/><input placeholder="Rechercher patient..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}/></div></div>
      <div className="popas-patient-list">{filteredPatients.map(p => (<div key={p.id} className="popas-patient-row" onClick={() => setSelectedPatient(p)}><User size={18}/><strong>{p.name}</strong><span>{p.dob}</span></div>))}</div>
    </div>
  )}</div>;
}
