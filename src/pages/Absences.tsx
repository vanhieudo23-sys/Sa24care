import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  Upload, Search, 
  CheckCircle2, AlertCircle, Download, Plus, 
  Shield, Archive, Eye
} from 'lucide-react';
import './Absences.css';

const Absences = ({ noLayout = false }: { noLayout?: boolean }) => {
  const [activeTab, setActiveTab] = useState('active');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const certificates = [
    { id: 1, employee: 'Nadia Bessas', type: 'Maladie', start: '02.04.2026', end: '15.04.2026', status: 'Validé', file: 'certificat_nadia.pdf' },
    { id: 2, employee: 'Apolline Lussiez', type: 'Accident', start: '10.04.2026', end: '12.04.2026', status: 'En attente', file: 'certificat_apolline.pdf' },
  ];

  const filteredCertificates = certificates.filter(cert => 
    cert.employee.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const content = (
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
    </div>
  );

  if (noLayout) return content;

  return (
    <Layout title="" showBack>
      <div className="absences-page cf-page-habit">
        <header className="section-header-v7">
           <div>
              <h1 className="plan-main-title">Absences & Certificats</h1>
              <p className="plan-subtitle">Suivi des arrêts maladie, accidents et synchronisation planning.</p>
           </div>
           <div className="header-actions">
              <button className="cf-btn cf-btn-primary" onClick={() => setShowUploadModal(true)}>
                <Plus size={18} /> Nouveau Certificat
              </button>
           </div>
        </header>

        {/* Header Stats */}
        <div className="absences-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <div className="a-stat-card cf-glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem' }}>
             <div className="as-icon m" style={{ color: '#ef4444' }}><AlertCircle size={24}/></div>
             <div className="as-info">
                <strong style={{ display: 'block', fontSize: '1.25rem' }}>4 Absences</strong>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>En cours ce mois</span>
             </div>
          </div>
          <div className="a-stat-card cf-glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem' }}>
             <div className="as-icon a" style={{ color: '#6366f1' }}><Archive size={24}/></div>
             <div className="as-info">
                <strong style={{ display: 'block', fontSize: '1.25rem' }}>12 Certificats</strong>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Archives 2026</span>
             </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="absences-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', gap: '2rem' }}>
           <div className="search-bar-v4">
             <Search size={18} />
             <input 
               type="text" 
               placeholder="Rechercher un employé ou un certificat..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
           </div>
           <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
             <div className="cf-pills-nav">
               <button className={`cf-pill-btn ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>Actifs</button>
               <button className={`cf-pill-btn ${activeTab === 'pending' ? 'active' : ''}`} onClick={() => setActiveTab('pending')}>En attente</button>
               <button className={`cf-pill-btn ${activeTab === 'archive' ? 'active' : ''}`} onClick={() => setActiveTab('archive')}>Archives</button>
             </div>
             {noLayout && (
                <button className="cf-btn cf-btn-primary cf-btn-sm" onClick={() => setShowUploadModal(true)}>
                  <Plus size={16} /> Nouveau
                </button>
             )}
           </div>
        </div>

        {/* Certificate List */}
        <div className="certificates-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
           {filteredCertificates.map(cert => (
             <div key={cert.id} className="cert-card cf-glass-card" style={{ padding: '1.5rem' }}>
                <div className="cert-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                   <div className="cert-emp" style={{ display: 'flex', gap: '12px' }}>
                      <div className="emp-avatar" style={{ width: '40px', height: '40px', background: '#eff6ff', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#2563eb' }}>{cert.employee[0]}</div>
                      <div>
                        <strong style={{ display: 'block', color: '#1e293b' }}>{cert.employee}</strong>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{cert.type}</span>
                      </div>
                   </div>
                   <div className={`cert-status ${cert.status.toLowerCase().replace(' ', '-')}`} style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', padding: '4px 10px', borderRadius: '99px', background: cert.status === 'Validé' ? '#f0fdf4' : '#fffbeb', color: cert.status === 'Validé' ? '#10b981' : '#f59e0b' }}>
                      {cert.status}
                   </div>
                </div>
                <div className="cert-body" style={{ marginBottom: '1.5rem' }}>
                   <div className="cert-dates" style={{ display: 'flex', gap: '2rem', marginBottom: '1rem' }}>
                      <div className="d-item">
                        <span style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase' }}>Du</span>
                        <strong style={{ color: '#1e293b' }}>{cert.start}</strong>
                      </div>
                      <div className="d-item">
                        <span style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase' }}>Au</span>
                        <strong style={{ color: '#1e293b' }}>{cert.end}</strong>
                      </div>
                   </div>
                   <div className="cert-sync-info" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#10b981', fontWeight: 600 }}>
                      <CheckCircle2 size={14} />
                      <span>Synchronisé planning (M)</span>
                   </div>
                </div>
                <div className="cert-footer" style={{ display: 'flex', gap: '8px' }}>
                   <button className="cf-btn cf-btn-secondary cf-btn-sm" style={{ flex: 1 }}><Eye size={16}/> Voir</button>
                   <button className="cf-btn cf-btn-secondary cf-btn-sm" style={{ flex: 1 }}><Download size={16}/> Télécharger</button>
                </div>
             </div>
           ))}
        </div>

        {/* Upload Modal (Simulation) */}
        {showUploadModal && (
          <div className="sp-modal-overlay glass">
            <div className="upload-modal cf-glass-card" style={{ width: '500px', padding: '2rem' }}>
               <div className="m-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <h3 style={{ margin: 0, fontWeight: 800 }}>Extraire Certificat Médical</h3>
                  <button className="cf-btn-circle cf-btn-ghost" onClick={() => setShowUploadModal(false)}><Plus size={20} style={{ transform: 'rotate(45deg)' }}/></button>
               </div>
               <div className="m-body">
                  <div className="dropzone-v2" style={{ border: '2px dashed #e2e8f0', borderRadius: '20px', padding: '3rem', textAlign: 'center', marginBottom: '2rem' }}>
                     <Upload size={48} style={{ color: '#94a3b8', marginBottom: '1rem' }} />
                     <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Glissez le certificat ici pour une extraction automatique</p>
                  </div>
                  <div className="extraction-form" style={{ display: 'flex', flex_direction: 'column', gap: '1rem' }}>
                     <div className="f-row" style={{ display: 'flex', flex_direction: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>Employé</label>
                        <select style={{ height: '44px', padding: '0 1rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}><option>Nadia Bessas</option></select>
                     </div>
                     <div className="f-row-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div style={{ display: 'flex', flex_direction: 'column', gap: '6px' }}>
                          <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>Début</label>
                          <input type="date" value="2026-04-02" readOnly style={{ height: '44px', padding: '0 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc' }} />
                        </div>
                        <div style={{ display: 'flex', flex_direction: 'column', gap: '6px' }}>
                          <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>Fin</label>
                          <input type="date" value="2026-04-15" readOnly style={{ height: '44px', padding: '0 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc' }} />
                        </div>
                     </div>
                     <div className="auto-sync-notice" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '1rem', background: '#eff6ff', borderRadius: '12px', color: '#2563eb', fontSize: '0.85rem', marginTop: '1rem' }}>
                        <Shield size={16} />
                        <span>Absence marquée comme <strong>"M"</strong> sur le planning.</span>
                     </div>
                  </div>
               </div>
               <div className="m-footer" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '2.5rem' }}>
                  <button className="cf-btn cf-btn-secondary" onClick={() => setShowUploadModal(false)}>Annuler</button>
                  <button className="cf-btn cf-btn-primary" onClick={() => setShowUploadModal(false)}>Valider & Synchroniser</button>
               </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Absences;
