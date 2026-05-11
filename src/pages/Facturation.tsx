import { useState, useMemo, useEffect } from 'react';
import Layout from '../components/Layout';
import {
  BarChart3, CreditCard, Users, Home, Truck, Building2, FileText,
  Search, Download, Filter, Plus, ChevronRight, TrendingUp, TrendingDown,
  Clock, CheckCircle2, AlertCircle, DollarSign, Printer, Send, Eye,
  Sparkles, Calendar, Calculator, MoreHorizontal, ArrowRight, X, UserCheck,
  PieChart, Loader2, ChevronDown, RefreshCw, Shield, Mail, Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { fr } from 'date-fns/locale';
import api from '../services/api';
import { communicationService } from '../services/communicationService';
import './Facturation.css';

/* ===================================================================
   TARIFS & LOGIQUE
   =================================================================== */
const TARIFS = {
  OPAS_A: 76.90, // Évaluation/Conseil
  OPAS_B: 63.00, // Examens/Traitements
  OPAS_C: 52.60, // Soins de base
  MENAGE: 37.90,
  ACCOMPAGNEMENT: 40.00,
  TRANSPORT_BASE: 45.00,
  TRANSPORT_KM: 1.30,
  PARTICIPATION_BERNE: 15.35,
  PARTICIPATION_JURA: 5.00
};

const MOCK_PRESTATIONS = [
  { id: '1', patient: 'Achille Miche', patientId: 'p1', date: '2026-05-01', type: 'OPAS_A', duration: 45, status: 'validated', team: 'Nord', canton: 'Bern' },
  { id: '2', patient: 'Ahcene Bourai', patientId: 'p2', date: '2026-05-02', type: 'OPAS_B', duration: 30, status: 'validated', team: 'Sud', canton: 'Jura' },
  { id: '3', patient: 'Ahcene Bourai', patientId: 'p2', date: '2026-05-04', type: 'MENAGE', duration: 120, status: 'validated', team: 'Sud', canton: 'Jura' },
  { id: '4', patient: 'Maria Garcia', patientId: 'p3', date: '2026-05-05', type: 'TRANSPORT', duration: 60, km: 12.5, status: 'validated', team: 'Est', canton: 'Bern' },
  { id: '5', patient: 'Jean Dupont', patientId: 'p4', date: '2026-05-06', type: 'FOYER', duration: 480, status: 'validated', team: 'Centre', canton: 'Bern' },
  { id: '6', patient: 'Maria Garcia', patientId: 'p3', date: '2026-05-07', type: 'OPAS_C', duration: 90, status: 'validated', team: 'Est', canton: 'Bern' },
  { id: '7', patient: 'Achille Miche', patientId: 'p1', date: '2026-05-10', type: 'OPAS_B', duration: 60, status: 'validated', team: 'Nord', canton: 'Bern' },
  { id: '8', patient: 'Philippe Cherton', patientId: 'p5', date: '2026-05-12', type: 'OPAS_A', duration: 30, status: 'validated', team: 'Ouest', canton: 'Jura' },
];

const MOCK_INVOICES = [
  { id: 'INV-2026-001', patient: 'Achille Miche', amount: 450.75, date: '2026-05-01', status: 'Payée', type: 'LAMal', number: 'FAC-2026-05-001', dueDate: '2026-05-31', overdue: 0 },
  { id: 'INV-2026-002', patient: 'Ahcene Bourai', amount: 1250.30, date: '2026-05-02', status: 'En attente', type: 'Combined', number: 'FAC-2026-05-002', dueDate: '2026-06-02', overdue: 0 },
  { id: 'INV-2026-003', patient: 'Maria Garcia', amount: 890.00, date: '2026-05-03', status: 'Payée', type: 'Privé', number: 'FAC-2026-05-003', dueDate: '2026-06-03', overdue: 0 },
  { id: 'INV-2026-004', patient: 'Robert Zimmermann', amount: 1650.50, date: '2026-04-28', status: 'En retard', type: 'LAMal', number: 'FAC-2026-04-001', dueDate: '2026-05-28', overdue: 12 },
];

const Facturation = ({ noLayout = false }: { noLayout?: boolean }) => {
  const [activeTab, setActiveTab] = useState('analytique');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const tabs = [
    { id: 'analytique', label: 'Tableau de Bord', icon: BarChart3 },
    { id: 'factures', label: 'Factures', icon: FileText },
    { id: 'recouvrement', label: 'Recouvrement', icon: AlertCircle },
    { id: 'participation', label: 'Participation 65+', icon: UserCheck },
    { id: 'menages', label: 'Ménages', icon: Home },
    { id: 'transport', label: 'Transport', icon: Truck },
    { id: 'foyer', label: 'Foyer de Jour', icon: Building2 },
    { id: 'assurances', label: 'Assurances', icon: Shield },
  ];

  /* ---- Calculations ---- */
  const calculateTotal = (prests: any[]) => {
    return prests.reduce((sum, p) => {
      if (p.type === 'TRANSPORT') {
        return sum + (p.duration / 60 * TARIFS.TRANSPORT_BASE) + (p.km * TARIFS.TRANSPORT_KM);
      }
      const rate = (TARIFS as any)[p.type] || 0;
      return sum + (p.duration / 60 * rate);
    }, 0);
  };

  const handleSendInvoice = async (inv: any) => {
    setLoading(true);
    try {
      const email = inv.email || 'patient@example.com'; // Fallback for mock
      await communicationService.sendInvoice(
        email,
        inv.number || inv.id,
        `<h1>Votre facture SA24</h1><p>Veuillez trouver ci-joint votre facture d'un montant de ${inv.amount || calculateTotal([inv])} CHF.</p>`,
        '' // Empty for mock, would be real PDF base64
      );
      alert('Facture envoyée avec succès via admin@sa24.ch');
    } catch (e) {
      alert("Erreur lors de l'envoi de l'email");
    } finally {
      setLoading(false);
    }
  };

  /* ---- Tab Content Renderers ---- */

  const renderAnalytique = () => (
    <div className="cf-fact-dashboard">
      <div className="cf-fact-kpi-grid">
        <div className="cf-fact-kpi-card blue">
           <div className="cf-kpi-header">
            <div className="cf-kpi-icon" style={{ background: '#3b82f615', color: '#3b82f6' }}><DollarSign size={18} /></div>
            <span className="cf-kpi-title">Facturé Total (Mai)</span>
          </div>
          <div className="cf-kpi-main">
            <span className="cf-kpi-value">87'540.20</span>
            <span className="cf-kpi-unit">CHF</span>
          </div>
          <div className="cf-kpi-footer positive"><TrendingUp size={14} /> +12% vs Avril</div>
        </div>
        <div className="cf-fact-kpi-card green">
          <div className="cf-kpi-header">
            <div className="cf-kpi-icon" style={{ background: '#10b98115', color: '#10b981' }}><TrendingUp size={18} /></div>
            <span className="cf-kpi-title">Encaissé</span>
          </div>
          <div className="cf-kpi-main">
            <span className="cf-kpi-value">62'410.50</span>
            <span className="cf-kpi-unit">CHF</span>
          </div>
          <div className="cf-kpi-footer positive"><TrendingUp size={14} /> Taux: 94.5%</div>
        </div>
        <div className="cf-fact-kpi-card orange">
          <div className="cf-kpi-header">
            <div className="cf-kpi-icon" style={{ background: '#f59e0b15', color: '#f59e0b' }}><Clock size={18} /></div>
            <span className="cf-kpi-title">En Attente</span>
          </div>
          <div className="cf-kpi-main">
            <span className="cf-kpi-value">25'129.70</span>
            <span className="cf-kpi-unit">CHF</span>
          </div>
          <div className="cf-kpi-footer negative"><TrendingDown size={14} /> 42 factures</div>
        </div>
        <div className="cf-fact-kpi-card red">
          <div className="cf-kpi-header">
            <div className="cf-kpi-icon" style={{ background: '#ef444415', color: '#ef4444' }}><AlertCircle size={18} /></div>
            <span className="cf-kpi-title">En Retard</span>
          </div>
          <div className="cf-kpi-main">
            <span className="cf-kpi-value">8'750.00</span>
            <span className="cf-kpi-unit">CHF</span>
          </div>
          <div className="cf-kpi-footer negative"><AlertCircle size={14} /> 12 jours moy.</div>
        </div>
      </div>

      <div className="cf-fact-grid-2col">
        <div className="cf-fact-card p-24">
          <div className="cf-section-header">
            <h3><PieChart size={18} /> Répartition par Catégorie</h3>
            <button className="cf-fact-btn small"><Download size={14} /> Rapport</button>
          </div>
          <div className="cf-pricing-grid">
            <div className="cf-price-card">
              <div className="cf-price-info"><strong>Soins OPAS (A, B, C)</strong><span>72% du volume total</span></div>
              <div className="cf-price-val">63'028 CHF</div>
            </div>
            <div className="cf-price-card">
              <div className="cf-price-info"><strong>Aide au Ménage</strong><span>15% du volume total</span></div>
              <div className="cf-price-val">13'131 CHF</div>
            </div>
            <div className="cf-price-card">
              <div className="cf-price-info"><strong>Accompagnement & Transport</strong><span>8% du volume total</span></div>
              <div className="cf-price-val">7'003 CHF</div>
            </div>
            <div className="cf-price-card">
              <div className="cf-price-info"><strong>Participations Cantonales</strong><span>5% du volume total</span></div>
              <div className="cf-price-val">4'378 CHF</div>
            </div>
          </div>
        </div>

        <div className="cf-fact-card p-24">
          <div className="cf-section-header">
            <h3><TrendingUp size={18} /> Top 5 Patients (CA)</h3>
          </div>
          <div className="cf-top-list">
             {MOCK_PRESTATIONS.slice(0, 5).map((p, i) => (
               <div key={i} className="cf-top-item">
                 <div className="cf-top-rank">{i+1}</div>
                 <div className="cf-top-info">
                   <strong>{p.patient}</strong>
                   <span>{p.canton}</span>
                 </div>
                 <div className="cf-top-amount">{(Math.random() * 5000 + 1000).toFixed(2)} CHF</div>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderFactures = () => (
    <div className="cf-fact-view">
      <div className="cf-fact-view-header">
        <div className="cf-fact-search-bar">
          <Search size={16} color="#94a3b8" />
          <input placeholder="N° Facture, Patient..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <div className="cf-fact-actions">
          <button className="cf-fact-btn"><Download size={14} /> Export XML</button>
          <button className="cf-fact-btn primary"><Plus size={14} /> Créer facture</button>
        </div>
      </div>
      <div className="cf-fact-card">
        <table className="cf-fact-table">
          <thead>
            <tr>
              <th>N° Facture</th>
              <th>Patient</th>
              <th>Émission</th>
              <th>Échéance</th>
              <th>Montant</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_INVOICES.map(inv => (
              <tr key={inv.id}>
                <td><strong className="cf-inv-number">{inv.number}</strong></td>
                <td>{inv.patient}</td>
                <td>{format(new Date(inv.date), 'dd.MM.yyyy')}</td>
                <td>{format(new Date(inv.dueDate), 'dd.MM.yyyy')}</td>
                <td><strong>{inv.amount.toFixed(2)} CHF</strong></td>
                <td>
                  <span className={`cf-badge ${inv.status === 'Payée' ? 'cf-badge-green' : inv.status === 'En attente' ? 'cf-badge-amber' : 'cf-badge-red'}`}>
                    {inv.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="cf-fact-btn small-icon"><Eye size={14} onClick={() => setSelectedInvoice(inv)} /></button>
                    <button className="cf-fact-btn small-icon" title="Imprimer"><Printer size={14} /></button>
                    <button className="cf-fact-btn small-icon" title="Envoyer par Email" onClick={() => handleSendInvoice(inv)} disabled={loading}>
                      {loading ? <Loader2 size={14} className="spin" /> : <Mail size={14} />}
                    </button>
                    <button className="cf-fact-btn small-icon"><MoreHorizontal size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderRecouvrement = () => (
    <div className="cf-fact-view">
      <div className="cf-fact-view-header">
        <div className="cf-fact-search-bar">
          <Search size={16} color="#94a3b8" />
          <input placeholder="Filtrer par retard..." />
        </div>
        <div className="cf-fact-actions">
          <button className="cf-fact-btn warning" style={{ background: '#fffbeb', borderColor: '#fcd34d', color: '#b45309' }}>
            <Mail size={14} /> Relances Groupées
          </button>
        </div>
      </div>
      <div className="cf-fact-card">
        <table className="cf-fact-table">
          <thead>
            <tr>
              <th>N° Facture</th>
              <th>Patient</th>
              <th>Jours de Retard</th>
              <th>Échéance</th>
              <th>Montant</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_INVOICES.filter(inv => inv.status === 'En retard').map(inv => (
              <tr key={inv.id}>
                <td><strong className="cf-inv-number">{inv.number}</strong></td>
                <td>{inv.patient}</td>
                <td>
                  <span className="cf-badge cf-badge-red">
                    <TrendingDown size={14} /> {inv.overdue} jours
                  </span>
                </td>
                <td>{format(new Date(inv.dueDate), 'dd.MM.yyyy')}</td>
                <td><strong>{inv.amount.toFixed(2)} CHF</strong></td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="cf-fact-btn" style={{ padding: '6px 10px', fontSize: '11px' }}><Bell size={12} /> Relance 1</button>
                    <button className="cf-fact-btn" style={{ padding: '6px 10px', fontSize: '11px' }}><Bell size={12} /> Relance 2</button>
                    <button className="cf-fact-btn primary" style={{ padding: '6px 10px', fontSize: '11px' }}><Send size={12} /> Mise en demeure</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderTableContent = (type?: string) => {
    const data = type ? MOCK_PRESTATIONS.filter(p => p.type.includes(type) || p.type === type) : MOCK_PRESTATIONS;
    return (
      <div className="cf-fact-view">
        <div className="cf-fact-view-header">
          <div className="cf-fact-search-bar">
            <Search size={16} color="#94a3b8" />
            <input placeholder="Rechercher un patient..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <div className="cf-fact-actions">
            <button className="cf-fact-btn"><Filter size={14} /> Filtres</button>
            <button className="cf-fact-btn primary"><Plus size={14} /> Facturer la sélection</button>
          </div>
        </div>
        <div className="cf-fact-card">
          <table className="cf-fact-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Période</th>
                <th>Prestation</th>
                <th>Total Durée</th>
                <th>Montant Estimé</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map(p => (
                <tr key={p.id}>
                  <td>
                    <div className="cf-patient-row">
                      <div className="cf-patient-avatar">{p.patient[0]}</div>
                      <div className="cf-patient-info">
                        <span className="cf-patient-name">{p.patient}</span>
                        <span className="cf-patient-sub">ID: {p.patientId} • Équipe {p.team}</span>
                      </div>
                    </div>
                  </td>
                  <td>{format(new Date(p.date), 'MMM yyyy', { locale: fr })}</td>
                  <td><span className="cf-badge cf-badge-gray">{p.type}</span></td>
                  <td>{(p.duration / 60).toFixed(1)} H</td>
                  <td><strong>{calculateTotal([p]).toFixed(2)} CHF</strong></td>
                  <td>
                    <button className="cf-fact-btn" style={{ padding: '6px 10px' }} onClick={() => setSelectedInvoice(p)}>
                      <Eye size={14} /> Aperçu
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderParticipation = () => {
    const data = MOCK_PRESTATIONS.filter(p => p.type.startsWith('OPAS'));
    return (
      <div className="cf-fact-view">
        <div className="cf-fact-view-header">
          <div className="cf-fact-search-bar">
            <Search size={16} color="#94a3b8" />
            <input placeholder="Filtrer par canton..." />
          </div>
          <button className="cf-fact-btn primary">Générer participation</button>
        </div>
        <div className="cf-pricing-grid" style={{ marginBottom: 20 }}>
          <div className="cf-price-card" style={{ background: '#ecfdf5' }}>
            <div className="cf-price-info"><strong>Canton de Berne</strong><span>Participation 65+</span></div>
            <div className="cf-price-val">{TARIFS.PARTICIPATION_BERNE.toFixed(2)} CHF/j</div>
          </div>
          <div className="cf-price-card" style={{ background: '#fef2f2' }}>
            <div className="cf-price-info"><strong>Canton du Jura</strong><span>Participation fixe</span></div>
            <div className="cf-price-val">{TARIFS.PARTICIPATION_JURA.toFixed(2)} CHF/j</div>
          </div>
        </div>
        <div className="cf-fact-card">
          <table className="cf-fact-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Canton</th>
                <th>Jours</th>
                <th>Taux</th>
                <th>Total</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {Array.from(new Set(data.map(p => p.patientId))).map(pId => {
                const patientPrests = data.filter(p => p.patientId === pId);
                const patient = patientPrests[0];
                const daysCount = new Set(patientPrests.map(p => p.date)).size;
                const dailyRate = patient.canton === 'Bern' ? TARIFS.PARTICIPATION_BERNE : TARIFS.PARTICIPATION_JURA;
                const total = daysCount * dailyRate;
                return (
                  <tr key={pId}>
                    <td>
                      <div className="cf-patient-row">
                        <div className="cf-patient-avatar">{patient.patient[0]}</div>
                        <div className="cf-patient-name">{patient.patient}</div>
                      </div>
                    </td>
                    <td><span className="cf-badge cf-badge-gray">{patient.canton}</span></td>
                    <td>{daysCount} j</td>
                    <td>{dailyRate.toFixed(2)} CHF</td>
                    <td><strong style={{ color: '#059669' }}>{total.toFixed(2)} CHF</strong></td>
                    <td><button className="cf-fact-btn" onClick={() => setSelectedInvoice({ ...patient, total, daysCount, dailyRate })}>Aperçu</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderAssurances = () => (
    <div className="cf-fact-view">
       <div className="cf-fact-view-header">
        <div className="cf-fact-search-bar">
          <Search size={16} color="#94a3b8" />
          <input placeholder="Rechercher une assurance..." />
        </div>
        <button className="cf-fact-btn primary">Nouvelle demande</button>
      </div>
      <div className="cf-fact-card p-24">
        <div className="cf-section-header">
          <h3><Shield size={18} /> Remboursements Assurances</h3>
        </div>
        <table className="cf-fact-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Assurance</th>
              <th>Date Demande</th>
              <th>Montant Réclamé</th>
              <th>Montant Remboursé</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Achille Miche</td>
              <td>CSS Assurance</td>
              <td>12.05.2026</td>
              <td>1'250.00 CHF</td>
              <td style={{ color: '#10b981' }}>1'250.00 CHF</td>
              <td><span className="cf-badge cf-badge-green">Réglé</span></td>
            </tr>
             <tr>
              <td>Maria Garcia</td>
              <td>Assura</td>
              <td>15.05.2026</td>
              <td>890.00 CHF</td>
              <td>--</td>
              <td><span className="cf-badge cf-badge-amber">En cours</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  const content = (
    <div className="cf-facturation-hub cf-page-habit">
      {!noLayout && (
        <header className="section-header-v7">
          <div className="title-group">
            <h1 className="plan-main-title">Facturation et analytiques</h1>
            <p className="plan-subtitle">Pilotage financier & encaissements.</p>
          </div>
          
          <div className="cf-pills-nav">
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
        </header>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'analytique' && renderAnalytique()}
          {activeTab === 'factures' && renderFactures()}
          {activeTab === 'recouvrement' && renderRecouvrement()}
          {activeTab === 'participation' && renderParticipation()}
          {activeTab === 'menages' && renderTableContent('MENAGE')}
          {activeTab === 'transport' && renderTableContent('TRANSPORT')}
          {activeTab === 'foyer' && renderTableContent('FOYER')}
          {activeTab === 'assurances' && renderAssurances()}
        </motion.div>
      </AnimatePresence>

      {/* Drawer for details */}
      <AnimatePresence>
        {selectedInvoice && (
          <motion.div
            className="cf-fact-drawer-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedInvoice(null)}
          >
            <motion.div
              className="cf-fact-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="cf-drawer-header">
                <h3>Détails - {selectedInvoice.patient}</h3>
                <button className="cf-btn-circle" onClick={() => setSelectedInvoice(null)}><X size={20} /></button>
              </div>
              <div className="cf-drawer-content">
                <div className="cf-drawer-inner">
                  <div className="cf-fact-card p-20 mb-20">
                    <h4>Informations</h4>
                    <div className="cf-detail-row"><span>Type:</span> <strong>{selectedInvoice.type || 'N/A'}</strong></div>
                    <div className="cf-detail-row"><span>Date:</span> <strong>{selectedInvoice.date ? format(new Date(selectedInvoice.date), 'dd.MM.yyyy') : 'N/A'}</strong></div>
                    <div className="cf-detail-row"><span>Canton:</span> <strong>{selectedInvoice.canton || 'N/A'}</strong></div>
                  </div>

                  <div className="cf-fact-card p-20 mb-20">
                    <h4>Calcul</h4>
                    <div className="cf-detail-row">
                      <span>Total estimé:</span>
                      <strong className="text-xl text-blue">{selectedInvoice.amount?.toFixed(2) || calculateTotal([selectedInvoice]).toFixed(2)} CHF</strong>
                    </div>
                  </div>

                  <div className="cf-drawer-actions">
                    <button className="cf-btn cf-btn-primary w-full"><CreditCard size={16} /> Facturer maintenant</button>
                    <button className="cf-btn cf-btn-secondary w-full">Modifier prestations</button>
                  </div>
                </div>
              </div>
              <div className="cf-drawer-footer">
                <button className="cf-btn cf-btn-secondary" onClick={() => setSelectedInvoice(null)}>Fermer</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return noLayout ? content : (
    <Layout title="" showBack>
      {content}
    </Layout>
  );
};

export default Facturation;
