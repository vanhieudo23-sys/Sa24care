import { useState } from 'react';
import Layout from '../components/Layout';
import { 
  Building2, Users, FileText, MessageSquare, 
  ShieldCheck, Share2, Plus, Search, 
  ExternalLink, CheckCircle2, Clock, Mail,
  Smartphone, Briefcase, Globe, Sparkles, ChevronRight
} from 'lucide-react';
import './PartnerPortal.css';

const PartnerPortal = () => {
  const [activeTab, setActiveTab] = useState('partenaires');

  const partners = [
    { id: 1, name: 'Dr. Martin Müller', type: 'Médecin Traitant', patients: 12, status: 'Connecté', lastActive: '1h' },
    { id: 2, name: 'Hôpital de Bienne', type: 'Institution', patients: 5, status: 'En attente', lastActive: '2j' },
    { id: 3, name: 'CMS Moutier', type: 'Spitex / Partenaire', patients: 8, status: 'Connecté', lastActive: '15m' }
  ];

  const documents = [
    { name: 'Protocole de sortie - Jean-Luc P.', from: 'Hôpital de Bienne', date: '20.04.2026', type: 'PDF' },
    { name: 'Ordonnance OPAS - Marie T.', from: 'Dr. Müller', date: '19.04.2026', type: 'Scan' }
  ];

  return (
    <Layout title="Portail Partenaires">
      <div className="partner-v4-container">
        
        {/* Header Portail */}
        <div className="partner-header">
           <div className="partner-title-box">
              <h1>Portail Partenaires & Réseau <span className="partner-badge-secure"><ShieldCheck size={14}/> Sécurisé HIN</span></h1>
              <p>Collaboration avec les médecins, institutions et réseaux de soins</p>
           </div>
           <div className="partner-actions">
              <button className="partner-btn secondary" onClick={() => alert("Interface de partage sécurisé de dossier en cours de développement...")}><Share2 size={18} /> Partager un dossier</button>
              <button className="partner-btn primary" onClick={() => alert("Formulaire d'ajout de nouveau partenaire au réseau...")}><Plus size={20} /> Nouveau Partenaire</button>
           </div>
        </div>

        {/* Network Stats */}
        <div className="partner-network-grid">
           <div className="net-card">
              <div className="net-icon purple"><Building2 size={24}/></div>
              <div className="net-info">
                 <span className="net-val">42</span>
                 <span className="net-label">Institutions Liées</span>
              </div>
           </div>
           <div className="net-card">
              <div className="net-icon blue"><Users size={24}/></div>
              <div className="net-info">
                 <span className="net-val">128</span>
                 <span className="net-label">Professionnels</span>
              </div>
           </div>
           <div className="net-card">
              <div className="net-icon green"><FileText size={24}/></div>
              <div className="net-info">
                 <span className="net-val">15</span>
                 <span className="net-label">Docs reçus (24h)</span>
              </div>
           </div>
        </div>

        <div className="partner-main-layout">
           
           {/* Section Réseau */}
           <div className="partner-section network">
              <div className="section-header">
                 <div className="header-left">
                    <button className={activeTab === 'partenaires' ? 'active' : ''} onClick={() => setActiveTab('partenaires')}>Mon Réseau</button>
                    <button className={activeTab === 'invitations' ? 'active' : ''} onClick={() => setActiveTab('invitations')}>Invitations</button>
                 </div>
                 <div className="header-search">
                    <Search size={16} />
                    <input type="text" placeholder="Rechercher..." />
                 </div>
              </div>

              <div className="partner-list">
                 {partners.map(p => (
                    <div key={p.id} className="partner-row">
                       <div className="p-avatar">{(p.name[0] === 'D' ? 'Dr' : p.name[0])}</div>
                       <div className="p-main-info">
                          <span className="p-name">{p.name}</span>
                          <span className="p-type">{p.type}</span>
                       </div>
                       <div className="p-stats-box">
                          <span className="p-patients-count"><b>{p.patients}</b> patients partagés</span>
                          <span className="p-last-active">Vu il y a {p.lastActive}</span>
                       </div>
                       <div className={`p-status-tag ${p.status.toLowerCase().replace(/\s/g, '-')}`}>
                          {p.status}
                       </div>
                       <button className="p-msg-btn" title="Envoyer un message sécurisé" onClick={() => alert(`Ouverture de la messagerie sécurisée HIN avec ${p.name}...`)}><MessageSquare size={18}/></button>
                       <ChevronRight size={20} className="p-arrow" />
                    </div>
                 ))}
              </div>
           </div>

           {/* Side Activity */}
           <div className="partner-side-panel">
              <div className="side-box docs">
                 <h3><FileText size={18} /> Documents Récents</h3>
                 <div className="doc-list">
                    {documents.map((doc, i) => (
                       <div key={i} className="doc-item">
                          <div className="doc-icon"><FileText size={16} /></div>
                          <div className="doc-info">
                             <span className="doc-name">{doc.name}</span>
                             <span className="doc-meta">{doc.from} • {doc.date}</span>
                          </div>
                          <ExternalLink size={14} className="doc-link" />
                       </div>
                    ))}
                 </div>
                 <button className="btn-view-all">Tout voir</button>
              </div>

              <div className="side-box invite-ai">
                 <div className="ai-badge"><Sparkles size={14} /> IA</div>
                 <h3>Recommandations Réseau</h3>
                 <p>Basé sur vos patients à Bienne, nous vous suggérons de contacter la Clinique des Tilleuls.</p>
                 <button className="btn-ai-connect">Se connecter</button>
              </div>
           </div>

        </div>

      </div>
    </Layout>
  );
};

export default PartnerPortal;
