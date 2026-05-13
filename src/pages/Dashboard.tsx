import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import {
  TrendingUp, TrendingDown, DollarSign, Users,
  Activity, Calendar, CreditCard, FileText,   
  Stethoscope, Package, Building2, BarChart3, ArrowRight,
  Clock, AlertTriangle, ChevronRight,
  Sparkles, Home
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import './Dashboard.css';

interface Invoice {
  id: string;
  amount: number;
  date: string;
}

interface UserStats {
  total: number;
  admins: number;
  staff: number;
  nurses: number;
  employees: number;
}

interface FinancialData {
  income: number;
  expenses: number;
  netResult: number;
  details: {
    invoices: number;
    salaries: number;
    other: number;
  };
}

const MONTHS_SHORT = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [chartTab, setChartTab] = useState<'revenue' | 'charges' | 'analytics'>('revenue');

  const [patientCount, setPatientCount] = useState<number | null>(null);
  const [userStats, setUserStats] = useState<UserStats>({ total: 0, admins: 0, staff: 0, nurses: 0, employees: 0 });
  const [financialData, setFinancialData] = useState<FinancialData>({ income: 0, expenses: 0, netResult: 0, details: { invoices: 0, salaries: 0, other: 0 } });
  const [monthlyRevenue, setMonthlyRevenue] = useState<Array<{ month: string; revenue: number }>>([]);
  const [unpaidTotal, setUnpaidTotal] = useState<number | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);

    const fetchDashboardData = async () => {
      try {
        const [patientsRes, usersRes, accountingRes, invoicesRes] = await Promise.allSettled([
          api.get('/patients'),
          api.get('/users/stats'),
          api.get('/accounting/reports/pl'),
          api.get('/billing/invoices'),
        ]);

        if (patientsRes.status === 'fulfilled') {
          const patients = patientsRes.value.data;
          setPatientCount(Array.isArray(patients) ? patients.length : 0);
        }
        if (usersRes.status === 'fulfilled') {
          setUserStats(usersRes.value.data);
        }
        if (accountingRes.status === 'fulfilled') {
          setFinancialData(accountingRes.value.data);
        }
        if (invoicesRes.status === 'fulfilled') {
          const invoices: Invoice[] = invoicesRes.value.data;
          const now = new Date();
          const months: Array<{ month: string; revenue: number }> = [];
          for (let i = 11; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthLabel = MONTHS_SHORT[d.getMonth()];
            const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
            const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
            const monthlyTotal = invoices
              .filter(inv => {
                const invDate = new Date(inv.date);
                return invDate >= monthStart && invDate <= monthEnd;
              })
              .reduce((sum, inv) => sum + inv.amount, 0);
            months.push({ month: monthLabel, revenue: monthlyTotal });
          }
          setMonthlyRevenue(months);

          const unpaid = invoices
            .filter(inv => inv.status !== 'PAID' && inv.status !== 'paid')
            .reduce((sum, inv) => sum + inv.amount, 0);
          setUnpaidTotal(unpaid);
        }
      } catch (e) {
        console.error('Dashboard fetch error:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    return () => clearInterval(timer);
  }, []);

  const maxBar = Math.max(...monthlyRevenue.map(m => m.revenue), 1);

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
    { label: 'Divers', path: '/hub-divers', icon: Package, color: '#94a3b8', desc: 'Matériel & Amélioration' },
    { label: 'Plan Ménage', path: '/plan-menage', icon: Home, color: '#f43f5e', desc: 'Protocoles de nettoyage' },
  ];

  return (
    <Layout title="" showBack>
      <div className="cf-admin-dashboard-v7">
        <header className="dash-v7-header-premium">
          <div className="welcome-banner-v7">
            <div className="welcome-avatar-v7">D</div>
            <div className="welcome-content-v7">
              <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="welcome-title-v7"
              >
                Bonjour, Direction
              </motion.h1>
              <p className="welcome-subtitle-v7">
                Vue d'ensemble de SA24 CARE · {currentTime.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </div>
          </div>

          <div className="header-controls-v7">
            <div className="header-status-v7">
              <div className="clock-glass-v7">
                <Clock size={16} />
                <span>{currentTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="dash-v7-loading">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              style={{ width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#10b981', borderRadius: '50%' }}
            />
            <p>Chargement du tableau de bord...</p>
          </div>
        ) : (
          <div className="dash-v7-grid">
            <div className="dash-v7-main-col">
              <section className="dash-v7-section">
                <div className="section-header">
                  <h3>Indicateurs Clés</h3>
                  <button className="text-btn" onClick={() => navigate('/hub-financier')}>
                    Voir rapport financier <ChevronRight size={16} />
                  </button>
                </div>
                <div className="kpi-grid-v7">
                  <motion.div whileHover={{ y: -5 }} className="kpi-card-v7 blue">
                    <div className="kpi-icon"><DollarSign size={24} /></div>
                    <div className="kpi-data">
                      <span className="label">Chiffre d'Affaires</span>
                      <span className="value">
                        {financialData.income.toLocaleString()} <small>CHF</small>
                      </span>
                      <span className="trend neutral">
                        {financialData.details.invoices.toLocaleString()} CHF facturés
                      </span>
                    </div>
                    <div className="kpi-bg-icon"><DollarSign size={80} /></div>
                  </motion.div>

                  <motion.div whileHover={{ y: -5 }} className="kpi-card-v7 green">
                    <div className="kpi-icon"><Users size={24} /></div>
                    <div className="kpi-data">
                      <span className="label">Patients Actifs</span>
                      <span className="value">{patientCount !== null ? patientCount : '—'}</span>
                      <span className="trend neutral">
                        {userStats.total} collaborateurs
                      </span>
                    </div>
                    <div className="kpi-bg-icon"><Users size={80} /></div>
                  </motion.div>

                  <motion.div whileHover={{ y: -5 }} className="kpi-card-v7 amber">
                    <div className="kpi-icon"><Clock size={24} /></div>
                    <div className="kpi-data">
                      <span className="label">Encaissement Attendu</span>
                      <span className="value">
                        {unpaidTotal !== null ? unpaidTotal.toLocaleString() : '—'} <small>CHF</small>
                      </span>
                      <span className="trend neutral">Factures en attente</span>
                    </div>
                    <div className="kpi-bg-icon"><Clock size={80} /></div>
                  </motion.div>

                  <motion.div whileHover={{ y: -5 }} className="kpi-card-v7 purple">
                    <div className="kpi-icon"><Activity size={24} /></div>
                    <div className="kpi-data">
                      <span className="label">Résultat Net</span>
                      <span className="value">
                        {financialData.netResult.toLocaleString()} <small>CHF</small>
                      </span>
                      <span className={financialData.netResult >= 0 ? 'trend positive' : 'trend negative'}>
                        {financialData.netResult >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        {' '}Résultat comptable
                      </span>
                    </div>
                    <div className="kpi-bg-icon"><Activity size={80} /></div>
                  </motion.div>
                </div>
              </section>

              <section className="dash-v7-section">
                <div className="section-header">
                  <h3>Croissance & Revenus</h3>
                  <div className="chart-tabs">
                    <button
                      className={`tab-btn ${chartTab === 'revenue' ? 'active' : ''}`}
                      onClick={() => setChartTab('revenue')}
                    >
                      Revenus
                    </button>
                    <button
                      className={`tab-btn ${chartTab === 'charges' ? 'active' : ''}`}
                      onClick={() => setChartTab('charges')}
                    >
                      Charges
                    </button>
                    <button
                      className={`tab-btn ${chartTab === 'analytics' ? 'active' : ''}`}
                      onClick={() => setChartTab('analytics')}
                    >
                      Analytique
                    </button>
                  </div>
                </div>
                <div className="chart-card-v7">
                  {chartTab === 'revenue' && (
                    <>
                      <div className="chart-legend-v7">
                        <div className="legend-item"><span className="dot blue"></span> Revenus bruts mensuels</div>
                      </div>
                      <div className="v7-bar-chart">
                        {monthlyRevenue.map((m, i) => (
                          <div key={i} className="v7-bar-group">
                            <div className="v7-bar-stack">
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: `${(m.revenue / maxBar) * 100}%` }}
                                className="bar-v7 revenue"
                              />
                            </div>
                            <span className="bar-label-v7">{m.month}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {chartTab === 'charges' && (
                    <div className="chart-summary-v7">
                      <div className="summary-row">
                        <span>Salaires</span>
                        <strong>{financialData.details.salaries.toLocaleString()} CHF</strong>
                      </div>
                      <div className="summary-row">
                        <span>Autres charges</span>
                        <strong>{financialData.details.other.toLocaleString()} CHF</strong>
                      </div>
                      <div className="summary-row total">
                        <span>Total charges</span>
                        <strong>{financialData.expenses.toLocaleString()} CHF</strong>
                      </div>
                    </div>
                  )}
                  {chartTab === 'analytics' && (
                    <div className="chart-summary-v7">
                      <div className="summary-row">
                        <span>Revenus totaux</span>
                        <strong>{financialData.income.toLocaleString()} CHF</strong>
                      </div>
                      <div className="summary-row">
                        <span>Charges totales</span>
                        <strong>{financialData.expenses.toLocaleString()} CHF</strong>
                      </div>
                      <div className="summary-row total">
                        <span>Marge nette</span>
                        <strong>{financialData.netResult.toLocaleString()} CHF</strong>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              <section className="dash-v7-section">
                <div className="section-header">
                  <h3>Raccourcis de Gestion</h3>
                </div>
                <div className="quick-access-v7">
                  {quickLinks.map((link, i) => (
                    <button
                      key={i}
                      className="quick-card-v7"
                      onClick={() => navigate(link.path)}
                    >
                      <div className="quick-icon-v7" style={{ background: `${link.color}15`, color: link.color }}>
                        <link.icon size={22} />
                      </div>
                      <div className="quick-info-v7">
                        <strong>{link.label}</strong>
                        <span>{link.desc}</span>
                      </div>
                      <ChevronRight size={18} className="arrow" />
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <div className="dash-v7-side-col">
              <div className="ai-insight-card-v7">
                <div className="ai-header">
                  <Sparkles size={20} />
                  <span>Insights SA24 AI</span>
                </div>
                <div className="ai-content">
                  <p>
                    <strong>Aperçu financier :</strong>
                    {financialData.netResult >= 0
                      ? ` Résultat net positif de ${financialData.netResult.toLocaleString()} CHF. Continuez à optimiser les encaissements.`
                      : ` Résultat net déficitaire. Pensez à vérifier les charges et relancer les factures en attente.`}
                  </p>
                  <button className="ai-action-btn" onClick={() => navigate('/opas')}>
                    Analyser les dossiers OPAS
                  </button>
                </div>
              </div>

              <div className="recent-activity-v7">
                <div className="section-header">
                  <h3>Activités Récentes</h3>
                  <button
                    className="icon-btn"
                    style={{ background: 'transparent', border: 'none' }}
                    onClick={() => navigate('/hub-financier')}
                  >
                    <ArrowRight size={18} />
                  </button>
                </div>
                <div className="activity-list-v7">
                  <div className="activity-item-v7">
                    <div className="act-icon-v7" style={{ background: '#eff6ff', color: '#3b82f6' }}>
                      <DollarSign size={16} />
                    </div>
                    <div className="act-details-v7">
                      <p>Revenus totaux : {financialData.income.toLocaleString()} CHF</p>
                      <span>Facturation</span>
                    </div>
                  </div>
                  <div className="activity-item-v7">
                    <div className="act-icon-v7" style={{ background: '#f0fdf4', color: '#10b981' }}>
                      <Users size={16} />
                    </div>
                    <div className="act-details-v7">
                      <p>{patientCount !== null ? patientCount : '—'} patients enregistrés</p>
                      <span>Dossiers patients</span>
                    </div>
                  </div>
                  <div className="activity-item-v7">
                    <div className="act-icon-v7" style={{ background: '#fffbeb', color: '#d97706' }}>
                      <AlertTriangle size={16} />
                    </div>
                    <div className="act-details-v7">
                      <p>{unpaidTotal !== null ? `${unpaidTotal.toLocaleString()} CHF` : '—'} en attente</p>
                      <span>Encaissements</span>
                    </div>
                  </div>
                  <div className="activity-item-v7">
                    <div className="act-icon-v7" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                      <BarChart3 size={16} />
                    </div>
                    <div className="act-details-v7">
                      <p>Résultat net : {financialData.netResult.toLocaleString()} CHF</p>
                      <span>Comptabilité</span>
                    </div>
                  </div>
                </div>
                <button className="view-all-btn" onClick={() => navigate('/hub-financier')}>
                  Historique complet
                </button>
              </div>

              <div className="team-status-v7">
                <div className="section-header">
                  <h3>Effectifs</h3>
                  <span className="online-count">{userStats.total} au total</span>
                </div>
                <div className="team-stats-v7">
                  <div className="team-stat-row" onClick={() => navigate('/rh')} style={{ cursor: 'pointer' }}>
                    <span className="team-stat-label">Admins</span>
                    <span className="team-stat-value">{userStats.admins}</span>
                  </div>
                  <div className="team-stat-row" onClick={() => navigate('/hub-soignants')} style={{ cursor: 'pointer' }}>
                    <span className="team-stat-label">Soignants</span>
                    <span className="team-stat-value">{userStats.staff}</span>
                  </div>
                  <div className="team-stat-row" onClick={() => navigate('/hub-soignants')} style={{ cursor: 'pointer' }}>
                    <span className="team-stat-label">Infirmiers</span>
                    <span className="team-stat-value">{userStats.nurses}</span>
                  </div>
                  <div className="team-stat-row" onClick={() => navigate('/rh')} style={{ cursor: 'pointer' }}>
                    <span className="team-stat-label">Employés</span>
                    <span className="team-stat-value">{userStats.employees}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
