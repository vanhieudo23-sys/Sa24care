import { useState, useMemo } from 'react';
import Layout from '../components/Layout';
import {
  TrendingUp, TrendingDown, DollarSign, AlertTriangle,
  Users, Heart, Stethoscope, ClipboardList, Target,
  ArrowRight, Plus, CheckCircle2, Clock, RotateCcw,
  BarChart3, ChevronDown, ChevronUp, Zap, Shield,
  MessageSquare, ThumbsDown, ThumbsUp, Pill, Bed,
  Activity, RefreshCw, Settings, FileText, Download,
  Search, X, Edit2, Eye, Calendar,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  format, startOfMonth, endOfMonth, subMonths, addMonths,
} from 'date-fns';
import { fr } from 'date-fns/locale';
import './AmeliorationContinue.css';

interface Indicator {
  id: string; label: string; current: number; previous: number;
  unit: string; target: number; trend: 'up' | 'down' | 'stable';
  status: 'good' | 'warning' | 'critical';
}
interface Action {
  id: string; domain: string; title: string; responsible: string;
  deadline: string; status: 'planned' | 'in_progress' | 'done' | 'blocked';
  priority: 'high' | 'medium' | 'low'; progress: number;
}

const DOMAINS = [
  { id: 'financier', label: 'Financier', icon: DollarSign, color: '#10b981', desc: 'Charges et Revenus' },
  { id: 'patients', label: 'Plaintes Patients', icon: Heart, color: '#3b82f6', desc: 'Qualité perçue' },
  { id: 'collaborateurs', label: 'Plaintes Collaborateurs', icon: Users, color: '#f59e0b', desc: 'Climat social' },
  { id: 'clinique', label: 'Clinique', icon: Stethoscope, color: '#ef4444', desc: 'Sécurité des soins' },
];

const INDICATORS_BY_DOMAIN: Record<string, Indicator[]> = {
  financier: [
    { id: 'f1', label: 'Revenus mensuels', current: 187500, previous: 175000, unit: 'CHF', target: 200000, trend: 'up', status: 'good' },
  ],
  patients: [],
  collaborateurs: [],
  clinique: [],
};

const ACTIONS: Action[] = [];

interface AmeliorationContinueProps {
  noLayout?: boolean;
}

const AmeliorationContinue: React.FC<AmeliorationContinueProps> = ({ noLayout = false }) => {
  const [activeDomain, setActiveDomain] = useState('financier');
  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState<Action | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  const filteredActions = useMemo(() =>
    ACTIONS.filter(a => a.domain === activeDomain),
  [activeDomain]);

  const domainIndicators = INDICATORS_BY_DOMAIN[activeDomain] || [];

  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return <TrendingUp size={14} />;
    if (trend === 'down') return <TrendingDown size={14} />;
    return <Activity size={14} />;
  };

  const getTrendColor = (trend: string, isGoodWhenDown: boolean) => {
    if (trend === 'up') return isGoodWhenDown ? '#ef4444' : '#10b981';
    if (trend === 'down') return isGoodWhenDown ? '#10b981' : '#ef4444';
    return '#f59e0b';
  };

  const getStatusClass = (status: string) => {
    if (status === 'critical') return 'ac-critical';
    if (status === 'warning') return 'ac-warning';
    return 'ac-good';
  };

  const content = (
    <div className="ac-app cf-page-habit">
        {!noLayout && (
        <header className="section-header-v7">
          <div className="title-group">
            <h1 className="plan-main-title">Amélioration Continue</h1>
            <p className="plan-subtitle">Cycle PDCA & Qualité.</p>
          </div>
          
          <div className="cf-pills-nav">
            {DOMAINS.map(d => (
              <button key={d.id}
                className={`cf-pill-btn ${activeDomain === d.id ? 'active' : ''}`}
                onClick={() => setActiveDomain(d.id)}>
                <d.icon size={16} />
                <span>{d.label}</span>
              </button>
            ))}
          </div>
        </header>
        )}

        <div className="cf-glass-card ac-deming-card">
          <div className="ac-deming-header">
             <h3>Roue de Deming (PDCA) — {DOMAINS.find(d => d.id === activeDomain)?.label}</h3>
          </div>
          <div className="ac-deming-wheel-container">
            <div className="ac-deming-wheel">
               <div className="ac-deming-center"><RotateCcw size={28} /><strong>PDCA</strong></div>
            </div>
          </div>
        </div>

      <div className="ac-indicators">
        <div className="ac-indicators-grid">
          {domainIndicators.map(ind => (
            <div key={ind.id} className={`ac-indicator-card cf-glass-card ${getStatusClass(ind.status)}`}>
               <span>{ind.label}</span>
            </div>
          ))}
        </div>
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
