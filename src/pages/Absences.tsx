import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  FileText, Upload, Calendar, Search, Filter, 
  CheckCircle2, AlertCircle, Clock, Download, Plus, 
  User, Shield, Archive, Eye
} from 'lucide-react';
import './Absences.css';

const Absences = () => {
  const [activeTab, setActiveTab] = useState('active');
  const [showUploadModal, setShowUploadModal] = useState(false);

  const certificates = [
    { id: 1, employee: 'Nadia Bessas', type: 'Maladie', start: '02.04.2026', end: '15.04.2026', status: 'Validé', file: 'certificat_nadia.pdf' },
    { id: 2, employee: 'Apolline Lussiez', type: 'Accident', start: '10.04.2026', end: '12.04.2026', status: 'En attente', file: 'certificat_apolline.pdf' },
  ];

  return (
    <Layout title="Gestion des Absences & Certificats">
      <div className="absences-page">
        
        {/* Header Stats */}
        <div className="absences-stats">
          <div className="a-stat-card">
             <div className="as-icon m"><AlertCircle size={24}/></div>
             <div className="as-info">
                <strong>4 Absences</strong>
                <span>En cours ce mois</span>
             </div>
          </div>
          <div className="a-stat-card">
             <div className="as-icon a"><Archive size={24}/></div>
             <div className="as-info">
                <strong>12 Certificats</strong>
                <span>Archives 2026</span>
             </div>
          </div>
          <button className="primary-btn" onClick={() => setShowUploadModal(true)}>
            <Plus size={18} /> Nouveau Certificat
          </button>
        </div>

        {/* Filters and Search */}
        <div className="absences-toolbar">
           <div className="a-search">
             <Search size={18} />
             <input type="text" placeholder="Rechercher un employé ou un certificat..." />
           </div>
           <div className="a-tabs">
             <button className={activeTab === 'active' ? 'active' : ''} onClick={() => setActiveTab('active')}>Actifs</button>
             <button className={activeTab === 'pending' ? 'active' : ''} onClick={() => setActiveTab('pending')}>En attente</button>
             <button className={activeTab === 'archive' ? 'active' : ''} onClick={() => setActiveTab('archive')}>Archives</button>
           </div>
        </div>

        {/* Certificate List */}
        <div className="certificates-grid">
           {certificates.map(cert => (
             <div key={cert.id} className="cert-card">
                <div className="cert-header">
                   <div className="cert-emp">
                      <div className="emp-avatar">{cert.employee[0]}</div>
                      <div>
                        <strong>{cert.employee}</strong>
                        <span>{cert.type}</span>
                      </div>
                   </div>
                   <div className={`cert-status ${cert.status.toLowerCase().replace(' ', '-')}`}>
                      {cert.status}
                   </div>
                </div>
                <div className="cert-body">
                   <div className="cert-dates">
                      <div className="d-item">
                        <span>Du</span>
                        <strong>{cert.start}</strong>
                      </div>
                      <div className="d-item">
                        <span>Au</span>
                        <strong>{cert.end}</strong>
                      </div>
                   </div>
                   <div className="cert-sync-info">
                      <CheckCircle2 size={14} color="#10b981" />
                      <span>Synchronisé avec le planning mensuel (M)</span>
                   </div>
                </div>
                <div className="cert-footer">
                   <button className="cert-btn"><Eye size={16}/> Voir</button>
                   <button className="cert-btn"><Download size={16}/> Télécharger</button>
                </div>
             </div>
           ))}
        </div>
      </div>

      {/* Upload Modal (Simulation) */}
      {showUploadModal && (
        <div className="modal-overlay">
          <div className="upload-modal">
             <div className="m-header">
                <h3>Extraire Certificat Médical</h3>
                <button onClick={() => setShowUploadModal(false)}><Plus style={{ transform: 'rotate(45deg)' }}/></button>
             </div>
             <div className="m-body">
                <div className="dropzone-v2">
                   <Upload size={48} color="#94a3b8" />
                   <p>Glissez le certificat ici pour une extraction automatique</p>
                </div>
                <div className="extraction-form">
                   <div className="f-row">
                      <label>Employé</label>
                      <select><option>Nadia Bessas</option></select>
                   </div>
                   <div className="f-row-grid">
                      <div>
                        <label>Début</label>
                        <input type="date" value="2026-04-02" readOnly />
                      </div>
                      <div>
                        <label>Fin</label>
                        <input type="date" value="2026-04-15" readOnly />
                      </div>
                   </div>
                   <div className="auto-sync-notice">
                      <Shield size={16} />
                      <span>Cette absence sera marquée comme <strong>"M"</strong> sur le planning.</span>
                   </div>
                </div>
             </div>
             <div className="m-footer">
                <button className="secondary-btn" onClick={() => setShowUploadModal(false)}>Annuler</button>
                <button className="primary-btn" onClick={() => setShowUploadModal(false)}>Valider & Synchroniser</button>
             </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Absences;
