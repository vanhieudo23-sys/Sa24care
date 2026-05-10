import React from 'react';
import { Shield, FileText, User, Calendar, MapPin, Phone, Mail } from 'lucide-react';
import './OPASPreview.css';

interface OPASPreviewProps {
  patient: any;
  mandat: any;
  prestations: any[];
  signature?: string;
}

const OPASPreview: React.FC<OPASPreviewProps> = ({ patient, mandat, prestations, signature }) => {
  return (
    <div className="opas-pdf-container">
      {/* Institutional Header */}
      <header className="pdf-header">
        <div className="institution-info">
          <div className="logo-placeholder">S24</div>
          <div className="address">
            <strong>SA24CARE Home Care</strong><br />
            Rue du Commerce 15<br />
            1003 Lausanne<br />
            Tél: 021 123 45 67
          </div>
        </div>
        <div className="doc-type">
          <h1>Mandat de Soins Infirmiers</h1>
          <span>(OPAS - Ordonnance de soins)</span>
        </div>
      </header>

      {/* Patient Section */}
      <section className="pdf-section">
        <h3>1. DONNÉES DU PATIENT</h3>
        <div className="pdf-grid-2">
          <div className="info-block">
            <span>Nom / Prénom</span>
            <strong>{patient.lastName} {patient.firstName}</strong>
          </div>
          <div className="info-block">
            <span>N° AVS</span>
            <strong>{patient.avsNumber || '756.XXXX.XXXX.XX'}</strong>
          </div>
          <div className="info-block">
            <span>Adresse</span>
            <strong>{patient.address}</strong>
          </div>
          <div className="info-block">
            <span>Assurance</span>
            <strong>{patient.insurance || 'Assura'}</strong>
          </div>
        </div>
      </section>

      {/* Clinical Section */}
      <section className="pdf-section">
        <h3>2. DIAGNOSTICS & MOTIFS</h3>
        <div className="pdf-full-block">
          <span>Motif</span>
          <p>{mandat.motif || 'Maladie'}</p>
        </div>
        <div className="pdf-full-block">
          <span>Diagnostics infirmiers / Observations</span>
          <p>{mandat.diagnostics || 'Aucune observation spécifique.'}</p>
        </div>
      </section>

      {/* Prestations Section */}
      <section className="pdf-section">
        <h3>3. PRESTATIONS PLANIFIÉES</h3>
        <table className="pdf-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Description</th>
              <th>Fréquence</th>
              <th>Durée (min)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>A</td><td>Évaluation et conseils</td><td>1x / semaine</td><td>30</td></tr>
            <tr><td>B</td><td>Soins et examens</td><td>2x / jour</td><td>20</td></tr>
            <tr><td>C</td><td>Soins de base</td><td>1x / jour</td><td>45</td></tr>
          </tbody>
        </table>
      </section>

      {/* Signature Section */}
      <footer className="pdf-footer">
        <div className="signature-area">
          <div className="sig-block">
            <span>Lieu et Date</span>
            <p>Lausanne, le {new Date().toLocaleDateString()}</p>
          </div>
          <div className="sig-block">
            <span>Signature du Médecin</span>
            <div className="signature-box">
              {signature ? (
                <img src={signature} alt="Signature" className="sig-img" />
              ) : (
                <span className="sig-placeholder">Document à signer</span>
              )}
            </div>
          </div>
        </div>
        <div className="pdf-disclaimer">
          Ce document est généré électroniquement et est conforme aux standards OPAS.
        </div>
      </footer>
    </div>
  );
};

export default OPASPreview;
