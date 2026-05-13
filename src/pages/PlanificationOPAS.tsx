import React, { useState, useMemo } from 'react';
import {
  Search, Plus, User, FileText, Calendar, CheckCircle2,
  Trash2, ChevronLeft, ChevronRight, Info, Save, ClipboardList,
  X, Filter, MoreHorizontal, Printer, LogOut, ChevronDown, Clock, 
  ChevronUp, Settings, HelpCircle, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { OPAS_CATALOG } from '../constants/opasCatalog';
import { usePatientSearch } from '../hooks/usePatientSearch';
import './PlanificationOPAS.css';

const DOMAINS = ['A', 'B', 'C', 'N', 'PSY', 'UN'];
const domColors: Record<string, string> = { 
  A: '#8B5CF6', B: '#06B6D4', C: '#1E3A8A', PSY: '#EC4899', N: '#94A3B8', UN: '#6B7280'
};

interface Prestation {
  code: string;
  label: string;
  domaine: string;
  nb: number;
  freq: string;
  duree: number;
  qualification: string;
  start: string;
  end: string;
  instructions?: string;
  commentaire?: string;
  planification?: any;
}

export default function PlanificationOPAS() {
  const { filteredPatients, searchQuery, setSearchQuery } = usePatientSearch();
  const [patient, setPatient] = useState<any>(null);
  const [list, setList] = useState<Prestation[]>([]);
  const [catSearch, setCatSearch] = useState('');
  const [detailedPlan, setDetailedPlan] = useState(true);
  const [selectedP, setSelectedP] = useState<Prestation | null>(null);
  const [showPlanModal, setShowPlanModal] = useState(false);

  const [mStart, setMStart] = useState('01.01.2025');
  const [mEnd, setMEnd] = useState('30.06.2025');
  const [evalType, setEvalType] = useState('RE');
  const [diagnostic, setDiagnostic] = useState('');

  // Stats Logic
  const stats = useMemo(() => {
    const weekly = { A: 0, B: 0, C: 0, PSY: 0 };
    list.forEach(p => {
      let m = 7; 
      if (p.freq.startsWith('s')) m = 1;
      if (p.freq.startsWith('m')) m = 0.25; 
      if (p.freq.startsWith('u')) m = 0;
      if (p.freq === 'Lu, Me, Ve') m = 3;
      const wMin = p.nb * p.duree * m;
      if (p.domaine === 'A') weekly.A += wMin;
      if (p.domaine === 'B') weekly.B += wMin;
      if (p.domaine === 'C') weekly.C += wMin;
    });
    return weekly;
  }, [list]);

  const add = (it: any) => {
    if (list.find(p => p.code === it.code)) return;
    setList([...list, {
      code: it.code, label: it.label, domaine: it.domaine || 'B', nb: 1, freq: it.freqDefault || '7j - 7 jours par semaine',
      duree: it.dureeMin || 15, qualification: it.role === 'INF' ? 'INF - Infirmier' : 'ASOI - Aide soig...',
      start: mStart, end: mEnd, instructions: '', commentaire: ''
    }]);
  };

  const updateSelected = (key: string, val: any) => {
    if (!selectedP) return;
    const updated = { ...selectedP, [key]: val };
    setSelectedP(updated);
    setList(list.map(p => p.code === selectedP.code ? updated : p));
  };

  const workspace = (
    <div className="opas-v11-root">
      <div className="main-content-v11 no-print">
        <header className="top-header-v11">
          <div className="title-area-v11 flex items-center gap-4">
            <button className="p-2 hover:bg-gray-100 rounded-full" onClick={() => setPatient(null)}><ChevronLeft/></button>
            <h1 className="text-xl font-bold">Liste des prestations <span className="badge-actif">Actif</span></h1>
          </div>
          <div className="top-actions-v11">
            <button className="btn-domo-ghost" onClick={() => window.print()}><Printer size={16}/> Imprimer le mandat</button>
            <button className="btn-purple-v11">Publier</button>
          </div>
        </header>

        <div className="meta-grid-v11">
          <div className="meta-block">
             <div className="input-row-v11 grid grid-cols-2 gap-4">
               <div className="field-v11"><label>Début des prestations *</label><input type="text" value={mStart} onChange={e=>setMStart(e.target.value)} /></div>
               <div className="field-v11"><label>Fin des prestations *</label><input type="text" value={mEnd} onChange={e=>setMEnd(e.target.value)} /></div>
             </div>
             <div className="radio-group-v11 mt-4">
               <label className={`radio-item-v11 ${evalType==='RE'?'active':''}`}><input type="radio" checked={evalType==='RE'} onChange={()=>setEvalType('RE')}/><span>Réévaluation</span></label>
               <label className={`radio-item-v11 ${evalType==='NONE'?'active':''}`}><input type="radio" checked={evalType==='NONE'} onChange={()=>setEvalType('NONE')}/><span>Sans évaluation</span></label>
             </div>
          </div>
          <div className="meta-block">
             <div className="field-v11"><label>Commentaires / Diagnostic Infirmier</label><textarea className="h-24" value={diagnostic} onChange={e=>setDiagnostic(e.target.value)} placeholder="Saisissez vos notes..."/></div>
          </div>
        </div>

        <div className="stats-bar-v11">
          <h2 className="text-xl font-black">Résumé hebdomadaire</h2>
          <div className="stats-row-v11">
             {['A','B','C'].map(d => (
               <div key={d} className="stat-item-v11">
                 <strong style={{color: domColors[d]}}>{d}: {(stats as any)[d]} min</strong>
                 <span>| {Math.floor((stats as any)[d]/60)}:{(stats as any)[d]%60} h</span>
               </div>
             ))}
          </div>
          <button className="btn-purple-v11 flex items-center gap-2"><Plus size={16}/> Ajouter</button>
        </div>

        <table className="domo-table-v11 mt-6">
          <thead>
            <tr>
              <th width="80">UID</th>
              <th>Prestation</th>
              <th width="60" className="text-center">Taper</th>
              <th width="60">Nb.</th>
              <th width="150">Fréq.</th>
              <th width="60" className="text-center">Planif.</th>
              <th width="80">Durée</th>
              <th width="180">Qualification</th>
            </tr>
          </thead>
          <tbody>
            {list.map(p => (
              <tr key={p.code} className={`cursor-pointer hover:bg-gray-50 ${selectedP?.code === p.code ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`} onClick={() => setSelectedP(p)}>
                <td className="uid-cell-v11">{p.code}</td>
                <td><div className="font-bold">{p.label}</div><div className="text-[10px] text-gray-400">{p.start} - {p.end}</div></td>
                <td className="text-center font-bold" style={{color: domColors[p.domaine]}}>{p.domaine}</td>
                <td>{p.nb}</td>
                <td>{p.freq.split(' - ')[0]}</td>
                <td className="text-center" onClick={e=>{e.stopPropagation(); setShowPlanModal(true)}}>
                  <Calendar size={16} className="mx-auto text-indigo-600 hover:scale-110 transition-transform"/>
                </td>
                <td>{p.duree} min</td>
                <td className="text-xs">{p.qualification.split(' - ')[0]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* RIGHT SIDEBAR: MODIFIER LA PRESTATION */}
      <AnimatePresence>
        {selectedP && (
          <motion.aside 
            initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }}
            className="sidebar-edit-v11 no-print"
          >
            <div className="sidebar-header-v11">
               <h3 className="text-lg font-black">Modifier la prestation</h3>
               <button onClick={() => setSelectedP(null)} className="p-2 hover:bg-gray-100 rounded-full"><X/></button>
            </div>
            <div className="sidebar-scroll-v11 p-6 space-y-6">
               <div className="field-v11"><label>Catégorie / ID</label><div className="bg-gray-50 p-2 rounded text-xs font-bold text-gray-500">{selectedP.code} - {selectedP.label}</div></div>
               
               <div className="grid grid-cols-2 gap-4">
                  <div className="field-v11"><label>Taper</label>
                    <select className="select-v11" value={selectedP.domaine} onChange={e=>updateSelected('domaine', e.target.value)}>
                      {DOMAINS.map(d=><option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="field-v11"><label>Qualification min.</label>
                    <select className="select-v11" value={selectedP.qualification} onChange={e=>updateSelected('qualification', e.target.value)}>
                      {['INF - Infirmier','ASSC - Assistant santé','ASOI - Aide soig'].map(q=><option key={q}>{q}</option>)}
                    </select>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="field-v11"><label>Nb.</label><input type="number" value={selectedP.nb} onChange={e=>updateSelected('nb', parseInt(e.target.value)||1)}/></div>
                  <div className="field-v11"><label>Fréq.</label>
                    <select className="select-v11" value={selectedP.freq} onChange={e=>updateSelected('freq', e.target.value)}>
                      {['7j - 7 jours','s - chaque semaine','m - chaque mois','u - unique'].map(f=><option key={f}>{f}</option>)}
                    </select>
                  </div>
               </div>

               <div className="field-v11"><label>Durée (min)</label><input type="number" value={selectedP.duree} onChange={e=>updateSelected('duree', parseInt(e.target.value)||15)}/></div>

               <div className="field-v11"><label>Instructions (Consignes)</label><textarea className="h-32" value={selectedP.instructions} onChange={e=>updateSelected('instructions', e.target.value)} placeholder="Détails de l'intervention..."/></div>
               
               <div className="field-v11"><label>Commentaire / Justification</label><textarea className="h-24" value={selectedP.commentaire} onChange={e=>updateSelected('commentaire', e.target.value)} placeholder="Notes additionnelles..."/></div>
            </div>
            <div className="p-4 border-t flex justify-end gap-3 bg-gray-50">
               <button className="btn-domo-ghost" onClick={()=>setSelectedP(null)}>Fermer</button>
               <button className="btn-purple-v11" onClick={()=>setSelectedP(null)}>Enregistrer</button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* PLANNING MODAL */}
      <AnimatePresence>
        {showPlanModal && (
          <div className="modal-overlay-v11">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="modal-content-v11 w-[500px]">
               <div className="modal-header-v11 flex justify-between items-center p-4 border-b">
                 <h3 className="font-bold">Préférences de planification</h3>
                 <button onClick={()=>setShowPlanModal(false)}><X/></button>
               </div>
               <div className="p-6 space-y-4">
                  <div className="field-v11"><label>Récurrence</label><select className="select-v11 w-full"><option>Quotidienne</option><option>Hebdomadaire</option></select></div>
                  <div className="grid grid-cols-5 gap-2">
                    {['Matin','Midi','A-M','Soir','Nuit'].map(p=><button key={p} className="p-2 border rounded-lg text-[10px] font-bold hover:bg-indigo-50">{p}</button>)}
                  </div>
                  <button className="w-full p-3 border-2 border-dashed rounded-xl text-xs font-bold text-gray-400 flex items-center justify-center gap-2">
                    <Plus size={14}/> Ajouter une heure
                  </button>
               </div>
               <div className="p-4 border-t flex justify-end gap-3">
                 <button className="btn-domo-ghost" onClick={()=>setShowPlanModal(false)}>Annuler</button>
                 <button className="btn-purple-v11" onClick={()=>setShowPlanModal(false)}>Confirmer</button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CATALOG SIDEBAR */}
      <aside className={`sidebar-v11 no-print ${selectedP ? 'hidden' : ''}`}>
        <div className="sidebar-header-v11"><h3 className="text-lg font-black">Catalogue</h3></div>
        <div className="sidebar-search-v11"><input className="search-input-v11" placeholder="Filtrer les prestations..." value={catSearch} onChange={e => setCatSearch(e.target.value)} /></div>
        <div className="sidebar-content-v11 overflow-y-auto flex-1">
          {['Clarification, coordination :','Mesures diagnostiques :','Hygiène et confort :'].map(g => (
            <div key={g}>
              <label className="cat-group-label-v11">{g}</label>
              {OPAS_CATALOG.filter(it => it.groupe === g && (it.code.includes(catSearch) || it.label.toLowerCase().includes(catSearch.toLowerCase()))).map(it => (
                <div key={it.code} className="cat-item-v11" onClick={() => add(it)}>
                  <div className="cat-item-text-v11"><span>{it.code}</span> {it.label}</div>
                  <button className="btn-add-v11">+</button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </aside>
    </div>
  );

  return patient ? workspace : (
    <div className="max-w-4xl mx-auto py-24 text-center">
      <h1 className="text-4xl font-black mb-12">Planification OPAS</h1>
      <input className="w-full p-6 text-2xl border rounded-3xl mb-12 shadow-xl" placeholder="Rechercher patient..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
      <div className="grid grid-cols-2 gap-6">
        {filteredPatients.map(p => <div key={p.id} className="p-10 border-2 rounded-3xl cursor-pointer hover:border-indigo-600 hover:shadow-2xl transition-all" onClick={() => setPatient(p)}>
          <div className="text-2xl font-black">{p.name}</div>
          <div className="text-gray-400 mt-2">{p.dob}</div>
        </div>)}
      </div>
    </div>
  );
}
