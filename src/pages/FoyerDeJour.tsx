import { useState } from 'react';
import Layout from '../components/Layout';
import { 
  Heart, Users, Calendar, Clock, Coffee, 
  Utensils, Music, Smile, ArrowRight, CheckCircle2,
  Plus, Search, Filter, Sparkles, MapPin, Bus,
  ChevronRight, FileText, DollarSign, Gift, Package, Camera
} from 'lucide-react';
import './FoyerDeJour.css';

const FoyerDeJour = () => {
  const [activeTab, setActiveTab] = useState('presences');
  const [showInscribeModal, setShowInscribeModal] = useState(false);
  const [showNavetteModal, setShowNavetteModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showPrestationModal, setShowPrestationModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [patientSearch, setPatientSearch] = useState('');
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);
  const [prestationType, setPrestationType] = useState('Fréquence CAT');

  const PATIENTS = [
    { id: '1', name: 'ABIDI Fafani' },
    { id: '2', name: 'ALESSANDRO Maria' },
    { id: '3', name: 'ARANPHONG Mireille Danielle' },
    { id: '4', name: 'BAUME Micheline' },
    { id: '5', name: 'ARNOUX Wanda' }
  ];

  const EMPLOYEES = [
    'Hanaa Sadeir', 'Smiljkovic Zeljka', 'Farid Djaouti', 'Carole Monnier',
    'Qerimi Lumturije', 'Pascale Londono', 'Mourade D', 'Maya',
    'Luam Mernigsteab', 'Tesnim Khlaf', 'Ophélie Griselli',
    'Nadia Djaouti', 'Nadia Bessas', 'Valérie Ename', 'Kim Doyon', 'Bayo Fode',
    'Sabine Amombo', 'Apolline Lussiez', 'Cécile Cattin', 'Emmanuela Joyce',
    'Van Hieu', 'Van Hieu Do'
  ];

  const presences = [
    { id: 1, name: 'Jean-Luc Picard', arrival: '09:00', transport: 'Navette SA24', meal: 'Menu 1', status: 'Arrivé' },
    { id: 2, name: 'Marie Thérèse', arrival: '09:30', transport: 'Privé', meal: 'Menu 2', status: 'Attendu' },
    { id: 3, name: 'Pierre Alain', arrival: '08:45', transport: 'Navette SA24', meal: 'Menu 1', status: 'Arrivé' }
  ];

  const activities = [
    { time: '10:00', name: 'Atelier Mémoire', icon: <Smile size={18}/>, color: 'blue' },
    { time: '11:30', name: 'Gym Douce', icon: <Heart size={18}/>, color: 'green' },
    { time: '12:30', name: 'Repas Communautaire', icon: <Utensils size={18}/>, color: 'orange' },
    { time: '14:30', name: 'Musique & Chant', icon: <Music size={18}/>, color: 'purple' }
  ];

  const recordedPrestations = [
    { id: 1, name: 'Jean-Luc Picard', type: 'Repas livré', details: 'Menu complet', amount: '15.00 CHF' },
    { id: 2, name: 'Marie Thérèse', type: 'Argent de poche', details: 'Retrait pour coiffeur', amount: '50.00 CHF' },
    { id: 3, name: 'Pierre Alain', type: 'Fréquence', details: 'Journée complète', amount: '—' },
  ];

  return (
    <Layout title="" showBack>
      <div className="foyer-v4-container cf-page-habit">
        
        <header className="section-header-v7">
          <div className="title-group">
            <h1 className="plan-main-title">Gestion foyer de jour</h1>
            <p className="plan-subtitle">Accueils, activités, prestations & logistique.</p>
          </div>

          <div className="header-actions">
            <button className="foyer-btn secondary" onClick={() => setShowNavetteModal(true)}><Bus size={18} /> Navette</button>
            <button className="foyer-btn secondary" onClick={() => setShowPrestationModal(true)}><Plus size={18} /> Saisir Prestation</button>
            <button className="foyer-btn primary" onClick={() => setShowInscribeModal(true)}><Plus size={20} /> Inscription</button>
          </div>
        </header>

        {/* Dashboard Foyer Stats */}
        <div className="foyer-stats-grid">
           <div className="foyer-stat-card">
              <div className="stat-icon-box blue"><Users size={24} /></div>
              <div className="stat-info">
                 <span className="stat-val">12 / 15</span>
                 <span className="stat-label">Présences du jour</span>
              </div>
           </div>
           <div className="foyer-stat-card">
              <div className="stat-icon-box orange"><Utensils size={24} /></div>
              <div className="stat-info">
                 <span className="stat-val">10</span>
                 <span className="stat-label">Repas commandés</span>
              </div>
           </div>
           <div className="foyer-stat-card">
              <div className="stat-icon-box green"><DollarSign size={24} /></div>
              <div className="stat-info">
                 <span className="stat-val">3</span>
                 <span className="stat-label">Prestations saisies</span>
              </div>
           </div>
        </div>

        <div className="foyer-main-grid">
           
           {/* Section Présences */}
           <div className="foyer-section presences">
              <div className="section-header">
                 <h2>Tableau de bord du {new Date().toLocaleDateString()}</h2>
                 <div className="section-tabs">
                    <button className={activeTab === 'presences' ? 'active' : ''} onClick={() => setActiveTab('presences')}>Présences</button>
                    <button className={activeTab === 'prestations' ? 'active' : ''} onClick={() => setActiveTab('prestations')}>Services & Prestations</button>
                 </div>
              </div>
              
              {activeTab === 'presences' && (
                <div className="presences-list">
                   {presences.map(p => (
                      <div key={p.id} className="presence-card">
                         <div className="p-avatar">{p.name[0]}</div>
                         <div className="p-info">
                            <span className="p-name">{p.name}</span>
                            <span className="p-sub"><Clock size={12}/> Arrivée : {p.arrival} | <Bus size={12}/> {p.transport}</span>
                         </div>
                         <div className="p-meal-tag">{p.meal}</div>
                         <div className={`p-status ${p.status.toLowerCase()}`}>
                            {p.status === 'Arrivé' && <CheckCircle2 size={14} />}
                            {p.status}
                         </div>
                         <button className="p-action-btn"><ChevronRight size={20} /></button>
                      </div>
                   ))}
                </div>
              )}

              {activeTab === 'prestations' && (
                <div className="prestations-list">
                   {recordedPrestations.map(p => (
                      <div key={p.id} className="presence-card">
                         <div className="p-avatar" style={{ background: 'var(--cf-primary-soft)', color: 'var(--cf-primary)' }}>
                           {p.type === 'Repas livré' ? <Package size={16}/> : p.type === 'Argent de poche' ? <DollarSign size={16}/> : <Calendar size={16}/>}
                         </div>
                         <div className="p-info">
                            <span className="p-name">{p.name}</span>
                            <span className="p-sub">{p.details}</span>
                         </div>
                         <div className="p-meal-tag">{p.type}</div>
                         <div className="p-amount" style={{ fontWeight: 600, color: 'var(--cf-text-main)' }}>
                            {p.amount}
                         </div>
                         <button className="p-action-btn"><ChevronRight size={20} /></button>
                      </div>
                   ))}
                </div>
              )}
           </div>

           {/* Section Programme du Jour */}
           <div className="foyer-section schedule">
              <div className="section-header">
                 <h2>Programme du Jour</h2>
                 <button className="btn-edit-schedule" onClick={() => setShowScheduleModal(true)}><Plus size={16} /></button>
              </div>
              <div className="schedule-timeline">
                 {activities.map((act, i) => (
                    <div key={i} className="timeline-item">
                       <span className="time">{act.time}</span>
                       <div className={`activity-box ${act.color}`}>
                          <div className="act-icon">{act.icon}</div>
                          <div className="act-name">{act.name}</div>
                          <div className="act-status">Prévu</div>
                       </div>
                    </div>
                 ))}
              </div>
              <div className="foyer-notes">
                 <h3><FileText size={16} /> Notes de service</h3>
                 <p>Attention : Mme Marie Thérèse doit prendre ses médicaments à 12h00 précises.</p>
              </div>
           </div>

        </div>

        {/* Modal: Enregistrement Prestations */}
        {showPrestationModal && (
          <div className="modal-overlay" onClick={() => setShowPrestationModal(false)}>
            <div className="modal-content" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Saisir une prestation (Foyer)</h2>
                <button onClick={() => setShowPrestationModal(false)}>✕</button>
              </div>
              <div className="modal-body">
                <div className="prest-fields-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Patient concerné</label>
                    <div style={{ position: 'relative' }}>
                      <div className="popas-search-bar" style={{ display: 'flex', alignItems: 'center', background: 'var(--cf-bg-page)', border: '1px solid var(--cf-border)', borderRadius: 'var(--cf-radius)', padding: '0 10px', height: '40px' }}>
                        <Search size={16} color="var(--cf-text-muted)" />
                        <input 
                          type="text" 
                          placeholder="Rechercher un patient..." 
                          value={selectedPatient ? selectedPatient : patientSearch}
                          onChange={e => { setPatientSearch(e.target.value); setSelectedPatient(''); setShowPatientDropdown(true); }}
                          onFocus={() => setShowPatientDropdown(true)}
                          onBlur={() => setTimeout(() => setShowPatientDropdown(false), 200)}
                          style={{ border: 'none', background: 'transparent', flex: 1, marginLeft: '8px', outline: 'none' }}
                        />
                        {selectedPatient && (
                          <button onClick={() => setSelectedPatient('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--cf-text-muted)' }}>✕</button>
                        )}
                      </div>
                      {showPatientDropdown && !selectedPatient && (
                        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid var(--cf-border)', borderRadius: 'var(--cf-radius)', marginTop: '4px', zIndex: 10, maxHeight: 'none', overflowY: 'auto', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                          {PATIENTS.filter(p => p.name.toLowerCase().includes(patientSearch.toLowerCase())).map(p => (
                            <div key={p.id} onMouseDown={() => { setSelectedPatient(p.name); setPatientSearch(''); setShowPatientDropdown(false); }} style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid var(--cf-border-light)' }}>
                              {p.name}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Type de prestation</label>
                    <select className="form-control" value={prestationType} onChange={e => setPrestationType(e.target.value)}>
                      <option value="Fréquence CAT">Fréquence CAT</option>
                      <option value="Repas livré">Repas livré</option>
                      <option value="Argent de poche">Argent de poche</option>
                      <option value="Frais Foyer de jour">Frais Foyer de jour</option>
                    </select>
                  </div>
                </div>

                <hr style={{ margin: '1.5rem 0', border: 'none', borderTop: '1px solid var(--cf-border)' }} />

                {prestationType === 'Fréquence CAT' && (
                  <div className="prest-fields-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label>Détails / Transport</label>
                      <select className="form-control">
                        <option>Journée entière avec transport</option>
                        <option>Journée entière sans transport</option>
                        <option>Journée entière transport aller</option>
                        <option>Journée entière transport retour</option>
                        <option>Demi-journée avec transport</option>
                        <option>Demi-journée sans transport</option>
                        <option>Demi-journée transport aller</option>
                        <option>Demi-journée transport retour</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Date</label>
                      <input type="date" className="form-control" defaultValue={new Date().toISOString().split('T')[0]} />
                    </div>
                  </div>
                )}

                {prestationType === 'Repas livré' && (
                  <div className="prest-fields-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label>Date</label>
                      <input type="date" className="form-control" defaultValue={new Date().toISOString().split('T')[0]} />
                    </div>
                    <div className="form-group">
                      <label>Nombre de repas</label>
                      <input type="number" className="form-control" min={1} defaultValue={1} />
                    </div>
                  </div>
                )}

                {prestationType === 'Argent de poche' && (
                  <>
                    <div className="prest-fields-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label>Opération</label>
                        <select className="form-control">
                          <option value="Sortie">Sortie (Retrait)</option>
                          <option value="Dépôt">Dépôt (Ajout)</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Date</label>
                        <input type="date" className="form-control" defaultValue={new Date().toISOString().split('T')[0]} />
                      </div>
                      <div className="form-group">
                        <label>Montant (CHF)</label>
                        <input type="number" className="form-control" placeholder="ex: 50.00" step="0.05" />
                      </div>
                    </div>
                    <div className="form-group" style={{ marginTop: '1rem' }}>
                      <label>Employé responsable</label>
                      <div style={{ position: 'relative' }}>
                        <div className="popas-search-bar" style={{ display: 'flex', alignItems: 'center', background: 'var(--cf-bg-page)', border: '1px solid var(--cf-border)', borderRadius: 'var(--cf-radius)', padding: '0 10px', height: '40px' }}>
                          <Search size={16} color="var(--cf-text-muted)" />
                          <input 
                            type="text" 
                            placeholder="Rechercher un employé..." 
                            value={selectedEmployee ? selectedEmployee : employeeSearch}
                            onChange={e => { setEmployeeSearch(e.target.value); setSelectedEmployee(''); setShowEmployeeDropdown(true); }}
                            onFocus={() => setShowEmployeeDropdown(true)}
                            onBlur={() => setTimeout(() => setShowEmployeeDropdown(false), 200)}
                            style={{ border: 'none', background: 'transparent', flex: 1, marginLeft: '8px', outline: 'none' }}
                          />
                          {selectedEmployee && (
                            <button onClick={() => setSelectedEmployee('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--cf-text-muted)' }}>✕</button>
                          )}
                        </div>
                        {showEmployeeDropdown && !selectedEmployee && (
                          <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid var(--cf-border)', borderRadius: 'var(--cf-radius)', marginTop: '4px', zIndex: 10, maxHeight: 'none', overflowY: 'auto', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                            {EMPLOYEES.filter(e => e.toLowerCase().includes(employeeSearch.toLowerCase())).map(emp => (
                              <div key={emp} onMouseDown={() => { setSelectedEmployee(emp); setEmployeeSearch(''); setShowEmployeeDropdown(false); }} style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid var(--cf-border-light)' }}>
                                {emp}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {prestationType === 'Frais Foyer de jour' && (
                  <>
                    <div className="prest-fields-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                      <div className="form-group">
                        <label>Date</label>
                        <input type="date" className="form-control" defaultValue={new Date().toISOString().split('T')[0]} />
                      </div>
                      <div className="form-group">
                        <label>Employé ayant payé</label>
                        <div style={{ position: 'relative' }}>
                          <div className="popas-search-bar" style={{ display: 'flex', alignItems: 'center', background: 'var(--cf-bg-page)', border: '1px solid var(--cf-border)', borderRadius: 'var(--cf-radius)', padding: '0 10px', height: '40px' }}>
                            <Search size={16} color="var(--cf-text-muted)" />
                            <input 
                              type="text" 
                              placeholder="Rechercher un employé..." 
                              value={selectedEmployee ? selectedEmployee : employeeSearch}
                              onChange={e => { setEmployeeSearch(e.target.value); setSelectedEmployee(''); setShowEmployeeDropdown(true); }}
                              onFocus={() => setShowEmployeeDropdown(true)}
                              onBlur={() => setTimeout(() => setShowEmployeeDropdown(false), 200)}
                              style={{ border: 'none', background: 'transparent', flex: 1, marginLeft: '8px', outline: 'none' }}
                            />
                            {selectedEmployee && (
                              <button onClick={() => setSelectedEmployee('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--cf-text-muted)' }}>✕</button>
                            )}
                          </div>
                          {showEmployeeDropdown && !selectedEmployee && (
                            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid var(--cf-border)', borderRadius: 'var(--cf-radius)', marginTop: '4px', zIndex: 10, maxHeight: 'none', overflowY: 'auto', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                              {EMPLOYEES.filter(e => e.toLowerCase().includes(employeeSearch.toLowerCase())).map(emp => (
                                <div key={emp} onMouseDown={() => { setSelectedEmployee(emp); setEmployeeSearch(''); setShowEmployeeDropdown(false); }} style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid var(--cf-border-light)' }}>
                                  {emp}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Justificatif</label>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <button className="foyer-btn secondary" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                          <Camera size={18} /> Capturer un ticket (OCR)
                        </button>
                        <span style={{ fontSize: '0.85rem', color: 'var(--cf-text-muted)' }}>Extraction automatique</span>
                      </div>
                    </div>
                  </>
                )}

                <div className="form-group" style={{ marginTop: '1.5rem' }}>
                  <label>Commentaire</label>
                  <textarea className="form-control" rows={2} placeholder="Note optionnelle..."></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button className="foyer-btn secondary" onClick={() => setShowPrestationModal(false)}>Annuler</button>
                <button className="foyer-btn primary" onClick={() => {
                  alert('Prestation enregistrée avec succès');
                  setShowPrestationModal(false);
                }}>Enregistrer</button>
              </div>
            </div>
          </div>
        )}

        {/* Other Modals */}
        {showInscribeModal && (
          <div className="modal-overlay" onClick={() => setShowInscribeModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Nouvelle Inscription</h2>
                <button onClick={() => setShowInscribeModal(false)}>✕</button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label>Sélectionner un patient</label>
                  <select className="form-control">
                    <option>Choisissez un patient...</option>
                    <option>Albert Dubois</option>
                    <option>Monique Favre</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date prévue</label>
                  <input type="date" className="form-control" />
                </div>
                <div className="form-group">
                  <label>Transport</label>
                  <select className="form-control">
                    <option>Navette SA24</option>
                    <option>Privé (Famille)</option>
                    <option>Taxi médicalisé</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button className="foyer-btn secondary" onClick={() => setShowInscribeModal(false)}>Annuler</button>
                <button className="foyer-btn primary" onClick={() => {
                  alert('Patient inscrit avec succès');
                  setShowInscribeModal(false);
                }}>Confirmer l'inscription</button>
              </div>
            </div>
          </div>
        )}

        {showNavetteModal && (
          <div className="modal-overlay" onClick={() => setShowNavetteModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Tournée Navette SA24</h2>
                <button onClick={() => setShowNavetteModal(false)}>✕</button>
              </div>
              <div className="modal-body">
                <div className="navette-list">
                  <div className="navette-stop">
                    <strong>08:15</strong> - Domicile de Jean-Luc Picard
                  </div>
                  <div className="navette-stop">
                    <strong>08:30</strong> - Domicile de Pierre Alain
                  </div>
                  <div className="navette-stop">
                    <strong>08:45</strong> - Arrivée au Foyer
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="foyer-btn primary" onClick={() => setShowNavetteModal(false)}>Fermer</button>
              </div>
            </div>
          </div>
        )}

        {showScheduleModal && (
          <div className="modal-overlay" onClick={() => setShowScheduleModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Ajouter une activité</h2>
                <button onClick={() => setShowScheduleModal(false)}>✕</button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label>Heure</label>
                  <input type="time" className="form-control" />
                </div>
                <div className="form-group">
                  <label>Nom de l'activité</label>
                  <input type="text" className="form-control" placeholder="Ex: Lecture partagée" />
                </div>
              </div>
              <div className="modal-footer">
                <button className="foyer-btn secondary" onClick={() => setShowScheduleModal(false)}>Annuler</button>
                <button className="foyer-btn primary" onClick={() => setShowScheduleModal(false)}>Ajouter</button>
              </div>
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
};

export default FoyerDeJour;
