import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Logo from './Logo';
import ThemeSelector from './ThemeSelector';
import { useAuthContext } from '../context/AuthContext';
import {
  LayoutDashboard, Heart, Users2, Calendar,
  Stethoscope, Package, Building2, CreditCard,
  MapPin, Mail, Clock, LogOut,
  Menu, X, Home, PlusCircle, Calendar as CalendarIcon,
  ChevronUp, Palette, Settings, User as UserIcon
} from 'lucide-react';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
  showBack?: boolean;
  extraHeaderContent?: React.ReactNode;
}

interface TabItem {
  label: string;
  path: string;
  icon: any;
  children?: TabItem[];
}

const ADMIN_TABS: TabItem[] = [
  { label: 'Tableau de Bord', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Patients', path: '/patients', icon: Heart },
  { label: 'Planification', path: '/planification', icon: Calendar },
  { label: 'RH', path: '/rh', icon: Users2 },
  { label: 'Finance', path: '/finance', icon: CreditCard },
  { label: 'OPAS', path: '/opas', icon: Stethoscope },
  { label: 'Foyer de Jour', path: '/foyer-de-jour', icon: Building2 },
  { label: 'Soignants', path: '/hub-soignants', icon: Stethoscope },
  { label: 'Divers', path: '/hub-divers', icon: Package },
];

const STAFF_TABS: TabItem[] = [
  { label: 'Ma Tournée', path: '/dashboard-soignant', icon: MapPin },
  { label: 'Planning', path: '/mon-planning', icon: CalendarIcon },
  { label: 'OPAS', path: '/opas', icon: Stethoscope },
  { label: 'Enregistrer', path: '/enregistrer-actions', icon: PlusCircle },
  { label: 'Patients', path: '/patients', icon: Heart },
  { label: 'Messages', path: '/messages', icon: Mail },
];

const Layout: React.FC<LayoutProps> = ({ children, title, showBack, extraHeaderContent }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuthContext();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const isStaff = user?.role === 'STAFF' || user?.role === 'NURSE' || user?.role === 'EMPLOYEE';
  const tabs = isStaff ? STAFF_TABS : ADMIN_TABS;
  const logoDestination = isStaff ? '/dashboard-soignant' : '/dashboard';
  const loginDestination = isStaff ? '/login-soignant' : '/login';

  /* Close sidebar on route change (mobile) */
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const activeTab = tabs.find(t =>
    location.pathname === t.path || location.pathname.startsWith(t.path + '/')
  );

  const handleNavClick = (path: string) => {
    navigate(path);
    setSidebarOpen(false);
  };

  return (
    <div className="cf-layout">
      {/* Mobile hamburger button */}
      <button className="cf-hamburger" onClick={() => setSidebarOpen(true)} aria-label="Menu">
        <Menu size={24} />
      </button>

      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div className="cf-sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <nav className={`cf-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="cf-sidebar-mobile-header">
          <button className="cf-sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Fermer">
            <X size={22} />
          </button>
        </div>
        <div className="cf-logo-container" onClick={() => handleNavClick(logoDestination)}>
          <Logo size={40} />
          <div className="cf-logo-text">
            <span className="cf-logo-main">SA24 CARE</span>
            <span className="cf-logo-sub">Staff Hub</span>
          </div>
        </div>

        <div className="cf-nav-items">
          {tabs.map(tab => (
            <button
              key={tab.label}
              className={`cf-nav-item ${activeTab?.label === tab.label ? 'active' : ''}`}
              onClick={() => handleNavClick(tab.path)}
            >
              <tab.icon size={20} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="cf-sidebar-footer">
          <div className={`cf-user-profile ${showUserMenu ? 'active' : ''}`}>
            {showUserMenu && (
              <div className="cf-user-menu-popover">
                <div className="cf-menu-section-label">Apparence</div>
                <ThemeSelector />
                <div className="cf-menu-divider" />
                <button className="cf-menu-item" onClick={() => { logout(); handleNavClick(loginDestination); }}>
                  <LogOut size={16} />
                  <span>Déconnexion</span>
                </button>
              </div>
            )}
            <button className="cf-user-card" onClick={() => setShowUserMenu(!showUserMenu)}>
              <div className="cf-user-avatar">
                {user?.name?.charAt(0) || <UserIcon size={18} />}
              </div>
              <div className="cf-user-info">
                <span className="cf-user-name">{user?.name || 'Utilisateur'}</span>
                <span className="cf-user-role">{user?.role || 'Personnel'}</span>
              </div>
              <ChevronUp size={16} className={`cf-user-chevron ${showUserMenu ? 'rotate' : ''}`} />
            </button>
          </div>
        </div>
      </nav>

      <main className="cf-main">
        <div className="cf-content">
          {children}
        </div>
      </main>

      {/* Mobile bottom navigation */}
      {isStaff ? (
        <nav className="cf-bottom-nav">
          <button className={`cf-bottom-nav-item ${location.pathname.startsWith('/dashboard-soignant') ? 'active' : ''}`} onClick={() => handleNavClick('/dashboard-soignant')}>
            <MapPin size={22} /><span>Tournée</span>
          </button>
          <button className={`cf-bottom-nav-item ${location.pathname.startsWith('/planification') ? 'active' : ''}`} onClick={() => handleNavClick('/planification')}>
            <Calendar size={22} /><span>Planning</span>
          </button>
          <button className={`cf-bottom-nav-item ${location.pathname.startsWith('/feuille-temps') ? 'active' : ''}`} onClick={() => handleNavClick('/feuille-temps')}>
            <Clock size={22} /><span>Temps</span>
          </button>
          <button className={`cf-bottom-nav-item ${location.pathname.startsWith('/enregistrer') ? 'active' : ''}`} onClick={() => handleNavClick('/enregistrer')}>
            <PlusCircle size={22} /><span>Plus</span>
          </button>
        </nav>
      ) : (
        <nav className="cf-bottom-nav">
          <button className={`cf-bottom-nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`} onClick={() => handleNavClick('/dashboard')}>
            <Home size={22} /><span>Accueil</span>
          </button>
          <button className={`cf-bottom-nav-item ${location.pathname.startsWith('/planification') ? 'active' : ''}`} onClick={() => handleNavClick('/planification')}>
            <Calendar size={22} /><span>Planning</span>
          </button>
          <button className={`cf-bottom-nav-item ${location.pathname.startsWith('/patients') ? 'active' : ''}`} onClick={() => handleNavClick('/patients')}>
            <Heart size={22} /><span>Patients</span>
          </button>
          <button className={`cf-bottom-nav-item ${location.pathname.startsWith('/rh') ? 'active' : ''}`} onClick={() => handleNavClick('/rh')}>
            <Users2 size={22} /><span>RH</span>
          </button>
          <button className={`cf-bottom-nav-item ${location.pathname.startsWith('/finance') ? 'active' : ''}`} onClick={() => handleNavClick('/finance')}>
            <CreditCard size={22} /><span>Finance</span>
          </button>
        </nav>
      )}
    </div>
  );
};

export default Layout;
