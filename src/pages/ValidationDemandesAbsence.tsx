import { useState } from 'react';
import Layout from '../components/Layout';
import {
  Calendar, CheckCircle2, XCircle, Clock, FileText,
  CalendarDays
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import './ValidationDemandesAbsence.css';

interface AbsenceRequest {
  id: number;
  employee: string;
  type: 'Maladie' | 'Vacances' | 'Formation' | 'Personnel';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'En attente' | 'Approuvé' | 'Refusé';
  decidedBy?: string;
  decidedAt?: string;
}

const pendingRequests: AbsenceRequest[] = [
  { id: 1, employee: 'Léa Dupont', type: 'Vacances', startDate: '2026-06-01', endDate: '2026-06-10', reason: 'Vacances d\'été planifiées depuis janvier. Remplacement organisé avec Thomas Dubois.', status: 'En attente' },
  { id: 2, employee: 'Maxime Leroy', type: 'Maladie', startDate: '2026-05-02', endDate: '2026-05-05', reason: 'Certificat médical fourni pour grippe. Reprise prévue le 6 mai.', status: 'En attente' },
  { id: 3, employee: 'Camille Roux', type: 'Formation', startDate: '2026-05-20', endDate: '2026-05-22', reason: 'Formation continue en psychologie gériatrique. Convention de formation jointe.', status: 'En attente' },
  { id: 4, employee: 'Emma Petit', type: 'Personnel', startDate: '2026-05-08', endDate: '2026-05-08', reason: 'Rendez-vous médical spécialisé. Justificatif fourni.', status: 'En attente' },
  { id: 5, employee: 'Hugo Girard', type: 'Vacances', startDate: '2026-07-15', endDate: '2026-07-22', reason: 'Semaine de vacances familiales. Aucun conflit avec le planning.', status: 'En attente' },
  { id: 6, employee: 'Chloé Fournier', type: 'Maladie', startDate: '2026-05-01', endDate: '2026-05-03', reason: 'Migraine sévère. Certificat médical disponible sur demande.', status: 'En attente' },
];

const historyRequests: AbsenceRequest[] = [
  { id: 101, employee: 'Thomas Dubois', type: 'Maladie', startDate: '2026-04-10', endDate: '2026-04-12', reason: 'Gastro-entérite. Certificat médical reçu.', status: 'Approuvé', decidedBy: 'Sophie Martin', decidedAt: '2026-04-09' },
  { id: 102, employee: 'Sophie Martin', type: 'Formation', startDate: '2026-04-20', endDate: '2026-04-22', reason: 'Formation sur les soins palliatifs.', status: 'Approuvé', decidedBy: 'Direction', decidedAt: '2026-04-15' },
  { id: 103, employee: 'Lucas Bernard', type: 'Vacances', startDate: '2026-03-20', endDate: '2026-03-27', reason: 'Congé non payé demandé pour raisons personnelles.', status: 'Refusé', decidedBy: 'Sophie Martin', decidedAt: '2026-03-15' },
  { id: 104, employee: 'Nathan Moreau', type: 'Personnel', startDate: '2026-03-05', endDate: '2026-03-05', reason: 'Démarche administrative urgente.', status: 'Approuvé', decidedBy: 'Direction', decidedAt: '2026-03-04' },
];

const typeConfig: Record<string, { label: string; color: string; bg: string }> = {
  Maladie: { label: 'Maladie', color: '#ef4444', bg: '#fef2f2' },
  Vacances: { label: 'Vacances', color: '#0ea5e9', bg: '#f0f9ff' },
  Formation: { label: 'Formation', color: '#8b5cf6', bg: '#f5f3ff' },
  Personnel: { label: 'Personnel', color: '#f59e0b', bg: '#fffbeb' },
};

const statusConfig: Record<string, { label: string; className: string; icon: React.ElementType }> = {
  'En attente': { label: 'En attente', className: 'vda-status-pending', icon: Clock },
  'Approuvé': { label: 'Approuvé', className: 'vda-status-approved', icon: CheckCircle2 },
  'Refusé': { label: 'Refusé', className: 'vda-status-rejected', icon: XCircle },
};

const ValidationDemandesAbsence = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [requests, setRequests] = useState(pendingRequests);
  const [history, setHistory] = useState(historyRequests);

  const handleApprove = (id: number) => {
    const req = requests.find(r => r.id === id);
    if (!req) return;
    const approved: AbsenceRequest = {
      ...req,
      status: 'Approuvé',
      decidedBy: 'Admin',
      decidedAt: format(new Date(), 'yyyy-MM-dd'),
    };
    setRequests(prev => prev.filter(r => r.id !== id));
    setHistory(prev => [approved, ...prev]);
  };

  const handleReject = (id: number) => {
    const req = requests.find(r => r.id === id);
    if (!req) return;
    const rejected: AbsenceRequest = {
      ...req,
      status: 'Refusé',
      decidedBy: 'Admin',
      decidedAt: format(new Date(), 'yyyy-MM-dd'),
    };
    setRequests(prev => prev.filter(r => r.id !== id));
    setHistory(prev => [rejected, ...prev]);
  };

  const toolbar = (
    <div className="vda-toolbar">
      <button
        className={`vda-tab ${activeTab === 'pending' ? 'active' : ''}`}
        onClick={() => setActiveTab('pending')}
      >
        <Clock size={13} /> En attente <span className="vda-badge">{requests.length}</span>
      </button>
      <button
        className={`vda-tab ${activeTab === 'history' ? 'active' : ''}`}
        onClick={() => setActiveTab('history')}
      >
        <CheckCircle2 size={13} /> Historique
      </button>
    </div>
  );

  return (
    <Layout title="Validation des Demandes d'Absence" extraHeaderContent={toolbar}>
      <div className="vda-view">
        <AnimatePresence mode="wait">
          {activeTab === 'pending' ? (
            <motion.div key="pending" className="vda-tab-content" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {requests.length === 0 ? (
                <div className="vda-empty">
                  <CheckCircle2 size={40} color="#16a34a" />
                  <h3>Toutes les demandes sont traitées</h3>
                  <p>Aucune demande en attente pour le moment.</p>
                </div>
              ) : (
                <div className="vda-grid">
                  {requests.map(req => {
                    const days = differenceInDays(new Date(req.endDate), new Date(req.startDate)) + 1;
                    const tc = typeConfig[req.type];
                    return (
                      <motion.div
                        key={req.id}
                        className="vda-card"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        layout
                      >
                        <div className="vda-card-top">
                          <div className="vda-emp">
                            <div className="vda-avatar">{req.employee[0]}</div>
                            <div>
                              <strong>{req.employee}</strong>
                              <span className="vda-type" style={{ color: tc.color, background: tc.bg }}>
                                {tc.label}
                              </span>
                            </div>
                          </div>
                          <span className={`vda-card-status ${statusConfig[req.status].className}`}>
                            <Clock size={13} />{req.status}
                          </span>
                        </div>

                        <div className="vda-dates">
                          <div className="vda-date-item">
                            <Calendar size={13} />
                            <span>Du <strong>{format(new Date(req.startDate), 'dd MMM yyyy', { locale: fr })}</strong></span>
                          </div>
                          <div className="vda-date-item">
                            <Calendar size={13} />
                            <span>Au <strong>{format(new Date(req.endDate), 'dd MMM yyyy', { locale: fr })}</strong></span>
                          </div>
                          <div className="vda-days-badge">{days} jour{days > 1 ? 's' : ''}</div>
                        </div>

                        <div className="vda-reason">
                          <FileText size={13} />
                          <p>{req.reason}</p>
                        </div>

                        <div className="vda-actions">
                          <button className="vda-btn reject" onClick={() => handleReject(req.id)}>
                            <XCircle size={14} /> Refuser
                          </button>
                          <button className="vda-btn approve" onClick={() => handleApprove(req.id)}>
                            <CheckCircle2 size={14} /> Approuver
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="history" className="vda-tab-content" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="vda-history-list">
                {history.map(h => {
                  const days = differenceInDays(new Date(h.endDate), new Date(h.startDate)) + 1;
                  const tc = typeConfig[h.type];
                  const sc = statusConfig[h.status];
                  const SIcon = sc.icon;
                  return (
                    <div key={h.id} className="vda-history-item">
                      <div className="vda-history-left">
                        <div className="vda-avatar">{h.employee[0]}</div>
                        <div>
                          <strong>{h.employee}</strong>
                          <div className="vda-history-meta">
                            <span className="vda-type" style={{ color: tc.color, background: tc.bg }}>{tc.label}</span>
                            <span>{days} jour{days > 1 ? 's' : ''}</span>
                            <span>{format(new Date(h.startDate), 'dd MMM', { locale: fr })} - {format(new Date(h.endDate), 'dd MMM', { locale: fr })}</span>
                          </div>
                        </div>
                      </div>
                      <div className="vda-history-right">
                        <span className={`vda-card-status ${sc.className}`}>
                          <SIcon size={13} />{h.status}
                        </span>
                        {h.decidedBy && <span className="vda-decider">par {h.decidedBy}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default ValidationDemandesAbsence;
