import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  FileText, Send, Download, Plus, Search, Filter, 
  ChevronRight, Printer, Mail, Info, CheckCircle2,
  FileCheck, AlertCircle, Landmark, Heart, Accessibility, MessageSquare, 
  Lightbulb, Gavel, ShieldCheck, ShieldAlert, Paperclip, ClipboardList, Activity,
  PenTool, CheckCircle2 as CheckIcon, Loader2, Trash2
} from 'lucide-react';
import './DemandesOfficielles.css';
import { PATIENTS } from '../data/patients';

const DemandesOfficielles: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'demandes' | 'lettre'>('demandes');
  const [selectedDemande, setSelectedDemande] = useState<string | null>(null);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);

  const handleSign = () => {
    setIsSigning(true);
    setTimeout(() => {
      setIsSigning(false);
      setSignatureData('DIR-SIG-' + Math.random().toString(36).substr(2, 9).toUpperCase());
    }, 1500);
  };

  const demandesTypes = [
    { 
      id: 'pc-avs', 
      title: 'Prestations Complémentaires AVS', 
      desc: 'Caisse de compensation du canton de Berne',
      icon: Landmark,
      color: '#0ea5e9'
    },
    { 
      id: 'moyens-aux', 
      title: 'Moyens Auxiliaires', 
      desc: 'Demande pour matériel spécialisé',
      icon: Accessibility,
      color: '#10b981'
    },
    { 
      id: 'impotents', 
      title: 'Allocation pour Impotents', 
      desc: 'Indemnité pour aide quotidienne',
      icon: Heart,
      color: '#f59e0b'
    }
  ];

  return (
    <Layout>
      <div className="demandes-page animate-fade-in">
        <header className="page-header-v2 glass">
          <div className="header-content">
            <div className="title-group">
              <Landmark size={28} color="var(--primary-color)" />
              <div>
                <h1>Demandes Officielles</h1>
                <p>Caisse de compensation du canton de Berne & Assurances</p>
              </div>
            </div>
            <div className="header-actions">
              <button className="secondary-btn"><Printer size={18} /> Imprimer Vierge</button>
              <button className="primary-btn"><Plus size={18} /> Nouvelle Demande</button>
            </div>
          </div>

          <div className="tabs-v2">
            <button 
              className={activeTab === 'demandes' ? 'active' : ''} 
              onClick={() => setActiveTab('demandes')}
            >
              <FileText size={18} /> Demandes Officielles
            </button>
            <button 
              className={activeTab === 'lettre' ? 'active' : ''} 
              onClick={() => setActiveTab('lettre')}
            >
              <Mail size={18} /> Lettre d'accompagnement
            </button>
          </div>
        </header>

        <main className="demandes-content">
          {activeTab === 'demandes' && (
            <div className="demandes-grid animate-fade-in">
              <div className="sidebar-selection glass">
                <h3>Type de demande</h3>
                <div className="demande-list">
                  {demandesTypes.map(type => (
                    <button 
                      key={type.id}
                      className={`demande-item ${selectedDemande === type.id ? 'active' : ''}`}
                      onClick={() => setSelectedDemande(type.id)}
                    >
                      <type.icon size={20} color={selectedDemande === type.id ? '#fff' : type.color} />
                      <div className="di-text">
                        <strong>{type.title}</strong>
                        <span>{type.desc}</span>
                      </div>
                    </button>
                  ))}
                </div>
                
                <div className="official-links mt-2">
                  <h4>Liens officiels Berne</h4>
                  <a href="https://www.akbern.ch" target="_blank" rel="noreferrer" className="off-link">
                    <Landmark size={14} /> Site AKB (Caisse Berne)
                  </a>
                </div>
              </div>

              <div className="form-workspace glass">
                {selectedDemande ? (
                  <div className="form-preview-v2">
                    <div className="fp-header">
                      <h3>Formulaire : {demandesTypes.find(d => d.id === selectedDemande)?.title}</h3>
                      <div className="official-disclaimer">
                        <span className="badge-pill blue">Saisie assistée active</span>
                        <p className="text-tiny mt-1 italic">Version inspirée du document officiel de la caisse de compensation du canton de Berne</p>
                      </div>
                    </div>
                    
                    <div className="smart-form">
                      <div className="form-section">
                        <h4>Données du Patient (Auto-remplissage)</h4>
                        <div className="input-row">
                          <div className="input-field">
                            <label>Patient</label>
                            <select className="v2-input">
                              {PATIENTS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                          </div>
                          <div className="input-field">
                            <label>N° AVS</label>
                            <input type="text" className="v2-input" defaultValue="756.1234.5678.90" />
                          </div>
                        </div>
                      </div>

                      <div className="form-section mt-1">
                        <h4>Détails de la demande</h4>
                        <textarea className="v2-textarea" placeholder="Expliquez la situation médicale ou le besoin..."></textarea>
                      </div>

                      <div className="form-actions-footer mt-2">
                        <button className="secondary-btn"><Download size={18}/> Télécharger PDF Officiel</button>
                        <button className="primary-btn"><Send size={18}/> Soumettre à la Caisse</button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="empty-workspace">
                    <AlertCircle size={48} color="#e2e8f0" />
                    <p>Sélectionnez un type de demande pour commencer la saisie assistée</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'lettre' && (
            <div className="letter-workspace-v3 animate-fade-in">
              <div className="letter-config-sidebar glass">
                <div className="config-section">
                  <h4><Lightbulb size={16}/> Contextualisation</h4>
                  <div className="chip-group">
                    <button className="arg-chip">Perte d'autonomie subite</button>
                    <button className="arg-chip">Retour d'hospitalisation</button>
                    <button className="arg-chip">Précarité financière</button>
                  </div>
                </div>

                <div className="config-section mt-2">
                  <h4><Gavel size={16}/> Arguments de justification</h4>
                  <div className="arg-list">
                    <label className="arg-check">
                      <input type="checkbox"/> Besoin d'aide pour actes ordinaires vie
                    </label>
                    <label className="arg-check">
                      <input type="checkbox"/> Surveillance 24h/24 requise
                    </label>
                    <label className="arg-check">
                      <input type="checkbox"/> Risque de chute élevé (Morse &gt; 45)
                    </label>
                    <label className="arg-check">
                      <input type="checkbox"/> Épuisement de l'aidant naturel
                    </label>
                  </div>
                </div>

                <div className="config-section mt-2">
                  <h4><ShieldAlert size={16}/> Urgence</h4>
                  <select className="v2-input-select">
                    <option>Standard (30 jours)</option>
                    <option>Urgent - Risque d'exclusion</option>
                    <option>Prioritaire - Médical</option>
                  </select>
                </div>

                <div className="config-section mt-2">
                  <h4><Paperclip size={16}/> Pièces Jointes</h4>
                  <div className="attachment-options">
                    <button className="att-btn outline"><Plus size={14}/> Joindre document externe</button>
                    <div className="summary-checklist mt-1">
                      <p className="text-tiny">Résumé clinique auto-généré :</p>
                      <label className="arg-check"><input type="checkbox" defaultChecked /> Observations du mois</label>
                      <label className="arg-check"><input type="checkbox" /> Évaluations mensuelles</label>
                      <label className="arg-check"><input type="checkbox" /> Antécédents cliniques</label>
                      <label className="arg-check"><input type="checkbox" /> Dossier de transfert</label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="letter-editor-main">
                <div className="letter-paper glass">
                  <div className="paper-header">
                    <div className="sender">
                      <strong>SA24CARE</strong><br/>
                      Rue de la Gare 12<br/>
                      2502 Bienne
                    </div>
                    <div className="date">Bienne, le {new Date().toLocaleDateString()}</div>
                    <div className="recipient">
                      <strong>Caisse de compensation du canton de Berne</strong><br/>
                      Chutzenstrasse 10<br/>
                      3007 Berne
                    </div>
                  </div>

                  <div className="paper-body">
                    <div className="subject">
                      <strong>Objet : Justification de demande de prestations</strong>
                    </div>
                    <p>Madame, Monsieur,</p>
                    <p>Nous nous permettons de contextualiser la demande par les éléments suivants :</p>
                    
                    <textarea 
                      className="inline-textarea pro" 
                      placeholder="Les arguments sélectionnés s'afficheront ici. Vous pouvez les affiner manuellement..."
                      defaultValue="Suite à une dégradation de l'état de santé général du patient, nous constatons une perte d'autonomie significative. La justification repose sur un besoin accru de surveillance et une incapacité à gérer les actes ordinaires de la vie quotidienne sans assistance professionnelle."
                    ></textarea>

                    <p>Ces éléments justifient pleinement, selon notre expertise clinique, l'octroi de la prestation sollicitée.</p>
                    <p>Nous restons à votre entière disposition pour un entretien ou des informations complémentaires.</p>
                    <p>Avec nos meilleures salutations,</p>
                  </div>

                  <div className="paper-attachments">
                    <div className="pa-header"><Paperclip size={14}/> Pièces jointes (Bundle PDF généré)</div>
                    <ul>
                      <li>Demande officielle PC AVS - Berne (Remplie)</li>
                      <li>Résumé situation clinique (Généré)</li>
                      <li className="placeholder-att">Document externe à joindre...</li>
                    </ul>
                  </div>

                  <div className="paper-footer-legal">
                    <p>Usage strictement conforme à la LPD Suisse (Loi fédérale sur la protection des données).</p>
                    <p>Ce document contient des données sensibles et confidentielles.</p>
                  </div>

                  <div className="paper-signature">
                    {signatureData ? (
                      <div className="digital-seal animate-scale-up">
                        <div className="seal-icon"><ShieldCheck size={24}/></div>
                        <div className="seal-text">
                           <strong>Document Signé Électroniquement</strong>
                           <span>ID: {signatureData}</span>
                           <span>Par: Direction SA24CARE</span>
                        </div>
                      </div>
                    ) : (
                      <div className="signature-placeholder">
                         <strong>La Direction Clinique SA24CARE</strong>
                         <p className="text-tiny">(Signature électronique requise)</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="editor-actions-bar">
                   <button className="tool-btn"><Printer size={18}/> Imprimer</button>
                   <button className="tool-btn"><Mail size={18}/> Envoyer</button>
                   {!signatureData && (
                     <button className="tool-btn primary" onClick={() => setShowSignatureModal(true)}>
                       <PenTool size={18}/> Signer le dossier
                     </button>
                   )}
                   {signatureData && (
                     <button className="tool-btn success">
                       <CheckIcon size={18}/> Dossier Scellé
                     </button>
                   )}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Signature Modal */}
        {showSignatureModal && (
          <div className="sp-modal-overlay glass">
            <div className="sp-modal-content animate-scale-up">
              <div className="sm-header">
                <h3>Signature de la Direction</h3>
                <button onClick={() => setShowSignatureModal(false)}><Trash2 size={20}/></button>
              </div>
              <div className="signature-pad-container">
                {!signatureData && !isSigning && (
                  <div className="signature-pad-area" onClick={handleSign}>
                    <PenTool size={32} />
                    <p>Cliquez ou utilisez votre stylet pour signer le bundle complet</p>
                  </div>
                )}
                {isSigning && (
                  <div className="signature-progress">
                    <Loader2 size={32} className="rotate" />
                    <p>Génération du sceau de sécurité...</p>
                  </div>
                )}
                {signatureData && (
                  <div className="signature-success animate-fade-in">
                    <div className="sig-badge"><CheckIcon size={48}/></div>
                    <p>Dossier validé et scellé</p>
                    <span className="sig-id">Empreinte : {signatureData}</span>
                    <button className="primary-btn w-100 mt-2" onClick={() => setShowSignatureModal(false)}>
                      Appliquer au document
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default DemandesOfficielles;
