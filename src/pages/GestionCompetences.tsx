import { useState } from 'react';
import Layout from '../components/Layout';
import {
  Search, Plus, Star
} from 'lucide-react';
import { motion } from 'framer-motion';
import './GestionCompetences.css';

interface SkillRating {
  skill: string;
  level: number;
}

interface EmployeeSkill {
  id: number;
  name: string;
  role: string;
  ratings: SkillRating[];
}

const skillNames = ['Soins', 'Ménage', 'Transport', 'Admin', 'Relationnel', 'Technique'];

const employees: EmployeeSkill[] = [
  { id: 1, name: 'Marie Lambert', role: 'Infirmière', ratings: [
    { skill: 'Soins', level: 5 }, { skill: 'Ménage', level: 1 }, { skill: 'Transport', level: 2 },
    { skill: 'Admin', level: 3 }, { skill: 'Relationnel', level: 4 }, { skill: 'Technique', level: 3 },
  ]},
  { id: 2, name: 'Thomas Dubois', role: 'Aide-Soignant', ratings: [
    { skill: 'Soins', level: 4 }, { skill: 'Ménage', level: 3 }, { skill: 'Transport', level: 3 },
    { skill: 'Admin', level: 1 }, { skill: 'Relationnel', level: 5 }, { skill: 'Technique', level: 2 },
  ]},
  { id: 3, name: 'Sophie Martin', role: 'Infirmière Cheffe', ratings: [
    { skill: 'Soins', level: 5 }, { skill: 'Ménage', level: 1 }, { skill: 'Transport', level: 1 },
    { skill: 'Admin', level: 5 }, { skill: 'Relationnel', level: 5 }, { skill: 'Technique', level: 4 },
  ]},
  { id: 4, name: 'Lucas Bernard', role: 'Auxiliaire de Vie', ratings: [
    { skill: 'Soins', level: 2 }, { skill: 'Ménage', level: 5 }, { skill: 'Transport', level: 4 },
    { skill: 'Admin', level: 1 }, { skill: 'Relationnel', level: 4 }, { skill: 'Technique', level: 1 },
  ]},
  { id: 5, name: 'Emma Petit', role: 'Kinésithérapeute', ratings: [
    { skill: 'Soins', level: 4 }, { skill: 'Ménage', level: 1 }, { skill: 'Transport', level: 2 },
    { skill: 'Admin', level: 2 }, { skill: 'Relationnel', level: 4 }, { skill: 'Technique', level: 3 },
  ]},
  { id: 6, name: 'Hugo Girard', role: 'Transporteur', ratings: [
    { skill: 'Soins', level: 1 }, { skill: 'Ménage', level: 2 }, { skill: 'Transport', level: 5 },
    { skill: 'Admin', level: 2 }, { skill: 'Relationnel', level: 3 }, { skill: 'Technique', level: 4 },
  ]},
  { id: 7, name: 'Chloé Fournier', role: 'Secrétaire Médicale', ratings: [
    { skill: 'Soins', level: 1 }, { skill: 'Ménage', level: 1 }, { skill: 'Transport', level: 1 },
    { skill: 'Admin', level: 5 }, { skill: 'Relationnel', level: 4 }, { skill: 'Technique', level: 3 },
  ]},
  { id: 8, name: 'Antoine Blanc', role: 'Agent d\'entretien', ratings: [
    { skill: 'Soins', level: 1 }, { skill: 'Ménage', level: 5 }, { skill: 'Transport', level: 2 },
    { skill: 'Admin', level: 1 }, { skill: 'Relationnel', level: 2 }, { skill: 'Technique', level: 2 },
  ]},
];

const levelLabels = ['', 'Débutant', 'Intermédiaire', 'Avancé', 'Expert', 'Maître'];
const levelColors = ['', '#ef4444', '#f59e0b', '#0ea5e9', '#6366f1', '#16a34a'];

const GestionCompetences = () => {
  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('Toutes');
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);

  const filtered = employees.filter(emp => {
    if (search && !emp.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (skillFilter !== 'Toutes') {
      const rating = emp.ratings.find(r => r.skill === skillFilter);
      return rating && rating.level >= 3;
    }
    return true;
  });

  const getAverage = (emp: EmployeeSkill) => {
    const total = emp.ratings.reduce((a, r) => a + r.level, 0);
    return (total / emp.ratings.length).toFixed(1);
  };

  const toolbar = (
    <div className="gc-toolbar">
      <div className="gc-search">
        <Search size={14} />
        <input type="text" placeholder="Rechercher un employé..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <select value={skillFilter} onChange={e => setSkillFilter(e.target.value)} className="gc-select">
        <option value="Toutes">Toutes les compétences</option>
        {skillNames.map(s => <option key={s} value={s}>{s} (≥ 3)</option>)}
      </select>
      <button className="gc-btn primary"><Plus size={14} /> Ajouter compétence</button>
    </div>
  );

  return (
    <Layout title="Matrice de Compétences" extraHeaderContent={toolbar}>
      <div className="gc-view">
        <div className="gc-matrix-wrap">
          <div className="gc-legend">
            {[1, 2, 3, 4, 5].map(l => (
              <div key={l} className="gc-legend-item">
                <div className="gc-legend-dot" style={{ background: levelColors[l] }} />
                <span>{levelLabels[l]}</span>
              </div>
            ))}
          </div>

          <div className="gc-table-scroll">
            <table className="gc-matrix">
              <thead>
                <tr>
                  <th className="gc-emp-col">Employé</th>
                  {skillNames.map(s => (
                    <th key={s} className="gc-skill-col">{s}</th>
                  ))}
                  <th className="gc-avg-col">Moy.</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(emp => (
                  <motion.tr key={emp.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="gc-matrix-row">
                    <td className="gc-emp-col">
                      <div className="gc-emp">
                        <div className="gc-avatar" style={{ background: `hsl(${emp.id * 45}, 60%, 55%)` }}>{emp.name[0]}</div>
                        <div>
                          <strong>{emp.name}</strong>
                          <span>{emp.role}</span>
                        </div>
                      </div>
                    </td>
                    {emp.ratings.map(r => {
                      const cellKey = `${emp.id}-${r.skill}`;
                      return (
                        <td
                          key={r.skill}
                          className="gc-skill-col"
                          onMouseEnter={() => setHoveredCell(cellKey)}
                          onMouseLeave={() => setHoveredCell(null)}
                        >
                          <div className="gc-dots">
                            {[1, 2, 3, 4, 5].map(l => (
                              <motion.div
                                key={l}
                                className="gc-dot"
                                animate={{
                                  background: l <= r.level ? levelColors[r.level] : '#e5e7eb',
                                  scale: hoveredCell === cellKey && l <= r.level ? 1.25 : 1,
                                }}
                                transition={{ duration: 0.15 }}
                              />
                            ))}
                          </div>
                          {hoveredCell === cellKey && (
                            <div className="gc-tooltip">{levelLabels[r.level]}</div>
                          )}
                        </td>
                      );
                    })}
                    <td className="gc-avg-col">
                      <span className="gc-avg">{getAverage(emp)}</span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="gc-no-results">Aucun employé trouvé</div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default GestionCompetences;
