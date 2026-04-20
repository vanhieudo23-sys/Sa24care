import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { 
  LayoutDashboard, Users, Heart, Users2, Calendar, 
  Stethoscope, FileText, Book, MessageSquare, LogOut, ChevronLeft, CheckCircle, Package, BarChart3, Building2, Globe,
  Palette, Sun, Moon, Droplets, Leaf, Zap
} from 'lucide-react';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
  showBack?: boolean;
}

const THEMES = [
  { id: 'default', name: 'CareFlow', icon: Leaf, color: '#14532d' },
  { id: 'midnight', name: 'Midnight', icon: Moon, color: '#1e3a8a' },
  { id: 'sunrise', name: 'Sunrise', icon: Sun, color: '#9a3412' },
  { id: 'forest', name: 'Forest', icon: Droplets, color: '#064e3b' },
  { id: 'royal', name: 'Royal', icon: Zap, color: '#581c87' },
];

const Layout: React.FC<LayoutProps> = ({ children, title, showBack = true }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'default');
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <div className="layout-container" data-theme={theme}>
      <aside className="layout-sidebar glass">
        <div className="sidebar-brand" onClick={() => navigate('/')}>
          <Logo size="small" variant="standard" />
        </div>
        
        <nav className="sidebar-nav">
          <NavItem icon={LayoutDashboard} label="Dashboard" active={isHome} onClick={() => navigate('/')} />
          
          <div className="nav-separator">INSTITUTIONNEL</div>
          <NavItem icon={Building2} label="Partenaires Institutions" active={location.pathname === '/partenaires'} onClick={() => navigate('/partenaires')} />
          <NavItem icon={Globe} label="Portail Curateurs/Doc" active={location.pathname === '/portail-partenaire'} onClick={() => navigate('/portail-partenaire')} />
          <NavItem icon={BarChart3} label="Statistiques & OFS" active={location.pathname.startsWith('/statistiques')} onClick={() => navigate('/statistiques')} />
          
          <div className="nav-separator">GESTION PATIENTS</div>
          <NavItem icon={Heart} label="Liste Patients" active={location.pathname.startsWith('/patients')} onClick={() => navigate('/patients')} />
          <NavItem icon={Calendar} label="Planning Quotidien" active={location.pathname === '/planification'} onClick={() => navigate('/planification')} />
          <NavItem icon={Calendar} label="Planning Mensuel" active={location.pathname === '/planning-mensuel'} onClick={() => navigate('/planning-mensuel')} />
          <NavItem icon={Users} label="Foyer de Jour" active={location.pathname.startsWith('/foyer-de-jour')} onClick={() => navigate('/foyer-de-jour')} />
          
          <div className="nav-separator">RESSOURCES HUMAINES</div>
          <NavItem icon={Users2} label="Collaborateurs" active={location.pathname === '/rh'} onClick={() => navigate('/rh')} />
          <NavItem icon={FileText} label="Absences & Certificats" active={location.pathname === '/absences'} onClick={() => navigate('/absences')} />
          <NavItem icon={CheckCircle} label="Espace Soignant" active={location.pathname.startsWith('/mon-planning')} onClick={() => navigate('/mon-planning')} />
          
          <div className="nav-separator">MÉTIER & SOINS</div>
          <NavItem icon={Stethoscope} label="Planification OPAS" active={location.pathname.startsWith('/opas')} onClick={() => navigate('/opas')} />
          <NavItem icon={Package} label="Stocks & Consommables" active={location.pathname.startsWith('/stocks')} onClick={() => navigate('/stocks')} />
          
          <div className="nav-separator">FINANCES & COMPTA</div>
          <NavItem icon={FileText} label="Facturation" active={location.pathname.startsWith('/facturation')} onClick={() => navigate('/facturation')} />
          <NavItem icon={Book} label="Comptabilité" active={location.pathname.startsWith('/comptabilite')} onClick={() => navigate('/comptabilite')} />
        </nav>

        <div className="sidebar-footer">
          <NavItem icon={LogOut} label="Déconnexion" onClick={() => {
            localStorage.removeItem('token');
            navigate('/login');
          }} />
        </div>
      </aside>

      <div className="layout-content">
        <header className="content-header glass">
          <div className="header-left">
            {showBack && !isHome && (
              <button className="back-btn" onClick={() => navigate(-1)}>
                <ChevronLeft size={20} />
              </button>
            )}
            <h2>{title}</h2>
          </div>
          
          <div className="header-right">
            <div className="theme-switcher-container">
              <button className="header-icon-btn" onClick={() => setShowThemeMenu(!showThemeMenu)}>
                <Palette size={20} />
              </button>
              {showThemeMenu && (
                <div className="theme-menu animate-fade-in glass">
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
            
            <button className="header-icon-btn">
              <MessageSquare size={20} />
            </button>
            
            <div className="user-profile">
              <div className="user-avatar">AD</div>
              <div className="user-info">
                <span className="user-name">Admin</span>
                <span className="user-role">Superviseur</span>
              </div>
            </div>
          </div>
        </header>
        
        <main className="main-viewport animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
};

interface NavItemProps {
  icon: any;
  label: string;
  active?: boolean;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon: Icon, label, active, onClick }) => (
  <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}>
    <div className="nav-icon-box">
      <Icon size={18} />
    </div>
    <span>{label}</span>
  </button>
);

export default Layout;
