import { useState, useMemo } from 'react';
import Layout from '../components/Layout';
import {
  Wallet, Clock, Ban, Search, Send, Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import './GestionDettes.css';

interface Dette {
  id: number;
  patient: string;
  montant: number;
  echeance: string;
  retardJours: number;
  dernierRappel: string;
  statut: 'À jour' | 'Retard <30j' | 'Retard >30j' | 'Contentieux';
  rappelEnvoye: boolean;
}

const mockDettes: Dette[] = [
  { id:1,patient:'Lucien Favre',montant:3120.75,echeance:'2026-04-15',retardJours:19,dernierRappel:'2026-04-28',statut:'Retard <30j',rappelEnvoye:true },
  { id:2,patient:'Hélène Christen',montant:980.00,echeance:'2026-04-12',retardJours:22,dernierRappel:'2026-04-25',statut:'Retard <30j',rappelEnvoye:true },
  { id:3,patient:'Robert Zimmermann',montant:1650.00,echeance:'2026-04-08',retardJours:26,dernierRappel:'2026-04-22',statut:'Retard <30j',rappelEnvoye:true },
  { id:4,patient:'Monique Clerc',montant:4530.20,echeance:'2026-03-10',retardJours:55,dernierRappel:'2026-04-10',statut:'Retard >30j',rappelEnvoye:true },
  { id:5,patient:'André Buchs',montant:8750.00,echeance:'2026-02-01',retardJours:92,dernierRappel:'2026-03-15',statut:'Contentieux',rappelEnvoye:true },
  { id:6,patient:'Catherine Python',montant:2300.50,echeance:'2026-03-22',retardJours:43,dernierRappel:'2026-04-18',statut:'Retard >30j',rappelEnvoye:true },
  { id:7,patient:'Jean-Marc Pilloud',montant:520.00,echeance:'2026-05-15',retardJours:0,dernierRappel:'-',statut:'À jour',rappelEnvoye:false },
  { id:8,patient:'Sylvie Moret',montant:760.00,echeance:'2026-05-08',retardJours:0,dernierRappel:'-',statut:'À jour',rappelEnvoye:false },
  { id:9,patient:'François Gasser',montant:1890.00,echeance:'2026-03-28',retardJours:37,dernierRappel:'2026-04-20',statut:'Retard >30j',rappelEnvoye:true },
];

const GestionDettes = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dettes, setDettes] = useState<Dette[]>(mockDettes);

  const filtered = useMemo(() =>
    dettes.filter(d => d.patient.toLowerCase().includes(searchTerm.toLowerCase()))
  , [dettes, searchTerm]);

  const totalDu = useMemo(() => dettes.reduce((a, d) => a + d.montant, 0), [dettes]);
  const totalRetard = useMemo(() => dettes.filter(d => d.statut !== 'À jour').reduce((a, d) => a + d.montant, 0), [dettes]);
  const totalContentieux = useMemo(() => dettes.filter(d => d.statut === 'Contentieux').reduce((a, d) => a + d.montant, 0), [dettes]);
  const nbRetard = useMemo(() => dettes.filter(d => d.statut !== 'À jour').length, [dettes]);

  const sendReminder = (id: number) => {
    setDettes(prev => prev.map(d =>
      d.id === id ? { ...d, rappelEnvoye: true, dernierRappel: format(new Date(), 'yyyy-MM-dd') } : d
    ));
  };

  const statusClass = (s: string) => {
    if (s === 'À jour') return 'ok';
    if (s === 'Retard <30j') return 'warning';
    if (s === 'Retard >30j') return 'critical';
    return 'legal';
  };

  const topBar = (
    <div className="gd-topbar">
      <div className="gd-search">
        <Search size={14} />
        <input type="text" placeholder="Rechercher un patient..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
      </div>
      <div className="gd-topbar-spacer" />
      <button className="gd-btn-outline">
        <Bell size={13} /> Rappel groupé
      </button>
    </div>
  );

  return (
    <Layout title="Gestion des Dettes & Impayés" extraHeaderContent={topBar}>
      <div className="gd-container">
        <div className="gd-cards">
          <div className="gd-card gd-card-total">
            <div className="gd-card-icon"><Wallet size={14} /></div>
            <div>
              <div className="gd-card-val">{totalDu.toLocaleString('fr-CH',{minimumFractionDigits:2})} <small>CHF</small></div>
              <span>Total dû</span>
            </div>
          </div>
          <div className="gd-card gd-card-retard">
            <div className="gd-card-icon"><Clock size={14} /></div>
            <div>
              <div className="gd-card-val">{totalRetard.toLocaleString('fr-CH',{minimumFractionDigits:2})} <small>CHF</small></div>
              <span>En retard · {nbRetard} patients</span>
            </div>
          </div>
          <div className="gd-card gd-card-legal">
            <div className="gd-card-icon"><Ban size={14} /></div>
            <div>
              <div className="gd-card-val">{totalContentieux.toLocaleString('fr-CH',{minimumFractionDigits:2})} <small>CHF</small></div>
              <span>Contentieux</span>
            </div>
          </div>
        </div>

        <div className="gd-table-wrap">
          <table className="gd-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th className="right">Montant</th>
                <th>Échéance</th>
                <th>Retard</th>
                <th>Dernier rappel</th>
                <th>Statut</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(dette => (
                <tr key={dette.id} className="gd-row">
                  <td>
                    <div className="gd-patient">
                      <div className="gd-avatar">{dette.patient[0]}</div>
                      <strong>{dette.patient}</strong>
                    </div>
                  </td>
                  <td className="right gd-amount">{dette.montant.toLocaleString('fr-CH',{minimumFractionDigits:2})} <small>CHF</small></td>
                  <td>{format(new Date(dette.echeance), 'dd.MM.yyyy')}</td>
                  <td>
                    <span className={`gd-delay ${dette.retardJours >= 30 ? 'critical' : dette.retardJours > 0 ? 'warning' : ''}`}>
                      {dette.retardJours > 0 ? `${dette.retardJours} j` : '-'}
                    </span>
                  </td>
                  <td className="gd-muted">{dette.dernierRappel !== '-' ? format(new Date(dette.dernierRappel), 'dd.MM.yy') : '-'}</td>
                  <td>
                    <span className={`gd-status gd-st-${statusClass(dette.statut)}`}>{dette.statut}</span>
                  </td>
                  <td>
                    <button
                      className={`gd-remind ${dette.statut === 'À jour' || dette.rappelEnvoye ? 'sent' : ''}`}
                      disabled={dette.statut === 'À jour' || dette.rappelEnvoye}
                      onClick={() => sendReminder(dette.id)}
                    >
                      <Send size={11} />
                      {dette.rappelEnvoye ? 'Envoyé' : 'Rappel'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="gd-no-results">Aucune créance trouvée</div>}
        </div>
      </div>
    </Layout>
  );
};

export default GestionDettes;
