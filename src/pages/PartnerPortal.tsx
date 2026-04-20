import React, { useState } from 'react';
import { 
  Key, ShieldCheck, FilePlus2, Download, ChevronRight, 
  Upload, UserCircle2, Mail, Fingerprint, Scissors, HelpCircle, Bot
} from 'lucide-react';
import './PartnerPortal.css';

const PartnerPortal = () => {
  const [activeTab, setActiveTab] = useState('code');
  const [isLogged, setIsLogged] = useState(false);

  const handleAccess = () => {
    setIsLogged(true);
  };

  if (isLogged) {
    return <PartnerDashboard onLogout={() => setIsLogged(false)} />;
  }

  return (
    <div className="partner-portal-page">
      {/* Institutional Header */}
      <header className="pp-header">
        <div className="pp-brand">
          <div className="pp-logo">
             <div className="logo-graphic">
               <span className="l-soins">soins &</span>
               <span className="l-acc">accompagnement</span>
               <span className="l-24">24</span>
             </div>
          </div>
          <div className="pp-title">
            <h1>Portail Partenaires</h1>
            <p>Soins & Accompagnement 24 Sàrl</p>
          </div>
        </div>
        <div className="pp-status-badge">
           <ShieldCheck size={16} />
           <span>Espace collaboratif sécurisé — LPD RS 235.1</span>
        </div>
      </header>

      {/* Main Access Tabs */}
      <div className="pp-access-container">
        <div className="pp-tab-nav">
          <button className={activeTab === 'code' ? 'active' : ''} onClick={() => setActiveTab('code')}>
            <Key size={18} /> Code d'accès
          </button>
          <button className={activeTab === 'avs' ? 'active' : ''} onClick={() => setActiveTab('avs')}>
            <ShieldCheck size={18} /> Accès par AVS
          </button>
          <button className={activeTab === 'demande' ? 'active' : ''} onClick={() => setActiveTab('demande')}>
            <FilePlus2 size={18} /> Nouvelle demande
          </button>
        </div>

        <div className="pp-tab-content animate-fade-in">
          {activeTab === 'code' && (
            <div className="pp-form-card">
              <div className="f-header">
                 <Key size={24} color="#10b981" />
                 <h3>Code d'accès</h3>
                 <p>Entrez le code transmis par notre équipe pour accéder au dossier patient.</p>
              </div>
              <div className="f-body">
                 <label>Votre code d'accès</label>
                 <input type="text" placeholder="Ex: AB3K7XMN" className="pp-input-large" />
                 <button className="pp-submit-btn" onClick={handleAccess}>
                    <ChevronRight size={18}/> Accéder au dossier
                 </button>
                 <p className="f-help">Vous n'avez pas de code ? Contactez-nous au <strong>+41 79 952 41 22</strong></p>
              </div>
            </div>
          )}

          {activeTab === 'avs' && (
            <div className="pp-form-card">
              <div className="f-header">
                 <ShieldCheck size={24} color="#2563eb" />
                 <h3>Accès par numéro AVS</h3>
                 <p>Entrez le numéro AVS du patient et votre adresse email professionnelle enregistrée.</p>
              </div>
              <div className="f-body">
                 <div className="f-group">
                    <label>Numéro AVS du patient</label>
                    <input type="text" placeholder="756.XXXX.XXXX.XX" />
                 </div>
                 <div className="f-group">
                    <label>Votre email professionnel</label>
                    <input type="email" placeholder="prenom.nom@cabinet.ch" />
                 </div>
                 <button className="pp-submit-btn" onClick={handleAccess}>
                    <ChevronRight size={18}/> Accéder au dossier
                 </button>
                 <p className="f-help">Votre email doit être enregistré en tant que partenaire autorisé par notre équipe.</p>
              </div>
            </div>
          )}

          {activeTab === 'demande' && (
            <div className="pp-request-view">
               <h3>Annoncer une nouvelle demande</h3>
               <p className="sub">Deux méthodes pour transmettre le dossier du patient</p>
               
               <div className="request-option-card blue">
                  <div className="opt-icon"><Upload size={24}/></div>
                  <div className="opt-info">
                     <strong>1. Déposer le dossier</strong>
                     <p>Importez les documents (photos, PDF, ordonnance, assurance, décision curatelle). L'IA extrait automatiquement les données du patient.</p>
                  </div>
               </div>

               <div className="request-option-card green">
                  <div className="opt-icon"><Scissors size={24}/></div>
                  <div className="opt-info">
                     <strong>2. Saisie manuelle</strong>
                     <p>Remplissez le formulaire avec les informations du patient (coordonnées, assurance, besoins cliniques) et joignez les documents nécessaires.</p>
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Promotion Banner */}
      <div className="pp-promo-banner">
         <h3>Promouvoir notre partenariat</h3>
         <p>Téléchargez notre flyer publicitaire avec QR-Code pour partager avec vos collaborateurs</p>
         <button className="pp-download-btn">
            <Download size={18} /> Télécharger Flyer PDF
         </button>
      </div>

      <div className="pp-assistant-btn">
         <Bot size={20} /> Assistant SA24
      </div>
    </div>
  );
};

// Internal Dashboard for Curators / Doctors
const PartnerDashboard = ({ onLogout }: any) => {
  const [activeView, setActiveView] = useState('contracts');

  return (
    <div className="pp-dashboard">
      <nav className="pp-dash-nav">
         <div className="pp-logo-small">CF</div>
         <button className={activeView === 'contracts' ? 'active' : ''} onClick={() => setActiveView('contracts')}>Contrats & Évals</button>
         <button className={activeView === 'requests' ? 'active' : ''} onClick={() => setActiveView('requests')}>Demandes (API/PC)</button>
         <button className={activeView === 'letters' ? 'active' : ''} onClick={() => setActiveView('letters')}>Rédaction Courrier</button>
         <button onClick={onLogout} className="logout-btn">Déconnexion</button>
      </nav>

      <div className="pp-dash-content animate-fade-in">
        {activeView === 'contracts' && (
          <div className="dash-contracts">
             <h2>Gestion des Contrats & Évaluations</h2>
             <div className="dash-grid">
                <div className="dash-item-card">
                   <div className="di-icon"><FilePlus2 size={24}/></div>
                   <h3>Contrat de Ménage</h3>
                   <p>Générer un contrat d'entretien domestique et aide à la vie.</p>
                   <button className="dash-action">Créer Contrat</button>
                </div>
                <div className="dash-item-card">
                   <div className="di-icon"><ShieldCheck size={24}/></div>
                   <h3>Plan de Ménage</h3>
                   <p>Définir les tâches et fréquences hebdomadaires.</p>
                   <button className="dash-action">Définir Plan</button>
                </div>
                <div className="dash-item-card">
                   <div className="di-icon"><Key size={24}/></div>
                   <h3>Contrat de Soins</h3>
                   <p>Rédiger le contrat cadre pour les prestations LAMal.</p>
                   <button className="dash-action">Établir Contrat</button>
                </div>
             </div>
          </div>
        )}

        {activeView === 'requests' && (
           <div className="dash-requests">
              <h2>Demandes de Prestations Sociales</h2>
              <div className="request-forms-list">
                 <div className="r-form-row">
                    <div className="rf-info">
                       <strong>Allocation pour Impotent (API)</strong>
                       <span>Formulaire officiel et argumentation clinique</span>
                    </div>
                    <button className="primary-btn">Nouvelle Demande</button>
                 </div>
                 <div className="r-form-row">
                    <div className="rf-info">
                       <strong>Prestations Complémentaires (PC)</strong>
                       <span>Dossier d'aide financière et frais de santé</span>
                    </div>
                    <button className="primary-btn">Nouvelle Demande</button>
                 </div>
              </div>
           </div>
        )}

        {activeView === 'letters' && (
           <div className="dash-letter-writer">
              <h2>Rédaction Assistée par IA</h2>
              <div className="writer-container">
                 <div className="writer-sidebar">
                    <label>Type de courrier</label>
                    <select><option>Argumentaire pour API</option><option>Recours PC</option></select>
                    <label>Arguments clés</label>
                    <div className="arg-pills">
                       <span className="pill">Besoin d'aide constante</span>
                       <span className="pill">Risque de chute élevé</span>
                       <span className="pill">Isolement social</span>
                    </div>
                 </div>
                 <div className="writer-main">
                    <div className="letter-preview">
                       <p>Madame, Monsieur,</p>
                       <p>En ma qualité de curateur de Mme Janine Houmard, je sollicite par la présente une réévaluation de son droit à l'API...</p>
                    </div>
                    <button className="primary-btn mt-1"><Download size={18}/> Télécharger PDF signé</button>
                 </div>
              </div>
           </div>
        )}
      </div>
    </div>
  );
};

export default PartnerPortal;
