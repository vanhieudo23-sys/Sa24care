import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { 
  Search, Plus, Filter, UserCircle, FileCheck, Landmark, 
  Archive, Calculator, TrendingUp, Download, Briefcase, CheckCircle2,
  GraduationCap, Baby, Umbrella, FileQuestion, ChevronRight
} from 'lucide-react';
import SalarySlipPreview from '../components/SalarySlipPreview';
import { getStaff, createStaff } from '../services/staffService';
import './RH.css';

const RH = () => {
  const [activeTab, setActiveTab] = useState('collaborateurs');
  const [showSlip, setShowSlip] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newStaff, setNewStaff] = useState({
    firstName: '',
    lastName: '',
    role: 'Infirmier',
    phone: '',
    email: '',
    contractType: 'CDI',
    rate: 45,
    baseSalary: 6500
  });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const data = await getStaff();
      setStaffList(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const staff = await createStaff(newStaff);
      setStaffList([...staffList, staff]);
      setShowAddModal(false);
      alert('Collaborateur ajouté !');
    } catch (err) {
      console.error(err);
      alert('Erreur lors de l\'ajout');
    }
  };

  const [searchTerm, setSearchTerm] = useState('');

  const filteredStaff = Array.isArray(staffList) 
    ? staffList.filter(s => 
        (s.firstName + ' ' + s.lastName).toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.role?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  return (
    <Layout title="Ressources Humaines & Personnel">
      <div className="rh-page-v2">
        <div className="rh-tabs-v2 glass">
          <TabBtn id="collaborateurs" label="Effectif" icon={UserCircle} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="contrats" label="Contrats" icon={FileCheck} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="salaires" label="Salaires" icon={Calculator} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="allocations" label="Allocations Fam." icon={Baby} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="formation" label="Formations" icon={GraduationCap} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="chomage" label="Chômage / LPP" icon={Umbrella} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="demandes" label="Demandes RH" icon={FileQuestion} active={activeTab} setActive={setActiveTab} />
        </div>

        <div className="rh-main-content animate-fade-in">
          {activeTab === 'collaborateurs' && (
            <div className="collaborateurs-view">
              <div className="action-bar-v2">
                <div className="search-container-rh">
                  <Search size={18} />
                  <input 
                    type="text" 
                    placeholder="Rechercher un collaborateur par nom, rôle..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button className="primary-btn" onClick={() => setShowAddModal(true)}>
                  <Plus size={18} /> Nouveau collaborateur
                </button>
              </div>

              {loading ? (
                <div className="loading-state">Initialisation des dossiers personnels...</div>
              ) : !Array.isArray(staffList) ? (
                <div className="error-state glass">Erreur de chargement des données. Veuillez réessayer.</div>
              ) : filteredStaff.length === 0 ? (
                <div className="empty-state glass">Aucun collaborateur trouvé.</div>
              ) : (
                <div className="staff-grid-v2">
                  {filteredStaff.map(staff => (
                    <div key={staff.id} className="staff-card-v2 glass">
                      <div className="sc-header">
                        <div className="sc-avatar">{staff.firstName?.charAt(0)}{staff.lastName?.charAt(0)}</div>
                        <div className="sc-meta">
                          <h4>{staff.firstName} {staff.lastName}</h4>
                          <span>{staff.role}</span>
                        </div>
                      </div>
                      <div className="sc-body">
                         <div className="sc-item"><span>Contrat</span><strong>{staff.contractType || 'CDI'}</strong></div>
                         <div className="sc-item"><span>Taux</span><strong>{(staff.rate || 45)} CHF/h</strong></div>
                      </div>
                      <div className="sc-footer">
                        <button className="sc-btn" onClick={() => { setSelectedStaff(staff); setActiveTab('demandes'); }}>Dossier complet</button>
                        <button className="sc-btn-outline" onClick={() => { setSelectedStaff(staff); setShowSlip(true); }}>Salaire</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'allocations' && (
            <div className="rh-placeholder-view glass">
               <Baby size={48} />
               <h3>Gestion des Allocations Familiales</h3>
               <p>Suivi des demandes d'allocations, naissances et justificatifs pour l'ensemble du personnel.</p>
               <button className="primary-btn mt-2">Nouvelle Demande AF</button>
            </div>
          )}

          {activeTab === 'formation' && (
            <div className="rh-placeholder-view glass">
               <GraduationCap size={48} />
               <h3>Plan de Formation Continue</h3>
               <p>Inscriptions aux formations certifiantes, suivi des crédits et renouvellement des qualifications.</p>
               <div className="formation-list mt-2">
                  <div className="f-item-rh"><span>Soins Palliatifs (Certificat)</span> <span className="status-done">Validé</span></div>
                  <div className="f-item-rh"><span>Hygiène et Asepsie</span> <span className="status-pending">En cours</span></div>
               </div>
            </div>
          )}

          {activeTab === 'chomage' && (
            <div className="rh-placeholder-view glass">
               <Umbrella size={48} />
               <h3>Chômage & Prévoyance (LPP)</h3>
               <p>Génération des attestations employeurs, déclarations de sinistres et suivi LPP.</p>
               <button className="secondary-btn mt-2">Générer Attestation Chômage</button>
            </div>
          )}
          
          {activeTab === 'salaires' && (
             <div className="salary-view-v2">
                <div className="salary-stats-v2">
                   <div className="stat-card-rh">
                      <span>MASSE SALARIALE</span>
                      <strong>142'400.50 CHF</strong>
                      <small>Mois d'Avril 2026</small>
                   </div>
                   <div className="stat-card-rh">
                      <span>AVANCES ACCORDÉES</span>
                      <strong>2'500.00 CHF</strong>
                      <small>3 collaborateurs</small>
                   </div>
                </div>
                {/* Table implementation similar to before but modernized */}
             </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <div className="rh-modal-overlay">
          <div className="rh-modal glass animate-slide-up">
            <div className="modal-header">
              <h3>Nouveau Collaborateur</h3>
              <button onClick={() => setShowAddModal(false)} className="close-btn-rh">×</button>
            </div>
            <form onSubmit={handleAddStaff}>
              <div className="modal-grid">
                <div className="form-group">
                  <label>Prénom</label>
                  <input type="text" required value={newStaff.firstName} onChange={e => setNewStaff({...newStaff, firstName: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Nom</label>
                  <input type="text" required value={newStaff.lastName} onChange={e => setNewStaff({...newStaff, lastName: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Rôle</label>
                  <select value={newStaff.role} onChange={e => setNewStaff({...newStaff, role: e.target.value})}>
                    <option value="Infirmier">Infirmier</option>
                    <option value="ASSC">ASSC</option>
                    <option value="Aide-Soignant">Aide-Soignant</option>
                    <option value="Administratif">Administratif</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Type de contrat</label>
                  <select value={newStaff.contractType} onChange={e => setNewStaff({...newStaff, contractType: e.target.value})}>
                    <option value="CDI">CDI</option>
                    <option value="CDD">CDD</option>
                    <option value="Stage">Stage</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={() => setShowAddModal(false)}>Annuler</button>
                <button type="submit" className="primary-btn">Enregistrer le dossier</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showSlip && selectedStaff && (
        <SalarySlipPreview 
          onClose={() => setShowSlip(false)}
          staffName={`${selectedStaff.firstName} ${selectedStaff.lastName}`}
          role={selectedStaff.role}
          month="Avril"
          baseSalary={selectedStaff.baseSalary || 6500}
        />
      )}
    </Layout>
  );
};

const TabBtn = ({ id, label, icon: Icon, active, setActive }: any) => (
  <button 
    className={`rh-tab-v2 ${active === id ? 'active' : ''}`}
    onClick={() => setActive(id)}
  >
    <Icon size={18} />
    <span>{label}</span>
  </button>
);

export default RH;
