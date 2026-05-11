import { useState } from 'react';
import Layout from '../components/Layout';
import {
  LayoutDashboard, CreditCard, BookOpen, Briefcase, BarChart3,
  FileText, Clock, DollarSign, AlertTriangle, ChevronRight, Sparkles,
  PiggyBank, Wallet, Receipt, TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './HubFinancier.css';
import Facturation from './Facturation';
import Comptabilite from './Comptabilite';
import Salaires from './Salaires';

const mainTabs = [
  { id: 'dashboard', label: 'Hub Financier', icon: LayoutDashboard },
  { id: 'facturation', label: 'Facturation et analytiques', icon: CreditCard },
  { id: 'comptabilite', label: 'Comptabilité', icon: BookOpen },
  { id: 'salaires', label: 'Salaires', icon: Briefcase },
  { id: 'rapports', label: 'Rapport et gestion des tarifs', icon: BarChart3 },
];

const stats = [
  { id: 'invoices', icon: FileText, color: '#10b981', value: '245', label: 'Factures' },
  { id: 'billed', icon: DollarSign, color: '#06b6d4', value: "87'500", label: 'Facturé CHF' },
  { id: 'paid', icon: Clock, color: '#6366f1', value: '92%', label: 'Taux paiement' },
  { id: 'overdue', icon: AlertTriangle, color: '#ef4444', value: '12', label: 'En retard' },
];

const quickActions = [
  { id: 'invoices', title: 'Nouvelle facture', desc: 'Créer une facture', icon: Receipt, color: '#10b981' },
  { id: 'billing-cycle', title: 'Cycle de facturation', desc: 'Lancer le cycle mensuel', icon: CreditCard, color: '#06b6d4' },
  { id: 'entry', title: 'Saisie comptable', desc: 'Enregistrer une écriture', icon: BookOpen, color: '#6366f1' },
  { id: 'payroll', title: 'Fiches de salaire', desc: 'Générer les fiches de paie', icon: Briefcase, color: '#f59e0b' },
  { id: 'report', title: 'Rapport financier', desc: 'Générer un rapport', icon: BarChart3, color: '#8b5cf6' },
  { id: 'export', title: 'Export comptable', desc: 'Exporter vers fiduciaire', icon: Wallet, color: '#0d9488' },
  { id: 'treasury', title: 'Trésorerie', desc: 'Suivi de trésorerie', icon: Wallet, color: '#ec4899' },
  { id: 'budget', title: 'Budget prévisionnel', desc: 'Planifier le budget', icon: PiggyBank, color: '#3b82f6' },
];

const HubFinancier = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleQuickAction = (id: string) => {
    const map: Record<string, string> = {
      invoices: 'facturation', 'billing-cycle': 'facturation',
      entry: 'comptabilite', export: 'comptabilite',
      payroll: 'salaires', report: 'rapports',
    };
    if (map[id]) setActiveTab(map[id]);
  };

  const tabBar = (
    <div className="cf-pills-nav">
      {mainTabs.map(tab => (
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
  );

  const placeholder = (label: string) => (
    <div className="hf-placeholder">
      <h3>{label}</h3>
      <p>Cette section sera disponible prochainement</p>
    </div>
  );

  return (
    <Layout title="" showBack>
      <div className="cf-container">
        <header className="cf-page-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '24px' }}>
            <div>
              <h1 className="cf-page-title">Hub Financier</h1>
              <p className="cf-page-subtitle">Facturation, comptabilité, salaires et analytiques.</p>
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <div className="cf-stat-card" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <TrendingUp size={16} color="#10b981" />
                <span style={{ fontWeight: 600 }}>CHF 142.5k</span>
              </div>
            </div>
          </div>
          
          <nav className="cf-pills-nav">
            {mainTabs.map(tab => (
              <button
                key={tab.id}
                className={`cf-pill-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon size={22} />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </header>
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' ? (
            <motion.div
              key="dashboard"
              className="hf-content"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              <div className="hf-stats">
                {stats.map(s => (
                  <div key={s.id} className="hf-stat">
                    <div className="hf-stat-icon" style={{ background: s.color + '14', color: s.color }}>
                      <s.icon size={15} />
                    </div>
                    <div>
                      <div className="hf-stat-val" style={{ color: s.color }}>{s.value}</div>
                      <div className="hf-stat-label">{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hf-module-grid">
                {quickActions.map(action => (
                  <motion.div
                    key={action.id}
                    className="hf-module"
                    onClick={() => handleQuickAction(action.id)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="hf-mod-icon" style={{ background: action.color + '14', color: action.color }}>
                      <action.icon size={16} />
                    </div>
                    <div className="hf-mod-info">
                      <strong>{action.title}</strong>
                      <span>{action.desc}</span>
                    </div>
                    <ChevronRight size={14} className="hf-mod-arrow" />
                  </motion.div>
                ))}
              </div>

              <div className="hf-ai">
                <Sparkles size={16} />
                <span>Assistant Financier — Analysez la trésorerie, anticipez les impayés et optimisez la santé financière</span>
                <div className="hf-ai-badges">
                  <span><TrendingUp size={12} /> Prévisions</span>
                  <span><BarChart3 size={12} /> Analyses</span>
                </div>
              </div>
            </motion.div>
          ) : activeTab === 'facturation' ? (
            <motion.div key="facturation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Facturation noLayout />
            </motion.div>
          ) : activeTab === 'comptabilite' ? (
            <motion.div key="comptabilite" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Comptabilite noLayout />
            </motion.div>
          ) : activeTab === 'salaires' ? (
            <motion.div key="salaires" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Salaires noLayout />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              className="hf-content"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              {placeholder(mainTabs.find(t => t.id === activeTab)?.label || activeTab)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default HubFinancier;
