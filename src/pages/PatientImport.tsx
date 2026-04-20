import { ArrowLeft, Sparkles, Upload, Camera, FileText, CheckCircle2, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import './PatientImport.css';

const PatientImport = () => {
  const navigate = useNavigate();

  return (
    <Layout title="">
      <div className="patient-import-page">
        <button className="back-btn" onClick={() => navigate('/patients')}>
          <ArrowLeft size={18} /> Retour
        </button>

        <div className="smart-alert">
          <div className="sa-content">
            <div className="sa-title">
              <Sparkles size={18} color="#f59e0b" fill="#f59e0b" />
              <strong>Nouveau : Processeur Intelligent de Données Patient</strong>
            </div>
            <p>Extraction ultra-performante • Enrichissement automatique externe • Recherche GLN/partenaires • Gestion bienveillante des données</p>
          </div>
          <button className="sa-btn">Utiliser</button>
        </div>

        <div className="import-card">
          <div className="ic-header">
            <div className="ic-icon-box"><Upload size={20} color="#2563eb" /></div>
            <div className="ic-title-group">
              <h2>Importer un patient</h2>
              <p>Documents médicaux, cartes d'assurance (LAMal, LAA, LCA, LAI, LAM) ou texte</p>
            </div>
          </div>

          <div className="import-options">
            <div className="i-option-box">
              <FileText size={32} color="#64748b" />
              <h4>Documents PDF</h4>
              <button className="opt-btn">Parcourir</button>
              <p>Feuilles de transfert, rapports</p>
            </div>
            
            <div className="i-option-box">
              <div className="card-icon"></div>
              <h4>Cartes d'assurance</h4>
              <button className="opt-btn">Photographier</button>
              <p>LAMal, LAA, LCA, LAI, LAM</p>
            </div>

            <div className="i-option-box text-box">
              <FileText size={32} color="#64748b" />
              <h4>Coller texte</h4>
              <textarea placeholder="Collez les infos..."></textarea>
            </div>
          </div>

          <div className="smart-features-box">
             <div className="sf-header">
               <CheckCircle2 size={16} color="#10b981" />
               <strong><Sparkles size={14} color="#f59e0b" /> Extraction intelligente:</strong>
             </div>
             <ul>
               <li>• Reconnaissance de toutes les assurances suisses</li>
               <li>• Validation croisée entre documents</li>
               <li>• Détection automatique des divergences</li>
               <li>• Fusion priorisant les données les plus fiables</li>
             </ul>
          </div>

          <div className="import-actions">
            <button className="action-btn disabled">Analyser fichier(s)</button>
            <button className="action-btn text-analyser disabled">Analyser texte</button>
          </div>

          <div className="search-existing">
             <button><Search size={14} /> Ou rechercher un patient existant</button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PatientImport;
