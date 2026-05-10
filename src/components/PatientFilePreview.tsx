import React from 'react';
import { X, Printer, User, Activity, Eye, Pill } from 'lucide-react';
import { format } from 'date-fns';
import './PatientFilePreview.css';

interface PatientFileProps {
  onClose: () => void;
  patient: any;
}

const PatientFilePreview: React.FC<PatientFileProps> = ({ onClose, patient }) => {
  return (
    <div className="pdf-overlay">
      <div className="pdf-container patient-file">
        <div className="pdf-toolbar no-print">
          <button className="icon-btn" onClick={() => window.print()}><Printer size={18} /> Exporter en PDF</button>
          <button className="icon-btn close" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="file-content print-area">
          <header className="file-header">
            <div className="care-logo">SA24CARE - Dossier Patient</div>
            <div className="export-date">Date d'exportation: {format(new Date(), 'dd.MM.yyyy HH:mm')}</div>
          </header>

          <section className="identity-section">
            <div className="section-title"><User size={20} /> Identité & Coordonnées</div>
            <div className="identity-grid">
              <div className="id-item"><strong>Nom complet:</strong> {patient.firstName} {patient.lastName}</div>
              <div className="id-item"><strong>Date de naissance:</strong> {format(new Date(patient.dob), 'dd.MM.yyyy')}</div>
              <div className="id-item"><strong>Adresse:</strong> {patient.address}</div>
              <div className="id-item"><strong>N° AVS:</strong> 756.9988.7766.55</div>
              <div className="id-item"><strong>Assurance:</strong> {patient.insuranceName} ({patient.insuranceNumber})</div>
              <div className="id-item"><strong>Médecin Traitant:</strong> Dr. François Meyer - 032 444 55 66</div>
              <div className="id-item"><strong>Contact Famille:</strong> Pierre {patient.lastName} (Fils) - 079 111 22 33</div>
            </div>
          </section>

          <section className="meds-section">
            <div className="section-title"><Pill size={20} /> Médicaments Actuels</div>
            <table className="file-table">
              <thead>
                <tr>
                  <th>Désignation</th>
                  <th>Dosage (M-M-S-N)</th>
                  <th>Remarques</th>
                </tr>
              </thead>
              <tbody>
                {patient.medications?.map((m: any) => (
                  <tr key={m.id}>
                    <td>{m.name}</td>
                    <td>{m.dosage}</td>
                    <td>{m.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <div className="two-column-grid">
            <section className="vitals-section">
              <div className="section-title"><Activity size={20} /> 4 Derniers Signes Vitaux</div>
              <table className="file-table mini">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Valeur</th>
                  </tr>
                </thead>
                <tbody>
                  {patient.vitalSigns?.slice(0, 4).map((v: any) => (
                    <tr key={v.id}>
                      <td>{format(new Date(v.date), 'dd.MM')}</td>
                      <td>{v.type}</td>
                      <td>{v.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="eval-section">
              <div className="section-title"><Eye size={20} /> Dernière Évaluation Mensuelle</div>
              <div className="eval-box">
                <strong>Mars 2026:</strong>
                <p>État général stable. Patiente motivée par les soins. Surveillance de la tension artérielle à poursuivre quotidiennement. Mobilité satisfaisante avec déambulateur.</p>
              </div>
            </section>
          </div>

          <section className="obs-section">
            <div className="section-title">5 Dernières Observations Cliniques</div>
            <div className="obs-list-print">
              {patient.observations?.slice(0, 5).map((o: any) => (
                <div key={o.id} className="obs-item-print">
                  <div className="obs-header-print">
                    <strong>{o.author}</strong>
                    <span>{format(new Date(o.date), 'dd.MM.yyyy HH:mm')}</span>
                  </div>
                  <p>{o.content}</p>
                </div>
              ))}
            </div>
          </section>

          <footer className="file-footer">
            <p>Ce document contient des informations médicales confidentielles.</p>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default PatientFilePreview;
