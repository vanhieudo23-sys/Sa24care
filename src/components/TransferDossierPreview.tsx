import React from 'react';
import Logo from './Logo';
import { Stethoscope, Pill, ClipboardList, User, Calendar, MapPin, Phone } from 'lucide-react';
import './OfficialDocs.css';

const TransferDossierPreview = ({ patient, transferDetails }: any) => {
  return (
    <div className="transfer-dossier-document">
      {/* Header */}
      <header className="doc-header">
        <Logo size="medium" />
        <div className="doc-type">
           <h1>DOSSIER DE TRANSFERT MÉDICAL</h1>
           <p>Document confidentiel — Secret médical</p>
        </div>
      </header>

      {/* Patient Identity */}
      <section className="doc-section">
        <div className="section-title"><User size={18}/> IDENTITÉ DU PATIENT</div>
        <div className="identity-grid">
           <div className="i-item"><span>Nom:</span> <strong>{patient.lastName}</strong></div>
           <div className="i-item"><span>Prénom:</span> <strong>{patient.firstName}</strong></div>
           <div className="i-item"><span>Date de naissance:</span> <strong>{patient.birthDate}</strong></div>
           <div className="i-item"><span>N° AVS:</span> <strong>{patient.avs}</strong></div>
        </div>
      </section>

      {/* Transfer Context */}
      <section className="doc-section highlight">
        <div className="section-title"><MapPin size={18}/> CONTEXTE DU TRANSFERT</div>
        <div className="context-grid">
           <div className="i-item"><span>Motif:</span> <strong>{transferDetails.reason}</strong></div>
           <div className="i-item"><span>Destination:</span> <strong>{transferDetails.destination}</strong></div>
           <div className="i-item"><span>Date/Heure:</span> <strong>{transferDetails.dateTime}</strong></div>
           <div className="i-item"><span>Accompagnement:</span> <strong>Ambulance / Médicalisé</strong></div>
        </div>
      </section>

      {/* Clinical Status */}
      <section className="doc-section">
        <div className="section-title"><Stethoscope size={18}/> ÉTAT CLINIQUE ACTUEL</div>
        <div className="clinical-box">
           <strong>Diagnostics principaux:</strong>
           <p>{patient.diagnostics}</p>
        </div>
        <div className="clinical-grid mt-1">
           <div className="c-item"><span>Autonomie:</span> <strong>GIR 2 - Dépendance forte</strong></div>
           <div className="c-item"><span>Mobilité:</span> <strong>Fauteuil roulant</strong></div>
           <div className="c-item"><span>Alimentation:</span> <strong>Mixée / Hydratation ++</strong></div>
        </div>
      </section>

      {/* Treatments */}
      <section className="doc-section">
        <div className="section-title"><Pill size={18}/> TRAITEMENTS EN COURS</div>
        <table className="treatment-table">
           <thead>
              <tr>
                 <th>Médicament</th>
                 <th>Dosage</th>
                 <th>Matin</th>
                 <th>Midi</th>
                 <th>Soir</th>
                 <th>Nuit</th>
              </tr>
           </thead>
           <tbody>
              <tr><td>Dafalgan</td><td>1g</td><td>X</td><td></td><td>X</td><td></td></tr>
              <tr><td>Eliquis</td><td>5mg</td><td>X</td><td></td><td>X</td><td></td></tr>
              <tr><td>Pantozol</td><td>40mg</td><td>X</td><td></td><td></td><td></td></tr>
           </tbody>
        </table>
      </section>

      {/* Contact */}
      <footer className="doc-footer">
         <div className="contact-info">
            <strong>Contact référent SA24:</strong>
            <p><Phone size={14}/> +41 79 952 41 22 (Infirmier Responsable)</p>
         </div>
         <div className="signature-space">
            <p>Cachet et signature de l'infirmier/ière</p>
            <div className="sig-box"></div>
         </div>
      </footer>
    </div>
  );
};

export default TransferDossierPreview;
