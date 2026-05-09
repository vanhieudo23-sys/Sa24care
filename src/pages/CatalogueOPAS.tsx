import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  BookOpen, Search, Filter, Info, 
  ChevronRight, ArrowLeft, Tag, Shield
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './CatalogueOPAS.css';

interface CatalogueOPASProps {
  noLayout?: boolean;
}

const CatalogueOPAS: React.FC<CatalogueOPASProps> = ({ noLayout = false }) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const catalog = [
    // ... same catalog data
    { code: '100', label: 'Évaluation, conseils et organisation des soins', domaine: 'A', tarif: 76.90, unit: 'Heure', law: 'Art. 7 al. 2 let. a' },
    { code: '101', label: 'Examens et traitements (Soins techniques)', domaine: 'B', tarif: 63.00, unit: 'Heure', law: 'Art. 7 al. 2 let. b' },
    { code: '102', label: 'Soins de base', domaine: 'C', tarif: 52.60, unit: 'Heure', law: 'Art. 7 al. 2 let. c' },
    { code: '103', label: 'Évaluation des soins (Renouvellement)', domaine: 'A', tarif: 76.90, unit: 'Heure', law: 'Art. 7 al. 2 let. a' },
    { code: '201', label: 'Injection sous-cutanée / intramusculaire', domaine: 'B', tarif: 63.00, unit: 'Heure', law: 'Art. 7 al. 2 let. b' },
    { code: '202', label: 'Pansement simple', domaine: 'B', tarif: 63.00, unit: 'Heure', law: 'Art. 7 al. 2 let. b' },
    { code: '301', label: 'Aide à la toilette et habillage', domaine: 'C', tarif: 52.60, unit: 'Heure', law: 'Art. 7 al. 2 let. c' }
  ];

  const filtered = catalog.filter(c => 
    c.label.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.code.includes(searchQuery)
  );

  const content = (
    <div className="cf-catalogue-view">
      {!noLayout && (
        <header className="cat-header-v4">
           <div className="cat-header-left">
              <button className="back-btn-v4" onClick={() => navigate('/opas')}><ArrowLeft size={20} /> Retour</button>
              <h1>Catalogue des Prestations <span className="cat-badge">LAMal 2026</span></h1>
              <p>Référentiel officiel des actes de soins remboursables selon l'OPAS</p>
           </div>
        </header>
      )}

      <div className="cat-toolbar-v4">
         <div className="cat-search-v4">
            <Search size={18} />
            <input 
              type="text" 
              placeholder="Rechercher par code ou intitulé..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
         </div>
         <div className="cat-filters-v4">
            <button className="cat-filter-btn"><Filter size={16} /> Domaines</button>
            <button className="cat-filter-btn"><Shield size={16} /> Tarifs officiels</button>
         </div>
      </div>

      <div className="cat-table-v4">
         <table className="cf-table">
            <thead>
               <tr>
                  <th>CODE</th>
                  <th>INTITULÉ DE LA PRESTATION</th>
                  <th>DOMAINE</th>
                  <th>TARIF HORAIRE</th>
                  <th>BASE LÉGALE</th>
                  <th>ACTIONS</th>
               </tr>
            </thead>
            <tbody>
               {filtered.map(item => (
                  <tr key={item.code}>
                     <td className="code-cell"><strong>{item.code}</strong></td>
                     <td className="label-cell">
                        <div className="p-name-info">
                           <strong>{item.label}</strong>
                        </div>
                     </td>
                     <td>
                        <span className={`domain-tag-v4 ${item.domaine.toLowerCase()}`}>
                           Domaine {item.domaine}
                        </span>
                     </td>
                     <td className="amount-cell">
                        <strong>{item.tarif.toFixed(2)}</strong>
                        <small>CHF / {item.unit}</small>
                     </td>
                     <td className="law-cell">
                        <span className="law-tag"><Tag size={12}/> {item.law}</span>
                     </td>
                     <td className="actions-cell">
                        <button className="icon-btn-v4"><Info size={18} /></button>
                        <button className="icon-btn-v4"><ChevronRight size={18} /></button>
                     </td>
                  </tr>
               ))}
            </tbody>
         </table>
      </div>

      <div className="cat-info-footer">
         <div className="info-card-v4">
            <h3><BookOpen size={18} /> Rappel des Domaines</h3>
            <div className="domains-info-grid">
               <div className="dig-item"><strong>A</strong> Evaluation et conseils (Coordination)</div>
               <div className="dig-item"><strong>B</strong> Examens et traitements (Technique)</div>
               <div className="dig-item"><strong>C</strong> Soins de base (Aide à la vie)</div>
            </div>
         </div>
      </div>
    </div>
  );

  if (noLayout) return content;

  return (
    <Layout title="Catalogue des Prestations OPAS">
      {content}
    </Layout>
  );
};

export default CatalogueOPAS;
