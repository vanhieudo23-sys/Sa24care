import { useState, useMemo } from 'react';
import Layout from '../components/Layout';
import {
  Calculator, FileText, Download, TrendingUp, TrendingDown,
  Search, Lock, Unlock, CheckCircle2, AlertCircle, Calendar,
  ChevronLeft, ChevronRight, PieChart, BarChart3,
  Printer, Send, Ban, Eye, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import './Salaires.css';

interface FicheSalaire {
  id: number;
  nom: string;
  role: string;
  heuresPlanifiees: number;
  heuresRealisees: number;
  heuresTrajet: number;
  km: number;
  nbTickets: number;
  fraisFoyerJour: number;
  avancePatient: number;
  argentProche: number;
  allocationsFamiliales: number;
  autresFrais: number;
  heuresDimanchesFeries: number;
  prime: number;
  tauxHoraire: number;
  salaireMensuelFixe: number;
  typeRemuneration: 'mensuel' | 'horaire';
  heuresSup: number;
  modeHeuresSup: 'paye' | 'recup';
  status: 'draft' | 'validated' | 'paid';
  hiringDate: string;
  endDate?: string;
}

const MOCK_SALAIRES: FicheSalaire[] = [
  { id: 1, nom: 'Cécile Cattin', role: 'Infirmière Diplômée', heuresPlanifiees: 160, heuresRealisees: 168, heuresTrajet: 12.5, km: 245, nbTickets: 12, fraisFoyerJour: 45.00, avancePatient: 0, argentProche: 0, allocationsFamiliales: 250, autresFrais: 0, heuresDimanchesFeries: 12, prime: 350.00, tauxHoraire: 0, salaireMensuelFixe: 6800, typeRemuneration: 'mensuel', heuresSup: 5.5, modeHeuresSup: 'paye', status: 'validated', hiringDate: '2019-09-01' },
  { id: 2, nom: 'Bayo Fode', role: 'ASSC', heuresPlanifiees: 152, heuresRealisees: 148, heuresTrajet: 10, km: 180, nbTickets: 8, fraisFoyerJour: 0, avancePatient: 50, argentProche: 0, allocationsFamiliales: 500, autresFrais: 0, heuresDimanchesFeries: 8, prime: 200.00, tauxHoraire: 38.5, salaireMensuelFixe: 0, typeRemuneration: 'horaire', heuresSup: 0, modeHeuresSup: 'paye', status: 'validated', hiringDate: '2022-06-01' },
  { id: 3, nom: 'Tesnim Khlaf', role: 'Infirmière', heuresPlanifiees: 160, heuresRealisees: 155, heuresTrajet: 8, km: 120, nbTickets: 5, fraisFoyerJour: 0, avancePatient: 0, argentProche: 0, allocationsFamiliales: 250, autresFrais: 0, heuresDimanchesFeries: 4, prime: 150.00, tauxHoraire: 0, salaireMensuelFixe: 6200, typeRemuneration: 'mensuel', heuresSup: 2, modeHeuresSup: 'recup', status: 'draft', hiringDate: '2024-06-01' },
  { id: 4, nom: 'Emmanuela Joyce', role: 'Auxiliaire', heuresPlanifiees: 144, heuresRealisees: 144, heuresTrajet: 8, km: 150, nbTickets: 5, fraisFoyerJour: 30, avancePatient: 0, argentProche: 20, allocationsFamiliales: 250, autresFrais: 0, heuresDimanchesFeries: 6, prime: 150.00, tauxHoraire: 40.0, salaireMensuelFixe: 0, typeRemuneration: 'horaire', heuresSup: 0, modeHeuresSup: 'paye', status: 'paid', hiringDate: '2020-03-01' },
  { id: 5, nom: 'Sabine Amombo', role: 'Infirmière', heuresPlanifiees: 160, heuresRealisees: 162, heuresTrajet: 15, km: 210, nbTickets: 10, fraisFoyerJour: 0, avancePatient: 0, argentProche: 0, allocationsFamiliales: 0, autresFrais: 0, heuresDimanchesFeries: 10, prime: 450.00, tauxHoraire: 45.0, salaireMensuelFixe: 0, typeRemuneration: 'horaire', heuresSup: 0, modeHeuresSup: 'paye', status: 'draft', hiringDate: '2022-01-01' },
  { id: 6, nom: 'Apolline Lussiez', role: 'Aide-soignante', heuresPlanifiees: 128, heuresRealisees: 132, heuresTrajet: 6, km: 95, nbTickets: 4, fraisFoyerJour: 0, avancePatient: 0, argentProche: 0, allocationsFamiliales: 250, autresFrais: 0, heuresDimanchesFeries: 4, prime: 100.00, tauxHoraire: 37.0, salaireMensuelFixe: 0, typeRemuneration: 'horaire', heuresSup: 0, modeHeuresSup: 'paye', status: 'draft', hiringDate: '2021-06-01' },
];

const Salaires = ({ noLayout = false }: { noLayout?: boolean }) => {
  const [activeTab, setActiveTab] = useState('analytique');
  const [selectedMonth, setSelectedMonth] = useState('2026-05');
  const [searchQuery, setSearchQuery] = useState('');
  const [salaires, setSalaires] = useState<FicheSalaire[]>(MOCK_SALAIRES);
  const [locked, setLocked] = useState(false);
  const [editingCell, setEditingCell] = useState<{ id: number; field: keyof FicheSalaire } | null>(null);
  const [editValue, setEditValue] = useState('');

  const tabs = [
    { id: 'analytique', label: 'Analytique', icon: TrendingUp },
    { id: 'preparation', label: 'Préparation', icon: Calculator },
    { id: 'fiches', label: 'Fiches de Paie', icon: FileText },
    { id: 'historique', label: 'Historique', icon: Calendar },
  ];

  /* ---- Calculations ---- */
  const calculateBrut = (s: FicheSalaire): number => {
    const totalHours = (s.heuresRealisees || 0) + (s.heuresTrajet || 0);
    const baseRate = s.typeRemuneration === 'mensuel' ? 0 : (s.tauxHoraire || 0);
    const baseSalary = s.typeRemuneration === 'mensuel' ? (s.salaireMensuelFixe || 0) : baseRate * totalHours;
    
    // Bonus for Sunday/Holiday hours applies even to monthly salary if it's a variable part
    const bonusSunday = (s.heuresDimanchesFeries || 0) * (s.typeRemuneration === 'mensuel' ? ((s.salaireMensuelFixe || 0) / 168 * 0.25) : ((s.tauxHoraire || 0) * 0.25)); 
    
    const totalTickets = (s.nbTickets || 0) * 10;
    const totalExtras = (s.fraisFoyerJour || 0) + (s.avancePatient || 0) + (s.argentProche || 0) + (s.allocationsFamiliales || 0) + (s.autresFrais || 0);
    
    // Overtime calculation for monthly employees
    let overtimePay = 0;
    if (s.typeRemuneration === 'mensuel' && s.modeHeuresSup === 'paye') {
      overtimePay = (s.heuresSup || 0) * ((s.salaireMensuelFixe || 0) / 168 * 1.25);
    }

    return baseSalary + overtimePay + bonusSunday + (s.km || 0) * 0.70 + totalTickets + totalExtras + (s.prime || 0);
  };

  const calculateNet = (s: FicheSalaire): number => {
    const brut = calculateBrut(s);
    return brut * 0.85; // Approx 15% charges
  };

  const filteredSalaires = useMemo(() => {
    const monthStart = format(new Date(selectedMonth), 'yyyy-MM');
    
    return salaires.filter(s => {
      const hDate = s.hiringDate.substring(0, 7); // yyyy-MM
      const eDate = s.endDate ? s.endDate.substring(0, 7) : null;
      
      const matchesSearch = s.nom.toLowerCase().includes(searchQuery.toLowerCase());
      const isActive = hDate <= monthStart && (!eDate || eDate >= monthStart);
      
      return matchesSearch && isActive;
    });
  }, [salaires, searchQuery, selectedMonth]);

  const totals = useMemo(() => {
    return filteredSalaires.reduce((acc, s) => {
      const brut = calculateBrut(s);
      const net = calculateNet(s);
      return {
        brut: acc.brut + brut,
        net: acc.net + net,
        hours: acc.hours + (s.heuresRealisees || 0) + (s.heuresTrajet || 0) + (s.heuresSup || 0),
        km: acc.km + (s.km || 0)
      };
    }, { brut: 0, net: 0, hours: 0, km: 0 });
  }, [salaires, calculateBrut, calculateNet]);

  /* ---- Handlers ---- */
  const startEdit = (id: number, field: keyof FicheSalaire, val: any) => {
    if (locked) return;
    setEditingCell({ id, field });
    setEditValue(val.toString());
  };

  const saveEdit = () => {
    if (!editingCell) return;
    const val = parseFloat(editValue);
    if (!isNaN(val)) {
      setSalaires(prev => prev.map(s => s.id === editingCell.id ? { ...s, [editingCell.field]: val } : s));
    }
    setEditingCell(null);
  };

  const handlePrintAll = () => {
    window.print();
  };

  const handleExportPDF = (s: FicheSalaire) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('FICHE DE SALAIRE', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text(`Collaborateur : ${s.nom}`, 20, 40);
    doc.text(`Période : ${format(new Date(selectedMonth), 'MMMM yyyy', { locale: fr })}`, 20, 50);
    
    autoTable(doc, {
      startY: 60,
      head: [['Rubrique', 'Valeur']],
      body: [
        ['Heures Réalisées', s.heuresRealisees + ' h'],
        ['Heures Trajet', s.heuresTrajet + ' h'],
        ['Kilométrage', s.km + ' km'],
        ['Brut Total', calculateBrut(s).toFixed(2) + ' CHF'],
        ['Net à Payer', calculateNet(s).toFixed(2) + ' CHF'],
      ],
      theme: 'striped'
    });

    doc.save(`Fiche_Salaire_${s.nom.replace(/\s/g, '_')}_${selectedMonth}.pdf`);
  };

  /* ---- Renderers ---- */
  const renderAnalytique = () => (
    <div className="cf-sal-analytique">
      <div className="cf-sal-stats-grid">
        <div className="cf-sal-stat-card cf-glass-card">
          <span className="label">Masse Salariale Totale (Brut)</span>
          <div className="value">{totals.brut.toLocaleString('fr-CH')} <small>CHF</small></div>
          <div className="trend positive"><TrendingUp size={14} /> +2.4% vs mois dernier</div>
        </div>
        <div className="cf-sal-stat-card cf-glass-card">
          <span className="label">Total Heures Travaillées</span>
          <div className="value">{totals.hours.toFixed(1)} <small>h</small></div>
          <div className="trend negative"><TrendingDown size={14} /> -1.2% vs mois dernier</div>
        </div>
        <div className="cf-sal-stat-card cf-glass-card">
          <span className="label">Frais & Kilométrage</span>
          <div className="value">{(salaires.reduce((acc, s) => acc + (s.km || 0) * 0.7 + ((s.nbTickets || 0) * 10), 0)).toLocaleString('fr-CH')} <small>CHF</small></div>
        </div>
        <div className="cf-sal-stat-card cf-glass-card">
          <span className="label">Statut Validation</span>
          <div className="value">{salaires.filter(s => s.status !== 'draft').length} / {salaires.length}</div>
        </div>
      </div>

      <div className="cf-sal-charts-placeholder">
        <div className="cf-sal-chart-box">
          <div className="cf-card-header">
            <h3><PieChart size={18} /> Répartition par Qualification</h3>
          </div>
          <div className="cf-sal-chart-viz">
            <div className="cf-sal-chart-list">
              {[
                { label: 'Infirmiers', value: 45, color: '#3b82f6' },
                { label: 'ASSC', value: 30, color: '#60a5fa' },
                { label: 'Auxiliaires', value: 20, color: '#93c5fd' },
                { label: 'Admin', value: 5, color: '#bfdbfe' }
              ].map(item => (
                <div key={item.label} className="cf-sal-chart-item">
                  <div className="info">
                    <span>{item.label}</span>
                    <strong>{item.value}%</strong>
                  </div>
                  <div className="cf-sal-progress-bg">
                    <motion.div 
                      className="cf-sal-progress-bar" 
                      initial={{ width: 0 }}
                      animate={{ width: `${item.value}%` }}
                      style={{ background: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="cf-sal-chart-box">
          <div className="cf-card-header">
             <h3><TrendingUp size={18} /> Évolution Masse Salariale</h3>
          </div>
          <div className="placeholder-viz" style={{ height: '220px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderTop: '1px solid #f8fafc', marginTop: '1rem' }}>
            <BarChart3 size={48} color="#e2e8f0" />
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '1rem', fontWeight: 600 }}>Données consolidées sur les 6 derniers mois</p>
            <span style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>Moyenne mensuelle: 43'420 CHF</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPreparation = () => (
    <div className="cf-sal-prep">
      <div className="cf-sal-toolbar">
        <div className="cf-sal-month-picker">
          <button onClick={() => {
            const date = new Date(selectedMonth + '-01');
            date.setMonth(date.getMonth() - 1);
            setSelectedMonth(date.toISOString().slice(0, 7));
          }}><ChevronLeft size={16} /></button>
          <div className="cf-sal-period-info">
            <Calendar size={18} />
            <div className="cf-period-text">
              <strong>Période: 26 du mois préc. au 25 du mois en cours</strong>
              <small>Mois de calcul: {new Date(selectedMonth + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</small>
            </div>
          </div>
          <button onClick={() => {
            const date = new Date(selectedMonth + '-01');
            date.setMonth(date.getMonth() + 1);
            setSelectedMonth(date.toISOString().slice(0, 7));
          }}><ChevronRight size={16} /></button>
        </div>
        <div className="cf-sal-actions">
          {locked ? (
            <button className="cf-btn cf-btn-danger" onClick={() => setLocked(false)}><Unlock size={14} /> Déverrouiller</button>
          ) : (
            <button className="cf-btn cf-btn-primary" onClick={() => {
              setLocked(true);
              setSalaires(prev => prev.map(s => s.status === 'draft' ? { ...s, status: 'validated' } : s));
            }}><Lock size={14} /> Valider & Verrouiller</button>
          )}
          <button className="cf-btn cf-btn-secondary" onClick={() => {
             if (locked) {
               setSalaires(prev => prev.map(s => s.status === 'validated' ? { ...s, status: 'paid' } : s));
             }
          }}><Download size={14} /> Exécuter paiements</button>
          <button className="cf-btn cf-btn-ghost" onClick={() => {
            // Simulated automation from planning
            setSalaires(prev => prev.map(s => ({
              ...s,
              heuresRealisees: Math.floor(Math.random() * 20) + 140,
              heuresDimanchesFeries: Math.floor(Math.random() * 12),
              km: Math.floor(Math.random() * 100) + 150
            })));
          }}><Clock size={14} /> Synchroniser Planning</button>
        </div>
      </div>

      <div className="cf-sal-card">
        <table className="cf-sal-table">
          <thead>
            <tr>
              <th rowSpan={2}>Collaborateur</th>
              <th colSpan={4} style={{ textAlign: 'center', background: '#f8fafc' }}>Temps & KM</th>
              <th colSpan={3} style={{ textAlign: 'center', background: '#f0fdf4' }}>Frais & Avances</th>
              <th colSpan={2} style={{ textAlign: 'center', background: '#eff6ff' }}>Allocations & Autres</th>
              <th rowSpan={2}>Brut Total</th>
              <th rowSpan={2}>Statut</th>
            </tr>
            <tr>
              <th title="Heures validées + Trajet">Total Heures</th>
              <th>Dim/Fériés</th>
              <th>Heures Sup.</th>
              <th>KM</th>
              <th>Tickets</th>
              <th>Foyer Jour</th>
              <th>Avance Pat.</th>
              <th>Argent Proche</th>
              <th>Alloc. Fam.</th>
              <th>Autres</th>
            </tr>
          </thead>
          <tbody>
            {filteredSalaires.map(s => (
              <tr key={s.id}>
                <td>
                  <div className="cf-emp-row">
                    <div className="cf-emp-avatar">{s.nom[0]}</div>
                    <div className="cf-emp-info">
                      <span className="cf-emp-name">{s.nom}</span>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span className={`cf-remun-type ${s.typeRemuneration}`}>
                          {s.typeRemuneration === 'mensuel' ? 'Mensuel' : 'Horaire'}
                        </span>
                        <span className="cf-emp-sub">{s.role}</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="editable" onClick={() => startEdit(s.id, 'heuresRealisees', s.heuresRealisees)}>
                  {editingCell?.id === s.id && editingCell?.field === 'heuresRealisees' ? (
                    <input autoFocus value={editValue} onChange={e => setEditValue(e.target.value)} onBlur={saveEdit} onKeyDown={e => e.key === 'Enter' && saveEdit()} />
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <strong>{(s.heuresRealisees + s.heuresTrajet).toFixed(1)}h</strong>
                      <small style={{ fontSize: '0.65rem', color: '#94a3b8' }}>{s.heuresRealisees}h + {s.heuresTrajet}h trajet</small>
                    </div>
                  )}
                </td>
                <td className="editable" onClick={() => startEdit(s.id, 'heuresDimanchesFeries', s.heuresDimanchesFeries)}>
                  {editingCell?.id === s.id && editingCell?.field === 'heuresDimanchesFeries' ? (
                    <input autoFocus value={editValue} onChange={e => setEditValue(e.target.value)} onBlur={saveEdit} onKeyDown={e => e.key === 'Enter' && saveEdit()} />
                  ) : (
                    <span style={{ color: s.heuresDimanchesFeries > 0 ? '#ef4444' : 'inherit', fontWeight: s.heuresDimanchesFeries > 0 ? '700' : 'normal' }}>
                      {s.heuresDimanchesFeries}h
                    </span>
                  )}
                </td>
                <td className="editable">
                  {s.typeRemuneration === 'mensuel' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                       <div onClick={() => startEdit(s.id, 'heuresSup', s.heuresSup)}>
                        {editingCell?.id === s.id && editingCell?.field === 'heuresSup' ? (
                          <input autoFocus value={editValue} onChange={e => setEditValue(e.target.value)} onBlur={saveEdit} onKeyDown={e => e.key === 'Enter' && saveEdit()} />
                        ) : <strong>{s.heuresSup}h</strong>}
                       </div>
                       <select 
                        className="cf-sup-select"
                        value={s.modeHeuresSup} 
                        onChange={(e) => {
                          const val = e.target.value as 'paye' | 'recup';
                          setSalaires(prev => prev.map(item => item.id === s.id ? { ...item, modeHeuresSup: val } : item));
                        }}
                       >
                         <option value="paye">💰 Payé</option>
                         <option value="recup">🏖️ Récup.</option>
                       </select>
                    </div>
                  ) : '-'}
                </td>
                <td className="editable" onClick={() => startEdit(s.id, 'km', s.km)}>
                  {editingCell?.id === s.id && editingCell?.field === 'km' ? (
                    <input autoFocus value={editValue} onChange={e => setEditValue(e.target.value)} onBlur={saveEdit} onKeyDown={e => e.key === 'Enter' && saveEdit()} />
                  ) : `${s.km} km`}
                </td>
                <td className="editable" onClick={() => startEdit(s.id, 'nbTickets', s.nbTickets)}>
                  {editingCell?.id === s.id && editingCell?.field === 'nbTickets' ? (
                    <input autoFocus value={editValue} onChange={e => setEditValue(e.target.value)} onBlur={saveEdit} onKeyDown={e => e.key === 'Enter' && saveEdit()} />
                  ) : s.nbTickets}
                </td>
                <td className="editable" onClick={() => startEdit(s.id, 'fraisFoyerJour', s.fraisFoyerJour)}>
                  {editingCell?.id === s.id && editingCell?.field === 'fraisFoyerJour' ? (
                    <input autoFocus value={editValue} onChange={e => setEditValue(e.target.value)} onBlur={saveEdit} onKeyDown={e => e.key === 'Enter' && saveEdit()} />
                  ) : s.fraisFoyerJour > 0 ? s.fraisFoyerJour.toFixed(2) : '-'}
                </td>
                <td className="editable" onClick={() => startEdit(s.id, 'avancePatient', s.avancePatient)}>
                  {editingCell?.id === s.id && editingCell?.field === 'avancePatient' ? (
                    <input autoFocus value={editValue} onChange={e => setEditValue(e.target.value)} onBlur={saveEdit} onKeyDown={e => e.key === 'Enter' && saveEdit()} />
                  ) : s.avancePatient > 0 ? s.avancePatient.toFixed(2) : '-'}
                </td>
                <td className="editable" onClick={() => startEdit(s.id, 'argentProche', s.argentProche)}>
                  {editingCell?.id === s.id && editingCell?.field === 'argentProche' ? (
                    <input autoFocus value={editValue} onChange={e => setEditValue(e.target.value)} onBlur={saveEdit} onKeyDown={e => e.key === 'Enter' && saveEdit()} />
                  ) : s.argentProche > 0 ? s.argentProche.toFixed(2) : '-'}
                </td>
                <td className="editable" onClick={() => startEdit(s.id, 'allocationsFamiliales', s.allocationsFamiliales)}>
                  {editingCell?.id === s.id && editingCell?.field === 'allocationsFamiliales' ? (
                    <input autoFocus value={editValue} onChange={e => setEditValue(e.target.value)} onBlur={saveEdit} onKeyDown={e => e.key === 'Enter' && saveEdit()} />
                  ) : s.allocationsFamiliales > 0 ? s.allocationsFamiliales.toFixed(2) : '-'}
                </td>
                <td className="editable" onClick={() => startEdit(s.id, 'autresFrais', s.autresFrais)}>
                  {editingCell?.id === s.id && editingCell?.field === 'autresFrais' ? (
                    <input autoFocus value={editValue} onChange={e => setEditValue(e.target.value)} onBlur={saveEdit} onKeyDown={e => e.key === 'Enter' && saveEdit()} />
                  ) : s.autresFrais > 0 ? s.autresFrais.toFixed(2) : '-'}
                </td>
                <td><strong style={{ color: '#0f172a' }}>{calculateBrut(s).toFixed(2)}</strong></td>
                <td>
                  <span className={`cf-badge ${s.status === 'paid' ? 'cf-badge-green' : s.status === 'validated' ? 'cf-badge-blue' : 'cf-badge-amber'}`}>
                    {s.status === 'paid' ? 'Payé' : s.status === 'validated' ? 'Validé' : 'Brouillon'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderFiches = () => (
    <div className="cf-sal-fiches">
      <div className="cf-sal-view-header">
        <div className="cf-sal-search">
          <Search size={16} />
          <input placeholder="Rechercher un collaborateur..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <div className="cf-sal-actions">
           <button className="cf-btn cf-btn-primary" onClick={handlePrintAll}><Printer size={14} /> Imprimer tout</button>
           <button className="cf-btn cf-btn-secondary"><Send size={14} /> Envoyer par email</button>
        </div>
      </div>
      <div className="cf-sal-card">
        <table className="cf-sal-table">
          <thead>
            <tr>
              <th>Collaborateur</th>
              <th>Période</th>
              <th>Net à Payer</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSalaires.map(s => (
              <tr key={s.id}>
                <td>{s.nom}</td>
                <td>{format(new Date(selectedMonth), 'MMMM yyyy', { locale: fr })}</td>
                <td><strong style={{ fontSize: '1rem' }}>{calculateNet(s).toFixed(2)} CHF</strong></td>
                <td>
                   <span className={`cf-badge ${s.status === 'paid' ? 'cf-badge-green' : 'cf-badge-blue'}`}>
                    {s.status === 'paid' ? 'Virement effectué' : 'Prêt'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="cf-btn-circle cf-btn-sm" title="Voir"><Eye size={14} /></button>
                    <button className="cf-btn-circle cf-btn-sm" title="Télécharger PDF" onClick={() => handleExportPDF(s)}><Download size={14} /></button>
                    <button className="cf-btn-circle cf-btn-sm" title="Imprimer" onClick={() => window.print()}><Printer size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderHistorique = () => (
    <div className="cf-sal-historique">
      <div className="cf-sal-card">
        <table className="cf-sal-table">
          <thead>
            <tr>
              <th>Mois</th>
              <th>Masse Salariale Brute</th>
              <th>Total Heures</th>
              <th>Employés</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {[
              { mois: 'Avril 2026', brut: 45230.40, hours: 1120, employees: 19, status: 'paid' },
              { mois: 'Mars 2026', brut: 44150.20, hours: 1080, employees: 19, status: 'paid' },
              { mois: 'Février 2026', brut: 42300.00, hours: 1050, employees: 18, status: 'paid' },
              { mois: 'Janvier 2026', brut: 41900.50, hours: 1040, employees: 18, status: 'paid' },
            ].map(h => (
              <tr key={h.mois}>
                <td><strong>{h.mois}</strong></td>
                <td>{h.brut.toLocaleString('fr-CH')} CHF</td>
                <td>{h.hours} h</td>
                <td>{h.employees}</td>
                <td><span className="cf-badge cf-badge-green">Clôturé</span></td>
                <td>
                   <button className="cf-btn cf-btn-ghost btn-sm" onClick={() => setSelectedMonth('2026-04')}><Eye size={14} /> Voir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const content = (
    <div className="cf-sal-container cf-page-habit">
      {!noLayout && (
        <header className="section-header-v7">
           <div>
              <h1 className="plan-main-title">Gestion des Salaires</h1>
              <p className="plan-subtitle">Analytique, préparation et fiches de paie mensuelles.</p>
           </div>
        </header>
      )}

      <div className={noLayout ? "cf-sub-pills-nav" : "cf-pills-nav"}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`cf-pill-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={16} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'analytique' && renderAnalytique()}
          {activeTab === 'preparation' && renderPreparation()}
          {activeTab === 'fiches' && renderFiches()}
          {activeTab === 'historique' && renderHistorique()}
        </motion.div>
      </AnimatePresence>

      <div className="cf-sal-footer-summary cf-glass-card">
        <div className="cf-footer-item"><span>Masse Salariale Brute:</span> <strong>{totals.brut.toFixed(2)} CHF</strong></div>
        <div className="cf-footer-item"><span>Total Net:</span> <strong>{totals.net.toFixed(2)} CHF</strong></div>
        <div className="cf-footer-item"><span>Total Heures:</span> <strong>{totals.hours} h</strong></div>
      </div>
    </div>
  );

  return noLayout ? content : (
    <Layout title="" showBack>
      {content}
    </Layout>
  );
};

const Info = ({ size, className }: { size?: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

export default Salaires;
