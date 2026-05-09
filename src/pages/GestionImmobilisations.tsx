import { useState, useMemo } from 'react';
import Layout from '../components/Layout';
import {
  Building, Search, Download, Plus, TrendingDown, Calculator,
  BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import './GestionImmobilisations.css';

interface Immobilisation {
  id: number;
  designation: string;
  description: string;
  categorie: string;
  dateAchat: string;
  valeur: number;
  tauxAmortissement: number;
  valeurNette: number;
}

const mockImmos: Immobilisation[] = [
  { id: 1, designation: 'Lit médical électrique', description: 'HILL-ROM Advanta 2', categorie: 'Mobilier médical', dateAchat: '2024-01-15', valeur: 8500, tauxAmortissement: 15, valeurNette: 5950 },
  { id: 2, designation: 'Fauteuil releveur', description: 'Recare TS', categorie: 'Mobilier médical', dateAchat: '2023-06-01', valeur: 4200, tauxAmortissement: 15, valeurNette: 2520 },
  { id: 3, designation: 'Table d\'examen', description: 'ATMOS C31', categorie: 'Mobilier médical', dateAchat: '2025-03-10', valeur: 3200, tauxAmortissement: 15, valeurNette: 2800 },
  { id: 4, designation: 'Véhicule de service', description: 'Peugeot Partner 2023', categorie: 'Véhicules', dateAchat: '2023-03-20', valeur: 28000, tauxAmortissement: 20, valeurNette: 15200 },
  { id: 5, designation: 'Véhicule électrique', description: 'Renault Zoé 2024', categorie: 'Véhicules', dateAchat: '2024-05-10', valeur: 22000, tauxAmortissement: 20, valeurNette: 14668 },
  { id: 6, designation: 'Serveur informatique', description: 'Dell PowerEdge T350', categorie: 'Informatique', dateAchat: '2025-01-20', valeur: 5600, tauxAmortissement: 33, valeurNette: 4000 },
  { id: 7, designation: 'Postes de travail (x8)', description: 'HP EliteDesk + écrans', categorie: 'Informatique', dateAchat: '2024-09-01', valeur: 12400, tauxAmortissement: 33, valeurNette: 7200 },
  { id: 8, designation: 'Logiciel métier CareSoft', description: 'Licence perpétuelle', categorie: 'Informatique', dateAchat: '2023-01-10', valeur: 18000, tauxAmortissement: 33, valeurNette: 3600 },
  { id: 9, designation: 'Immeuble administratif', description: 'Rue Centrale 15, Bienne', categorie: 'Bâtiment', dateAchat: '2019-06-01', valeur: 850000, tauxAmortissement: 5, valeurNette: 595000 },
  { id: 10, designation: 'Défibrillateur AED', description: 'Zoll AED 3', categorie: 'Mobilier médical', dateAchat: '2025-05-01', valeur: 1800, tauxAmortissement: 15, valeurNette: 1680 },
];

const categories = ['Toutes', 'Mobilier médical', 'Véhicules', 'Informatique', 'Bâtiment'];

const getCategoryClass = (cat: string): string => {
  const map: Record<string, string> = {
    'Mobilier médical': 'medical',
    'Véhicules': 'vehicules',
    'Informatique': 'informatique',
    'Bâtiment': 'batiment',
  };
  return map[cat] || '';
};

const GestionImmobilisations = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('Toutes');

  const filteredImmos = useMemo(() => {
    return mockImmos.filter((i) => {
      const matchesSearch =
        i.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
        i.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        filterCategory === 'Toutes' || i.categorie === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, filterCategory]);

  const totalValeur = useMemo(() => mockImmos.reduce((acc, i) => acc + i.valeur, 0), []);
  const totalNette = useMemo(() => mockImmos.reduce((acc, i) => acc + i.valeurNette, 0), []);
  const totalAmort = useMemo(() => totalValeur - totalNette, [totalValeur, totalNette]);

  const toolbar = (
    <div className="gi-toolbar">
      <div className="gi-category-filter">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`gi-cat-btn ${filterCategory === cat ? 'active' : ''}`}
            onClick={() => setFilterCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>
      <div className="gi-search">
        <Search size={14} />
        <input
          type="text"
          placeholder="Rechercher..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <button className="gi-btn outline"><Download size={14} /> Export</button>
      <button className="gi-btn primary"><Plus size={14} /> Nouvel actif</button>
    </div>
  );

  return (
    <Layout title="Immobilisations & Actifs" extraHeaderContent={toolbar}>
      <div className="gi-view">
        <div className="gi-content">
          <div className="gi-value-cards">
            <div className="gi-value-card brut">
              <div className="val-icon">
                <Calculator size={18} />
              </div>
              <span className="val-label">Valeur brute totale</span>
              <div className="val-value">
                {totalValeur.toLocaleString('fr-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                <small>CHF</small>
              </div>
            </div>
            <div className="gi-value-card net">
              <div className="val-icon">
                <BarChart3 size={18} />
              </div>
              <span className="val-label">Valeur nette comptable</span>
              <div className="val-value">
                {totalNette.toLocaleString('fr-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                <small>CHF</small>
              </div>
            </div>
            <div className="gi-value-card amort">
              <div className="val-icon">
                <TrendingDown size={18} />
              </div>
              <span className="val-label">Amortissements cumulés</span>
              <div className="val-value">
                {totalAmort.toLocaleString('fr-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                <small>CHF</small>
              </div>
            </div>
          </div>

          <div className="gi-table-wrap">
            <table className="cf-table">
              <thead>
                <tr>
                  <th>DÉSIGNATION</th>
                  <th>CATÉGORIE</th>
                  <th>DATE ACHAT</th>
                  <th>VALEUR</th>
                  <th>AMORTISSEMENT</th>
                  <th>VALEUR NETTE</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filteredImmos.map((immo) => (
                    <motion.tr
                      key={immo.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <td>
                        <div className="gi-designation">
                          <strong>{immo.designation}</strong>
                          <span>{immo.description}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`gi-category-tag ${getCategoryClass(immo.categorie)}`}>
                          {immo.categorie}
                        </span>
                      </td>
                      <td className="gi-date">
                        {format(new Date(immo.dateAchat), 'dd MMM yyyy', { locale: fr })}
                      </td>
                      <td>
                        <div className="gi-amount-cell">
                          {immo.valeur.toLocaleString('fr-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          <small>CHF</small>
                        </div>
                      </td>
                      <td>
                        <div className="gi-amort-cell">
                          <div className="gi-amort-bar">
                            <div className="fill" style={{ width: `${immo.tauxAmortissement}%` }} />
                          </div>
                          <span className="gi-amort-text">{immo.tauxAmortissement}% annuel</span>
                        </div>
                      </td>
                      <td>
                        <div className="gi-net-value">
                          {immo.valeurNette.toLocaleString('fr-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          <small>CHF</small>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
                {filteredImmos.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                      Aucun actif trouvé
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

export default GestionImmobilisations;
