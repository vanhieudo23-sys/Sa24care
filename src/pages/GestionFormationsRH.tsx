import { useState } from 'react';
import Layout from '../components/Layout';
import {
  GraduationCap, Search, Calendar, Clock, User, Users, MapPin,
  Plus, CheckCircle2, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import './GestionFormationsRH.css';

interface Training {
  id: number;
  title: string;
  description: string;
  category: string;
  duration: string;
  date: string;
  instructor: string;
  spots: number;
  enrolled: number;
  location: string;
}

const trainings: Training[] = [
  { id: 1, title: 'Soins Palliatifs Avancés', description: 'Prise en charge globale du patient en fin de vie, gestion de la douleur et accompagnement des familles.', category: 'Soins', duration: '3 jours', date: '2026-05-15', instructor: 'Dr. Anne Mercier', spots: 12, enrolled: 8, location: 'Salle de formation A' },
  { id: 2, title: 'Gestion de la Douleur', description: 'Évaluation et traitement de la douleur chronique et aiguë chez les patients âgés.', category: 'Soins', duration: '2 jours', date: '2026-06-02', instructor: 'Prof. Jean Keller', spots: 15, enrolled: 12, location: 'Salle de formation B' },
  { id: 3, title: 'Hygiène Hospitalière', description: 'Protocoles d\'hygiène, prévention des infections nosocomiales et bonnes pratiques.', category: 'Hygiène', duration: '1 jour', date: '2026-05-20', instructor: 'Mme Sarah Blanc', spots: 20, enrolled: 20, location: 'Auditorium' },
  { id: 4, title: 'Communication Bienveillante', description: 'Techniques de communication adaptées aux patients atteints de troubles cognitifs.', category: 'Relationnel', duration: '2 jours', date: '2026-06-10', instructor: 'M. Paul Richard', spots: 10, enrolled: 6, location: 'Salle de formation A' },
  { id: 5, title: 'Gestes d\'Urgence', description: 'Premiers secours, réanimation cardio-pulmonaire et gestion des situations critiques.', category: 'Urgence', duration: '1 jour', date: '2026-05-28', instructor: 'Dr. Marc Fischer', spots: 16, enrolled: 10, location: 'Salle pratique' },
  { id: 6, title: 'Manutention des Patients', description: 'Techniques de transfert et mobilisation sécuritaire pour le personnel soignant.', category: 'Sécurité', duration: '1 jour', date: '2026-06-15', instructor: 'M. Luc Chevalier', spots: 12, enrolled: 5, location: 'Salle pratique' },
  { id: 7, title: 'Alimentation & Nutrition', description: 'Besoins nutritionnels spécifiques des personnes âgées, régimes particuliers.', category: 'Nutrition', duration: '2 jours', date: '2026-07-03', instructor: 'Mme Clara Dubois', spots: 15, enrolled: 3, location: 'Cuisine pédagogique' },
  { id: 8, title: 'Dossier de Soins Informatisé', description: 'Utilisation du logiciel de soins, traçabilité et conformité LAMal.', category: 'Admin', duration: '1 jour', date: '2026-06-22', instructor: 'M. David Morel', spots: 20, enrolled: 14, location: 'Salle informatique' },
];

const categories = ['Toutes', 'Soins', 'Hygiène', 'Relationnel', 'Urgence', 'Sécurité', 'Nutrition', 'Admin'];

const GestionFormationsRH = ({ noLayout = false }: { noLayout?: boolean }) => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Toutes');
  const [registered, setRegistered] = useState<Set<number>>(new Set());

  const filtered = trainings.filter(t => {
    if (search && !t.title.toLowerCase().includes(search.toLowerCase()) && !t.instructor.toLowerCase().includes(search.toLowerCase())) return false;
    if (catFilter !== 'Toutes' && t.category !== catFilter) return false;
    return true;
  });

  const handleRegister = (id: number) => {
    const next = new Set(registered);
    if (next.has(id)) next.delete(id); else next.add(id);
    setRegistered(next);
  };

  const toolbar = (
    <div className="gfr-toolbar">
      <div className="gfr-search">
        <Search size={14} />
        <input type="text" placeholder="Rechercher une formation..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="gfr-filters">
        {categories.map(cat => (
          <button
            key={cat}
            className={`gfr-filter-pill ${catFilter === cat ? 'active' : ''}`}
            onClick={() => setCatFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>
      <button className="gfr-btn primary"><Plus size={14} /> Ajouter formation</button>
    </div>
  );


  const content = (
    <div className="gfr-view">
      {toolbar}
      <div className="gfr-grid">
        <AnimatePresence>
          {filtered.map(t => (
            <motion.div
              key={t.id}
              className={`gfr-card ${t.enrolled >= t.spots ? 'gfr-full' : ''}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              layout
              whileHover={{ y: -4 }}
            >
              <div className="gfr-card-header">
                <div className="gfr-card-icon">
                  <GraduationCap size={18} />
                </div>
                <span className="gfr-category">{t.category}</span>
                {t.enrolled >= t.spots && <span className="gfr-full-badge">Complet</span>}
              </div>

              <h3 className="gfr-card-title">{t.title}</h3>
              <p className="gfr-card-desc">{t.description}</p>

              <div className="gfr-card-meta">
                <div className="gfr-meta-item">
                  <Calendar size={13} />
                  <span>{format(new Date(t.date), 'dd MMMM yyyy', { locale: fr })}</span>
                </div>
                <div className="gfr-meta-item">
                  <Clock size={13} />
                  <span>{t.duration}</span>
                </div>
                <div className="gfr-meta-item">
                  <User size={13} />
                  <span>{t.instructor}</span>
                </div>
                <div className="gfr-meta-item">
                  <MapPin size={13} />
                  <span>{t.location}</span>
                </div>
                <div className="gfr-meta-item">
                  <Users size={13} />
                  <span>{t.enrolled}/{t.spots} inscrits</span>
                </div>
              </div>

              <div className="gfr-card-progress">
                <div className="gfr-progress-bar">
                  <div className="gfr-progress-fill" style={{ width: `${(t.enrolled / t.spots) * 100}%` }} />
                </div>
              </div>

              <button
                className={`gfr-register-btn ${registered.has(t.id) ? 'registered' : ''}`}
                onClick={() => handleRegister(t.id)}
                disabled={t.enrolled >= t.spots && !registered.has(t.id)}
              >
                {registered.has(t.id) ? (
                  <><CheckCircle2 size={14} /> Inscrit</>
                ) : t.enrolled >= t.spots ? (
                  <><AlertCircle size={14} /> Complet</>
                ) : (
                  <><Plus size={14} /> S'inscrire</>
                )}
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="gfr-no-results">Aucune formation trouvée</div>
      )}
    </div>
  );

  if (noLayout) return content;

  return (
    <Layout title="Gestion des Formations">
      {content}
    </Layout>
  );
};

export default GestionFormationsRH;
