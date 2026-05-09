import React, { useState, useMemo } from 'react';
import Layout from '../components/Layout';
import { 
  Home, Clock, MapPin, ChevronRight, Search, Plus, Filter, 
  CheckCircle2, Trash2, Calendar, User, Info, Save, X, Sparkles,
  Droplets, Utensils, Bath, BedDouble, Wind, Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './PlanMenage.css';

const ROOM_TEMPLATES = [
  { id: 'cuisine', label: 'Cuisine', icon: Utensils, tasks: ['Nettoyage du sol', 'Surveillance réfrigérateur', 'Cuisinière et plan de travail', 'Vaisselle'] },
  { id: 'sdb', label: 'Sanitaires', icon: Bath, tasks: ['Nettoyage du sol', 'Désinfection WC/lavabo/baignoire', 'Carrelage/miroirs'] },
  { id: 'chambre', label: 'Chambre & Séjour', icon: Home, tasks: ['Sols et poussière', 'Réfection du lit', 'Dépoussiérage meubles'] },
  { id: 'linge', label: 'Lessive & Linge', icon: Droplets, tasks: ['Lavage', 'Étendage/séchage', 'Repassage'] },
  { id: 'soutien', label: 'Tâches de soutien', icon: Sparkles, tasks: ['Balcon/corridors', 'Arrosage plantes', 'Poubelles/recyclage', 'Courses/rangement', 'Préparation repas', 'Animaux', 'Courrier'] },
];

interface PlanMenageProps {
  noLayout?: boolean;
}

const PlanMenage: React.FC<PlanMenageProps> = ({ noLayout = false }) => {
  const [activeTab, setActiveTab] = useState<'liste' | 'templates'>('liste');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [selectedRooms, setSelectedRooms] = useState<string[]>([]);
  const [selectedTasks, setSelectedTasks] = useState<Record<string, string[]>>({});

  const [plans, setPlans] = useState([
    { 
      id: 1, 
      patient: 'Janine Houmard', 
      address: 'Chemin des Pins 12, Bienne', 
      frequency: 'Hebdomadaire (Mardi)', 
      duration: '2h00', 
      rooms: ['cuisine', 'sdb', 'salon'],
      tasks: { cuisine: ['Nettoyage du sol', 'Vaisselle'], sdb: ['WC / Abattant'], salon: ['Poussière'] },
      lastVisit: '2026-05-06',
      status: 'active'
    },
    { 
      id: 2, 
      patient: 'Ahcene BOURAI', 
      address: 'Rue de la Gare 5, Nidau', 
      frequency: 'Bi-mensuel (Jeudi)', 
      duration: '1h30', 
      rooms: ['cuisine', 'sdb', 'linge'],
      tasks: { cuisine: ['Plan de travail'], sdb: ['Miroir'], linge: ['Repassage'] },
      lastVisit: '2026-04-28',
      status: 'active'
    },
    { 
      id: 3, 
      patient: 'Angela Formaggio', 
      address: 'Route de Port 8, Port', 
      frequency: 'Hebdomadaire (Vendredi)', 
      duration: '3h00', 
      rooms: ['cuisine', 'sdb', 'chambre', 'salon', 'linge'],
      tasks: { cuisine: ['Sol'], sdb: ['Douche'], chambre: ['Draps'], salon: ['Vider corbeilles'], linge: ['Lessive'] },
      lastVisit: '2026-05-02',
      status: 'active'
    },
  ]);

  const filteredPlans = plans.filter(p => 
    p.patient.toLowerCase().includes(search.toLowerCase()) || 
    p.address.toLowerCase().includes(search.toLowerCase())
  );

  const toggleRoom = (roomId: string) => {
    setSelectedRooms(prev => prev.includes(roomId) ? prev.filter(id => id !== roomId) : [...prev, roomId]);
  };

  const toggleTask = (roomId: string, task: string) => {
    setSelectedTasks(prev => {
      const roomTasks = prev[roomId] || [];
      const newTasks = roomTasks.includes(task) ? roomTasks.filter(t => t !== task) : [...roomTasks, task];
      return { ...prev, [roomId]: newTasks };
    });
  };

  const handleEdit = (plan: any) => {
    setSelectedPlan(plan);
    setSelectedRooms(plan.rooms);
    setSelectedTasks(plan.tasks || {});
    setShowModal(true);
  };

  const duplicatePlan = (plan: any) => {
    const newPlan = { ...plan, id: Date.now(), patient: `Copie de ${plan.patient}` };
    setPlans([...plans, newPlan]);
  };

  const deletePlan = (id: number) => {
    if (window.confirm('Voulez-vous vraiment supprimer ce plan ?')) {
      setPlans(plans.filter(p => p.id !== id));
    }
  };

  const renderModal = () => (
    <motion.div className="menage-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}>
      <motion.div className="menage-modal-card" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={e => e.stopPropagation()}>
        <div className="mm-header">
          <div className="mm-title-group">
            <Sparkles size={24} className="text-blue-500" />
            <div>
              <h2>{selectedPlan ? 'Détails du Plan Nettoyage' : 'Nouveau Plan de Nettoyage'}</h2>
              <p>Configuration personnalisée des tâches d&apos;entretien</p>
            </div>
          </div>
          <button className="mm-close" onClick={() => setShowModal(false)}><X size={24}/></button>
        </div>
        
        <div className="mm-body">
          <div className="mm-grid-2">
            <div className="mm-section">
              <label><User size={14}/> Patient bénéficiaire</label>
              <input type="text" placeholder="Nom du patient..." defaultValue={selectedPlan?.patient} className="mm-input" />
            </div>
            <div className="mm-section">
              <label><MapPin size={14}/> Lieu d&apos;intervention</label>
              <input type="text" placeholder="Adresse complète..." defaultValue={selectedPlan?.address} className="mm-input" />
            </div>
          </div>

          <div className="mm-grid-2">
             <div className="mm-section">
               <label><Calendar size={14}/> Fréquence de passage</label>
               <select className="mm-input" defaultValue={selectedPlan?.frequency}>
                  <option>Hebdomadaire</option>
                  <option>Bi-mensuel</option>
                  <option>Mensuel</option>
                  <option>Sur demande</option>
               </select>
             </div>
             <div className="mm-section">
               <label><Clock size={14}/> Temps alloué estimé</label>
               <input type="text" placeholder="ex: 2h30" defaultValue={selectedPlan?.duration} className="mm-input" />
             </div>
          </div>

          <div className="mm-section">
            <label className="section-label-v7"><Sparkles size={16}/> Pièces & Protocole de nettoyage</label>
            <div className="mm-rooms-selector">
               {ROOM_TEMPLATES.map(room => (
                 <div key={room.id} className={`mm-room-opt ${selectedRooms.includes(room.id) ? 'selected' : ''}`}>
                    <div className="room-head" onClick={() => toggleRoom(room.id)}>
                       <div className="room-icon-circle"><room.icon size={18} /></div>
                       <span className="room-label">{room.label}</span>
                       <div className={`custom-checkbox ${selectedRooms.includes(room.id) ? 'checked' : ''}`} />
                    </div>
                    {selectedRooms.includes(room.id) && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="room-tasks">
                         {room.tasks.map((t, idx) => (
                           <label key={idx} className={`task-check ${selectedTasks[room.id]?.includes(t) ? 'active' : ''}`} onClick={() => toggleTask(room.id, t)}>
                              <CheckCircle2 size={14} className="check-icon" />
                              <span>{t}</span>
                           </label>
                         ))}
                      </motion.div>
                    )}
                 </div>
               ))}
            </div>
          </div>

          <div className="mm-section">
            <label><Info size={14}/> Remarques administratives & Logistique</label>
            <textarea placeholder="Digicode, présence d'animaux, produits préférés, clés..." rows={3} className="mm-input" />
          </div>
        </div>

        <div className="mm-footer">
          <button className="mm-btn outline" onClick={() => setShowModal(false)}>Annuler</button>
          <button className="mm-btn primary" onClick={() => setShowModal(false)}>
             <Save size={18} /> Enregistrer le plan
          </button>
        </div>
      </motion.div>
    </motion.div>
  );

  const content = (
    <div className="cf-menage-view v7-pure">
      
      <header className="menage-header-v4">
         <div className="header-left">
            <h1>Gestion des Plans Ménage <span className="task-count">{plans.length} actifs</span></h1>
            <p>Définition des tâches, fréquences et protocoles d&apos;entretien.</p>
         </div>
         <div className="header-actions">
            <button className="menage-action-btn outline" onClick={() => setActiveTab(activeTab === 'liste' ? 'templates' : 'liste')}>
               <Settings size={18} /> {activeTab === 'liste' ? 'Gérer Templates' : 'Voir Plans'}
            </button>
            <button className="menage-action-btn primary" onClick={() => { setSelectedPlan(null); setShowModal(true); }}>
               <Plus size={18} /> Nouveau Plan
            </button>
         </div>
      </header>

      <div className="menage-toolbar-v4">
         <div className="menage-search-v4">
            <Search size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un patient ou une ville..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
         </div>
         <div className="menage-filters">
            <button className="filter-pill active">Tous</button>
            <button className="filter-pill">Hebdomadaires</button>
            <button className="filter-pill">Bi-mensuels</button>
         </div>
      </div>

      <div className="menage-grid-v4">
         {filteredPlans.map(p => (
            <motion.div key={p.id} className="menage-card-v4" layoutId={`plan-${p.id}`} whileHover={{ y: -4 }}>
               <div className="mc-header">
                  <div className="mc-icon-box"><Home size={24} /></div>
                  <div className="mc-patient">
                     <strong>{p.patient}</strong>
                     <span><MapPin size={12} /> {p.address}</span>
                  </div>
                  <div className="mc-status-active">ACTIF</div>
               </div>
               
               <div className="mc-kpis">
                  <div className="mc-kpi">
                     <Calendar size={14} />
                     <span>{p.frequency}</span>
                  </div>
                  <div className="mc-kpi">
                     <Clock size={14} />
                     <span>{p.duration}</span>
                  </div>
               </div>

               <div className="mc-rooms-preview">
                  {p.rooms.map(rId => {
                    const Icon = ROOM_TEMPLATES.find(t => t.id === rId)?.icon || Home;
                    return <div key={rId} className="room-tag" title={rId}><Icon size={14} /></div>
                  })}
                  <span className="room-more">+{p.rooms.length} pièces</span>
               </div>

               <div className="mc-last-visit">
                  Dernière mission : {new Date(p.lastVisit).toLocaleDateString('fr-CH')}
               </div>

               <div className="mc-footer">
                  <button className="view-btn secondary" onClick={(e) => { e.stopPropagation(); duplicatePlan(p); }} title="Copier ce plan">
                     <Plus size={16} />
                  </button>
                  <button className="view-btn secondary delete" onClick={(e) => { e.stopPropagation(); deletePlan(p.id); }} title="Supprimer ce plan">
                     <Trash2 size={16} />
                  </button>
                  <button className="view-btn" onClick={() => handleEdit(p)}>
                     Consulter / Modifier
                     <ChevronRight size={16} />
                  </button>
               </div>
            </motion.div>
         ))}
      </div>

      <AnimatePresence>
         {showModal && renderModal()}
      </AnimatePresence>

    </div>
  );

  if (noLayout) return content;

  return (
    <Layout title="Plans de Nettoyage & Aide à domicile">
      {content}
    </Layout>
  );
};

export default PlanMenage;
