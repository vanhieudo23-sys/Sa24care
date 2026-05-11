import { useState } from 'react';
import Layout from '../components/Layout';
import {
  Users, TrendingUp,
  GraduationCap, ClipboardList, UserPlus, Clock,
  AlertTriangle, ChevronRight, Sparkles, Activity, BarChart3,
  Layers, DollarSign, ChevronDown, MessageCircle, Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './HubRH.css';
import './DomainRH.css';
import GestionEmployes from './GestionEmployes';
import Salaires from './Salaires';
import Absences from './Absences';
import GestionFormationsRH from './GestionFormationsRH';
import GestionLogins from './GestionLogins';

/* ────────────────────────────────────────────────────────────────
   CATEGORIES (Merged from DomainRH for unified Catalogue view)
   ──────────────────────────────────────────────────────────────── */
const CATEGORIES = [
  {
    id: 'personnel-admin',
    name: 'Personnel & Administration',
    icon: Users,
    color: '#6366f1',
    description: 'Gestion du cycle de vie employé, contrats, rôles et accès',
    modules: [
      { id: 'gestion-employes', name: 'Registre des Employés', description: 'Fiches employés complètes, onboarding et offboarding', route: '/rh/collaborateurs', status: 'active' },
      { id: 'contrats', name: 'Contrats de Travail', description: 'Création, modèles et suivi des contrats', status: 'planned' },
      { id: 'portail-employe', name: 'Portail Employé', description: 'Espace self-service : planning, documents, absences', route: '/mon-planning', status: 'active' },
    ]
  },
  {
    id: 'paie-finances',
    name: 'Paie, Salaires & Déclarations',
    icon: DollarSign,
    color: '#10b981',
    description: 'Calcul des salaires, fiches de paie et frais',
    modules: [
      { id: 'gestion-salaires', name: 'Gestion des Salaires', description: 'Historique, grilles et primes', route: '/rh/salaires', status: 'active' },
      { id: 'preparation-paie', name: 'Préparation Paie', description: 'Calcul automatique des heures et km', route: '/timesheets', status: 'active' },
    ]
  },
  {
    id: 'absences-conges',
    name: 'Absences, Congés & Temps',
    icon: Clock,
    color: '#f59e0b',
    description: 'Demandes d\'absence, validation et soldes',
    modules: [
      { id: 'demandes-absence', name: 'Demandes d\'Absence', description: 'Workflow de validation et certificats', route: '/validation-absences', status: 'active' },
      { id: 'mes-absences', name: 'Portail Mes Absences', description: 'Consultation et demande d\'absences', route: '/rh/absences', status: 'active' },
    ]
  },
  {
    id: 'formation-evaluation',
    name: 'Formation, Compétences & Évaluation',
    icon: GraduationCap,
    color: '#0d9488',
    description: 'Catalogue de formations et entretiens',
    modules: [
      { id: 'formations', name: 'Gestion des Formations', description: 'Catalogue, inscriptions et suivi', route: '/rh/formations', status: 'active' },
      { id: 'competences', name: 'Matrice de Compétences', description: 'Niveaux par employé et plan de développement', route: '/rh/formations', status: 'active' },
    ]
  },
  {
    id: 'communication',
    name: 'Communication & Documents',
    icon: MessageCircle,
    color: '#8b5cf6',
    description: 'Messagerie interne et documents RH',
    modules: [
      { id: 'messagerie', name: 'Messagerie Interne', description: 'Canaux sécurisés et échanges équipe', route: '/messages', status: 'active' },
      { id: 'documents-rh', name: 'Documents RH', description: 'Base documentaire centralisée', status: 'planned' },
    ]
  }
];

const HubRH = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(CATEGORIES.map(c => c.id)));

const mainTabs = ['dashboard', 'catalogue', 'collaborateurs', 'salaires', 'absences', 'formations', 'logins'];

const tabLabels: Record<string, string> = {
  dashboard: 'Tableau de Bord',
  catalogue: 'Catalogue RH',
  collaborateurs: 'Collaborateurs',
  salaires: 'Salaires & Paie',
  absences: 'Absences',
  formations: 'Formations',
  logins: 'Logins',
};

