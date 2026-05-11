import { useState, useEffect } from 'react';
import { BookOpen, Search, FileText, X } from 'lucide-react';
import { fetchCatalog } from '../services/nursingDiagnosticService';
import type { NursingDiagnostic } from '../types';
import './ProtocolesSoins.css';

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
          { id: '1', code: '00001', title: 'Déséquilibre nutritionnel', domain: 'Nutrition', domainName: 'Nutrition', description: 'Apport nutritionnel inférieur aux besoins de l\'organisme par rapport au métabolisme.', year: 2015, createdAt: '', updatedAt: '' },
          { id: '2', code: '00002', title: 'Risque d\'infection', domain: 'Sécurité/Protection', domainName: 'Sécurité et Protection', description: 'Vulnérabilité à une invasion par des organismes pathogènes qui peut compromettre la santé.', year: 2015, createdAt: '', updatedAt: '' },
          { id: '3', code: '00003', title: 'Douleur aiguë', domain: 'Confort', domainName: 'Confort', description: 'Expérience sensorielle et émotionnelle désagréable liée à des lésions tissulaires réelles ou potentielles.', year: 2015, createdAt: '', updatedAt: '' },
          { id: '4', code: '00004', title: 'Mobilité physique réduite', domain: 'Activité/Repos', domainName: 'Activité et Repos', description: 'Limitation du mouvement physique indépendant et volontaire du corps ou d\'une ou plusieurs extrémités.', year: 2015, createdAt: '', updatedAt: '' },
          { id: '5', code: '00005', title: 'Anxiété', domain: 'Coping/Tolérance au stress', domainName: 'Coping et Tolérance au stress', description: 'Sentiment vague et désagréable d\'appréhension accompagné d\'une réponse autonome.', year: 2015, createdAt: '', updatedAt: '' },
          { id: '6', code: '00006', title: 'Risque de chute', domain: 'Sécurité/Protection', domainName: 'Sécurité et Protection', description: 'Susceptibilité accrue aux chutes qui peuvent causer des dommages physiques.', year: 2015, createdAt: '', updatedAt: '' },
          { id: '7', code: '00007', title: 'Isolement social', domain: 'Relations/Rôles', domainName: 'Relations et Rôles', description: 'Solitude ressentie par l\'individu et perçue comme imposée par les autres ou par lui-même.', year: 2015, createdAt: '', updatedAt: '' },
          { id: '8', code: '00008', title: 'Déficit des soins personnels', domain: 'Activité/Repos', domainName: 'Activité et Repos', description: 'Incapacité à accomplir les activités de soins personnels de base (toilette, habillage, etc.).', year: 2015, createdAt: '', updatedAt: '' },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = diagnostics.filter(d =>
    !search || 
    d.title.toLowerCase().includes(search.toLowerCase()) || 
    d.domainName.toLowerCase().includes(search.toLowerCase()) || 
    d.code.includes(search)
  );

  return (
    <div className="ps-container">
      <div className="ps-search">
        <Search size={20} className="text-muted" />
        <input 
          type="text" 
          placeholder="Rechercher un diagnostic ou un protocole clinique..." 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
        />
        {search && (
          <button className="ps-clear-btn" onClick={() => setSearch('')}>
            <X size={16} />
          </button>
        )}
      </div>

      {loading ? (
        <div className="ps-loading">
          <BookOpen size={48} />
          <p>Chargement du catalogue clinique...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="ps-empty">
          <Search size={48} />
          <p>Aucun protocole ne correspond à votre recherche.</p>
        </div>
      ) : (
        <div className="ps-grid">
          {filtered.map(d => (
            <div key={d.id} className="ps-card">
              <div className="ps-card-header">
                <BookOpen size={20} />
                <span className="ps-code">{d.code}</span>
              </div>
              <div className="ps-card-body">
                <p className="ps-domain">{d.domainName}</p>
                <h4 className="ps-title">{d.title}</h4>
                {d.description && <p className="ps-desc">{d.description}</p>}
              </div>
              <button className="ps-link">
                <FileText size={16} /> 
                <span>Détails & Protocoles</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
