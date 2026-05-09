import { useState } from 'react';
import Layout from '../components/Layout';
import {
  Calendar, Plus, Search, Clock, User, Star,
  CheckCircle2, XCircle, Edit2, Eye
} from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import './GestionEntretiens.css';

interface Interview {
  id: number;
  employee: string;
  date: string;
  type: 'Annuel' | 'Suivi' | 'Probation';
  evaluator: string;
  score: number;
  status: 'Planifié' | 'Terminé' | 'Annulé';
  notes?: string;
}

const interviews: Interview[] = [
  { id: 1, employee: 'Marie Lambert', date: '2026-05-10', type: 'Annuel', evaluator: 'Sophie Martin', score: 4, status: 'Planifié' },
  { id: 2, employee: 'Thomas Dubois', date: '2026-04-15', type: 'Suivi', evaluator: 'Sophie Martin', score: 3.5, status: 'Terminé', notes: 'Bonne progression, à suivre sur la mobilité' },
  { id: 3, employee: 'Lucas Bernard', date: '2026-03-20', type: 'Probation', evaluator: 'Dr. Anne Mercier', score: 3, status: 'Terminé', notes: 'Période d\'essai validée' },
  { id: 4, employee: 'Emma Petit', date: '2026-05-22', type: 'Annuel', evaluator: 'Sophie Martin', score: 0, status: 'Planifié' },
  { id: 5, employee: 'Chloé Fournier', date: '2026-06-05', type: 'Annuel', evaluator: 'Direction', score: 0, status: 'Planifié' },
  { id: 6, employee: 'Hugo Girard', date: '2026-04-01', type: 'Suivi', evaluator: 'Sophie Martin', score: 4.5, status: 'Terminé', notes: 'Excellent travail, propose pour formation avancée' },
  { id: 7, employee: 'Nathan Moreau', date: '2026-04-10', type: 'Suivi', evaluator: 'Dr. Anne Mercier', score: 2, status: 'Annulé', notes: 'Reporté - absence maladie' },
  { id: 8, employee: 'Antoine Blanc', date: '2026-06-20', type: 'Probation', evaluator: 'Direction', score: 0, status: 'Planifié' },
];

const typeColors: Record<string, string> = { Annuel: '#6366f1', Suivi: '#0ea5e9', Probation: '#f59e0b' };

const statusConfig: Record<string, { label: string; className: string; icon: React.ElementType }> = {
  Planifié: { label: 'Planifié', className: 'ei-status-planifie', icon: Clock },
  Terminé: { label: 'Terminé', className: 'ei-status-termine', icon: CheckCircle2 },
  Annulé: { label: 'Annulé', className: 'ei-status-annule', icon: XCircle },
};

const GestionEntretiens = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [typeFilter, setTypeFilter] = useState('Tous');

  const filtered = interviews.filter(i => {
    if (search && !i.employee.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter !== 'Tous' && i.status !== statusFilter) return false;
    if (typeFilter !== 'Tous' && i.type !== typeFilter) return false;
    return true;
  });

  const renderStars = (score: number) => {
    const full = Math.floor(score);
    const half = score % 1 >= 0.5;
    return [1, 2, 3, 4, 5].map(s => {
      const filled = s <= full;
      const isHalf = s === full + 1 && half;
      return (
        <Star key={s} size={12} fill={filled || isHalf ? '#f59e0b' : 'none'}
          stroke={filled || isHalf ? '#f59e0b' : '#d1d5db'} />
      );
    });
  };

  const toolbar = (
    <div className="ei-toolbar">
      <div className="ei-search">
        <Search size={14} />
        <input type="text" placeholder="Rechercher un employé..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="ei-select">
        <option value="Tous">Tous les types</option>
        <option value="Annuel">Annuel</option>
        <option value="Suivi">Suivi</option>
        <option value="Probation">Probation</option>
      </select>
      <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="ei-select">
        <option value="Tous">Tous les statuts</option>
        <option value="Planifié">Planifié</option>
        <option value="Terminé">Terminé</option>
        <option value="Annulé">Annulé</option>
      </select>
      <button className="ei-btn primary"><Plus size={14} /> Planifier entretien</button>
    </div>
  );

  return (
    <Layout title="Gestion des Entretiens" extraHeaderContent={toolbar}>
      <div className="ei-view">
        <div className="ei-table-wrap">
          <table className="ei-table">
            <thead>
              <tr>
                <th>Employé</th>
                <th>Date</th>
                <th>Type</th>
                <th>Évaluateur</th>
                <th>Score</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(i => {
                const StatIcon = statusConfig[i.status].icon;
                return (
                  <motion.tr key={i.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="ei-row">
                    <td>
                      <div className="ei-emp">
                        <div className="ei-avatar">{i.employee[0]}</div>
                        <strong>{i.employee}</strong>
                      </div>
                    </td>
                    <td className="ei-date">
                      <Calendar size={13} />
                      {format(new Date(i.date), 'dd MMM yyyy', { locale: fr })}
                    </td>
                    <td>
                      <span className="ei-type-badge" style={{ background: typeColors[i.type] + '15', color: typeColors[i.type] }}>
                        {i.type}
                      </span>
                    </td>
                    <td>
                      <div className="ei-eval">
                        <User size={13} /><span>{i.evaluator}</span>
                      </div>
                    </td>
                    <td>
                      {i.score > 0 ? (
                        <div className="ei-stars">{renderStars(i.score)}</div>
                      ) : (
                        <span className="ei-na">—</span>
                      )}
                    </td>
                    <td>
                      <span className={`ei-status ${statusConfig[i.status].className}`}>
                        <StatIcon size={13} />{i.status}
                      </span>
                    </td>
                    <td>
                      <div className="ei-actions">
                        <button className="ei-icon-btn"><Eye size={14} /></button>
                        <button className="ei-icon-btn"><Edit2 size={14} /></button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="ei-no-results">Aucun entretien trouvé</div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default GestionEntretiens;
