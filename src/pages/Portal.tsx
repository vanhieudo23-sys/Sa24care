import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, Heart, Users2, Calendar, Stethoscope, FileText, 
  Book, BarChart3, ShieldCheck, Settings, Bell, Zap, Globe, 
  Building2, Landmark, LogOut, Search, Plus
} from 'lucide-react';
import Logo from '../components/Logo';
import './Portal.css';

const Portal = () => {
  const navigate = useNavigate();

  const mainModules = [
    { id: 'patients', label: 'Patients', sub: 'Dossiers & Suivi', icon: Heart, color: '#ef4444', route: '/patients' },
    { id: 'planification', label: 'Planning', sub: 'Soins & Prestations', icon: Calendar, color: '#10b981', route: '/planification' },
    { id: 'rh', label: 'RH', sub: 'Personnel & Salaire', icon: Users2, color: '#8b5cf6', route: '/rh' },
    { id: 'facturation', label: 'Facturation', sub: 'Factures & Tarifs', icon: FileText, color: '#f59e0b', route: '/facturation' },
    { id: 'comptabilite', label: 'Comptabilité', sub: 'Finances & Budget', icon: Book, color: '#064e3b', route: '/comptabilite' },
    { id: 'partenaires', label: 'Partenaires', sub: 'Institutions & Docs', icon: Building2, color: '#3b82f6', route: '/partenaires' },
    { id: 'soignant', label: 'Espace Soignant', sub: 'Tournées & Vitals', icon: Stethoscope, color: '#ec4899', route: '/login-soignant' },
  ];

  const tools = [
    { id: 'stats', label: 'Statistiques OFS', icon: BarChart3, route: '/statistiques' },
    { id: 'opas', label: 'Ordonnances OPAS', icon: Stethoscope, route: '/opas' },
    { id: 'securite', label: 'Sécurité & Audit', icon: ShieldCheck, route: '/' },
    { id: 'reglages', label: 'Réglages Système', icon: Settings, route: '/' },
  ];

  const [stats, setStats] = React.useState({ patients: 0, staff: 0, billing: 12450 });
  const [loading, setLoading] = React.useState(false); // Ne plus bloquer par défaut

  React.useEffect(() => {
    const fetchStats = async () => {
      try {
        const API_BASE = import.meta.env.VITE_API_URL || '/api';
        const [p, s] = await Promise.all([
          fetch(`${API_BASE}/patients`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }).then(r => r.json()),
          fetch(`${API_BASE}/staff`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }).then(r => r.json())
        ]);
        setStats({ 
          patients: Array.isArray(p) ? p.length : 0, 
          staff: Array.isArray(s) ? s.length : 0, 
          billing: 12450 
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="portal-loading">Chargement...</div>;
  return (
    <div className="portal-v2">
      {/* Top Navbar */}
      <nav className="portal-top-nav">
        <div className="nav-left">
           <Logo size="small" />
        </div>
        <div className="nav-search">
           <Search size={18} />
           <input type="text" placeholder="Rechercher un patient, un collaborateur..." />
        </div>
        <div className="nav-right">
           <button className="nav-icon-btn"><Bell size={20} /></button>
           <div className="admin-profile">
              <div className="admin-avatar">AD</div>
              <span>Administrateur</span>
           </div>
           <button className="nav-logout" onClick={() => navigate('/login')}>
              <LogOut size={18} />
           </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="portal-main-content">
         <header className="main-header-portal">
            <div className="welcome-section">
               <h1>Tableau de Bord <span>Direction</span></h1>
               <p>Gestion centrale de Soins & Accompagnement 24</p>
            </div>
            <button className="quick-action-btn" onClick={() => navigate('/patients')}>
               <Plus size={18} /> Nouveau Patient
            </button>
         </header>

         {/* Quick Stats Banner */}
         <div className="portal-stats-row">
            <div className="p-stat-card">
               <span className="ps-label">Patients Actifs</span>
               <span className="ps-value">{stats.patients}</span>
               <span className="ps-trend pos">Données réelles</span>
            </div>
            <div className="p-stat-card">
               <span className="ps-label">Collaborateurs</span>
               <span className="ps-value">{stats.staff}</span>
               <span className="ps-trend">Inscrits en DB</span>
            </div>
            <div className="p-stat-card">
               <span className="ps-label">Facturation en attente</span>
               <span className="ps-value">{stats.billing.toLocaleString('fr-CH', { minimumFractionDigits: 2 })}</span>
               <span className="ps-currency">CHF</span>
            </div>
         </div>

         {/* Main Modules Grid */}
         <div className="portal-grid-layout">
            <section className="grid-section main-modules">
               <h3>Domaines de Gestion</h3>
               <div className="modules-grid-v2">
                  {mainModules.map(m => (
                    <div key={m.id} className="module-card-v2" onClick={() => navigate(m.route)}>
                       <div className="m-icon-box" style={{ backgroundColor: m.color + '15', color: m.color }}>
                          <m.icon size={24} />
                       </div>
                       <div className="m-info-box">
                          <h4>{m.label}</h4>
                          <p>{m.sub}</p>
                       </div>
                       <div className="m-arrow"><Plus size={16} /></div>
                    </div>
                  ))}
               </div>
            </section>

            <aside className="grid-section tools-aside">
               <h3>Outils & Système</h3>
               <div className="tools-list-v2">
                  {tools.map(t => (
                    <div key={t.id} className="tool-item-v2" onClick={() => navigate(t.route)}>
                       <t.icon size={18} />
                       <span>{t.label}</span>
                    </div>
                  ))}
               </div>

               <div className="support-card">
                  <Zap size={24} color="#f59e0b" />
                  <h4>Support Technique</h4>
                  <p>Besoin d'aide ? Notre équipe est disponible de 08:00 à 18:00.</p>
                  <button className="support-btn">Contacter</button>
               </div>
            </aside>
         </div>
      </main>
    </div>
  );
};

export default Portal;
