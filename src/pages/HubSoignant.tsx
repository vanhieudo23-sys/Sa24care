import { useNavigate } from 'react-router-dom';
import LayoutSoignant from '../components/LayoutSoignant';
import { StaffPlanningProvider, useStaffPlanning } from '../context/StaffPlanningContext';
import { useAuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  MapPin, Calendar, Package,
  Clock, Activity, ChevronRight, Stethoscope,
  Users, ClipboardList
} from 'lucide-react';
import './HubSoignant.css';

const QUICK_LINKS = [
  { label: 'Mes Tournées', desc: 'Prestations du jour', path: '/dashboard-soignant', icon: MapPin, color: '#3b82f6' },
  { label: 'Planning Mensuel', desc: 'Vue globale de l\'équipe', path: '/planification', icon: Calendar, color: '#10b981' },
  { label: 'Planning Quotidien', desc: 'Détail journalier', path: '/planification-quotidien', icon: Clock, color: '#f59e0b' },
  { label: 'Mon Planning', desc: 'Planning personnel', path: '/mon-planning', icon: ClipboardList, color: '#8b5cf6' },
  { label: 'Commande', desc: 'Médicaments & matériel', path: '/soignants?tab=commandes', icon: Package, color: '#f97316' },
];

const HubContent = () => {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const p = useStaffPlanning();

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayPrestations = p.uniqueDates.includes(todayStr) ? todayStr : p.uniqueDates[p.uniqueDates.length - 1];

  return (
    <div className="hs-container">
      {/* Welcome */}
      <motion.div
        className="hs-welcome"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="hs-welcome-left">
          <div className="hs-avatar">
            <Stethoscope size={24} />
          </div>
          <div>
            <h1>Bonjour{p.matchedCaregiverName ? `, ${p.matchedCaregiverName.split(' ')[0]}` : user?.name ? `, ${user.name.split(' ')[0]}` : ''}</h1>
            <p>{format(new Date(), 'EEEE d MMMM', { locale: fr })} • {p.matchedCaregiverName || 'Soignant'}</p>
          </div>
        </div>
      </motion.div>

      {/* Quick KPIs */}
      <div className="hs-kpi-row">
        <div className="hs-kpi blue">
          <MapPin size={20} />
          <div>
            <strong>{p.grandTotals.count}</strong>
            <span>Prestations</span>
          </div>
        </div>
        <div className="hs-kpi green">
          <Clock size={20} />
          <div>
            <strong>{p.grandTotals.actualHours.toFixed(1)}h</strong>
            <span>Temps effectif</span>
          </div>
        </div>
        <div className="hs-kpi amber">
          <Activity size={20} />
          <div>
            <strong>{p.grandTotals.validated}/{p.grandTotals.count}</strong>
            <span>Validées</span>
          </div>
        </div>
      </div>

      {/* Quick links grid */}
      <div className="hs-section">
        <h2 className="hs-section-title">Accès Rapides</h2>
        <div className="hs-links-grid">
          {QUICK_LINKS.map((link, i) => (
            <motion.button
              key={link.path}
              className="hs-link-card"
              onClick={() => navigate(link.path)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="hs-link-icon" style={{ background: link.color + '15', color: link.color }}>
                <link.icon size={22} />
              </div>
              <div className="hs-link-info">
                <span className="hs-link-label">{link.label}</span>
                <span className="hs-link-desc">{link.desc}</span>
              </div>
              <ChevronRight size={18} className="hs-link-arrow" />
            </motion.button>
          ))}
        </div>
      </div>

      {/* Team section */}
      <div className="hs-section">
        <h2 className="hs-section-title">Aujourd'hui</h2>
        <button className="hs-today-btn" onClick={() => navigate('/dashboard-soignant')}>
          <Users size={18} />
          <span>Voir les tournées du jour</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

const HubSoignant = () => (
  <StaffPlanningProvider>
    <LayoutSoignant title="Accueil">
      <HubContent />
    </LayoutSoignant>
  </StaffPlanningProvider>
);

export default HubSoignant;
