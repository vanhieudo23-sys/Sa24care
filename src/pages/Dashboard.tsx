import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import {
  TrendingUp, TrendingDown, DollarSign, Users, UserPlus,
  Activity, Calendar, CreditCard, FileText, Heart,
  Stethoscope, Package, Building2, BarChart3, ArrowRight,
  Clock, CheckCircle2, AlertTriangle, ChevronRight,
  Sparkles, Bell, Zap, Search, MoreHorizontal, Home
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import NotificationSystem from '../components/notifications/NotificationSystem';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    const fetchData = async () => {
      try {
        const [billingRes, patientsRes] = await Promise.allSettled([
          api.get('/billing/stats'),
          api.get('/patients?limit=1'),
        ]);
        const billingStats = billingRes.status === 'fulfilled' ? billingRes.value.data : {};
        setStats(billingStats);
      } catch (e) {
        console.log('Stats not yet available');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    return () => clearInterval(timer);
  }, []);

  const caMensuel = stats?.chiffreAffairesMensuel || 142500;
  const enAttente = stats?.encaissementEnAttente || 28400;
  const tauxRecouvrement = stats?.tauxRecouvrement || 80.1;
  const totalFactures = stats?.totalFactures || 248;

  const quickLinks = [
    { label: 'Patients', path: '/patients', icon: Users, color: '#3b82f6', desc: 'Gestion des dossiers' },
    { label: 'Planification', path: '/planification', icon: Calendar, color: '#10b981', desc: 'Tournées & Soins' },
    { label: 'Facturation', path: '/facturation', icon: CreditCard, color: '#f59e0b', desc: 'Recettes & Assurances' },
    { label: 'OPAS', path: '/opas', icon: Stethoscope, color: '#8b5cf6', desc: 'Mandats cliniques' },
    { label: 'RH', path: '/rh', icon: Users, color: '#ec4899', desc: 'Équipes & Salaires' },
    { label: 'Comptabilité', path: '/hub-financier', icon: FileText, color: '#0ea5e9', desc: 'Bilan & Analytique' },
    { label: 'Stocks', path: '/stocks', icon: Package, color: '#f97316', desc: 'Fournitures' },
    { label: 'Partenaires', path: '/partenaires', icon: Building2, color: '#14b8a6', desc: 'Réseau externe' },
    { label: 'Soignants', path: '/hub-soignants', icon: Stethoscope, color: '#6366f1', desc: 'Commandes & Suivi' },
    { label: 'Divers', path: '/hub-divers', icon: Package, color: '#94a3b8', desc: 'Stocks & Amélioration' },
    { label: 'Plan Ménage', path: '/plan-menage', icon: Home, color: '#f43f5e', desc: 'Protocoles de nettoyage' },
  ];

  const monthlyRevenue = [
    { month: 'Jan', value: 118, charges: 72 },
    { month: 'Fév', value: 125, charges: 78 },
    { month: 'Mar', value: 138, charges: 81 },
    { month: 'Avr', value: 142, charges: 85 },
    { month: 'Mai', value: 156, charges: 88 },
    { month: 'Juin', value: 148, charges: 82 },
    { month: 'Juil', value: 162, charges: 90 },
    { month: 'Aoû', value: 155, charges: 87 },
    { month: 'Sep', value: 170, charges: 95 },
    { month: 'Oct', value: 165, charges: 92 },
    { month: 'Nov', value: 178, charges: 98 },
    { month: 'Déc', value: 195, charges: 105 },
  ];

  const maxBar = Math.max(...monthlyRevenue.map(m => Math.max(m.value, m.charges)));

  return (
    <Layout title="" showBack>
      <div className="cf-admin-dashboard-v7 cf-page-habit">
        
        {/* Integrated Welcome Header */}
        <header className="dash-v7-header-premium">
          <div className="welcome-banner-v7">
            <div className="welcome-avatar-v7">A</div>
            <div className="welcome-content-v7">
              <motion.h1 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="welcome-title-v7"
              >
                Bonjour, Direction <Sparkles size={24} className="sparkle-icon" />
              </motion.h1>
              <p className="welcome-subtitle-v7">État de santé de SA24 CARE • {currentTime.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            </div>
          </div>

          <div className="header-controls-v7">
            <div className="dash-search-premium">
              <Search size={18} />
              <input type="text" placeholder="Rechercher patient, facture..." />
            </div>
            
            <div className="header-status-v7">
              <div className="clock-glass-v7">
                <Clock size={16} />
                <span>{currentTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <NotificationSystem />
              <button className="cf-btn cf-btn-primary">
                <Zap size={18} />
                <span>SA24 CARE AI</span>
              </button>
            </div>
          </div>
        </header>

        <div className="dash-v7-grid">
          {/* Main Content Column */}
          <div className="dash-v7-main-col">
            
            {/* KPI Section */}
            <section className="dash-v7-section">
              <div className="section-header">
                <h3>Performances Clés</h3>
                <button className="text-btn">Voir rapport complet <ChevronRight size={14} /></button>
              </div>
              <div className="kpi-grid-v7">
                <motion.div whileHover={{ y: -5, scale: 1.02 }} className="kpi-card-v7 blue">
                  <div className="kpi-icon"><DollarSign size={22} /></div>
                  <div className="kpi-data">
                    <span className="label">Chiffre d'Affaires</span>
                    <span className="value">{caMensuel.toLocaleString()} <small>CHF</small></span>
                    <span className="trend positive"><TrendingUp size={14} /> +12.5%</span>
                  </div>
                  <div className="kpi-bg-icon"><DollarSign size={80} /></div>
                </motion.div>

                <motion.div whileHover={{ y: -5, scale: 1.02 }} className="kpi-card-v7 green">
                  <div className="kpi-icon"><Users size={22} /></div>
                  <div className="kpi-data">
                    <span className="label">Patients Actifs</span>
                    <span className="value">603</span>
                    <span className="trend positive"><TrendingUp size={14} /> +14 nouveaux</span>
                  </div>
                  <div className="kpi-bg-icon"><Users size={80} /></div>
                </motion.div>

                <motion.div whileHover={{ y: -5, scale: 1.02 }} className="kpi-card-v7 amber">
                  <div className="kpi-icon"><Clock size={22} /></div>
                  <div className="kpi-data">
                    <span className="label">En Attente</span>
                    <span className="value">{enAttente.toLocaleString()} <small>CHF</small></span>
                    <span className="trend neutral">248 factures</span>
                  </div>
                  <div className="kpi-bg-icon"><Clock size={80} /></div>
                </motion.div>

                <motion.div whileHover={{ y: -5, scale: 1.02 }} className="kpi-card-v7 purple">
                  <div className="kpi-icon"><Zap size={22} /></div>
                  <div className="kpi-data">
                    <span className="label">Taux Occupation</span>
                    <span className="value">87%</span>
                    <span className="trend positive"><TrendingUp size={14} /> +3.2%</span>
                  </div>
                  <div className="kpi-bg-icon"><Activity size={80} /></div>
                </motion.div>
              </div>
            </section>

            {/* Charts Section */}
            <section className="dash-v7-section">
              <div className="section-header">
                <h3>Analytique Financière</h3>
                <div className="chart-tabs">
                  <button className="tab-btn active">Revenus</button>
                  <button className="tab-btn">Charges</button>
                  <button className="tab-btn">Marge</button>
                </div>
              </div>
              <div className="chart-card-v7">
                <div className="chart-legend-v7">
                  <div className="legend-item"><span className="dot blue"></span> Revenus</div>
                  <div className="legend-item"><span className="dot amber"></span> Charges</div>
                </div>
                <div className="v7-bar-chart">
                  {monthlyRevenue.map((m, i) => (
                    <div key={i} className="v7-bar-group">
                      <div className="v7-bar-stack">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${(m.value / maxBar) * 100}%` }}
                          whileHover={{ scaleX: 1.1, filter: 'brightness(1.2)' }}
                          transition={{ delay: i * 0.05 }}
                          className="bar-v7 revenue"
                        />
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${(m.charges / maxBar) * 100}%` }}
                          whileHover={{ scaleX: 1.1, filter: 'brightness(1.2)' }}
                          transition={{ delay: i * 0.05 + 0.2 }}
                          className="bar-v7 charges"
                        />
                      </div>
                      <span className="bar-label-v7">{m.month}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Quick Access Grid */}
            <section className="dash-v7-section">
              <div className="section-header">
                <h3>Raccourcis Opérationnels</h3>
              </div>
              <div className="quick-access-v7">
                {quickLinks.map((link, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="quick-card-v7"
                    onClick={() => navigate(link.path)}
                  >
                    <div className="quick-icon-v7" style={{ background: `${link.color}15`, color: link.color }}>
                      <link.icon size={24} />
                    </div>
                    <div className="quick-info-v7">
                      <strong>{link.label}</strong>
                      <span>{link.desc}</span>
                    </div>
                    <ChevronRight size={16} className="arrow" />
                  </motion.button>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar Column */}
          <div className="dash-v7-side-col">
            
            {/* AI Insights Card */}
            <div className="ai-insight-card-v7">
              <div className="ai-header">
                <Sparkles size={20} />
                <span>SA24 CARE Insights IA</span>
              </div>
              <div className="ai-content">
                <p><strong>Hausse d'activité détectée:</strong> Le volume de facturation a augmenté de 15% par rapport au mois dernier. Prévoyez un renfort administratif pour le recouvrement.</p>
                <div className="ai-actions">
                  <button className="ai-action-btn">Optimiser le workflow</button>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="recent-activity-v7">
              <div className="section-header">
                <h3>Activités Récentes</h3>
                <button className="icon-btn"><MoreHorizontal size={18} /></button>
              </div>
              <div className="activity-list-v7">
                {[
                  { icon: UserPlus, color: '#3b82f6', text: 'Nouveau patient: Hans-Ulrich Schmid', time: 'Il y a 10 min' },
                  { icon: CheckCircle2, color: '#10b981', text: 'Facture #4502 validée (Groupe Mutuel)', time: 'Il y a 25 min' },
                  { icon: AlertTriangle, color: '#f59e0b', text: 'Retard planning: Tournée Bienne-Sud', time: 'Il y a 1h' },
                  { icon: DollarSign, color: '#7c3aed', text: 'Paiement reçu: 4,250 CHF (CSS)', time: 'Il y a 2h' },
                  { icon: FileText, color: '#ec4899', text: 'Contrat signé: Mme Petitpierre', time: 'Il y a 4h' },
                ].map((act, i) => (
                  <div key={i} className="activity-item-v7">
                    <div className="act-icon-v7" style={{ background: `${act.color}15`, color: act.color }}>
                      <act.icon size={16} />
                    </div>
                    <div className="act-details-v7">
                      <p>{act.text}</p>
                      <span>{act.time}</span>
                    </div>
                  </div>
                ))}
              </div>
              <button className="view-all-btn">Voir tout l'historique</button>
            </div>

            {/* Team Status Mini Widget */}
            <div className="team-status-v7">
               <div className="section-header">
                 <h3>Équipe en service</h3>
                 <span className="online-count">12 en ligne</span>
               </div>
               <div className="team-avatars-v7">
                 {[1, 2, 3, 4, 5].map(i => (
                   <div key={i} className="avatar-v7" title="Soignant en service" />
                 ))}
                 <div className="avatar-more-v7">+7</div>
               </div>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
