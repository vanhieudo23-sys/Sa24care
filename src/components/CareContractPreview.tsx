import Logo from './Logo';
import './OfficialDocs.css';

const CareContractPreview = ({ patient }: any) => {
  return (
    <div className="care-contract-document">
      {/* Header */}
      <header className="contract-header">
         <Logo size="medium" />
         <div className="contract-title">
            <h1>CONTRAT DE PRESTATIONS DE SOINS</h1>
            <p>Accord de prise en charge à domicile</p>
         </div>
      </header>

      {/* Parties */}
      <section className="contract-section">
         <h3>1. LES PARTIES</h3>
         <p>Entre l'organisation de soins <strong>Soins & Accompagnement 24 Sàrl</strong>, ci-après dénommée "Le Prestataire",</p>
         <p>Et <strong>Monsieur/Madame {patient.lastName} {patient.firstName}</strong>, né(e) le {patient.birthDate}, demeurant à {patient.address}, ci-après dénommé(e) "Le Client".</p>
      </section>

      {/* Objet */}
      <section className="contract-section">
         <h3>2. OBJET DU CONTRAT</h3>
         <p>Le présent contrat a pour objet de définir les conditions dans lesquelles le Prestataire fournit au Client des prestations de soins et d'aide à domicile conformément aux prescriptions médicales (OPAS).</p>
      </section>

      {/* Prestations */}
      <section className="contract-section">
         <h3>3. NATURE DES PRESTATIONS</h3>
         <ul>
            <li><strong>Soins de base (OPAS Art. 7)</strong> : Aide à la toilette, habillage, alimentation.</li>
            <li><strong>Soins techniques</strong> : Pansements, injections, gestion des traitements.</li>
            <li><strong>Évaluation et conseils</strong> : Coordination du dossier patient.</li>
         </ul>
      </section>

      {/* Tarification */}
      <section className="contract-section">
         <h3>4. CONDITIONS FINANCIÈRES</h3>
         <p>Les tarifs appliqués sont ceux fixés par la convention LAMal en vigueur :</p>
         <table className="contract-table">
            <thead>
               <tr><th>Type de soin</th><th>Tarif horaire</th></tr>
            </thead>
            <tbody>
               <tr><td>Évaluation (A)</td><td>CHF 76.90</td></tr>
               <tr><td>Soins techniques (B)</td><td>CHF 63.00</td></tr>
               <tr><td>Soins de base (C)</td><td>CHF 52.60</td></tr>
            </tbody>
         </table>
         <p className="note">Une participation de 10% (franchise) et un montant forfaitaire journalier de CHF 15.35 peuvent être à la charge du patient selon les dispositions cantonales.</p>
      </section>

      {/* Signatures */}
      <section className="contract-signatures">
         <div className="sig-block">
            <p>Fait à Lausanne, le {new Date().toLocaleDateString()}</p>
         </div>
         <div className="sig-grid">
            <div className="sig-item">
               <span>Le Client (ou son représentant)</span>
               <div className="sig-box"></div>
            </div>
            <div className="sig-item">
               <span>Le Prestataire (SA24)</span>
               <div className="sig-box"></div>
            </div>
         </div>
      </section>
    </div>
  );
};

export default CareContractPreview;
