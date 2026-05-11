import { useState } from 'react';
import Layout from '../components/Layout';
import { 
  BarChart3, TrendingUp, TrendingDown, FileText, Download, 
  Filter, Search, Calendar, Plus, Wallet, Landmark, Book, 
  Users, LayoutDashboard, Scan, CheckCircle, FileSearch, 
  AlertCircle, DollarSign, Calculator, History, FileCheck, Sparkles,
  Activity, ShieldCheck, Receipt
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './Comptabilite.css';

const Comptabilite = ({ noLayout = false }: { noLayout?: boolean }) => {
  const [activeTab, setActiveTab] = useState('grand-livre');
  const [showEntryModal, setShowEntryModal] = useState(false);

  const tabs = [
    { id: 'grand-livre', label: 'Grand Livre', icon: Book },
    { id: 'journal', label: 'Journal', icon: History },
    { id: 'bilan', label: 'Bilan', icon: LayoutDashboard },
    { id: 'pp', label: 'Pertes & Profits', icon: Activity },
    { id: 'rapprochement', label: 'Rapprochement', icon: FileCheck },
    { id: 'plan', label: 'Plan Comptable', icon: Calculator }
  ];

  const stats = [
    { label: 'Total Actifs', value: '842,500.00', trend: '+5.2%', color: 'blue' },
    { label: 'Total Passifs', value: '412,400.00', trend: '+1.1%', color: 'red' },
    { label: 'Capitaux Propres', value: '430,100.00', trend: '+12.5%', color: 'green' },
    { label: 'Résultat Net', value: '142,220.50', trend: '+15.2%', color: 'purple' }
  ];

  const ledgerEntries = [
    { account: '1000', label: 'Caisse', debit: '12,400.00', credit: '8,200.00', balance: '4,200.00', status: 'Balanced' },
    { account: '1020', label: 'Banque (BCBE)', debit: '450,200.00', credit: '120,400.00', balance: '329,800.00', status: 'Balanced' },
    { account: '1100', label: 'Créances clients', debit: '85,400.00', credit: '42,000.00', balance: '43,400.00', status: 'Warning' },
    { account: '2000', label: 'Dettes fournisseurs', debit: '12,000.00', credit: '34,500.00', balance: '22,500.00', status: 'Balanced' },
    { account: '3000', label: 'Honoraires de soins', debit: '0.00', credit: '542,100.00', balance: '542,100.00', status: 'Balanced' },
    { account: '4000', label: 'Charges de personnel', debit: '210,400.00', credit: '0.00', balance: '210,400.00', status: 'Balanced' },
  ];

  const renderGrandLivre = () => (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="compta-tab-view">
      <div className="compta-stats-grid-v7">
        {stats.map((s, i) => (
          <div key={i} className={`compta-kpi-card ${s.color}`}>
            <div className="kpi-header">
              <span>{s.label}</span>
              <div className="kpi-trend">{s.trend} <TrendingUp size={14}/></div>
            </div>
            <div className="kpi-value">{s.value} <small>CHF</small></div>
            <div className="kpi-progress"><div className="progress-bar" style={{ width: '75%' }} /></div>
          </div>
        ))}
      </div>

      <div className="compta-toolbar-v7">
        <div className="toolbar-left">
          <div className="search-box-v7">
            <Search size={18} />
            <input type="text" placeholder="Filtrer par compte ou libellé..." />
          </div>
          <button className="btn-v7 secondary"><Filter size={16} /> Filtres Avancés</button>
        </div>
        <div className="toolbar-right">
          <button className="btn-v7 outline"><Download size={16} /> Excel</button>
          <button className="btn-v7 outline"><Download size={16} /> PDF</button>
        </div>
      </div>

      <div className="compta-table-container-v7">
        <table className="compta-table-v7">
          <thead>
            <tr>
              <th>COMPTE</th>
              <th>LIBELLÉ</th>
              <th className="amount">DÉBIT</th>
              <th className="amount">CRÉDIT</th>
              <th className="amount">SOLDE</th>
              <th>STATUT</th>
              <th className="actions"></th>
            </tr>
          </thead>
          <tbody>
            {ledgerEntries.map((e, i) => (
              <tr key={i}>
                <td className="account-code"><strong>{e.account}</strong></td>
                <td className="account-label">{e.label}</td>
                <td className="amount debit">{e.debit}</td>
                <td className="amount credit">{e.credit}</td>
                <td className="amount balance"><strong>{e.balance}</strong></td>
                <td>
                  <span className={`status-pill ${e.status.toLowerCase()}`}>
                    {e.status === 'Balanced' ? <CheckCircle size={12}/> : <AlertCircle size={12}/>}
                    {e.status}
                  </span>
                </td>
                <td className="actions">
                  <button className="icon-btn" title="Détails du compte"><FileSearch size={18}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );

  const renderJournal = () => (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="compta-tab-view">
       <div className="journal-header-v7">
          <div className="jh-left">
             <h3>Journal des Écritures</h3>
             <p>Période: Avril 2026</p>
          </div>
          <button className="btn-v7 primary" onClick={() => setShowEntryModal(true)}>
             <Plus size={18} /> Nouvelle Écriture
          </button>
       </div>
       <div className="compta-table-container-v7">
          <table className="compta-table-v7 journal">
             <thead>
                <tr>
                   <th>DATE</th>
                   <th>PIÈCE</th>
                   <th>LIBELLÉ</th>
                   <th>DÉBIT</th>
                   <th>CRÉDIT</th>
                   <th>MONTANT</th>
                   <th>TVA</th>
                </tr>
             </thead>
             <tbody>
                {[
                   { date: '25.04.2026', ref: 'PC-2026-45', label: 'Encaissement Assurances (CSS)', d: '1020', c: '1100', amt: '4,250.00', tva: '-' },
                   { date: '24.04.2026', ref: 'F-889', label: 'Paiement Loyer - Mai', d: '6000', c: '1020', amt: '2,800.00', tva: '7.7%' },
                   { date: '22.04.2026', ref: 'F-901', label: 'Achat Matériel Médical (LIMA)', d: '4000', c: '2000', amt: '1,240.00', tva: '2.5%' },
                   { date: '20.04.2026', ref: 'SAL-04', label: 'Versement Salaires Avril', d: '5000', c: '1020', amt: '154,200.00', tva: '-' },
                ].map((j, i) => (
                   <tr key={i}>
                      <td>{j.date}</td>
                      <td><span className="ref-tag">{j.ref}</span></td>
                      <td><strong>{j.label}</strong></td>
                      <td>{j.d}</td>
                      <td>{j.c}</td>
                      <td className="amount"><strong>{j.amt}</strong></td>
                      <td className="tva-cell">{j.tva}</td>
                   </tr>
                ))}
             </tbody>
          </table>
       </div>
    </motion.div>
  );

  const renderPropositions = () => (
    <div className="compta-propositions-v7">
       <div className="prop-header">
          <Sparkles size={20} color="#f59e0b" />
          <h3>Propositions d'Optimisation SA24CARE</h3>
       </div>
       <div className="prop-grid">
          <div className="prop-card">
             <div className="prop-icon"><Scan size={20} /></div>
             <h4>Auto-OCR & TVA</h4>
             <p>Numérisez vos factures, SA24CARE extrait automatiquement le montant et calcule la TVA déductible selon le taux (2.5% ou 7.7%).</p>
          </div>
          <div className="prop-card">
             <div className="prop-icon"><Activity size={20} /></div>
             <h4>Ratios de Liquidité</h4>
             <p>Calcul en temps réel de votre ratio de liquidité 2 (Quick Ratio) pour anticiper vos échéances fournisseurs.</p>
          </div>
          <div className="prop-card">
             <div className="prop-icon"><ShieldCheck size={20} /></div>
             <h4>Conformité OPAS</h4>
             <p>Audit automatique des prestations facturées vs prestations planifiées pour garantir la conformité comptable.</p>
          </div>
       </div>
    </div>
  );

  const content = (
    <div className="cf-accounting-hub-v7">
      {!noLayout && (
        <header className="compta-main-header">
           <div className="cmh-info">
              <h1>Hub Comptable & Financier</h1>
              <div className="cmh-meta">
                 <span className="badge-v7 green"><CheckCircle size={14}/> Exercice 2026 Ouvert</span>
                 <span className="badge-v7 blue"><ShieldCheck size={14}/> Certifié Fiduciaire</span>
              </div>
           </div>
           <div className="cmh-actions">
              <button className="btn-v7 outline"><Receipt size={18} /> Rapports TVA</button>
              <button className="btn-v7 primary"><Scan size={18} /> Scanner Facture</button>
           </div>
        </header>
      )}

      <nav className="compta-nav-tabs">
         {tabs.map(tab => (
            <button 
               key={tab.id}
               className={activeTab === tab.id ? 'active' : ''} 
               onClick={() => setActiveTab(tab.id)}
            >
               <tab.icon size={18} />
               {tab.label}
            </button>
         ))}
      </nav>

      <main className="compta-main-content">
         <AnimatePresence mode="wait">
            {activeTab === 'grand-livre' && renderGrandLivre()}
            {activeTab === 'journal' && renderJournal()}
            {['bilan', 'pp', 'rapprochement', 'plan'].includes(activeTab) && (
               <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="tab-placeholder-v7"
               >
                  <Activity size={48} />
                  <h3>Module {tabs.find(t => t.id === activeTab)?.label}</h3>
                  <p>Chargement des registres financiers en cours...</p>
               </motion.div>
            )}
         </AnimatePresence>
      </main>

      {renderPropositions()}
    </div>
  );

  if (noLayout) return content;

  return (
    <Layout title="Comptabilité Spitex">
      {content}
    </Layout>
  );
};

export default Comptabilite;
