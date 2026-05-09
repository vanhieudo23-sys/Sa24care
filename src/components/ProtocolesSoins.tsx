import { useState, useEffect } from 'react';
import { BookOpen, Search, FileText } from 'lucide-react';
import { fetchCatalog } from '../services/nursingDiagnosticService';
import type { NursingDiagnostic } from '../types';
import './FieldModals.css';

export default function ProtocolesSoins() {
  const [diagnostics, setDiagnostics] = useState<NursingDiagnostic[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCatalog()
      .then(data => setDiagnostics(data || []))
      .catch(() => {
        // Fallback: sample protocols
        setDiagnostics([
          { id: '1', code: '00001', title: 'Déséquilibre nutritionnel', domain: 'Nutrition', domainName: 'Nutrition', description: 'Apport nutritionnel inférieur aux besoins', year: 2015, createdAt: '', updatedAt: '' },
          { id: '2', code: '00002', title: 'Risque d\'infection', domain: 'Sécurité/Protection', domainName: 'Sécurité et Protection', description: 'Vulnérabilité à une invasion par des organismes pathogènes', year: 2015, createdAt: '', updatedAt: '' },
          { id: '3', code: '00003', title: 'Douleur aiguë', domain: 'Confort', domainName: 'Confort', description: 'Expérience sensorielle et émotionnelle désagréable', year: 2015, createdAt: '', updatedAt: '' },
          { id: '4', code: '00004', title: 'Mobilité physique réduite', domain: 'Activité/Repos', domainName: 'Activité et Repos', description: 'Limitation du mouvement physique indépendant et volontaire', year: 2015, createdAt: '', updatedAt: '' },
          { id: '5', code: '00005', title: 'Anxiété', domain: 'Coping/Tolérance au stress', domainName: 'Coping et Tolérance au stress', description: 'Sentiment vague et désagréable d\'appréhension', year: 2015, createdAt: '', updatedAt: '' },
          { id: '6', code: '00006', title: 'Risque de chute', domain: 'Sécurité/Protection', domainName: 'Sécurité et Protection', description: 'Susceptibilité accrue aux chutes', year: 2015, createdAt: '', updatedAt: '' },
          { id: '7', code: '00007', title: 'Isolement social', domain: 'Relations/Rôles', domainName: 'Relations et Rôles', description: 'Solitude ressentie par l\'individu', year: 2015, createdAt: '', updatedAt: '' },
          { id: '8', code: '00008', title: 'Déficit des soins personnels', domain: 'Activité/Repos', domainName: 'Activité et Repos', description: 'Incapacité à accomplir les activités de soins personnels', year: 2015, createdAt: '', updatedAt: '' },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = diagnostics.filter(d =>
    !search || d.title.toLowerCase().includes(search.toLowerCase()) || d.domain.toLowerCase().includes(search.toLowerCase()) || d.code.includes(search)
  );

  return (
    <div className="ps-container">
      <div className="ps-search">
        <Search size={16} />
        <input type="text" placeholder="Rechercher un diagnostic ou protocole..." value={search} onChange={e => setSearch(e.target.value)} />
        {search && <button className="ps-clear" onClick={() => setSearch('')}>✕</button>}
      </div>
      {loading ? (
        <div className="ps-loading">Chargement des protocoles...</div>
      ) : (
        <div className="ps-grid">
          {filtered.map(d => (
            <div key={d.id} className="ps-card">
              <div className="ps-card-header">
                <BookOpen size={18} />
                <span className="ps-code">{d.code}</span>
              </div>
              <h4 className="ps-title">{d.title}</h4>
              <p className="ps-domain">{d.domainName}</p>
              {d.description && <p className="ps-desc">{d.description}</p>}
              <button className="ps-link"><FileText size={14} /> Voir le protocole complet</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
