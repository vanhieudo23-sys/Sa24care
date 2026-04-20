import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { 
  FileText, ClipboardList, Download, CreditCard, TrendingUp,
  PenTool, ChevronUp, ChevronDown, Plus, X, 
  Search, Clock, Check, User
} from 'lucide-react';
import './OPAS.css';

interface Prestation {
  id: string;
  code: string;
  intitule: string;
  type: string;
  quantity: number;
  frequency: string;
  duration: number;
  qualification: string;
}

const FREQUENCY_OPTIONS = [
  { label: 'Quotidien (7x/sem.)', value: '7/week' },
  { label: '6x / semaine', value: '6/week' },
  { label: '5x / semaine', value: '5/week' },
  { label: '4x / semaine', value: '4/week' },
  { label: '3x / semaine', value: '3/week' },
  { label: '2x / semaine', value: '2/week' },
  { label: '1x / semaine', value: '1/week' },
  { label: '2x / mois', value: '2/month' },
  { label: '1x / mois', value: '1/month' },
  { label: 'Unique', value: 'unique' },
];

const QUALIFICATIONS = ['INF', 'INF PSY', 'ASSC', 'Aide-Soignante', 'Auxiliaire'];

const OPAS = () => {
  const [activeTab, setActiveTab] = useState('planification');
  const [showCatalog, setShowCatalog] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isMandatOpen, setIsMandatOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [catalog, setCatalog] = useState<any[]>([]);
  const [selectedInCatalog, setSelectedInCatalog] = useState<any>(null);
  const [addedPrestations, setAddedPrestations] = useState<Prestation[]>([]);

  // Form states for new prestation
  const [newQuantity, setNewQuantity] = useState(1);
  const [newFreq, setNewFreq] = useState('7/week');
  const [newDur, setNewDur] = useState(60);
  const [newQual, setNewQual] = useState('INF');

  useEffect(() => {
    fetchCatalog();
  }, []);

  const fetchCatalog = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/opas/catalog', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!response.ok) throw new Error('Failed to fetch catalog');
      const data = await response.json();
      setCatalog(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddPrestation = () => {
    if (!selectedInCatalog) return;

    const prestation: Prestation = {
      id: Math.random().toString(36).substr(2, 9),
      code: selectedInCatalog.code,
      intitule: selectedInCatalog.intitule,
      type: selectedInCatalog.typeLamalCategorie,
      quantity: newQuantity,
      frequency: newFreq,
      duration: newDur,
      qualification: newQual
    };

    setAddedPrestations([...addedPrestations, prestation]);
    setShowCatalog(false);
    setSelectedInCatalog(null);
  };

  const calculateTotals = () => {
    const totals: any = { A: 0, B: 0, C: 0, N: 0 };
    
    addedPrestations.forEach(p => {
      let multiplier = 1;
      if (p.frequency.includes('/week')) multiplier = parseInt(p.frequency.split('/')[0]);
      else if (p.frequency.includes('/month')) multiplier = parseInt(p.frequency.split('/')[0]) / 4.33; // weekly average
      else if (p.frequency === 'unique') multiplier = 0.1; // small impact for summary
      
      totals[p.type] += p.duration * multiplier * p.quantity;
    });

    return totals;
  };

  const totals = calculateTotals();

  const filteredCatalog = catalog.filter(item => 
    item.code.includes(searchTerm) || item.intitule.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout title="Planification OPAS">
      <div className="opas-page-v2">
        
        <div className="opas-tabs-v2">
          <button className={activeTab === 'planification' ? 'active' : ''} onClick={() => setActiveTab('planification')}>
            <ClipboardList size={18} /> Planification
          </button>
          <button className={activeTab === 'ordonnances' ? 'active' : ''} onClick={() => setActiveTab('ordonnances')}>
            <FileText size={18} /> Ordonnances
          </button>
          <button className={activeTab === 'facturation' ? 'active' : ''} onClick={() => setActiveTab('facturation')}>
            <CreditCard size={18} /> Facturation
          </button>
          <button className={activeTab === 'resume' ? 'active' : ''} onClick={() => setActiveTab('resume')}>
            <TrendingUp size={18} /> Résumé soins
          </button>
          <button className={activeTab === 'modeles' ? 'active' : ''} onClick={() => setActiveTab('modeles')}>
            <User size={18} /> Modèles OPAS
          </button>
        </div>

        <div className="opas-content-v2">
          <div className="list-header-v2">
            <div className="h-left">
               <FileText size={20} />
               <h2>Liste des prestations</h2>
               <span className="badge-brouillon">Brouillon</span>
            </div>
            <div className="h-actions">
              <button className="preview-btn-v2" onClick={() => setShowPreview(true)}><Download size={16} /> Prévisualiser PDF</button>
              <button className="signature-btn-v2"><PenTool size={16} /> Signature</button>
              <button className="publier-btn">Publier le mandat</button>
            </div>
          </div>

          <div className="collapsible-section">
            <div className="section-header-v2" onClick={() => setIsMandatOpen(!isMandatOpen)}>
              <div className="s-title">
                {isMandatOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                <span>Mandat & Diagnostics</span>
              </div>
              <span className="date-ref">20.04.2026 → 20.10.2026</span>
            </div>
            {isMandatOpen && (
              <div className="section-body-v2 animate-fade-in">
                <div className="mandat-grid">
                  <div className="m-item"><span>Début</span><strong>20.04.2026</strong></div>
                  <div className="m-item"><span>Fin</span><strong>20.10.2026</strong></div>
                  <div className="m-item"><span>Motif</span><strong>Maladie</strong></div>
                  <div className="m-item"><span>Évaluation</span><strong>20.04.2026</strong></div>
                </div>
              </div>
            )}
          </div>

          <div className="planning-detail-card animate-fade-in">
             <div className="pd-header">
                <input type="checkbox" checked readOnly />
                <strong>Planning détaillé</strong>
             </div>
             
             <div className="pd-summaries">
                <div className="pd-totals">
                   <span>A = <strong>{totals.A} min / {(totals.A/60).toFixed(1)}h</strong></span> &nbsp; | &nbsp;
                   <span>B = <strong>{totals.B} min / {(totals.B/60).toFixed(1)}h</strong></span> &nbsp; | &nbsp;
                   <span>C = <strong>{totals.C} min / {(totals.C/60).toFixed(1)}h</strong></span> &nbsp; | &nbsp;
                   <span>N = <strong>{totals.N} min / {(totals.N/60).toFixed(1)}h</strong></span>
                </div>
                <button className="add-catalog-btn" onClick={() => setShowCatalog(true)}>
                     <Plus size={18} /> Ajouter du catalogue
                </button>
             </div>

             <table className="opas-table">
               <thead>
                 <tr>
                   <th>Code</th>
                   <th>Prestation</th>
                   <th>Type</th>
                   <th>No.</th>
                   <th>Planning</th>
                   <th>Dur. (min)</th>
                   <th>Qualification</th>
                   <th>Actions</th>
                 </tr>
               </thead>
               <tbody>
                 {addedPrestations.length === 0 ? (
                   <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>Aucune prestation ajoutée</td></tr>
                 ) : addedPrestations.map(p => (
                   <tr key={p.id}>
                     <td><strong>{p.code}</strong></td>
                     <td>{p.intitule}</td>
                     <td><span className={`type-pill ${p.type}`}>{p.type}</span></td>
                     <td>{p.quantity}</td>
                     <td>
                        <select className="freq-select" value={p.frequency} onChange={(e) => {
                          const newAdded = addedPrestations.map(item => item.id === p.id ? { ...item, frequency: e.target.value } : item);
                          setAddedPrestations(newAdded);
                        }}>
                          {FREQUENCY_OPTIONS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                        </select>
                     </td>
                     <td><input type="number" className="dur-input" value={p.duration} onChange={(e) => {
                          const newAdded = addedPrestations.map(item => item.id === p.id ? { ...item, duration: parseInt(e.target.value) } : item);
                          setAddedPrestations(newAdded);
                     }} /></td>
                     <td>
                        <select className="freq-select" value={p.qualification} onChange={(e) => {
                          const newAdded = addedPrestations.map(item => item.id === p.id ? { ...item, qualification: e.target.value } : item);
                          setAddedPrestations(newAdded);
                        }}>
                          {QUALIFICATIONS.map(q => <option key={q} value={q}>{q}</option>)}
                        </select>
                     </td>
                     <td>
                       <button className="icon-btn-v2" onClick={() => setAddedPrestations(addedPrestations.filter(item => item.id !== p.id))}>
                         <X size={16} color="#ef4444" />
                       </button>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>
        </div>
      </div>

      {/* Catalog Modal */}
      {showCatalog && (
        <div className="catalog-overlay">
          <div className="catalog-modal animate-slide-up">
            <div className="catalog-header">
              <div className="ch-title"><Plus size={20} /> Ajouter des prestations du catalogue</div>
              <button className="close-btn" onClick={() => setShowCatalog(false)}><X size={20} /></button>
            </div>
            <div className="catalog-body">
              <div className="catalog-left">
                <div className="search-container">
                  <Search className="search-icon" size={18} />
                  <input 
                    type="text" 
                    placeholder="Rechercher par code ou intitulé..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="cat-items">
                  {filteredCatalog.map(item => (
                    <div 
                      key={item.id} 
                      className={`cat-item ${selectedInCatalog?.id === item.id ? 'selected' : ''}`}
                      onClick={() => setSelectedInCatalog(item)}
                    >
                      <div className="item-info">
                        <div className="item-code"><strong>{item.code}</strong> <span className={`type-pill ${item.typeLamalCategorie}`}>{item.typeLamalCategorie}</span></div>
                        <div className="item-name">{item.intitule}</div>
                        <div className="item-meta"><Clock size={12} /> {item.dureeMinutesEstimee} min</div>
                      </div>
                      {selectedInCatalog?.id === item.id && <Check size={20} color="#3b82f6" />}
                    </div>
                  ))}
                </div>
              </div>
              <div className="catalog-right">
                {selectedInCatalog ? (
                  <div className="config-panel">
                    <h4>Configuration rapide</h4>
                    <div className="config-field">
                      <label>Quantité / période</label>
                      <input type="number" className="dur-input" value={newQuantity} onChange={(e) => setNewQuantity(parseInt(e.target.value))} />
                    </div>
                    <div className="config-field">
                      <label>Fréquence</label>
                      <select className="freq-select" style={{ width: '100%' }} value={newFreq} onChange={(e) => setNewFreq(e.target.value)}>
                        {FREQUENCY_OPTIONS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                      </select>
                    </div>
                    <div className="config-field">
                      <label>Durée (minutes)</label>
                      <div className="dur-presets">
                        {[15, 30, 45, 60, 90].map(d => (
                          <button 
                            key={d} 
                            className={`dur-preset ${newDur === d ? 'active' : ''}`}
                            onClick={() => setNewDur(d)}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                      <input type="number" className="dur-input mt-1" value={newDur} onChange={(e) => setNewDur(parseInt(e.target.value))} />
                    </div>
                    <div className="config-field">
                      <label>Qualification</label>
                      <select className="freq-select" style={{ width: '100%' }} value={newQual} onChange={(e) => setNewQual(e.target.value)}>
                        {QUALIFICATIONS.map(q => <option key={q} value={q}>{q}</option>)}
                      </select>
                    </div>
                    <button className="add-prestation-full" onClick={handleAddPrestation}>Ajouter cette prestation</button>
                  </div>
                ) : (
                  <div className="config-empty">
                    <ClipboardList size={48} color="#e2e8f0" />
                    <p>Sélectionnez une prestation dans la liste pour la configurer</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PDF Preview Modal (Simplified for now) */}
      {showPreview && (
        <div className="catalog-overlay">
          <div className="preview-modal-v2 animate-slide-up" style={{ background: 'white', padding: '2rem', borderRadius: '12px', maxWidth: '800px', width: '100%' }}>
            <div className="modal-header">
              <h3>Prévisualisation Mandat OPAS</h3>
              <button onClick={() => setShowPreview(false)}><X size={20} /></button>
            </div>
            <div className="preview-content" style={{ marginTop: '1rem' }}>
               <p>Simulation du document PDF pour Janine Houmard...</p>
               {/* Link to OPASPreview component would go here */}
               <button className="primary-btn" onClick={() => window.print()}>Imprimer PDF</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default OPAS;
