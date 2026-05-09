import { useState, useMemo } from 'react';
import Layout from '../components/Layout';
import {
  Shield, Plus, Search, Download, FileText,
  Clock, AlertTriangle, CheckCircle2, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import './GestionAssurances.css';

interface Assurance {
  id: number;
  nom: string;
  patients: number;
  couleur: string;
}

interface PatientAssurance {
  id: number;
  patient: string;
  assurance: string;
  avs: string;
  couverture: string;
  validite: string;
}

const mockAssurances: Assurance[] = [
  { id: 1, nom: 'Helsana', patients: 48, couleur: '#e6194b' },
  { id: 2, nom: 'CSS', patients: 35, couleur: '#0047ab' },
  { id: 3, nom: 'SWICA', patients: 28, couleur: '#ff6b35' },
  { id: 4, nom: 'Visana', patients: 22, couleur: '#00a86b' },
  { id: 5, nom: 'Assura', patients: 15, couleur: '#7b2d8e' },
];

const mockPatientsAssurance: PatientAssurance[] = [
  { id: 1, patient: 'Ahcene BOURAI', assurance: 'Helsana', avs: '756.1234.5678.90', couverture: 'LAMal + LCA', validite: '2026-12-31' },
  { id: 2, patient: 'Achille Philippe Miche', assurance: 'CSS', avs: '756.2345.6789.01', couverture: 'LAMal standard', validite: '2026-09-30' },
  { id: 3, patient: 'Marie Dubois', assurance: 'SWICA', avs: '756.3456.7890.12', couverture: 'LAMal + Hosp.', validite: '2027-03-15' },
  { id: 4, patient: 'Sylvie Moret', assurance: 'Visana', avs: '756.5678.9012.34', couverture: 'LAMal + Compl.', validite: '2026-11-30' },
  { id: 6, patient: 'Lucien Favre', assurance: 'Assura', avs: '756.6789.0123.45', couverture: 'LAMal standard', validite: '2025-08-15' },
  { id: 7, patient: 'Hélène Christen', assurance: 'Helsana', avs: '756.7890.1234.56', couverture: 'LAMal + LCA', validite: '2027-01-31' },
  { id: 8, patient: 'Robert Zimmermann', assurance: 'CSS', avs: '756.8901.2345.67', couverture: 'LAMal standard', validite: '2026-07-31' },
  { id: 9, patient: 'Nadia Benali', assurance: 'SWICA', avs: '756.9012.3456.78', couverture: 'LAMal + Hosp.', validite: '2026-12-31' },
];

const GestionAssurances = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAssurance, setSelectedAssurance] = useState('Toutes');

  const filteredPatients = useMemo(() => {
    return mockPatientsAssurance.filter((p) => {
      const matchesSearch = p.patient.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.avs.includes(searchTerm);
      const matchesAssurance = selectedAssurance === 'Toutes' || p.assurance === selectedAssurance;
      return matchesSearch && matchesAssurance;
    });
  }, [searchTerm, selectedAssurance]);

  const getValidityStatus = (validite: string): { label: string; class: string } => {
    const d = new Date(validite);
    const now = new Date();
    const diffMonths = (d.getFullYear() - now.getFullYear()) * 12 + (d.getMonth() - now.getMonth());
    if (diffMonths < 0) return { label: 'Expirée', class: 'expire' };
    if (diffMonths < 3) return { label: 'Expire bientôt', class: 'proche' };
    return { label: 'Valide', class: 'valide' };
  };

  const toolbar = (
    <div className="ga-toolbar">
      <div className="ga-search">
        <Search size={14} />
        <input
          type="text"
          placeholder="Rechercher patient, AVS..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <select
        value={selectedAssurance}
        onChange={(e) => setSelectedAssurance(e.target.value)}
        className="ga-select"
      >
        <option value="Toutes">Toutes les assurances</option>
        {mockAssurances.map(a => <option key={a.nom} value={a.nom}>{a.nom}</option>)}
      </select>
      <button className="ga-btn outline"><Download size={14} /> Export</button>
      <button className="ga-btn primary"><Plus size={14} /> Ajouter</button>
    </div>
  );

  return (
    <Layout title="Gestion des Assurances" extraHeaderContent={toolbar}>
      <div className="ga-view">
        <div className="ga-content">
          <div className="ga-insurance-cards">
            {mockAssurances.map((assurance) => (
              <motion.div
                key={assurance.id}
                className={`ga-insurance-card ${selectedAssurance === assurance.nom ? 'selected' : ''}`}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() =>
                  setSelectedAssurance(
                    selectedAssurance === assurance.nom ? 'Toutes' : assurance.nom
                  )
                }
              >
                <div className="ins-icon" style={{ background: assurance.couleur + '18', color: assurance.couleur }}>
                  <Shield size={18} />
                </div>
                <div className="ins-name">{assurance.nom}</div>
                <div className="ins-count">{assurance.patients}</div>
                <div className="ins-count-label">patients</div>
              </motion.div>
            ))}
            <motion.div
              className={`ga-insurance-card ${selectedAssurance === 'Toutes' ? 'selected' : ''}`}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelectedAssurance('Toutes')}
            >
              <div className="ins-icon" style={{ background: '#f0fdf4', color: '#10b981' }}>
                <Shield size={18} />
              </div>
              <div className="ins-name">Toutes</div>
              <div className="ins-count">
                {mockAssurances.reduce((acc, a) => acc + a.patients, 0)}
              </div>
              <div className="ins-count-label">patients</div>
            </motion.div>
          </div>

          <div className="ga-table-wrap">
            <table className="cf-table">
              <thead>
                <tr>
                  <th>PATIENT</th>
                  <th>ASSURANCE</th>
                  <th>N° AVS</th>
                  <th>COUVERTURE</th>
                  <th>VALIDITÉ</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filteredPatients.map((pa) => {
                    const validity = getValidityStatus(pa.validite);
                    return (
                      <motion.tr
                        key={pa.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <td>
                          <div className="ga-patient-cell">
                            <div className="p-avatar">{pa.patient[0]}</div>
                            <strong>{pa.patient}</strong>
                          </div>
                        </td>
                        <td>
                          <span className="ga-assurance-tag">{pa.assurance}</span>
                        </td>
                        <td>
                          <span className="ga-avs-cell">{pa.avs}</span>
                        </td>
                        <td>
                          <span className="ga-coverage-cell">{pa.couverture}</span>
                        </td>
                        <td>
                          <span className={`ga-validity-tag ${validity.class}`}>
                            {validity.label === 'Valide' && <CheckCircle2 size={10} />}
                            {validity.label === 'Expire bientôt' && <Clock size={10} />}
                            {validity.label === 'Expirée' && <AlertTriangle size={10} />}
                            {format(new Date(pa.validite), 'dd.MM.yyyy')}
                          </span>
                        </td>
                        <td>
                          <div className="ga-actions">
                            <button className="ga-icon-btn" title="Détails"><FileText size={14} /></button>
                            <button className="ga-icon-btn" title="Voir"><ChevronRight size={14} /></button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
                {filteredPatients.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                      Aucun patient trouvé
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default GestionAssurances;