const tabIcons: Record<string, React.ElementType> = {
  dashboard: Activity,
  catalogue: Layers,
  collaborateurs: Users,
  salaires: DollarSign,
  absences: Clock,
  formations: GraduationCap,
  logins: Lock,
};

  const stats = [
    { id: 'employees', icon: Users, color: '#6366f1', value: 19, label: 'Employés actifs' },
    { id: 'absences', icon: AlertTriangle, color: '#f59e0b', value: 2, label: 'Absences en cours' },
    { id: 'formations', icon: GraduationCap, color: '#0d9488', value: 8, label: 'Formations prévues' },
    { id: 'salaires', icon: DollarSign, color: '#10b981', value: 'CHF 32k', label: 'Masse salariale' },
  ];

  const quickActions = [
    { id: 'new-employee', title: 'Nouvel employé', desc: 'Ajouter un collaborateur', icon: UserPlus, color: '#6366f1' },
    { id: 'new-absence', title: 'Nouvelle absence', desc: 'Déclarer une absence', icon: AlertTriangle, color: '#f59e0b' },
    { id: 'new-formation', title: 'Nouvelle formation', desc: 'Planifier une formation', icon: GraduationCap, color: '#0d9488' },
    { id: 'salary-report', title: 'Rapport salaires', desc: 'Générer les fiches de paie', icon: BarChart3, color: '#10b981' },
    { id: 'catalogue-rh', title: 'Catalogue RH', desc: 'Tous les modules RH', icon: Layers, color: '#ec4899' },
    { id: 'plan-conge', title: 'Planifier congé', desc: 'Gérer les demandes', icon: Clock, color: '#8b5cf6' },
    { id: 'gestion-logins', title: 'Gestion des Logins', desc: 'Gérer les comptes utilisateur', icon: Lock, color: '#6366f1' },
  ];

  const toggleCategory = (id: string) => setExpandedCategories(prev => {
    const next = new Set(prev);
    if (next.has(id)) { next.delete(id); } else { next.add(id); }
    return next;
  });

  const renderDashboard = () => (
    <motion.div className="hub-dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="hub-stats-bar">
        {stats.map(stat => (
          <div key={stat.id} className="hub-stat-card">
            <div className="hub-stat-header">
              <div className="hub-stat-icon" style={{ background: stat.color + '15', color: stat.color }}><stat.icon size={20} /></div>
              <span className="hub-stat-title">{stat.label}</span>
            </div>
            <div className="hub-stat-big-value" style={{ color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="hub-module-section">
        <h3 className="hub-section-title">Actions Rapides</h3>
        <div className="hub-module-grid">
          {quickActions.map(action => (
            <motion.div key={action.id} className="hub-module-card" onClick={() => handleQuickAction(action.id)} whileHover={{ y: -4 }}>
              <div className="hub-card-icon" style={{ background: action.color + '15', color: action.color }}><action.icon size={22} /></div>
              <div className="hub-card-info"><h4>{action.title}</h4><p>{action.desc}</p></div>
              <ChevronRight size={16} className="hub-card-arrow" />
            </motion.div>
          ))}
        </div>
      </div>

      <div className="hub-ai-section">
        <div className="hub-ai-card">
          <div className="hub-ai-left">
            <div className="hub-ai-icon"><Sparkles size={24} /></div>
            <div className="hub-ai-text">
              <h4>Assistant RH Intelligent</h4>
              <p>Analysez les tendances, anticipez les besoins et optimisez la gestion des talents</p>
            </div>
          </div>
          <div className="hub-ai-badges">
            <div className="hub-ai-badge"><TrendingUp size={16} /><span>Tendances</span></div>
            <div className="hub-ai-badge"><ClipboardList size={16} /><span>Rapports</span></div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderCatalogue = () => (
    <motion.div className="drh-catalogue" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="drh-categories">
        {CATEGORIES.map(cat => {
          const isExpanded = expandedCategories.has(cat.id);
          const CatIcon = cat.icon;
          return (
            <div key={cat.id} className="drh-category-section">
              <div className="drh-category-header" onClick={() => toggleCategory(cat.id)} style={{ borderLeftColor: cat.color }}>
                <div className="drh-category-header-left">
                  <div className="drh-category-icon" style={{ background: cat.color + '15', color: cat.color }}><CatIcon size={20} /></div>
                  <div className="drh-category-info"><h3>{cat.name}</h3><p>{cat.description}</p></div>
                </div>
                <ChevronDown size={20} className={`drh-category-chevron ${isExpanded ? 'expanded' : ''}`} />
              </div>
              <AnimatePresence>
                {isExpanded && (
                  <motion.div className="drh-modules-grid" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                    {cat.modules.map(mod => (
                      <div key={mod.id} className="drh-module-item drh-module-clickable" onClick={() => handleQuickAction(mod.id)}>
                        <div className="drh-module-item-top">
                          <span className="drh-module-name">{mod.name}</span>
                          <span className={`drh-status-badge drh-status-badge-${mod.status}`}>{mod.status === 'active' ? 'Actif' : 'Planifié'}</span>
                        </div>
                        <p className="drh-module-desc">{mod.description}</p>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </motion.div>
  );

  const handleQuickAction = (id: string) => {
    const map: Record<string, string> = {
      'new-employee': 'collaborateurs', 
      'new-absence': 'absences',
      'new-formation': 'formations', 
      'salary-report': 'salaires',
      'catalogue-rh': 'catalogue', 
      'plan-conge': 'absences',
      'gestion-employes': 'collaborateurs', 
      'gestion-salaires': 'salaires',
      'formations': 'formations', 
      'gestion-logins': 'logins',
      'employees': 'collaborateurs',
      'salaires': 'salaires'
    };
    setActiveTab(map[id] || 'dashboard');
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'catalogue': return renderCatalogue();
      case 'collaborateurs': return <GestionEmployes noLayout />;
      case 'salaires': return <Salaires noLayout />;
      case 'absences': return <Absences noLayout />;
      case 'formations': return <GestionFormationsRH noLayout />;
      case 'logins': return <GestionLogins noLayout />;
      default: return renderDashboard();
    }
  };
  return (
    <Layout title="" showBack>
      <div className="cf-container">
        <header className="cf-page-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <h1 className="cf-page-title">Hub RH</h1>
              <p className="cf-page-subtitle">Gestion du capital humain, paie et développement.</p>
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <div className="cf-stat-card" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                <span style={{ fontWeight: 600 }}>{stats[0].value} actifs</span>
              </div>
              <div className="cf-stat-card" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }} />
                <span style={{ fontWeight: 600 }}>{stats[1].value} absences</span>
              </div>
            </div>
          </div>
          
          <nav className="cf-pills-nav">
            {mainTabs.map(tab => {
              const Icon = tabIcons[tab];
              return (
                <button 
                  key={tab} 
                  className={`cf-pill-btn ${activeTab === tab ? 'active' : ''}`} 
                  onClick={() => setActiveTab(tab)}
                >
                  {Icon && <Icon size={22} />}
                  <span>{tabLabels[tab]}</span>
                </button>
              );
            })}
          </nav>
        </header>
        <div className="hub-content-v7">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              {renderActiveTab()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
};

export default HubRH;
