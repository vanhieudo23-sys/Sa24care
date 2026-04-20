import React, { useState, useEffect } from 'react';
import { 
  Users, Heart, Users2, Calendar, Stethoscope, 
  FileText, Book, BarChart, Bell, Shield, Settings,
  MessageSquare, LogOut, LayoutDashboard, Coffee,
  Palette, Sun, Moon, Droplets, Leaf, Zap, ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import './Dashboard.css';

const THEMES = [
  { id: 'default', name: 'CareFlow', icon: Leaf, color: '#14532d' },
  { id: 'midnight', name: 'Midnight', icon: Moon, color: '#1e3a8a' },
  { id: 'sunrise', name: 'Sunrise', icon: Sun, color: '#9a3412' },
  { id: 'forest', name: 'Forest', icon: Droplets, color: '#064e3b' },
  { id: 'royal', name: 'Royal', icon: Zap, color: '#581c87' },
];

const modules = [
  { id: 'patients', title: 'Patients', subtitle: 'Dossiers médicaux et suivi complet', icon: Heart, color: '#f43f5e' },
  { id: 'planification', title: 'Planning', subtitle: 'Gestion des tournées et soins', icon: Calendar, color: '#3b82f6' },
  { id: 'rh', title: 'Ressources Humaines', subtitle: 'Dossiers, salaires et contrats', icon: Users2, color: '#8b5cf6' },
  { id: 'opas', title: 'OPAS', subtitle: 'Ordonnances et prestations LAMal', icon: Stethoscope, color: '#10b981' },
  { id: 'facturation', title: 'Facturation', subtitle: 'Participation 65+, transports, foyer', icon: FileText, color: '#f59e0b' },
  { id: 'comptabilite', title: 'Comptabilité', subtitle: 'P&L, budget et plan comptable', icon: Book, color: '#0f172a' },
  { id: 'foyer-de-jour', title: 'Foyer de jour', subtitle: 'Fréquences, repas et activités', icon: Coffee, color: '#06b6d4' },
  { id: 'statistiques', title: 'Statistiques', subtitle: 'Analytique, OFS et rapports', icon: BarChart, color: '#6366f1' },
  { id: 'partenaires', title: 'Partenaires', subtitle: 'Institutions et curateurs', icon: Users, color: '#ec4899' },
  { id: 'stocks', title: 'Stocks', subtitle: 'Inventaire et consommables', icon: Shield, color: '#64748b' },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'default');
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <div className="dashboard-v2" data-theme={theme}>
      <header className="dash-header-v2 glass">
        <Logo size="small" variant="standard" />
        
        <div className="dash-header-right">
          <div className="theme-switcher-container">
            <button className="dash-icon-btn" onClick={() => setShowThemeMenu(!showThemeMenu)}>
              <Palette size={20} />
            </button>
            {showThemeMenu && (
              <div className="theme-menu-dash animate-fade-in glass">
                {THEMES.map(t => (
                  <button key={t.id} className={`theme-option ${theme === t.id ? 'active' : ''}`} onClick={() => { setTheme(t.id); setShowThemeMenu(false); }}>
                    <t.icon size={16} />
                    <span>{t.name}</span>
                    <div className="theme-color-dot" style={{ background: t.color }}></div>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="dash-icon-btn"><Bell size={20} /></button>
          <div className="dash-user">
            <div className="dash-avatar">AD</div>
            <span>Admin</span>
          </div>
          <button className="logout-btn" onClick={() => navigate('/login')}><LogOut size={18} /></button>
        </div>
      </header>

      <main className="dash-content-v2">
        <div className="welcome-banner animate-fade-in">
          <div className="wb-left">
            <h1>Bonjour, <span>Admin</span> 👋</h1>
            <p>Bienvenue sur CareFlow. Voici un aperçu de votre centre de gestion.</p>
          </div>
          <div className="wb-stats">
            <div className="wb-stat"><strong>24</strong><span>Patients actifs</span></div>
            <div className="wb-stat"><strong>12</strong><span>Collaborateurs</span></div>
            <div className="wb-stat"><strong>08</strong><span>Prestations à valider</span></div>
          </div>
        </div>

        <div className="modules-grid-v2">
          {modules.map((m, i) => (
            <div 
              key={m.id} 
              className="module-card-v2 glass animate-slide-up"
              style={{ '--delay': `${i * 0.05}s` } as React.CSSProperties}
              onClick={() => navigate(`/${m.id}`)}
            >
              <div className="mc-icon-box" style={{ background: `${m.color}15`, color: m.color }}>
                <m.icon size={28} />
              </div>
              <div className="mc-info">
                <h3>{m.title}</h3>
                <p>{m.subtitle}</p>
              </div>
              <ChevronRight className="mc-arrow" size={18} />
            </div>
          ))}
        </div>
      </main>
      
      <footer className="dash-footer-v2">
        <p>© 2026 CareFlow System — Infrastructure de soins à domicile</p>
        <div className="footer-links">
          <span>Support</span>
          <span>Documentation</span>
          <span>Sécurité</span>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
