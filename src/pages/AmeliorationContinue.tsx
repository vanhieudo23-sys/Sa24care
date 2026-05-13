import { useState, useMemo } from 'react';
import Layout from '../components/Layout';
import {
  TrendingUp, TrendingDown, DollarSign, AlertTriangle,
  Users, Heart, Stethoscope, ClipboardList, Target,
  ArrowRight, Plus, CheckCircle2, Clock, RotateCcw,
  BarChart3, Zap, Shield, ThumbsDown, ThumbsUp,
  Activity, RefreshCw, FileText, Eye, Calendar,
  Droplets, Bed, Pill, Footprints, FileWarning,
  Wallet, Receipt, Timer, Building2, MessageCircle,
  Briefcase, Smile, Frown, Phone, Gauge,
  Sparkles, Award, Star, ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import './AmeliorationContinue.css';

/* ── Types ── */
interface Indicator {
  id: string;
  label: string;
  current: number;
  previous: number;
  unit: string;
  target: number;
  trend: 'up' | 'down' | 'stable';
  status: 'good' | 'warning' | 'critical';
  invertGood?: boolean;
}

interface Action {
  id: string;
  domain: string;
  phase: 'plan' | 'do' | 'check' | 'act';
  title: string;
  responsible: string;
  deadline: string;
  status: 'planned' | 'in_progress' | 'done' | 'blocked';
  priority: 'high' | 'medium' | 'low';
  progress: number;
}

/* ── Domain definitions ── */
const DOMAINS = [
  { id: 'financier', label: 'Financier', icon: Wallet, color: '#10b981', gradient: 'linear-gradient(135deg, #10b981, #059669)', desc: 'Comptabilité & Facturation' },
  { id: 'patients', label: 'Plaintes Patients', icon: Heart, color: '#3b82f6', gradient: 'linear-gradient(135deg, #3b82f6, #2563eb)', desc: 'Qualité perçue & Satisfaction' },
  { id: 'collaborateurs', label: 'Plaintes Collaborateurs', icon: Users, color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)', desc: 'Climat social & Bien-être' },
  { id: 'clinique', label: 'Clinique', icon: Stethoscope, color: '#ef4444', gradient: 'linear-gradient(135deg, #ef4444, #dc2626)', desc: 'Sécurité & Qualité des soins' },
];

/* ── Rich indicators per domain ── */
const INDICATORS_BY_DOMAIN: Record<string, Indicator[]> = {
  financier: [
    { id: 'f1', label: 'Chiffre d\'affaires mensuel', current: 187500, previous: 175000, unit: 'CHF', target: 200000, trend: 'up', status: 'good' },
    { id: 'f2', label: 'Marge brute', current: 42, previous: 44, unit: '%', target: 45, trend: 'down', status: 'warning' },
    { id: 'f3', label: 'Retard moyen de paiement', current: 22, previous: 28, unit: 'jours', target: 15, trend: 'down', status: 'warning', invertGood: true },
    { id: 'f4', label: 'Factures en attente', current: 14, previous: 19, unit: 'factures', target: 5, trend: 'down', status: 'good', invertGood: true },
    { id: 'f5', label: 'Coût moyen par patient/jour', current: 245, previous: 238, unit: 'CHF', target: 230, trend: 'up', status: 'warning', invertGood: true },
    { id: 'f6', label: 'Taux de recouvrement à 30j', current: 87, previous: 82, unit: '%', target: 95, trend: 'up', status: 'good' },
  ],
  patients: [
    { id: 'p1', label: 'Plaintes reçues (30j)', current: 8, previous: 12, unit: 'plaintes', target: 3, trend: 'down', status: 'warning', invertGood: true },
    { id: 'p2', label: 'Délai moyen de réponse', current: 1.8, previous: 2.5, unit: 'jours', target: 1, trend: 'down', status: 'good', invertGood: true },
    { id: 'p3', label: 'Satisfaction globale', current: 4.2, previous: 4.0, unit: '/5', target: 4.5, trend: 'up', status: 'good' },
    { id: 'p4', label: 'Taux de résolution', current: 78, previous: 70, unit: '%', target: 90, trend: 'up', status: 'warning' },
    { id: 'p5', label: 'Réclamations ponctualité', current: 3, previous: 5, unit: 'cas', target: 1, trend: 'down', status: 'warning', invertGood: true },
    { id: 'p6', label: 'NPS (Net Promoter Score)', current: 35, previous: 28, unit: 'pts', target: 50, trend: 'up', status: 'warning' },
  ],
  collaborateurs: [
    { id: 'c1', label: 'Signalements reçus (30j)', current: 5, previous: 8, unit: 'signalements', target: 2, trend: 'down', status: 'warning', invertGood: true },
    { id: 'c2', label: 'Taux de turnover annuel', current: 18, previous: 22, unit: '%', target: 10, trend: 'down', status: 'warning', invertGood: true },
    { id: 'c3', label: 'Taux d\'absentéisme', current: 6.5, previous: 7.2, unit: '%', target: 4, trend: 'down', status: 'warning', invertGood: true },
    { id: 'c4', label: 'Satisfaction interne', current: 3.8, previous: 3.5, unit: '/5', target: 4.2, trend: 'up', status: 'warning' },
    { id: 'c5', label: 'Entretiens RH réalisés', current: 65, previous: 50, unit: '%', target: 100, trend: 'up', status: 'warning' },
    { id: 'c6', label: 'Formations continues', current: 12, previous: 8, unit: 'sessions', target: 20, trend: 'up', status: 'warning' },
  ],
  clinique: [
    { id: 'cl1', label: 'Chutes patients', current: 4, previous: 7, unit: 'cas/mois', target: 0, trend: 'down', status: 'warning', invertGood: true },
    { id: 'cl2', label: 'Taux d\'hydratation suffisante', current: 82, previous: 76, unit: '%', target: 95, trend: 'up', status: 'warning' },
    { id: 'cl3', label: 'Escarres (nouvelles)', current: 2, previous: 4, unit: 'cas/mois', target: 0, trend: 'down', status: 'warning', invertGood: true },
    { id: 'cl4', label: 'Infections nosocomiales', current: 0, previous: 1, unit: 'cas/mois', target: 0, trend: 'down', status: 'good', invertGood: true },
    { id: 'cl5', label: 'Erreurs de médication', current: 1, previous: 2, unit: 'cas/mois', target: 0, trend: 'down', status: 'warning', invertGood: true },
    { id: 'cl6', label: 'Suivi nutritionnel conforme', current: 91, previous: 88, unit: '%', target: 98, trend: 'up', status: 'good' },
    { id: 'cl7', label: 'Événements indésirables', current: 3, previous: 5, unit: 'cas/mois', target: 0, trend: 'down', status: 'warning', invertGood: true },
    { id: 'cl8', label: 'Mobilité préservée (patients)', current: 73, previous: 68, unit: '%', target: 85, trend: 'up', status: 'warning' },
  ],
};

/* ── Concrete action plans ── */
const ACTIONS: Action[] = [
  { id: 'a1', domain: 'financier', phase: 'do', title: 'Automatiser la relance factures à J+15', responsible: 'Marie L.', deadline: '2026-06-01', status: 'in_progress', priority: 'high', progress: 60 },
  { id: 'a2', domain: 'financier', phase: 'plan', title: 'Audit trimestriel des charges OPAS', responsible: 'Lucas P.', deadline: '2026-06-15', status: 'planned', priority: 'medium', progress: 0 },
  { id: 'a3', domain: 'financier', phase: 'check', title: 'Analyse écart budget vs réel T1', responsible: 'Marie L.', deadline: '2026-05-30', status: 'done', priority: 'high', progress: 100 },
  { id: 'a4', domain: 'patients', phase: 'do', title: 'Enquête satisfaction téléphonique post-soin', responsible: 'Emma D.', deadline: '2026-05-20', status: 'in_progress', priority: 'high', progress: 45 },
  { id: 'a5', domain: 'patients', phase: 'plan', title: 'Mise en place livret d\'accueil patients', responsible: 'Emma D.', deadline: '2026-07-01', status: 'planned', priority: 'medium', progress: 10 },
  { id: 'a6', domain: 'patients', phase: 'act', title: 'Réponse sous 24h à toute plainte écrite', responsible: 'Sophie R.', deadline: '2026-05-15', status: 'done', priority: 'high', progress: 100 },
  { id: 'a7', domain: 'collaborateurs', phase: 'do', title: 'Entretiens individuels trimestriels', responsible: 'Lucas P.', deadline: '2026-06-30', status: 'in_progress', priority: 'high', progress: 35 },
  { id: 'a8', domain: 'collaborateurs', phase: 'plan', title: 'Plan de formation continue 2026-2027', responsible: 'Lucas P.', deadline: '2026-08-01', status: 'planned', priority: 'medium', progress: 0 },
  { id: 'a9', domain: 'collaborateurs', phase: 'check', title: 'Enquête climat social semestrielle', responsible: 'Lucas P.', deadline: '2026-05-31', status: 'in_progress', priority: 'high', progress: 80 },
  { id: 'a10', domain: 'clinique', phase: 'do', title: 'Protocole prévention escarres renforcé', responsible: 'Dr. Müller', deadline: '2026-05-25', status: 'in_progress', priority: 'high', progress: 55 },
  { id: 'a11', domain: 'clinique', phase: 'plan', title: 'Formation gestion des chutes', responsible: 'Dr. Müller', deadline: '2026-06-15', status: 'planned', priority: 'high', progress: 0 },
  { id: 'a12', domain: 'clinique', phase: 'act', title: 'Double vérification médicaments à risque', responsible: 'Dr. Müller', deadline: '2026-05-10', status: 'done', priority: 'high', progress: 100 },
  { id: 'a13', domain: 'clinique', phase: 'check', title: 'Audit hydratation patients à risque', responsible: 'Claire V.', deadline: '2026-06-01', status: 'in_progress', priority: 'medium', progress: 70 },
  { id: 'a14', domain: 'clinique', phase: 'do', title: 'Check-list mobilité quotidienne', responsible: 'Claire V.', deadline: '2026-05-20', status: 'in_progress', priority: 'high', progress: 40 },
];

/* ── Component props ── */
interface AmeliorationContinueProps {
  noLayout?: boolean;
}

const AmeliorationContinue: React.FC<AmeliorationContinueProps> = ({ noLayout = false }) => {
  const [activeDomain, setActiveDomain] = useState('financier');
  const [showActionDetail, setShowActionDetail] = useState<Action | null>(null);

  const domain = DOMAINS.find(d => d.id === activeDomain)!;
  const indicators = INDICATORS_BY_DOMAIN[activeDomain] || [];
  const actions = useMemo(() => ACTIONS.filter(a => a.domain === activeDomain), [activeDomain]);

  /* ── Global KPIs ── */
  const allIndicators = Object.values(INDICATORS_BY_DOMAIN).flat();
  const goodCount = allIndicators.filter(i => i.status === 'good').length;
  const warningCount = allIndicators.filter(i => i.status === 'warning').length;
  const criticalCount = allIndicators.filter(i => i.status === 'critical').length;
  const totalIndicators = allIndicators.length;
  const qualityScore = Math.round((goodCount / totalIndicators) * 100);

  const actionsDone = ACTIONS.filter(a => a.status === 'done').length;
  const actionsTotal = ACTIONS.length;
  const actionsProgress = Math.round((actionsDone / actionsTotal) * 100);

  /* ── Helpers ── */
  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return <TrendingUp size={16} />;
    if (trend === 'down') return <TrendingDown size={16} />;
    return <Activity size={16} />;
  };

  const getTrendColor = (trend: string, invertGood?: boolean) => {
    if (trend === 'up') return invertGood ? '#ef4444' : '#10b981';
    if (trend === 'down') return invertGood ? '#10b981' : '#ef4444';
    return '#f59e0b';
  };

  const getDiffPct = (ind: Indicator): string => {
    if (ind.previous === 0) return 'N/A';
    const diff = ((ind.current - ind.previous) / ind.previous) * 100;
    const sign = diff >= 0 ? '+' : '';
    return `${sign}${diff.toFixed(1)}%`;
  };

  const getProgressPct = (ind: Indicator): number => {
    if (ind.target === 0) return 100;
    if (ind.invertGood) {
      if (ind.current <= ind.target) return 100;
      const worst = Math.max(ind.previous, ind.current) * 1.2;
      return Math.max(0, Math.min(100, ((worst - ind.current) / (worst - ind.target)) * 100));
    }
    if (ind.current >= ind.target) return 100;
    return Math.round((ind.current / ind.target) * 100);
  };

  const getPhaseLabel = (phase: string) => {
    const map: Record<string, string> = { plan: 'Planifier', do: 'Réaliser', check: 'Vérifier', act: 'Agir' };
    return map[phase] || phase;
  };

  const getPhaseColor = (phase: string) => {
    const map: Record<string, string> = { plan: '#3b82f6', do: '#10b981', check: '#f59e0b', act: '#ef4444' };
    return map[phase] || '#94a3b8';
  };

  const getPriorityBadge = (priority: string) => {
    const map: Record<string, { label: string; className: string }> = {
      high: { label: 'Haute', className: 'ac-prio-high' },
      medium: { label: 'Moyenne', className: 'ac-prio-medium' },
      low: { label: 'Basse', className: 'ac-prio-low' },
    };
    return map[priority] || map.medium;
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      planned: { label: 'Planifié', className: 'ac-status-planned' },
      in_progress: { label: 'En cours', className: 'ac-status-inprogress' },
      done: { label: 'Terminé', className: 'ac-status-done' },
      blocked: { label: 'Bloqué', className: 'ac-status-blocked' },
    };
    return map[status] || map.planned;
  };

  const content = (
    <div className="ac-app">
      {/* ── Header ── */}
      {!noLayout && (
        <header className="ac-header">
          <div className="ac-header-top">
            <div className="ac-title-group">
              <h1 className="ac-main-title">
                <Sparkles size={28} strokeWidth={2.5} />
                Amélioration Continue
              </h1>
              <p className="ac-subtitle">Cycle PDCA & Indicateurs Qualité — Pilotez l'excellence des soins</p>
            </div>
            <div className="ac-header-date">
              <Calendar size={14} />
              {format(new Date(), 'MMMM yyyy', { locale: fr })}
            </div>
          </div>
        </header>
      )}

      {/* ── Global KPI Banner ── */}
      <div className="ac-global-banner">
        <div className="ac-global-kpi">
          <div className="ac-global-kpi-icon" style={{ background: qualityScore >= 60 ? '#ecfdf5' : '#fef2f2', color: qualityScore >= 60 ? '#10b981' : '#ef4444' }}>
            <Gauge size={22} />
          </div>
          <div className="ac-global-kpi-text">
            <span className="ac-global-kpi-value">{qualityScore}%</span>
            <span className="ac-global-kpi-label">Score Qualité Global</span>
          </div>
        </div>
        <div className="ac-global-divider" />
        <div className="ac-global-kpi">
          <div className="ac-global-kpi-icon" style={{ background: '#eff6ff', color: '#3b82f6' }}>
            <Target size={22} />
          </div>
          <div className="ac-global-kpi-text">
            <span className="ac-global-kpi-value">{totalIndicators}</span>
            <span className="ac-global-kpi-label">Indicateurs suivis</span>
          </div>
        </div>
        <div className="ac-global-divider" />
        <div className="ac-global-kpi">
          <div className="ac-global-kpi-icon" style={{ background: '#f0fdf4', color: '#10b981' }}>
            <CheckCircle2 size={22} />
          </div>
          <div className="ac-global-kpi-text">
            <span className="ac-global-kpi-value">{actionsDone}/{actionsTotal}</span>
            <span className="ac-global-kpi-label">Actions terminées</span>
          </div>
        </div>
        <div className="ac-global-divider" />
        <div className="ac-global-kpi">
          <div className="ac-global-kpi-icon" style={{ background: '#fefce8', color: '#eab308' }}>
            <AlertTriangle size={22} />
          </div>
          <div className="ac-global-kpi-text">
            <span className="ac-global-kpi-value">{warningCount + criticalCount}</span>
            <span className="ac-global-kpi-label">Alertes en cours</span>
          </div>
        </div>
      </div>

      {/* ── Deming Wheel (PDCA) ── */}
      <div className="ac-deming-section">
        <div className="ac-deming-glass">
          <h2 className="ac-section-title">
            <RotateCcw size={20} />
            Roue de Deming — Cycle PDCA
          </h2>
          <div className="ac-deming-body">
            <div className="ac-deming-wheel-wrap">
              <svg viewBox="0 0 280 280" className="ac-deming-svg">
                <defs>
                  <filter id="demingShadow">
                    <feDropShadow dx="0" dy="4" stdDeviation="8" floodOpacity="0.12" />
                  </filter>
                  <linearGradient id="gradPlan" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#2563eb" />
                  </linearGradient>
                  <linearGradient id="gradDo" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <linearGradient id="gradCheck" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                  <linearGradient id="gradAct" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ef4444" />
                    <stop offset="100%" stopColor="#dc2626" />
                  </linearGradient>
                </defs>

                {/* Plan quadrant */}
                <g transform="translate(140,140)">
                  <path d="M-120,-120 A120,120 0 0,1 0,-120 L0,0 Z" fill="url(#gradPlan)" opacity="0.15" />
                  <path d="M-115,-115 A115,115 0 0,1 0,-115 L0,-40 A40,40 0 0,0 -40,-40 Z" fill="url(#gradPlan)" opacity="0.85" filter="url(#demingShadow)" />
                </g>
                {/* Do quadrant */}
                <g transform="translate(140,140)">
                  <path d="M0,-120 A120,120 0 0,1 120,0 L0,0 Z" fill="url(#gradDo)" opacity="0.15" />
                  <path d="M0,-115 A115,115 0 0,1 115,0 L40,0 A40,40 0 0,0 0,-40 Z" fill="url(#gradDo)" opacity="0.85" filter="url(#demingShadow)" />
                </g>
                {/* Check quadrant */}
                <g transform="translate(140,140)">
                  <path d="M120,0 A120,120 0 0,1 0,120 L0,0 Z" fill="url(#gradCheck)" opacity="0.15" />
                  <path d="M115,0 A115,115 0 0,1 0,115 L0,40 A40,40 0 0,0 40,0 Z" fill="url(#gradCheck)" opacity="0.85" filter="url(#demingShadow)" />
                </g>
                {/* Act quadrant */}
                <g transform="translate(140,140)">
                  <path d="M0,120 A120,120 0 0,1 -120,0 L0,0 Z" fill="url(#gradAct)" opacity="0.15" />
                  <path d="M0,115 A115,115 0 0,1 -115,0 L-40,0 A40,40 0 0,0 0,40 Z" fill="url(#gradAct)" opacity="0.85" filter="url(#demingShadow)" />
                </g>

                {/* Center */}
                <circle cx="140" cy="140" r="48" fill="white" stroke="#e2e8f0" strokeWidth="2" filter="url(#demingShadow)" />
                <text x="140" y="134" textAnchor="middle" fill="#1e293b" fontSize="15" fontWeight="900" fontFamily="Outfit, sans-serif">PDCA</text>
                <text x="140" y="153" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="600" fontFamily="Inter, sans-serif">CYCLE</text>

                {/* Labels */}
                <text x="75" y="95" textAnchor="middle" fill="#3b82f6" fontSize="11" fontWeight="800" fontFamily="Outfit, sans-serif">PLAN</text>
                <text x="205" y="95" textAnchor="middle" fill="#10b981" fontSize="11" fontWeight="800" fontFamily="Outfit, sans-serif">DO</text>
                <text x="205" y="195" textAnchor="middle" fill="#f59e0b" fontSize="11" fontWeight="800" fontFamily="Outfit, sans-serif">CHECK</text>
                <text x="75" y="195" textAnchor="middle" fill="#ef4444" fontSize="11" fontWeight="800" fontFamily="Outfit, sans-serif">ACT</text>
              </svg>
            </div>
            <div className="ac-deming-legend">
              {(['plan', 'do', 'check', 'act'] as const).map(phase => {
                const phaseActions = actions.filter(a => a.phase === phase);
                const phaseDone = phaseActions.filter(a => a.status === 'done').length;
                return (
                  <div key={phase} className="ac-deming-legend-item">
                    <div className="ac-deming-legend-dot" style={{ background: getPhaseColor(phase) }} />
                    <div className="ac-deming-legend-text">
                      <strong>{getPhaseLabel(phase)}</strong>
                      <span>{phaseActions.length} actions ({phaseDone} faites)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Domain Tabs ── */}
      <div className="ac-domain-nav">
        {DOMAINS.map(d => (
          <motion.button
            key={d.id}
            className={`ac-domain-btn ${activeDomain === d.id ? 'active' : ''}`}
            style={{
              '--domain-color': d.color,
              '--domain-gradient': d.gradient,
            } as React.CSSProperties}
            onClick={() => setActiveDomain(d.id)}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
          >
            <div className="ac-domain-btn-icon">
              <d.icon size={20} />
            </div>
            <div className="ac-domain-btn-text">
              <span className="ac-domain-btn-label">{d.label}</span>
              <span className="ac-domain-btn-desc">{d.desc}</span>
            </div>
            {activeDomain === d.id && (
              <motion.div className="ac-domain-active-indicator" layoutId="activeDomain" transition={{ type: 'spring', stiffness: 500, damping: 30 }} />
            )}
          </motion.button>
        ))}
      </div>

      {/* ── Indicators Grid ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeDomain}
          className="ac-indicators-section"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
        >
          <div className="ac-section-header-row">
            <h2 className="ac-section-title">
              <domain.icon size={20} />
              Indicateurs {domain.label}
            </h2>
            <span className="ac-section-badge">{indicators.length} KPI</span>
          </div>

          <div className="ac-indicators-grid">
            {indicators.map((ind, idx) => {
              const progressColor = ind.status === 'good' ? '#10b981' : ind.status === 'warning' ? '#f59e0b' : '#ef4444';
              const trendColor = getTrendColor(ind.trend, ind.invertGood);
              const diffPct = getDiffPct(ind);
              const progressPct = getProgressPct(ind);

              return (
                <motion.div
                  key={ind.id}
                  className={`ac-indicator-card ${ind.status}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06, duration: 0.35 }}
                >
                  <div className="ac-ind-top">
                    <span className="ac-ind-label">{ind.label}</span>
                    <span className={`ac-ind-status ${ind.status}`}>
                      {ind.status === 'good' ? 'OK' : ind.status === 'warning' ? 'Alerte' : 'Critique'}
                    </span>
                  </div>

                  <div className="ac-ind-values">
                    <span className="ac-ind-current">{ind.current.toLocaleString()}{ind.unit === 'CHF' ? ' ' : ''}{ind.unit}</span>
                    <div className="ac-ind-secondary">
                      <span className="ac-ind-target">Cible: {ind.target.toLocaleString()}{ind.unit === 'CHF' ? ' ' : ''}{ind.unit}</span>
                      <span className="ac-ind-vs">vs {ind.previous.toLocaleString()}{ind.unit === 'CHF' ? ' ' : ''}{ind.unit}</span>
                    </div>
                  </div>

                  <div className="ac-ind-trend-row">
                    <span className="ac-ind-trend" style={{ color: trendColor }}>
                      {getTrendIcon(ind.trend)}
                      {diffPct}
                    </span>
                  </div>

                  <div className="ac-ind-bar">
                    <motion.div
                      className="ac-ind-fill"
                      style={{ background: progressColor }}
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ delay: idx * 0.08 + 0.2, duration: 0.8, ease: 'easeOut' }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* ── Actions PDCA ── */}
      <div className="ac-actions-section">
        <div className="ac-section-header-row">
          <h2 className="ac-section-title">
            <ClipboardList size={20} />
            Plan d'actions — {domain.label}
          </h2>
          <span className="ac-section-badge">{actions.length} actions</span>
        </div>

        {actions.length === 0 ? (
          <div className="ac-empty-actions">
            <FileText size={48} strokeWidth={1} />
            <p>Aucune action définie pour ce domaine.</p>
            <span>Utilisez la roue PDCA pour planifier vos améliorations.</span>
          </div>
        ) : (
          <div className="ac-actions-grid">
            {actions.map((a, idx) => {
              const phaseColor = getPhaseColor(a.phase);
              const statusBadge = getStatusBadge(a.status);
              const priorityBadge = getPriorityBadge(a.priority);

              return (
                <motion.div
                  key={a.id}
                  className="ac-action-card"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.3 }}
                  onClick={() => setShowActionDetail(a)}
                >
                  <div className="ac-action-phase" style={{ background: phaseColor }}>
                    <RotateCcw size={14} />
                    <span>{getPhaseLabel(a.phase)}</span>
                  </div>

                  <div className="ac-action-body">
                    <h4 className="ac-action-title">{a.title}</h4>
                    <div className="ac-action-meta">
                      <span><Calendar size={12} /> {a.deadline}</span>
                      <span><Users size={12} /> {a.responsible}</span>
                    </div>
                  </div>

                  <div className="ac-action-right">
                    <span className={`ac-action-status ${statusBadge.className}`}>{statusBadge.label}</span>
                    <span className={`ac-action-priority ${priorityBadge.className}`}>{priorityBadge.label}</span>
                    <div className="ac-action-progress-wrap">
                      <div className="ac-action-progress-bar">
                        <div className="ac-action-progress-fill" style={{ width: `${a.progress}%`, background: phaseColor }} />
                      </div>
                      <span className="ac-action-progress-pct">{a.progress}%</span>
                    </div>
                    <ChevronRight size={16} className="ac-action-chevron" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Action Detail Modal ── */}
      <AnimatePresence>
        {showActionDetail && (
          <motion.div
            className="ac-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowActionDetail(null)}
          >
            <motion.div
              className="ac-modal"
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="ac-modal-head">
                <h3>Détail de l'action</h3>
                <button onClick={() => setShowActionDetail(null)} className="ac-modal-close">&times;</button>
              </div>
              <div className="ac-modal-body">
                <div className="ac-modal-detail-grid">
                  <div><label>Action</label><p>{showActionDetail.title}</p></div>
                  <div><label>Domaine</label><p>{DOMAINS.find(d => d.id === showActionDetail.domain)?.label}</p></div>
                  <div><label>Phase PDCA</label><p style={{ color: getPhaseColor(showActionDetail.phase) }}>{getPhaseLabel(showActionDetail.phase)}</p></div>
                  <div><label>Responsable</label><p>{showActionDetail.responsible}</p></div>
                  <div><label>Échéance</label><p>{showActionDetail.deadline}</p></div>
                  <div><label>Priorité</label><p className={getPriorityBadge(showActionDetail.priority).className}>{getPriorityBadge(showActionDetail.priority).label}</p></div>
                  <div><label>Statut</label><p className={getStatusBadge(showActionDetail.status).className}>{getStatusBadge(showActionDetail.status).label}</p></div>
                  <div><label>Progression</label><p>{showActionDetail.progress}%</p></div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Footer motivational ── */}
      <div className="ac-footer-motivation">
        <Award size={18} />
        <span>« L'excellence est un chemin, pas une destination. Chaque petit pas compte. »</span>
        <Star size={14} />
      </div>
    </div>
  );

  if (noLayout) return content;

  return (
    <Layout title="" showBack>
      {content}
    </Layout>
  );
};

export default AmeliorationContinue;
