import { useState, useMemo } from 'react';
import Layout from '../components/Layout';
import {
  Users, Calendar, FileText, Briefcase, GraduationCap,
  ClipboardList, UserPlus, Clock, Award, AlertTriangle,
  Search, Sparkles, Activity, BarChart3,
  DollarSign, MessageCircle, Shield, MapPin,
  FileCheck, Bell, PieChart, Building2,
  ChevronDown, ChevronUp, TrendingUp, Layers,
  Filter, Receipt, Globe, PenTool
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import './DomainRH.css';
import GestionEmployes from './GestionEmployes';
import Salaires from './Salaires';
import Absences from './Absences';
import GestionFormationsRH from './GestionFormationsRH';

/* ──────────────────────────────────────────────
   Interfaces
   ────────────────────────────────────────────── */

interface StatItem {
  id: string; icon: React.ComponentType<any>; color: string;
  value: number | string; label: string; trend?: { value: string; up: boolean };
}
interface ModuleItem {
  id: string; name: string; description: string;
  route?: string; status: 'active' | 'planned';
}
interface Category {
  id: string; name: string; icon: React.ComponentType<any>;
  description: string; color: string; modules: ModuleItem[];
}
interface DataType {
  name: string; category: string; description: string;
}
interface QuickAction {
  id: string; title: string; desc: string;
  icon: React.ComponentType<any>; color: string;
}
interface ActivityItem {
  id: number; text: React.ReactNode; time: string; color: string;
}

/* ══════════════════════════════════════════════
   CONSTANTS — 6 domaines simplifiés
   ══════════════════════════════════════════════ */

const MAIN_TABS = ['dashboard', 'catalogue', 'collaborateurs', 'salaires', 'absences', 'formations'];
const TAB_LABELS: Record<string, string> = {
  dashboard: 'Tableau de Bord', catalogue: 'Catalogue RH',
  collaborateurs: 'Collaborateurs', salaires: 'Salaires',
  absences: 'Absences', formations: 'Formations',
};
const TAB_ICONS: Record<string, React.ComponentType<any>> = {
  dashboard: Activity, catalogue: Layers,
  collaborateurs: Users, salaires: DollarSign,
  absences: Clock, formations: GraduationCap,
};

/* ── 6 domaines RH (fusionnés depuis les 14 originaux) ── */

const CATEGORIES: Category[] = [
  {
    id: 'personnel-admin',
    name: 'Personnel & Administration',
    icon: Users,
    color: '#6366f1',
    description: 'Gestion du cycle de vie employé, contrats, rôles, accès et paramétrage entreprise',
    modules: [
      { id: 'gestion-employes', name: 'Registre des Employés', description: 'Fiches employés complètes avec recherche, filtres, onboarding et offboarding', route: '/gestion-employes', status: 'active' },
      { id: 'contrats', name: 'Contrats de Travail', description: 'Création, modèles, signatures électroniques et suivi des contrats', status: 'planned' },
      { id: 'roles-permissions', name: 'Rôles & Permissions', description: 'Gestion des rôles, matrice de permissions et contrôle d\'accès aux pages', status: 'planned' },
      { id: 'identite-entreprise', name: 'Identité Entreprise', description: 'Coordonnées légales, assurances RC/LAA, configurations administratives', status: 'planned' },
      { id: 'portail-employe', name: 'Portail Employé', description: 'Espace self-service : planning, documents, absences, formations', route: '/mon-planning', status: 'active' },
      { id: 'organigramme', name: 'Organigramme & Structure', description: 'Visualisation hiérarchique, équipes et rattachements', status: 'planned' },
      { id: 'jour-feries', name: 'Jours Fériés & Horaires', description: 'Configuration des jours fériés par canton et plages horaires', status: 'planned' },
      { id: 'acces-partenaires', name: 'Accès Partenaires', description: 'Gestion des comptes externes et codes d\'accès temporaires', status: 'planned' },
    ]
  },
  {
    id: 'planification-suivi',
    name: 'Planification & Suivi',
    icon: Calendar,
    color: '#3b82f6',
    description: 'Plannings, calendriers, optimisation des tournées, GPS et traçabilité terrain',
    modules: [
      { id: 'planification', name: 'Planification Centrale', description: 'Orchestration des plannings multi-vues, drag & drop, affectation intelligente', route: '/planification', status: 'active' },
      { id: 'planning-mensuel', name: 'Planning Mensuel', description: 'Calendrier mensuel interactif avec codes couleur par prestation', route: '/planning-mensuel', status: 'active' },
      { id: 'assistant-planning', name: 'Assistant Planning IA', description: 'Suggestions automatiques basées sur l\'historique, contraintes et disponibilités', status: 'planned' },
      { id: 'modeles-planning', name: 'Modèles de Planning', description: 'Templates réutilisables et historiques des plannings passés', status: 'planned' },
      { id: 'gps-trajets', name: 'GPS & Suivi Trajets', description: 'Géolocalisation temps réel, historique des déplacements et calcul de distances', status: 'planned' },
      { id: 'optimisation-tournees', name: 'Optimisation Tournées', description: 'Calcul du meilleur itinéraire multi-interventions avec contraintes horaires', status: 'planned' },
      { id: 'enregistrement-prestation', name: 'Enregistrement Prestation', description: 'Validation terrain des prestations, parcours et statuts', status: 'planned' },
      { id: 'suivi-heures', name: 'Suivi des Heures', description: 'Pointage, feuilles de temps et validation des heures prestées', route: '/timesheets', status: 'active' },
    ]
  },
  {
    id: 'paie-finances',
    name: 'Paie, Salaires & Déclarations',
    icon: DollarSign,
    color: '#10b981',
    description: 'Calcul des salaires, fiches de paie, frais, notes de frais et déclarations sociales',
    modules: [
      { id: 'gestion-salaires', name: 'Gestion des Salaires', description: 'Historique complet, configuration des grilles, primes et échelons', route: '/rh/salaires', status: 'active' },
      { id: 'preparation-paie', name: 'Préparation Paie', description: 'Calcul automatique intégrant heures, km, frais et déductions', route: '/timesheets', status: 'active' },
      { id: 'fiches-paie', name: 'Fiches de Paie & Archivage', description: 'Génération PDF/CSV, envoi aux employés et conservation légale', status: 'planned' },
      { id: 'frais-depenses', name: 'Frais & Dépenses', description: 'Notes de frais, justificatifs, catégories et workflow de validation', status: 'planned' },
      { id: 'remboursements-km', name: 'Remboursements Kilométriques', description: 'Saisie des trajets, calcul des indemnités et rapports périodiques', status: 'planned' },
      { id: 'declarations-sociales', name: 'Déclarations Sociales', description: 'AVS/AI/APG, déclarations chômage, allocations familiales, rapports OFS', status: 'planned' },
      { id: 'avances', name: 'Avances & Acomptes', description: 'Gestion des avances sur salaire et demandes de fonds', status: 'planned' },
    ]
  },
  {
    id: 'absences-conges',
    name: 'Absences, Congés & Temps',
    icon: Clock,
    color: '#f59e0b',
    description: 'Demandes d\'absence, validation, soldes de congés et statistiques',
    modules: [
      { id: 'demandes-absence', name: 'Demandes d\'Absence', description: 'Formulaire avec certificat médical, pièces jointes et workflow de validation', route: '/validation-absences', status: 'active' },
      { id: 'gestion-conges', name: 'Gestion des Congés', description: 'Demandes, soldes, calcul automatique et règles par employé', status: 'planned' },
      { id: 'mes-absences', name: 'Portail Mes Absences', description: 'Consultation et demande d\'absences côté employé', route: '/absences', status: 'active' },
      { id: 'suivi-soldes', name: 'Suivi des Soldes', description: 'Tableau de bord des soldes de congés par équipe et période', status: 'planned' },
      { id: 'statistiques-absenteisme', name: 'Statistiques Absentéisme', description: 'Taux par motif, période et équipe avec tendances', status: 'planned' },
      { id: 'feuille-temps', name: 'Feuilles de Temps', description: 'Saisie, validation et correction des heures mensuelles', status: 'planned' },
    ]
  },
  {
    id: 'formation-evaluation',
    name: 'Formation, Compétences & Évaluation',
    icon: GraduationCap,
    color: '#0d9488',
    description: 'Catalogue de formations, matrice de compétences et entretiens professionnels',
    modules: [
      { id: 'formations', name: 'Gestion des Formations', description: 'Catalogue, inscriptions, suivi, attestations et budget formation', route: '/gestion-formations', status: 'active' },
      { id: 'competences', name: 'Matrice de Compétences', description: 'Niveaux par employé, plan de développement et auto-évaluation', route: '/gestion-competences', status: 'active' },
      { id: 'entretiens', name: 'Entretiens & Évaluations', description: 'Planification, grilles, objectifs et comptes-rendus', route: '/gestion-entretiens', status: 'active' },
      { id: 'portail-formation', name: 'Portail Formation', description: 'Inscription en ligne des employés aux formations disponibles', status: 'planned' },
      { id: 'plan-developpement', name: 'Plan de Développement', description: 'Suivi individuel des objectifs de formation et progression', status: 'planned' },
    ]
  },
  {
    id: 'communication-documents',
    name: 'Communication & Documents RH',
    icon: MessageCircle,
    color: '#8b5cf6',
    description: 'Messagerie interne, notifications, documents RH et bibliothèque',
    modules: [
      { id: 'messagerie', name: 'Messagerie Interne', description: 'Conversations avec pièces jointes, canaux sécurisés et messagerie partenaires', route: '/messages', status: 'active' },
      { id: 'notifications', name: 'Notifications & Alertes', description: 'Centre de notifications, configuration, envois groupés et historique', status: 'planned' },
      { id: 'documents-rh', name: 'Documents RH', description: 'Base documentaire centralisée : contrats, certificats, attestations', status: 'planned' },
      { id: 'bibliotheque', name: 'Bibliothèque & Templates', description: 'Modèles PDF, templates de contrats et signatures électroniques', status: 'planned' },
      { id: 'documents-employe', name: 'Documents Employé', description: 'Espace documentaire personnel avec partage sécurisé', status: 'planned' },
      { id: 'politiques', name: 'Politiques RH', description: 'Règlements internes, procédures et accusés de réception', status: 'planned' },
    ]
  },
];

/* ── Types de données essentiels ── */

const DATA_TYPES: DataType[] = [
  { name: 'Employee', category: 'Personnel', description: 'Fiche employé : données personnelles, professionnelles, contractuelles' },
  { name: 'EmployeeContract', category: 'Contrats', description: 'Contrat de travail avec dates, type, taux et clauses' },
  { name: 'AbsenceRequest', category: 'Absences', description: 'Demande d\'absence avec dates, motif, certificat médical' },
  { name: 'WorkSchedule', category: 'Planification', description: 'Planning de travail avec créneaux horaires' },
  { name: 'Availability', category: 'Planification', description: 'Disponibilités déclarées d\'un employé' },
  { name: 'SalarySlip', category: 'Paie', description: 'Fiche de paie avec ventilation détaillée' },
  { name: 'HoursSubmission', category: 'Paie', description: 'Soumission mensuelle des heures travaillées' },
  { name: 'ExpenseReport', category: 'Frais', description: 'Note de frais avec justificatifs et catégorisation' },
  { name: 'ReimbursementPolicy', category: 'Frais', description: 'Politique de remboursement par catégorie' },
  { name: 'TravelTracking', category: 'Suivi', description: 'Trajet avec départs, arrivées, distances et durées' },
  { name: 'GPSLocation', category: 'Suivi', description: 'Position GPS horodatée d\'un employé' },
  { name: 'EmployeeTraining', category: 'Formations', description: 'Formation suivie avec date, statut et attestation' },
  { name: 'TrainingCatalog', category: 'Formations', description: 'Catalogue de formations disponibles' },
  { name: 'Interview', category: 'Évaluations', description: 'Entretien professionnel avec date, type et compte-rendu' },
  { name: 'EmployeeEvaluation', category: 'Évaluations', description: 'Évaluation annuelle avec notes, objectifs et commentaires' },
  { name: 'ContractTemplate', category: 'Documents', description: 'Modèle de contrat personnalisable' },
  { name: 'PDFTemplate', category: 'Documents', description: 'Template PDF avec champs dynamiques' },
  { name: 'EmployeeDocument', category: 'Documents', description: 'Document personnel : certificats, diplômes, attestations' },
  { name: 'Role', category: 'Administration', description: 'Rôle utilisateur avec ensemble de permissions' },
  { name: 'Permission', category: 'Administration', description: 'Permission granulaire par module et action' },
  { name: 'Notification', category: 'Communication', description: 'Notification système avec type, canal et priorité' },
  { name: 'NotificationPreference', category: 'Communication', description: 'Préférence de notification par employé' },
  { name: 'AlertRule', category: 'Communication', description: 'Règle d\'alerte automatique avec seuils et déclencheurs' },
  { name: 'HRPolicy', category: 'Administration', description: 'Politique RH : télétravail, congés, confidentialité' },
  { name: 'OnboardingChecklist', category: 'Personnel', description: 'Checklist d\'intégration avec étapes et statuts' },
  { name: 'SocialDeclaration', category: 'Déclarations', description: 'Déclaration sociale AVS/AI/APG périodique' },
  { name: 'ChomageDeclaration', category: 'Déclarations', description: 'Déclaration de chômage avec calcul automatique' },
  { name: 'MedicalCertificate', category: 'Absences', description: 'Certificat médical lié à une absence' },
  { name: 'OptimizedRoute', category: 'Suivi', description: 'Itinéraire optimisé multi-interventions' },
  { name: 'AuditLog', category: 'Administration', description: 'Log d\'audit de toutes les actions utilisateur' },
];

/* ══════════════════════════════════════════════
   STATS, ACTIONS & ACTIVITÉ
   ══════════════════════════════════════════════ */

const STATS: StatItem[] = [
  { id: 'employees', icon: Users, color: '#6366f1', value: 48, label: 'Employés actifs', trend: { value: '+2 ce mois', up: true } },
  { id: 'absences', icon: AlertTriangle, color: '#f59e0b', value: 3, label: 'Absences en cours', trend: { value: '-1 vs semaine dernière', up: false } },
  { id: 'formations', icon: GraduationCap, color: '#0d9488', value: 12, label: 'Formations prévues', trend: { value: '+3 nouvelles', up: true } },
  { id: 'entretiens', icon: Calendar, color: '#3b82f6', value: 5, label: 'Entretiens ce mois', trend: { value: '2 complétés', up: true } },
  { id: 'salaires', icon: DollarSign, color: '#10b981', value: 'CHF 284k', label: 'Masse salariale', trend: { value: '+2.1% vs mois dernier', up: true } },
  { id: 'modules', icon: Layers, color: '#8b5cf6', value: 40, label: 'Modules RH', trend: { value: '11 actifs, 29 planifiés', up: true } },
];

const QUICK_ACTIONS: QuickAction[] = [
  { id: 'new-employee', title: 'Nouvel employé', desc: 'Ajouter un collaborateur', icon: UserPlus, color: '#6366f1' },
  { id: 'new-absence', title: 'Nouvelle absence', desc: 'Déclarer une absence', icon: AlertTriangle, color: '#f59e0b' },
  { id: 'new-formation', title: 'Nouvelle formation', desc: 'Planifier une formation', icon: GraduationCap, color: '#0d9488' },
  { id: 'schedule-interview', title: 'Planifier entretien', desc: 'Organiser un entretien', icon: Calendar, color: '#3b82f6' },
  { id: 'salary-report', title: 'Rapport salaires', desc: 'Générer les fiches de paie', icon: BarChart3, color: '#10b981' },
  { id: 'evaluate-skills', title: 'Évaluer compétences', desc: 'Grille d\'évaluation', icon: Award, color: '#ef4444' },
  { id: 'plan-conge', title: 'Planifier congé', desc: 'Gérer les demandes', icon: Clock, color: '#8b5cf6' },
  { id: 'catalogue-rh', title: 'Catalogue RH', desc: 'Tous les modules RH', icon: Layers, color: '#ec4899' },
];

const RECENT_ACTIVITIES: ActivityItem[] = [
  { id: 1, text: <><strong>Marie Lambert</strong> a été ajoutée comme nouvelle infirmière</>, time: 'Il y a 2 heures', color: '#6366f1' },
  { id: 2, text: <><strong>Jean Dupont</strong> a déposé une demande de congé</>, time: 'Il y a 5 heures', color: '#3b82f6' },
  { id: 3, text: <><strong>Formation H+</strong> - 3 nouveaux inscrits cette semaine</>, time: 'Il y a 1 jour', color: '#0d9488' },
  { id: 4, text: <><strong>Entretien annuel</strong> de Sophie Martin complété</>, time: 'Il y a 2 jours', color: '#f59e0b' },
  { id: 5, text: <><strong>3 absences</strong> non justifiées cette semaine</>, time: format(new Date(), 'dd MMMM yyyy', { locale: fr }), color: '#ef4444' },
  { id: 6, text: <><strong>Planning mensuel</strong> de mai finalisé et publié</>, time: 'Il y a 3 jours', color: '#3b82f6' },
];

const STATUS_LABELS: Record<string, string> = { 'active': 'Actif', 'planned': 'Planifié' };

/* ══════════════════════════════════════════════
   COMPOSANT DomainRH
   ══════════════════════════════════════════════ */

const DomainRH = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(CATEGORIES.map(c => c.id)));
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const toggleCategory = (id: string) => setExpandedCategories(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const expandAll = () => setExpandedCategories(
    expandedCategories.size === CATEGORIES.length ? new Set() : new Set(CATEGORIES.map(c => c.id))
  );

  const filteredCategories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return CATEGORIES.map(cat => ({
      ...cat,
      filteredModules: cat.modules.filter(m =>
        (!q || m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)) &&
        (selectedStatus === 'all' || m.status === selectedStatus)
      )
    })).filter(cat => {
      if (selectedCategory !== 'all' && cat.id !== selectedCategory) return false;
      if (!q && selectedStatus === 'all') return true;
      return cat.filteredModules.length > 0;
    });
  }, [searchQuery, selectedStatus, selectedCategory]);

  const totalFilteredModules = useMemo(() => filteredCategories.reduce((s, c) => s + c.filteredModules.length, 0), [filteredCategories]);

  const countsByStatus = useMemo(() => {
    const c: Record<string, number> = { all: 0, active: 0, planned: 0 };
    CATEGORIES.forEach(cat => cat.modules.forEach(m => { c.all++; c[m.status]++; }));
    return c;
  }, []);

  const handleQuickAction = (id: string) => {
    const tabMap: Record<string, string> = {
      'new-employee': 'collaborateurs', 'new-absence': 'absences',
      'new-formation': 'formations', 'schedule-interview': 'formations',
      'salary-report': 'salaires', 'evaluate-skills': 'formations',
      'plan-conge': 'absences', 'catalogue-rh': 'catalogue',
    };
    setActiveTab(tabMap[id] || 'dashboard');
  };

  /* ─── Dashboard ─────────────────────────── */

  const renderDashboard = () => (
    <motion.div className="drh-dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <div className="drh-stats-bar">
        {STATS.map(stat => (
          <motion.div key={stat.id} className="drh-stat-card" whileHover={{ y: -3 }}>
            <div className="drh-stat-header">
              <div className="drh-stat-icon" style={{ background: stat.color + '15', color: stat.color }}><stat.icon size={20} /></div>
              <span className="drh-stat-title">{stat.label}</span>
            </div>
            <div className="drh-stat-value" style={{ color: stat.color }}>{stat.value}</div>
            {stat.trend && (
              <div className="drh-stat-trend"><span style={{ color: stat.trend.up ? '#10b981' : '#ef4444' }}>{stat.trend.up ? '↑' : '↓'} {stat.trend.value}</span></div>
            )}
          </motion.div>
        ))}
      </div>

      <div className="drh-module-section">
        <h3 className="drh-section-title">Actions Rapides</h3>
        <div className="drh-module-grid">
          {QUICK_ACTIONS.map(action => (
            <motion.div key={action.id}
              className={`drh-module-card ${hoveredCard === action.id ? 'drh-module-hovered' : ''}`}
              onMouseEnter={() => setHoveredCard(action.id)} onMouseLeave={() => setHoveredCard(null)}
              onClick={() => handleQuickAction(action.id)} whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}
            >
              <div className="drh-card-icon" style={{ background: action.color + '15', color: action.color }}><action.icon size={22} /></div>
              <div className="drh-card-info"><h4>{action.title}</h4><p>{action.desc}</p></div>
              <ChevronDown size={16} className="drh-card-arrow" style={{ transform: 'rotate(-90deg)' }} />
            </motion.div>
          ))}
        </div>
      </div>

      <div className="drh-ai-section">
        <div className="drh-ai-card">
          <div className="drh-ai-left">
            <div className="drh-ai-icon"><Sparkles size={24} /></div>
            <div className="drh-ai-text">
              <h4>Assistant RH Intelligent</h4>
              <p>Analysez les tendances, anticipez les besoins en personnel et optimisez la gestion des talents</p>
            </div>
          </div>
          <div className="drh-ai-badges">
            <div className="drh-ai-badge"><TrendingUp size={16} /><span>Tendances</span></div>
            <div className="drh-ai-badge"><ClipboardList size={16} /><span>Rapports</span></div>
          </div>
        </div>
      </div>

      <div className="drh-summary-grid">
        <div className="drh-summary-card">
          <h4>Couverture par Domaine</h4>
          {CATEGORIES.map(cat => (
            <div key={cat.id} className="drh-progress-row">
              <div className="drh-progress-label"><cat.icon size={14} style={{ color: cat.color }} /><span>{cat.name}</span></div>
              <div className="drh-progress-bar-bg">
                <div className="drh-progress-bar-fill" style={{ width: `${(cat.modules.filter(m => m.status === 'active').length / cat.modules.length) * 100}%`, background: cat.color }} />
              </div>
              <span className="drh-progress-count">{cat.modules.filter(m => m.status === 'active').length}/{cat.modules.length}</span>
            </div>
          ))}
        </div>
        <div className="drh-summary-card">
          <h4>Activité Récente</h4>
          <div className="drh-activity-feed">
            {RECENT_ACTIVITIES.map(a => (
              <div key={a.id} className="drh-activity-item">
                <div className="drh-activity-dot" style={{ background: a.color }} />
                <div className="drh-activity-content"><p>{a.text}</p><span className="drh-activity-time">{a.time}</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );

  /* ─── Catalogue ──────────────────────────── */

  const renderCatalogue = () => (
    <motion.div className="drh-catalogue" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <div className="drh-catalogue-header">
        <div className="drh-catalogue-title-row">
          <div>
            <h2>Catalogue Domain RH</h2>
            <p className="drh-catalogue-subtitle">
              {totalFilteredModules} module{totalFilteredModules > 1 ? 's' : ''} — {CATEGORIES.length} domaines — {countsByStatus.active} actifs, {countsByStatus.planned} planifiés
            </p>
          </div>
          <div className="drh-catalogue-actions">
            <button className="drh-btn-secondary" onClick={expandAll}>
              {expandedCategories.size === CATEGORIES.length ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              {expandedCategories.size === CATEGORIES.length ? 'Tout réduire' : 'Tout déplier'}
            </button>
          </div>
        </div>

        <div className="drh-catalogue-filters">
          <div className="drh-search-box">
            <Search size={16} />
            <input type="text" placeholder="Rechercher un module..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            {searchQuery && <button className="drh-search-clear" onClick={() => setSearchQuery('')}>✕</button>}
          </div>
          <div className="drh-filter-pills">
            <button className={`drh-filter-pill ${selectedStatus === 'all' ? 'active' : ''}`} onClick={() => setSelectedStatus('all')}>Tous ({countsByStatus.all})</button>
            <button className={`drh-filter-pill active-pill ${selectedStatus === 'active' ? 'active' : ''}`} onClick={() => setSelectedStatus('active')}><div className="drh-status-dot drh-status-dot-active" />Actifs ({countsByStatus.active})</button>
            <button className={`drh-filter-pill planned-pill ${selectedStatus === 'planned' ? 'active' : ''}`} onClick={() => setSelectedStatus('planned')}><div className="drh-status-dot drh-status-dot-planned" />Planifiés ({countsByStatus.planned})</button>
          </div>
          {selectedCategory !== 'all' && (
            <div className="drh-active-filter-tag">Filtre: <strong>{CATEGORIES.find(c => c.id === selectedCategory)?.name}</strong><button onClick={() => setSelectedCategory('all')}>✕</button></div>
          )}
        </div>
      </div>

      <div className="drh-categories">
        {filteredCategories.map(cat => {
          const isExpanded = expandedCategories.has(cat.id) || searchQuery !== '' || selectedStatus !== 'all';
          const CatIcon = cat.icon;
          const activeCount = cat.modules.filter(m => m.status === 'active').length;
          return (
            <div key={cat.id} className="drh-category-section">
              <div className="drh-category-header" onClick={() => toggleCategory(cat.id)} style={{ borderLeftColor: cat.color }}>
                <div className="drh-category-header-left">
                  <div className="drh-category-icon" style={{ background: cat.color + '15', color: cat.color }}><CatIcon size={20} /></div>
                  <div className="drh-category-info"><h3>{cat.name}</h3><p>{cat.description}</p></div>
                </div>
                <div className="drh-category-header-right">
                  <div className="drh-category-counts">
                    <span className="drh-category-total">{cat.filteredModules.length} modules</span>
                    {activeCount > 0 && <span className="drh-category-active" style={{ color: cat.color }}>{activeCount} actifs</span>}
                  </div>
                  <button className="drh-category-filter-btn" onClick={e => { e.stopPropagation(); setSelectedCategory(selectedCategory === cat.id ? 'all' : cat.id); }} title="Filtrer"><Filter size={14} /></button>
                  <ChevronDown size={20} className={`drh-category-chevron ${isExpanded ? 'expanded' : ''}`} />
                </div>
              </div>
              <AnimatePresence>
                {isExpanded && (
                  <motion.div className="drh-modules-grid" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                    {cat.filteredModules.map(mod => (
                      <motion.div key={mod.id}
                        className={`drh-module-item ${mod.route ? 'drh-module-clickable' : ''}`}
                        onClick={() => { if (mod.route) window.location.href = mod.route; }}
                        whileHover={{ y: -2, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
                      >
                        <div className="drh-module-item-top">
                          <span className="drh-module-name">{mod.name}</span>
                          <span className={`drh-status-badge drh-status-badge-${mod.status}`}>
                            <div className={`drh-status-dot drh-status-dot-${mod.status}`} />{STATUS_LABELS[mod.status]}
                          </span>
                        </div>
                        <p className="drh-module-desc">{mod.description}</p>
                        {mod.route && <div className="drh-module-route"><span>→ {mod.route}</span></div>}
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <div className="drh-datatypes-section">
        <div className="drh-datatypes-header">
          <div><h3>Modèles de Données</h3><p>{DATA_TYPES.length} types structurant le domaine RH</p></div>
        </div>
        <div className="drh-datatypes-grid">
          {DATA_TYPES.map(dt => (
            <div key={dt.name} className="drh-datatype-card">
              <div className="drh-datatype-category">{dt.category}</div>
              <div className="drh-datatype-name">{dt.name}</div>
              <p className="drh-datatype-desc">{dt.description}</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  /* ─── Tab Routing ────────────────────────── */

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'catalogue': return renderCatalogue();
      case 'collaborateurs': return <GestionEmployes noLayout />;
      case 'salaires': return <Salaires noLayout />;
      case 'absences': return <Absences noLayout />;
      case 'formations': return <GestionFormationsRH noLayout />;
      default: return (
        <motion.div className="drh-placeholder-tab" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h3>{TAB_LABELS[activeTab] || activeTab}</h3><p>Cette section sera disponible prochainement</p>
        </motion.div>
      );
    }
  };

  /* ─── Topbar ─────────────────────────────── */

  const renderTopbar = () => (
    <div className="drh-topbar">
      <div className="drh-topbar-left">
        {MAIN_TABS.map(tab => {
          const Icon = TAB_ICONS[tab];
          return (
            <button key={tab} className={`drh-tb-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}>
              {Icon && <Icon size={15} />}<span>{TAB_LABELS[tab]}</span>
            </button>
          );
        })}
      </div>
      <div className="drh-topbar-right">
        <div className="drh-tb-indicator"><div className="drh-tb-dot drh-tb-dot-green" /><span>{STATS[0].value} actifs</span></div>
        <div className="drh-tb-indicator"><div className="drh-tb-dot drh-tb-dot-amber" /><span>{STATS[1].value} absences</span></div>
        <div className="drh-tb-indicator"><div className="drh-tb-dot drh-tb-dot-purple" /><span>{countsByStatus.all} modules</span></div>
      </div>
    </div>
  );

  return (
    <Layout title="Domain RH">
      <div className="domain-rh">
        {renderTopbar()}
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
            {renderActiveTab()}
          </motion.div>
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default DomainRH;
