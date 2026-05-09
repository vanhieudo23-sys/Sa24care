import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  Camera, FileUp, Type, Sparkles, 
  CheckCircle2, AlertCircle, X, 
  Search, ArrowLeft, Loader2, Save
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './PartnerImport.css';

const PartnerImport = () => {
  const navigate = useNavigate();
  const [method, setMethod] = useState<'file' | 'camera' | 'text'>('file');
  const [extracting, setExtracting] = useState(false);
  const [extractedData, setExtractedData] = useState<any[]>([]);

  const simulateExtraction = () => {
    setExtracting(true);
    setTimeout(() => {
      setExtractedData([
        { id: 1, name: 'Dr Jean Dupont', type: 'Cabinet médical', address: 'Rue de la Paix 10, 2502 Bienne', confidence: 0.98 },
        { id: 2, name: 'Pharmacie du Marché', type: 'Pharmacie', address: 'Place du Marché 5, 2502 Bienne', confidence: 0.95 },
        { id: 3, name: 'Dr. med. Sarah Klein', type: 'Cabinet médical', address: 'Bahnhofstrasse 12, 2502 Biel', confidence: 0.92 }
      ]);
      setExtracting(false);
    }, 2000);
  };

  return (
    <Layout title="Importation Intelligente">
      <div className="cf-partner-import">
        
        <header className="import-header-v4">
           <div className="header-left">
              <button className="back-btn-v4" onClick={() => navigate('/partenaires')}><ArrowLeft size={18} /> Retour</button>
              <h1>Extraction de Partenaires <span className="ai-badge"><Sparkles size={14}/> Powered by IA</span></h1>
              <p>Capturez, joignez ou écrivez pour extraire automatiquement les coordonnées</p>
           </div>
        </header>

        <div className="import-methods-v4">
           <button className={`method-card ${method === 'file' ? 'active' : ''}`} onClick={() => setMethod('file')}>
              <FileUp size={24} />
              <div className="method-info">
                 <strong>Joindre un fichier</strong>
                 <span>PDF, JPG, PNG (Annuaire, Liste)</span>
              </div>
           </button>
           <button className={`method-card ${method === 'camera' ? 'active' : ''}`} onClick={() => setMethod('camera')}>
              <Camera size={24} />
              <div className="method-info">
                 <strong>Capturer / Photo</strong>
                 <span>Utiliser la caméra ou une capture</span>
              </div>
           </button>
           <button className={`method-card ${method === 'text' ? 'active' : ''}`} onClick={() => setMethod('text')}>
              <Type size={24} />
              <div className="method-info">
                 <strong>Écrire / Coller</strong>
                 <span>Coller un texte brut ou une liste</span>
              </div>
           </button>
        </div>

        <div className="import-workspace-v4">
           <div className="input-zone-v4">
              {method === 'file' && (
                 <div className="drop-zone-v4" onClick={simulateExtraction}>
                    <FileUp size={48} className="drop-icon" />
                    <h3>Glissez vos documents ici</h3>
                    <p>ou cliquez pour parcourir vos fichiers</p>
                    <span className="format-hint">Formats supportés : PDF, Image</span>
                 </div>
              )}
              {method === 'camera' && (
                 <div className="camera-zone-v4">
                    <div className="camera-preview-v4">
                       <Camera size={48} />
                       <span>Accès à la caméra...</span>
                    </div>
                    <button className="capture-btn-v4" onClick={simulateExtraction}>Prendre la photo & Extraire</button>
                 </div>
              )}
              {method === 'text' && (
                 <div className="text-zone-v4">
                    <textarea placeholder="Collez votre texte ici (ex: Dr. Dupont, Rue de la Paix 10, Bienne...)" />
                    <button className="extract-btn-v4" onClick={simulateExtraction}>Analyser le texte</button>
                 </div>
              )}
           </div>

           <div className="results-zone-v4">
              <div className="results-header-v4">
                 <h3>Résultats de l'extraction</h3>
                 {extracting && <div className="extract-loader"><Loader2 size={16} className="spin" /> Analyse en cours...</div>}
              </div>

              <div className="results-list-v4">
                 {extractedData.length > 0 ? (
                    extractedData.map(p => (
                       <div key={p.id} className="extracted-item-v4">
                          <div className="ei-check"><CheckCircle2 size={18} className="text-green" /></div>
                          <div className="ei-info">
                             <div className="ei-name-row">
                                <input type="text" defaultValue={p.name} />
                                <span className="conf-pill">{(p.confidence * 100).toFixed(0)}% fiable</span>
                             </div>
                             <div className="ei-meta-row">
                                <input type="text" defaultValue={p.type} className="input-sm" />
                                <input type="text" defaultValue={p.address} className="input-lg" />
                             </div>
                          </div>
                          <button className="ei-remove"><X size={18} /></button>
                       </div>
                    ))
                 ) : (
                    <div className="results-empty-v4">
                       <AlertCircle size={32} />
                       <p>Aucune donnée extraite pour le moment</p>
                    </div>
                 )}
              </div>

              <div className="results-footer-v4">
                 <button className="save-all-btn-v4" disabled={extractedData.length === 0}>
                    <Save size={18} /> Enregistrer dans l'annuaire
                 </button>
              </div>
           </div>
        </div>

      </div>
    </Layout>
  );
};

export default PartnerImport;
