import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { useAuthContext } from '../context/AuthContext';
import {
  Calendar, MapPin,
  Clock, LogOut, Menu, X, Home, Package
} from 'lucide-react';
import './LayoutSoignant.css';

interface LayoutSoignantProps {
  children: React.ReactNode;
  title?: string;
}

const NAV_ITEMS = [
  { label: 'Accueil', path: '/soignant', icon: Home },
  { label: 'Tournées', path: '/dashboard-soignant', icon: MapPin },
  { label: 'Planning', path: '/planification', icon: Calendar },
  { label: 'Mon Planning', path: '/mon-planning', icon: Clock },
  { label: 'Commande', path: '/soignants?tab=commandes', icon: Package },
];

const LayoutSoignant: React.FC<LayoutSoignantProps> = ({ children, title }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuthContext();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  const handleNav = (path: string) => {
    navigate(path);
    setSidebarOpen(false);
  };

  return (
    <div className="ls-layout">
      {/* Top bar */}
      <header className="ls-topbar">
        <button className="ls-hamburger" onClick={() => setSidebarOpen(true)} aria-label="Menu">
          <Menu size={22} />
        </button>
        <div className="ls-topbar-brand" onClick={() => handleNav('/soignant')}>
          <Logo size={28} />
          <span className="ls-topbar-title">SA24CARE</span>
        </div>
        {title && <span className="ls-topbar-page">{title}</span>}
        <div className="ls-topbar-spacer" />
      </header>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="ls-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Slide-in navigation */}
      <nav className={`ls-sidenav ${sidebarOpen ? 'open' : ''}`}>
        <div className="ls-sidenav-header">
          <div className="ls-sidenav-brand">
            <Logo size={32} />
            <div>
              <span className="ls-sidenav-name">SA24CARE</span>
              <span className="ls-sidenav-sub">Espace Soignant</span>
            </div>
          </div>
          <button className="ls-sidenav-close" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="ls-sidenav-items">
          {NAV_ITEMS.map(item => (
            <button
              key={item.path}
              className={`ls-sidenav-item ${location.pathname === item.path || location.pathname.startsWith(item.path + '/') ? 'active' : ''}`}
              onClick={() => handleNav(item.path)}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="ls-sidenav-footer">
          <button className="ls-sidenav-item logout" onClick={() => { logout(); handleNav('/login-soignant'); }}>
            <LogOut size={20} />
            <span>Déconnexion</span>
          </button>
        </div>
      </nav>

      {/* Main content */}
      <main className="ls-main">
        {children}
      </main>

      {/* Bottom nav (mobile) */}
      <nav className="ls-bottom-nav">
        <button className={`ls-bottom-item ${location.pathname === '/soignant' ? 'active' : ''}`} onClick={() => handleNav('/soignant')}>
          <Home size={22} /><span>Accueil</span>
        </button>
        <button className={`ls-bottom-item ${location.pathname.startsWith('/dashboard-soignant') ? 'active' : ''}`} onClick={() => handleNav('/dashboard-soignant')}>
          <MapPin size={22} /><span>Tournées</span>
        </button>
        <button className={`ls-bottom-item ${location.pathname.startsWith('/planification') ? 'active' : ''}`} onClick={() => handleNav('/planification')}>
          <Calendar size={22} /><span>Planning</span>
        </button>
        <button className={`ls-bottom-item ${location.pathname.startsWith('/mon-planning') ? 'active' : ''}`} onClick={() => handleNav('/mon-planning')}>
          <Clock size={22} /><span>Mon Planning</span>
        </button>
        <button className={`ls-bottom-item ${location.pathname.startsWith('/soignants') ? 'active' : ''}`} onClick={() => handleNav('/soignants?tab=commandes')}>
          <Package size={22} /><span>Commande</span>
        </button>
      </nav>
    </div>
  );
};

export default LayoutSoignant;
