import React, { useState, useMemo, useRef } from 'react';
import Layout from '../components/Layout';
import {
  FileText, Plus, Search,
  History, User, Home, ShieldCheck,
  Printer, X, Stethoscope, Download,
  Users, ClipboardList, FileSignature,
  ArrowRight, HelpCircle, Scale, Droplets, Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { PATIENTS as MOCK_PATIENTS } from '../data/patients';
import { getPatients } from '../services';
import './ContratsPatients.css';

/* ================================================================
   TÂCHES MÉNAGE
   ================================================================ */
const TACHES_MENAGE = [
  { cat: 'Cuisine', items: ['Nettoyage du sol', 'Surveillance réfrigérateur', 'Cuisinière et plan de travail', 'Vaisselle'] },
  { cat: 'Sanitaires', items: ['Nettoyage du sol', 'Désinfection WC/lavabo/baignoire', 'Carrelage/miroirs'] },
  { cat: 'Chambre & Séjour', items: ['Sols et poussière', 'Réfection du lit', 'Dépoussiérage meubles'] },
  { cat: 'Lessive', items: ['Lavage', 'Étendage/séchage', 'Repassage'] },
  { cat: 'Tâches de soutien', items: ['Balcon/corridors', 'Arrosage plantes', 'Poubelles/recyclage', 'Courses/rangement', 'Préparation repas', 'Animaux', 'Courrier'] },
];
const TACHES_OCCASIONNELLES = ['Nettoyage des vitres', 'Nettoyage intérieur armoires', 'Nettoyage en profondeur', 'Déchetterie/préparation valise'];

/* ================================================================
   AVS — Actes ordinaires de la vie
   ================================================================ */
const ACTES_AVS = [
  { id: 'vetir', label: 'Se vêtir / se dévêtir' },
  { id: 'lever', label: 'Se lever / s\'asseoir / se coucher' },
  { id: 'manger', label: 'Manger (couper, porter à la bouche)' },
  { id: 'soins', label: 'Soins du corps (laver, coiffer, raser, douche)' },
  { id: 'toilettes', label: 'Aller aux toilettes' },
  { id: 'deplacer', label: 'Se déplacer / contacts sociaux' },
];
/* eslint-disable @typescript-eslint/no-unused-vars */
const AIDES_NECESSAIRES = ['Aide au lever/coucher', "Aide à l'habillage", "Aide à l'alimentation", 'Aide à la toilette', 'Aide aux déplacements', 'Surveillance constante'];
/* eslint-enable @typescript-eslint/no-unused-vars */

interface ContratsPatientsProps { noLayout?: boolean; }

const ContratsPatients: React.FC<ContratsPatientsProps> = ({ noLayout = false }) => {
  const [activeView, setActiveView] = useState<'catalog' | 'history'>('catalog');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [activeForm, setActiveForm] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [patients, setPatients] = useState<any[]>([]);

  React.useEffect(() => {
    const fetchPatients = async () => {
      try {
        const data = await getPatients();
        const mapped = data.map((p: any) => ({
          ...p,
          name: p.name || `${p.firstName} ${p.lastName}`.trim() || 'Patient Sans Nom',
          dob: p.dob ? format(new Date(p.dob), 'dd.MM.yyyy') : (p.dob || '-')
        }));
        setPatients(mapped);
      } catch {
        setPatients(MOCK_PATIENTS);
      }
    };
    fetchPatients();
  }, []);

  // Form state
  const [evalValues, setEvalValues] = useState<Record<string, string>>({});
  const [evalOccasionnelles, setEvalOccasionnelles] = useState<Record<string, boolean>>({});
  const [evalFreq, setEvalFreq] = useState('1'); const [evalDuree, setEvalDuree] = useState('2'); const [evalHeures, setEvalHeures] = useState('1.5');
  const [evalPropositions, setEvalPropositions] = useState(''); const [evalEvaluateur, setEvalEvaluateur] = useState('Van Hieu Do, Infirmier'); const [evalDate, setEvalDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [certifMotif, setCertifMotif] = useState(''); const [certifDateDebut, setCertifDateDebut] = useState(format(new Date(), 'yyyy-MM-dd')); const [certifHeures, setCertifHeures] = useState('10');
  const [avsActes, setAvsActes] = useState<Record<string, { oui: boolean; desc: string; depuis: string; freq: string }>>({});
  const [avsSurveillance, setAvsSurveillance] = useState({ jour: false, nuit: false, seul: 'non', motif: '', qui: '' });
  const [avsCuratelle, setAvsCuratelle] = useState(false);
  const [avsPC, setAvsPC] = useState(false); const [avsCaisse, setAvsCaisse] = useState('');
  const [transfertMotif, setTransfertMotif] = useState(''); const [transfertEtab, setTransfertEtab] = useState({ nom: '', service: '', adresse: '' });
  const [incontType, setIncontType] = useState('totale'); const [incontDebut, setIncontDebut] = useState(format(new Date(), 'yyyy-MM-dd')); const [incontFin, setIncontFin] = useState(''); const [incontMedecin, setIncontMedecin] = useState(''); const [incontJustif, setIncontJustif] = useState('');
  const [moyenType, setMoyenType] = useState(''); const [moyenFournisseur, setMoyenFournisseur] = useState('');
  const [limaProduits, setLimaProduits] = useState<{code:string;desc:string;qte:string;freq:string}[]>([{code:'',desc:'',qte:'',freq:''}]);
  const [limaDebut, setLimaDebut] = useState(format(new Date(), 'yyyy-MM-dd')); const [limaFin, setLimaFin] = useState('');
  const [suiviIncont, setSuiviIncont] = useState({date:format(new Date(),'yyyy-MM-dd'), type:'', protection:'', changes:'', fuites:'', peau:'', satisfaction:'', remarques:''});

  const filteredPatients = useMemo(() => {
    if (!searchQuery) return [];
    const source = patients.length > 0 ? patients : MOCK_PATIENTS;
    return source.filter(p => p.name && p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery, patients]);

  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) { window.print(); setShowPdfPreview(false); return; }
    const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
      .map(s => s.outerHTML).join('\n');
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) { window.print(); setShowPdfPreview(false); return; }
    const refNumber = `SA24-${activeForm}-${format(new Date(), 'yyyyMMdd')}-${selectedPatient?.id || '001'}`;
    printWindow.document.write(`
      <!DOCTYPE html><html><head><meta charset="utf-8"><title>${refNumber}</title>
      ${styles}
      <style>
        body { background: #fff; padding: 0; margin: 0; font-family: 'Inter', sans-serif; }
        @page { size: A4; margin: 18mm 15mm 22mm 15mm; }
        @media print {
          .cp-print-actions { display: none !important; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
        .cp-print-actions { position: fixed; bottom: 20px; right: 20px; z-index: 9999; display: flex; gap: 8px; }
        .cp-print-actions button { padding: 10px 20px; border-radius: 8px; border: none; font-weight: 700; cursor: pointer; font-size: 14px; }
        .cp-print-btn { background: #2563eb; color: #fff; }
        .cp-print-close { background: #e2e8f0; color: #475569; }
      </style></head><body>
      <div class="cp-print-actions">
        <button class="cp-print-close" onclick="window.close()">Fermer</button>
        <button class="cp-print-btn" onclick="window.print()">Imprimer / Enregistrer PDF</button>
      </div>
      ${printContent.outerHTML}
      </body></html>`);
    printWindow.document.close();
    printWindow.focus();
    setShowPdfPreview(false);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF('p', 'mm', 'a4');
    const p = selectedPatient;
    if (!p || !activeForm) return;
    const patient = {
      firstName: p.name?.split(' ').slice(-1)[0] || '',
      lastName: p.name?.split(' ').slice(0, -1).join(' ') || p.name || '',
      address: p.address || '',
      dob: p.dob || '',
      avs: p.avs || '',
      phone: p.phone || '',
      email: p.email || '',
    };

    doc.setDocumentProperties({ title: `SA24 — ${activeForm}`, author: 'SA24' });

    const addSA24Header = (pg: number, tot: number) => {
      const w = doc.internal.pageSize.getWidth();
      doc.setFillColor(248, 250, 252);
      doc.rect(0, 0, w, 22, 'F');
      doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(30, 58, 95);
      doc.text('Soins & Accompagnement 24 S\u00e0rl', 20, 10);
      doc.setFontSize(6); doc.setFont('helvetica', 'normal'); doc.setTextColor(100, 116, 139);
      doc.text("Rue de l'Envers 19, 2605 Sonceboz | +41 79 952 41 22 | infos@sa24.ch", 20, 15);
      doc.text(`Page ${pg} / ${tot}`, w - 25, 10, { align: 'right' });
      doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3); doc.line(20, 23, w - 20, 23);
    };

    const addSection = (num: string, title: string, y: number): number => {
      doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.setTextColor(30, 58, 95);
      doc.text(`${num}. ${title}`, 20, y);
      doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3); doc.line(20, y + 3, 190, y + 3);
      return y + 8;
    };

    const addSignatures = (y: number, leftLabel: string, rightLabel: string): number => {
      doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(71, 85, 105);
      doc.text(leftLabel, 25, y); doc.text(rightLabel, 115, y);
      doc.setDrawColor(180, 188, 204); doc.setLineWidth(0.4);
      doc.line(25, y + 12, 85, y + 12); doc.line(115, y + 12, 175, y + 12);
      doc.setFontSize(6); doc.setFont('helvetica', 'italic'); doc.setTextColor(148, 163, 184);
      doc.text('Date et signature', 25, y + 17); doc.text('Date et signature / cachet', 115, y + 17);
      return y + 22;
    };

    const h = doc.internal.pageSize.getHeight();
    const w = doc.internal.pageSize.getWidth();
    let y = 32;

    if (activeForm === 'CONTRAT_SOINS') {
      addSA24Header(1, 1);
      doc.setFontSize(13); doc.setFont('helvetica', 'bold'); doc.setTextColor(30, 58, 95);
      doc.text('CONTRAT DE COLLABORATION', w / 2, y, { align: 'center' }); y += 7;
      doc.setFontSize(9); doc.setFont('helvetica', 'italic'); doc.setTextColor(100, 116, 139);
      doc.text('Soins et Accompagnement \u00e0 Domicile', w / 2, y, { align: 'center' }); y += 10;

      y = addSection('1', 'Parties au contrat', y);
      doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(71, 85, 105);
      doc.text(`Le pr\u00e9sent contrat est conclu entre Soins & Accompagnement 24 S\u00e0rl, Rue de l'Envers 19,`, 20, y); y += 4;
      doc.text(`2605 Sonceboz, repr\u00e9sent\u00e9e par son Directeur,`, 20, y); y += 4;
      doc.setFont('helvetica', 'bold'); doc.setTextColor(30, 58, 95);
      doc.text(`et ${patient.firstName} ${patient.lastName}, ${patient.address || ''}`, 20, y); y += 4;
      if (patient.dob) { doc.setFont('helvetica', 'normal'); doc.setTextColor(100, 116, 139); doc.text(`N\u00e9(e) le ${patient.dob} | AVS ${patient.avs || '\u2014'}`, 20, y); y += 4; }
      y += 4;

      y = addSection('2', 'Objet et Prestations de Services', y);
      const soins = [
        ['Soins M\u00e9dicaux', "Actes infirmiers conformes aux besoins sp\u00e9cifiques et aux ordonnances m\u00e9dicales (OPAS Art. 7)."],
        ['Suivi Dynamique', "R\u00e9\u00e9valuation constante des besoins selon l'\u00e9volution de l'\u00e9tat de sant\u00e9, avec transmission au m\u00e9decin traitant."],
        ['Accompagnement Quotidien', 'Soutien dans les activit\u00e9s de la vie quotidienne afin de favoriser l\u2019autonomie.'],
        ['Coordination R\u00e9seau', 'Mobilisation des partenaires (m\u00e9decins, famille, sp\u00e9cialistes) pour garantir s\u00e9curit\u00e9 et qualit\u00e9 de vie.'],
        ['Continuit\u00e9 des Soins', "Transfert rigoureux du dossier en cas d\u2019hospitalisation, visite m\u00e9dicale ou placement d\u00e9finitif."],
      ];
      soins.forEach(([t, d]) => { doc.setFont('helvetica', 'bold'); doc.setTextColor(30,58,95); doc.text(t, 20, y); y += 4; doc.setFont('helvetica','normal'); doc.setTextColor(71,85,105); doc.text(d, 25, y); y += 5; });
      y += 2;

      y = addSection('3', 'Protection des Donn\u00e9es (LPD)', y);
      doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(71,85,105);
      doc.text("Respect strict de la Loi f\u00e9d\u00e9rale sur la protection des donn\u00e9es (LPD, RS 235.1). Toutes les donn\u00e9es", 20, y); y += 4;
      doc.text("m\u00e9dicales sont trait\u00e9es de mani\u00e8re confidentielle et partag\u00e9es uniquement entre les professionnels de", 20, y); y += 4;
      doc.text("sant\u00e9 impliqu\u00e9s dans l\u2019ex\u00e9cution du pr\u00e9sent contrat.", 20, y);
      y += 6;

      y = addSection('4', 'Engagements du Patient', y);
      const eng = [
        ['Respect Mutuel', "Traiter le personnel soignant et d\u2019accompagnement avec dignit\u00e9 et respect."],
        ['Participation Active', "S\u2019impliquer dans la planification des soins, respecter les consignes m\u00e9dicales et les rendez-vous."],
        ['Transparence', "Fournir des informations pr\u00e9cises sur son \u00e9tat de sant\u00e9 et signaler imm\u00e9diatement tout changement."],
        ['Obligations Financi\u00e8res', "S\u2019acquitter des factures et participations \u00e0 sa charge dans les d\u00e9lais convenus (30 jours)."],
      ];
      eng.forEach(([t, d]) => { doc.setFont('helvetica', 'bold'); doc.setTextColor(30,58,95); doc.text(t, 20, y); y += 4; doc.setFont('helvetica','normal'); doc.setTextColor(71,85,105); doc.text(d, 25, y); y += 5; });
      y += 2;

      y = addSection('5', 'Dispositions Financi\u00e8res', y);
      doc.setFontSize(8); doc.setFont('helvetica','bold'); doc.setTextColor(30,58,95);
      doc.text('A. Tiers Payant (Assurance Maladie)', 20, y); y += 4;
      doc.setFont('helvetica','normal'); doc.setTextColor(71,85,105);
      doc.text("Les soins infirmiers (Art. 7 OPAS) et les produits LiMA sont factur\u00e9s directement \u00e0 l\u2019assurance.", 25, y); y += 4;
      doc.text("Participation l\u00e9gale pour les patients de 65 ans et plus : CHF 15.35/jour.", 25, y); y += 5;
      doc.setFont('helvetica','bold'); doc.setTextColor(30,58,95);
      doc.text('B. Prestations Priv\u00e9es', 20, y); y += 4;
      doc.setFont('helvetica','normal'); doc.setTextColor(71,85,105);
      ['Aide-m\u00e9nag\u00e8re : CHF 37.90/h','Accompagnement : CHF 45.00/h','Transport : CHF 1.30/km'].forEach(t => { doc.text(t, 25, y); y += 4; });
      y += 4;

      y = addSection('6', 'R\u00e9siliation et Litiges', y);
      doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(71,85,105);
      doc.text("Pr\u00e9avis de 15 jours ouvrables par \u00e9crit. Fin automatique en cas de d\u00e9c\u00e8s ou d\u2019institutionnalisation", 20, y); y += 4;
      doc.text("permanente. Solution amiable privil\u00e9gi\u00e9e en cas de litige. Droit applicable : droit suisse.", 20, y);
      y += 8;

      y = addSignatures(y, `Patient : ${patient.firstName} ${patient.lastName}`, 'Pour SA24 S\u00e0rl \u2014 Le Directeur');
      doc.setFontSize(6); doc.setFont('helvetica','italic'); doc.setTextColor(148,163,184);
      doc.text(`Fait \u00e0 Sonceboz, le ${format(new Date(), 'dd MMMM yyyy', { locale: fr })} \u2014 En deux exemplaires originaux`, 20, y + 4);
      doc.setFontSize(6); doc.setFont('helvetica','italic'); doc.setTextColor(148,163,184);
      doc.text('Soins & Accompagnement 24 S\u00e0rl \u2014 Contrat de collaboration soins', 20, h - 12);

    } else if (activeForm === 'CONTRAT_MENAGE') {
      addSA24Header(1, 1);
      doc.setFontSize(13); doc.setFont('helvetica', 'bold'); doc.setTextColor(30, 58, 95);
      doc.text('CONTRAT DE PRESTATION DE SERVICE', w / 2, y, { align: 'center' }); y += 7;
      doc.setFontSize(9); doc.setFont('helvetica', 'italic'); doc.setTextColor(100, 116, 139);
      doc.text('Services M\u00e9nagers \u00e0 Domicile', w / 2, y, { align: 'center' }); y += 10;

      y = addSection('1', 'Parties au contrat', y);
      doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(71,85,105);
      doc.text(`Prestataire : Soins & Accompagnement 24 S\u00e0rl, Rue de l'Envers 19, 2605 Sonceboz,`, 20, y); y += 4;
      doc.text(`repr\u00e9sent\u00e9e par son Directeur.`, 20, y); y += 4;
      doc.setFont('helvetica','bold'); doc.setTextColor(30,58,95);
      doc.text(`Client / Mandant : ${patient.firstName} ${patient.lastName}, ${patient.address || ''}`, 20, y); y += 6;

      y = addSection('2', 'Objet et Description des Prestations', y);
      const prestations = [
        ['Entretien des sols', 'Aspiration, balayage, lavage et brossage de tous les rev\u00eatements.'],
        ['Surfaces et poussi\u00e8re', "D\u00e9poussi\u00e9rage des meubles, \u00e9tag\u00e8res, bibelots et appareils \u00e9lectroniques."],
        ['Sanitaires', 'Nettoyage complet des salles de bain (baignoire, douche, lavabo, WC, miroirs).'],
        ['Cuisine', "Entretien des plans de travail, \u00e9viers et appareils m\u00e9nagers."],
        ['Linge & Literie', 'Changement des draps, lessive et repassage selon les modalit\u00e9s convenues.'],
        ['Courses', "Achat et rangement des produits alimentaires et m\u00e9nagers selon la liste fournie."],
        ['Gestion des d\u00e9chets', "Sortie des poubelles dans les conteneurs officiels pr\u00e9vus \u00e0 la fin de chaque passage."],
      ];
      prestations.forEach(([t, d]) => { doc.setFont('helvetica','bold'); doc.setTextColor(30,58,95); doc.text(t, 20, y); y += 4; doc.setFont('helvetica','normal'); doc.setTextColor(71,85,105); doc.text(d, 25, y); y += 5; });
      y += 2;

      y = addSection('3', 'Modalit\u00e9s Financi\u00e8res', y);
      doc.setFontSize(8);
      const finItems = [['Tarif horaire :','CHF 37.90 pour toutes les prestations.'],['Facturation :','Mensuelle d\u00e9taill\u00e9e, virement bancaire sous 30 jours.'],['R\u00e9vision tarifaire :',"Ajustement selon co\u00fbt de la vie, pr\u00e9avis 3 mois."]];
      finItems.forEach(([l, v]) => { doc.setFont('helvetica','bold'); doc.setTextColor(30,58,95); doc.text(l, 20, y); doc.setFont('helvetica','normal'); doc.setTextColor(71,85,105); doc.text(v, 65, y); y += 5; });
      y += 3;

      y = addSection('4', 'Mat\u00e9riel et Fournitures', y);
      doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(71,85,105);
      doc.text("Le client fournit le mat\u00e9riel (aspirateur, balais, chiffons) et les produits de nettoyage en bon", 20, y); y += 4;
      doc.text("\u00e9tat. Le client fournit les sacs poubelles officiels conformes aux r\u00e8gles communales. En cas", 20, y); y += 4;
      doc.text("d\u2019urgence, le prestataire peut fournir le mat\u00e9riel n\u00e9cessaire, factur\u00e9 en fin de mois.", 20, y);
      y += 6;

      y = addSection('5', 'Engagements et Responsabilit\u00e9s', y);
      doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(71,85,105);
      ['Le prestataire garantit un travail de qualit\u00e9, respectant hygi\u00e8ne, s\u00e9curit\u00e9 et confidentialit\u00e9.',
       'Signalement imm\u00e9diat en cas de dommage. RC professionnelle du prestataire.',
       'Le client traite le personnel avec respect et facilite l\u2019acc\u00e8s s\u00e9curis\u00e9 au domicile.'].forEach(t => { doc.text(`\u2014 ${t}`, 22, y); y += 4; });
      y += 4;

      y = addSection('6', 'R\u00e9siliation et Litiges', y);
      doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(71,85,105);
      doc.text("Pr\u00e9avis de 15 jours ouvrables par \u00e9crit. Fin automatique en cas de d\u00e9c\u00e8s, placement EMS ou", 20, y); y += 4;
      doc.text("d\u00e9m\u00e9nagement d\u00e9finitif. For juridique au domicile du client. Droit suisse applicable.", 20, y);
      y += 8;

      y = addSignatures(y, `Le Client : ${patient.firstName} ${patient.lastName}`, 'Pour SA24 S\u00e0rl \u2014 Le Directeur');
      doc.setFontSize(6); doc.setFont('helvetica','italic'); doc.setTextColor(148,163,184);
      doc.text(`Fait \u00e0 Sonceboz, le ${format(new Date(), 'dd MMMM yyyy', { locale: fr })} \u2014 En deux exemplaires originaux`, 20, y + 4);
      doc.setFontSize(6); doc.text('Soins & Accompagnement 24 S\u00e0rl \u2014 Contrat de prestation de service', 20, h - 12);

    } else {
      // Official forms — proper header with form number and institution info
      const formTitles: Record<string,string> = {
        ALLOC_AVS: "DEMANDE D\u2019ALLOCATION POUR IMPOTENT \u2014 AVS (form. 009.002)",
        MOYENS_AVS: "DEMANDE DE MOYENS AUXILIAIRES \u2014 AVS (form. 009.001)",
        CERTIF_MED: "CERTIFICAT M\u00c9DICAL \u2014 Aide et T\u00c2ches d\u2019Assistance au M\u00e9nage (Art. 17 Oi LPC)",
        ORD_INCONT: "ORDONNANCE M\u00c9DICALE \u2014 Produits d\u2019Incontinence",
        LIMA_INCONT: "FORMULAIRE LIMA \u2014 Produits d\u2019Incontinence (Bon de commande)",
        SUIVI_INCONT: "SUIVI & \u00c9VALUATION \u2014 Protection d\u2019Incontinence",
        DOSSIER_TRANSFERT: "DOSSIER DE TRANSFERT \u2014 Patient (Document confidentiel)",
        EVAL_MENAGE: "FORMULAIRE D\u2019\u00c9VALUATION \u2014 Aide au M\u00e9nage",
      };
      const refNumber = `SA24-${activeForm}-${format(new Date(), 'yyyyMMdd')}`;

      // Header with blue bar
      doc.setFillColor(30, 58, 95);
      doc.rect(0, 0, w, 8, 'F');
      doc.setFontSize(6); doc.setFont('helvetica', 'normal'); doc.setTextColor(255, 255, 255);
      doc.text(refNumber, 20, 5);

      addSA24Header(1, 1);

      doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(30, 58, 95);
      const lines = doc.splitTextToSize(formTitles[activeForm] || activeForm, w - 40);
      doc.text(lines, w / 2, 30, { align: 'center' }); const titleH = lines.length * 5;

      doc.setFontSize(7); doc.setFont('helvetica', 'normal'); doc.setTextColor(100, 116, 139);
      doc.text(`R\u00e9f. : ${refNumber}`, 20, 30 + titleH + 6);
      doc.text(`Date : ${format(new Date(), 'dd.MM.yyyy', { locale: fr })}`, 120, 30 + titleH + 6);
      doc.text(`Lieu : Sonceboz, Suisse`, 20, 30 + titleH + 12);

      y = 30 + titleH + 20;

      // Patient info in a bordered box
      doc.setDrawColor(30, 58, 95); doc.setLineWidth(0.6);
      doc.rect(20, y, w - 40, 22);
      doc.setFillColor(241, 245, 249); doc.rect(20, y, w - 40, 6, 'F');
      doc.setFontSize(6); doc.setFont('helvetica', 'bold'); doc.setTextColor(30, 58, 95);
      doc.text('B\u00c9N\u00c9FICIAIRE / PATIENT', 23, y + 4.5);
      doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(30, 58, 95);
      doc.text(`${patient.firstName} ${patient.lastName}`, 23, y + 11);
      doc.setFont('helvetica', 'normal'); doc.setTextColor(71, 85, 105);
      if (patient.address) { doc.text(patient.address, 23, y + 16); }
      doc.setFontSize(6);
      if (patient.dob) { doc.text(`N\u00e9(e) le ${patient.dob}`, 130, y + 11); }
      if (patient.avs) { doc.text(`AVS : ${patient.avs}`, 130, y + 16); }
      y += 30;

      // Body — professional template structure
      doc.setFontSize(7); doc.setFont('helvetica', 'normal'); doc.setTextColor(71, 85, 105);
      const bodyTexts: Record<string, string[]> = {
        ALLOC_AVS: [
          "Formulaire officiel de demande d\u2019allocation pour impotent aupr\u00e8s de l\u2019Assurance-Vieillesse et Survivants (AVS).",
          "Ce document doit \u00eatre accompagn\u00e9 d\u2019un rapport m\u00e9dical d\u00e9taill\u00e9 attestant de l\u2019impotence du b\u00e9n\u00e9ficiaire.",
          "Les sections suivantes doivent \u00eatre compl\u00e9t\u00e9es :",
          "\u2022 Renseignements personnels (AVS, \u00e9tat civil, caisse de compensation)",
          "\u2022 Donn\u00e9es sur l\u2019atteinte \u00e0 la sant\u00e9 (origine, m\u00e9decin traitant)",
          "\u2022 Actes ordinaires de la vie (AOV) avec descriptions d\u00e9taill\u00e9es",
          "\u2022 Surveillance et alitement",
          "\u2022 Soins m\u00e9dicaux permanents",
          "Les informations fournies doivent \u00eatre compl\u00e8tes et conformes \u00e0 la v\u00e9rit\u00e9 (art. 8 LPGA)."
        ],
        MOYENS_AVS: [
          "Demande de prise en charge de moyens auxiliaires aupr\u00e8s de l\u2019AVS/AI (form. 009.001).",
          "Annexes requises : pi\u00e8ces d\u2019identit\u00e9, certificats m\u00e9dicaux, devis d\u00e9taill\u00e9s et factures.",
          "La demande doit \u00eatre accompagn\u00e9e d\u2019une prescription m\u00e9dicale r\u00e9cente."
        ],
        CERTIF_MED: [
          "Certificat m\u00e9dical pour l\u2019aide et les t\u00e2ches d\u2019assistance au m\u00e9nage (Art. 17 Oi LPC).",
          "P\u00e9riode de validit\u00e9 et volume d\u2019aide requis exprim\u00e9s en heures/mois.",
          "Destinataire : Caisse de compensation du canton de Berne, Division prestations."
        ],
        ORD_INCONT: [
          "Ordonnance m\u00e9dicale pour la fourniture de produits d\u2019incontinence.",
          "Type d\u2019incontinence : moyenne (15.01.01), s\u00e9v\u00e8re (15.01.02) ou totale (15.01.03).",
          "Justification m\u00e9dicale et p\u00e9riode de validit\u00e9 requises."
        ],
        LIMA_INCONT: [
          "Bon de commande pour les produits d\u2019incontinence selon la Liste des Moyens et Appareils (LiMA).",
          "Produits prescrits avec codes LiMA, d\u00e9signations et quantit\u00e9s mensuelles.",
          "N\u00b0 de d\u00e9cision AI requis si applicable."
        ],
        SUIVI_INCONT: [
          "Document de suivi et d\u2019\u00e9valuation de la protection d\u2019incontinence.",
          "Comprend l\u2019\u00e9tat cutan\u00e9, la fr\u00e9quence des fuites et les recommandations.",
          "Outil d\u2019am\u00e9lioration continue de la qualit\u00e9 des soins."
        ],
        DOSSIER_TRANSFERT: [
          "Document confidentiel de transfert patient entre \u00e9tablissements ou prestataires.",
          "Contient les coordonn\u00e9es du patient, le motif du transfert et les documents joints.",
          "Doit \u00eatre accompagn\u00e9 du dossier de soins et des ordonnances en cours."
        ],
        EVAL_MENAGE: [
          "Formulaire d\u2019\u00e9valuation pour la mise en place d\u2019une aide au m\u00e9nage.",
          "R\u00e9partition des t\u00e2ches entre le client (C), l\u2019entourage (E) et le prestataire (SA24).",
          "T\u00e2ches occasionnelles et propositions d\u2019am\u00e9lioration incluses."
        ]
      };
      const texts = bodyTexts[activeForm] || ["Document officiel g\u00e9n\u00e9r\u00e9 par Soins & Accompagnement 24 S\u00e0rl."];
      texts.forEach((txt, i) => {
        doc.setFontSize(7);
        if (i === 0) { doc.setFont('helvetica', 'bold'); doc.setTextColor(30, 58, 95); }
        else { doc.setFont('helvetica', 'normal'); doc.setTextColor(71, 85, 105); }
        doc.text(txt, 22, y); y += (i === 0 ? 6 : 5);
      });
      y += 6;

      // Form fields (generic placeholder structure)
      doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(30, 58, 95);
      doc.text('Champs \u00e0 compl\u00e9ter :', 20, y); y += 6;
      doc.setDrawColor(200, 210, 220); doc.setLineWidth(0.3);
      const fields = [
        ['M\u00e9decin traitant :', ''],
        ['Assurance maladie / Caisse :', ''],
        ['N\u00b0 carte d\u2019assurance :', ''],
        ['P\u00e9riode de validit\u00e9 :', `Du ________  Au ________`],
        ['Observations compl\u00e9mentaires :', ''],
      ];
      fields.forEach(([l, v]) => {
        doc.setFontSize(7); doc.setFont('helvetica', 'bold'); doc.setTextColor(30, 58, 95);
        doc.text(l, 22, y);
        if (v) { doc.setFont('helvetica', 'normal'); doc.setTextColor(148, 163, 184); doc.text(v, 80, y); }
        doc.line(22, y + 3, w - 22, y + 3);
        y += 9;
      });
      y += 4;

      y = addSignatures(y, 'Patient / Repr\u00e9sentant l\u00e9gal', 'M\u00e9decin traitant / Professionnel de sant\u00e9');

      // Confidentiality notice
      doc.setFontSize(5.5); doc.setFont('helvetica', 'italic'); doc.setTextColor(148, 163, 184);
      const confLines = doc.splitTextToSize(
        'CONFIDENTIEL — Document contenant des donn\u00e9es personnelles et m\u00e9dicales prot\u00e9g\u00e9es par la LPD (RS 235.1). Toute reproduction ou diffusion non autoris\u00e9e est strictement interdite.',
        w - 40
      );
      doc.text(confLines, 20, y + 4);

      // Footer
      doc.setFontSize(6); doc.setFont('helvetica', 'normal'); doc.setTextColor(148, 163, 184);
      doc.text(`R\u00e9f. : ${refNumber}  |  G\u00e9n\u00e9r\u00e9 le ${format(new Date(), 'dd.MM.yyyy \u00e0 HH:mm', { locale: fr })}  |  Soins & Accompagnement 24 S\u00e0rl`, 20, h - 14);
      doc.text('Rue de l\'Envers 19, 2605 Sonceboz  |  +41 79 952 41 22  |  infos@sa24.ch', 20, h - 9);
    }

    doc.save(`SA24_${activeForm}_${p.name?.replace(/\s+/g,'_') || 'patient'}.pdf`);
  };
  const PatientBox = ({ p }: { p: any }) => (
    <div className="contrat-patient-box">
      <strong>{p.name}</strong><br/>{p.address || ''}<br/>
      Né(e) le {p.dob || '—'} · AVS {p.avs || '—'}<br/>
      {p.phone ? 'Tél: ' + p.phone : ''}{p.email ? ' · ' + p.email : ''}
    </div>
  );

  /* ── CONTRAT SOINS ─────────────────── */
  function renderContratSoins() {
    const p = selectedPatient;
    return (<div className="contrat-form"><div className="contrat-form-header"><Stethoscope size={20} /> Contrat de Collaboration — Soins et Accompagnement à Domicile</div><div className="contrat-form-body">
      <Section title="1. Parties au contrat">
        <p>Le présent contrat est conclu entre <strong>Soins & Accompagnement 24 Sàrl</strong>, Rue de l'Envers 19, 2605 Sonceboz, représentée par son Directeur, ci-après dénommée <strong>&laquo;&nbsp;le Prestataire&nbsp;&raquo;</strong>,</p>
        <p>et la personne ci-dessous, ci-après dénommée <strong>&laquo;&nbsp;le Patient&nbsp;&raquo;</strong>&nbsp;:</p>
        <PatientBox p={p} />
      </Section>
      <Section title="2. Objet et Prestations de Services">
        <p>Le Prestataire s'engage à fournir les prestations suivantes dans le cadre des soins et de l'accompagnement à domicile, conformément aux prescriptions médicales en vigueur&nbsp;:</p>
        <ul>
          <li><strong>Soins Médicaux</strong> — Actes infirmiers conformes aux besoins spécifiques du patient et aux ordonnances médicales (OPAS Art.&nbsp;7).</li>
          <li><strong>Suivi Dynamique</strong> — Réévaluation constante des besoins en fonction de l'évolution de l'état de santé, avec transmission des informations au médecin traitant.</li>
          <li><strong>Accompagnement Quotidien</strong> — Soutien dans les activités de la vie quotidienne (AVQ) afin de favoriser et préserver l'autonomie du patient.</li>
          <li><strong>Coordination du Réseau</strong> — Mobilisation et coordination des partenaires (médecins, famille, spécialistes) pour garantir la sécurité et la qualité de vie.</li>
          <li><strong>Continuité des Soins</strong> — Transfert rigoureux du dossier de soins en cas d'hospitalisation, de visite médicale ou de placement définitif.</li>
        </ul>
      </Section>
      <Section title="3. Protection des Données et Confidentialité (LPD)">
        <p>Le Prestataire respecte strictement la Loi fédérale sur la protection des données (LPD, RS&nbsp;235.1). Toutes les données médicales et personnelles sont traitées de manière confidentielle conformément aux normes en vigueur. Le Patient accepte que ses données soient partagées exclusivement entre les professionnels de santé impliqués dans l'exécution du présent contrat.</p>
      </Section>
      <Section title="4. Engagements du Patient">
        <ul>
          <li><strong>Respect Mutuel</strong> — Traiter le personnel soignant et d'accompagnement avec dignité, courtoisie et respect en tout temps.</li>
          <li><strong>Participation Active</strong> — S'impliquer dans la planification des soins, respecter les consignes médicales et honorer les rendez-vous convenus.</li>
          <li><strong>Transparence</strong> — Fournir des informations précises et complètes sur son état de santé et signaler immédiatement tout changement significatif.</li>
          <li><strong>Obligations Financières</strong> — S'acquitter des factures et des participations à sa charge dans les délais convenus (30 jours dès réception).</li>
        </ul>
      </Section>
      <Section title="5. Dispositions Financières">
        <p><strong>A. Tiers Payant (Assurance Maladie)</strong> — Les soins infirmiers (Art.&nbsp;7 OPAS) et les produits LiMA sont facturés directement à l'assurance maladie du Patient. Une participation légale de CHF&nbsp;15.35 par jour de traitement peut être due par les patients de 65 ans et plus.</p>
        <p><strong>B. Prestations Privées (à la charge du Patient)</strong> — Aide-ménagère&nbsp;: CHF&nbsp;37.90/h · Accompagnement spécifique&nbsp;: CHF&nbsp;45.00/h · Transport médicalisé&nbsp;: CHF&nbsp;1.30/km.</p>
        <p><strong>C. Options de Facturation</strong> — Envoi électronique&nbsp;: gratuit. Envoi postal&nbsp;: CHF&nbsp;1.50 de frais de gestion.</p>
      </Section>
      <Section title="6. Résiliation et Litiges">
        <p>Chaque partie peut résilier le présent contrat par écrit moyennant un préavis de 15 jours ouvrables. En cas de manquement grave, la résiliation peut être immédiate. Le contrat prend fin automatiquement en cas de décès ou d'institutionnalisation permanente du Patient. En cas de litige, une solution amiable est privilégiée. À défaut, les autorités compétentes peuvent être saisies. Le droit suisse est applicable.</p>
      </Section>
      <Signatures p={p} provider="SA24 Sàrl — Le Directeur" />
    </div></div>);
  }

  /* ── CONTRAT MÉNAGE ────────────────── */
  function renderContratMenage() {
    const p = selectedPatient;
    return (<div className="contrat-form"><div className="contrat-form-header"><Home size={20} /> Contrat de Prestation — Services Ménagers à Domicile</div><div className="contrat-form-body">
      <Section title="1. Parties"><p>Prestataire: <strong>Soins & Accompagnement 24 Sàrl</strong>, Rue de l'Envers 19, 2605 Sonceboz.</p><div className="contrat-patient-box"><strong>Client: {p.name}</strong><br/>{p.address || ''}<br/>Né(e) le {p.dob || '—'} · AVS {p.avs || '—'}</div></Section>
      <Section title="2. Prestations"><ul><li><strong>Entretien des sols</strong> — Aspiration, balayage, lavage</li><li><strong>Surfaces et poussière</strong> — Meubles, étagères, bibelots, électronique</li><li><strong>Sanitaires</strong> — Baignoire, douche, lavabo, WC, miroirs</li><li><strong>Cuisine</strong> — Plans de travail, éviers, appareils ménagers</li><li><strong>Linge & Literie</strong> — Changement draps, lessive, repassage</li><li><strong>Courses</strong> — Achat et rangement selon liste</li><li><strong>Gestion des déchets</strong> — Poubelles dans conteneurs officiels</li><li><strong>Sécurité</strong> — Nettoyage cadres fenêtres limité aux parties accessibles sans danger</li></ul></Section>
      <Section title="3. Modalités Financières"><p><strong>Tarif horaire:</strong> CHF 37.90 pour toutes les prestations.</p><p><strong>Facturation:</strong> Mensuelle détaillée, virement bancaire sous 30 jours.</p><p><strong>Révision tarifaire:</strong> Ajustement selon coût de la vie, préavis 3 mois.</p><p><strong>Horaires:</strong> Lundi-vendredi, 9h-17h, selon planning convenu.</p><p><strong>Courses:</strong> Client fournit liste et fonds la veille de l'intervention.</p></Section>
      <Section title="4. Matériel et Fournitures"><p>Le client fournit le matériel (aspirateur, balais, chiffons) et les produits de nettoyage en bon état. Sacs poubelles officiels conformes aux règles communales. En cas d'urgence, le prestataire peut fournir le matériel, facturé en fin de mois.</p></Section>
      <Section title="5. Engagements et Responsabilités"><ul><li>Le prestataire garantit un travail de qualité, respectant hygiène, sécurité et confidentialité.</li><li>Signalement immédiat en cas de dommage.</li><li>RC professionnelle du prestataire. Le client doit posséder une assurance habitation couvrant les tiers.</li><li>Le client traite le personnel avec respect et facilite l'accès sécurisé au domicile.</li></ul></Section>
      <Section title="6. Résiliation"><p>Préavis de 15 jours ouvrables par écrit. Fin automatique en cas de décès, placement EMS ou déménagement définitif. Droit suisse, for juridique au domicile du client.</p></Section>
      <Signatures p={p} provider="SA24 Sàrl — Le Directeur" />
    </div></div>);
  }

  /* ── ÉVALUATION MÉNAGE ─────────────── */
  function renderEvalMenage() {
    const p = selectedPatient;
    return (<div className="contrat-form"><div className="contrat-form-header"><ClipboardList size={20} /> Formulaire d'Évaluation — Aide au Ménage</div><div className="contrat-form-body">
      <Section title="1. Informations Générales">
        <div className="eval-info-grid">
          <Field label="Patient"><strong>{p.name}</strong></Field>
          <Field label="Adresse"><span>{p.address || '—'}</span></Field>
          <Field label="Téléphone"><span>{p.phone || '—'}</span></Field>
          <Field label="Localité"><span>{p.city || '—'}</span></Field>
          <Field label="Durée prestation (h/sem)"><input type="text" value={evalHeures} onChange={e => setEvalHeures(e.target.value)} className="eval-input-sm" /></Field>
          <Field label="Durée intervention (h)"><input type="text" value={evalDuree} onChange={e => setEvalDuree(e.target.value)} className="eval-input-sm" /></Field>
          <Field label="Fréquence (fois/sem)"><input type="text" value={evalFreq} onChange={e => setEvalFreq(e.target.value)} className="eval-input-sm" /></Field>
          <Field label="Remboursement assurance"><span>OUI</span></Field>
          <Field label="Prestations Complémentaires"><span>OUI</span></Field>
          <Field label="Matériel disponible"><span>Aspirateur, Produits de nettoyage</span></Field>
        </div>
      </Section>
      <Section title="2. Répartition des Tâches (C=Client, E=Entourage, SA24)">
        {TACHES_MENAGE.map(cat => (
          <div key={cat.cat} className="eval-cat-block"><h5>{cat.cat}</h5><div className="eval-tasks-row">
            {cat.items.map(item => { const key = cat.cat+'|'+item; return (<div key={key} className="eval-task-item"><span>{item}</span><select value={evalValues[key]||'C'} onChange={e=>setEvalValues({...evalValues,[key]:e.target.value})}><option value="C">C</option><option value="E">E</option><option value="SA24">SA24</option></select></div>); })}
          </div></div>
        ))}
      </Section>
      <Section title="3. Tâches Occasionnelles (1-2× par an)"><div className="eval-occas-grid">{TACHES_OCCASIONNELLES.map(item=>(<label key={item} className="eval-checkbox"><input type="checkbox" checked={evalOccasionnelles[item]||false} onChange={e=>setEvalOccasionnelles({...evalOccasionnelles,[item]:e.target.checked})}/> {item}</label>))}</div></Section>
      <Section title="4. Propositions"><textarea value={evalPropositions} onChange={e=>setEvalPropositions(e.target.value)} placeholder="Ex: Multiples opérations, difficultés pour les tâches ménagères répétitives..." rows={3}/></Section>
      <Section title="5. Signatures et Validation"><div className="eval-sig-grid">
        <Field label="Évaluation faite le"><input type="date" value={evalDate} onChange={e=>setEvalDate(e.target.value)} className="eval-input-sm"/></Field>
        <Field label="Par (évaluateur)"><input type="text" value={evalEvaluateur} onChange={e=>setEvalEvaluateur(e.target.value)} className="eval-input-sm"/></Field>
        <Field label="Prochaine évaluation"><input type="date" className="eval-input-sm"/></Field>
      </div></Section>
      <Signatures p={p} provider={`${evalEvaluateur} — Directeur (Signature électronique)`} />
    </div></div>);
  }

  /* ── ALLOCATION IMPOTENCE AVS ──────── */
  function renderAllocAVS() {
    const p = selectedPatient;
    return (<div className="contrat-form"><div className="contrat-form-header"><ShieldCheck size={20} /> Demande d'Allocation pour Impotent — AVS (form. 009.002)</div><div className="contrat-form-body">
      <Section title="1. Renseignements Personnels">
        <PatientBox p={p} />
        <div className="eval-info-grid" style={{marginTop:12}}>
          <Field label="État civil"><input type="text" className="eval-input-sm" style={{width:'100%'}} /></Field>
          <Field label="N° AVS (13 chiffres)"><strong>{p.avs || '—'}</strong></Field>
        </div>
        <div className="eval-info-grid" style={{marginTop:8}}>
          <Field label="Curatelle"><label className="eval-checkbox"><input type="checkbox" checked={avsCuratelle} onChange={e=>setAvsCuratelle(e.target.checked)}/> Oui</label></Field>
          <Field label="Citoyenneté"><span>Suisse</span></Field>
          <Field label="Caisse de compensation"><input type="text" className="eval-input-sm" style={{width:'100%'}} placeholder="ex: Caisse de compensation du canton de Berne" /></Field>
          <Field label="Caisse-maladie"><input type="text" value={avsCaisse} onChange={e=>setAvsCaisse(e.target.value)} className="eval-input-sm" style={{width:'100%'}} placeholder="ex: Groupe Mutuel" /></Field>
          <Field label="Prestations complémentaires"><label className="eval-checkbox"><input type="checkbox" checked={avsPC} onChange={e=>setAvsPC(e.target.checked)}/> Oui</label></Field>
        </div>
      </Section>
      <Section title="2. Données sur l'atteinte à la santé">
        <Field label="Depuis quand l'atteinte existe-t-elle ? (mois/année)"><input type="text" className="eval-input-sm" style={{width:'100%'}} placeholder="ex: Juin 2024" /></Field>
        <div className="eval-occas-grid" style={{marginTop:8}}>
          {['Accident', 'Autre origine', 'Maladie'].map(o=>(<label key={o} className="eval-checkbox"><input type="radio" name="origine" value={o}/> {o}</label>))}
        </div>
        <Field label="Médecin traitant"><input type="text" className="eval-input-sm" style={{width:'100%'}} placeholder="Nom, adresse, spécialité" /></Field>
      </Section>
      <Section title="3. Actes Ordinaires de la Vie (AOV)">
        {ACTES_AVS.map(acte => {
          const v = avsActes[acte.id] || { oui: false, desc: '', depuis: '', freq: '' };
          return (<div key={acte.id} className="eval-cat-block">
            <label className="eval-checkbox" style={{marginBottom:4}}><input type="checkbox" checked={v.oui} onChange={e=>setAvsActes({...avsActes,[acte.id]:{...v,oui:e.target.checked}})}/> <strong>{acte.label}</strong></label>
            {v.oui && <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:6,marginLeft:24,marginBottom:8}}>
              <Field label="Description"><input type="text" value={v.desc} onChange={e=>setAvsActes({...avsActes,[acte.id]:{...v,desc:e.target.value}})} className="eval-input-sm" style={{width:'100%'}}/></Field>
              <Field label="Depuis (mois/année)"><input type="text" value={v.depuis} onChange={e=>setAvsActes({...avsActes,[acte.id]:{...v,depuis:e.target.value}})} className="eval-input-sm" style={{width:'100%'}}/></Field>
              <Field label="Fréquence"><input type="text" value={v.freq} onChange={e=>setAvsActes({...avsActes,[acte.id]:{...v,freq:e.target.value}})} className="eval-input-sm" style={{width:'100%'}} placeholder="ex: 2x/jour"/></Field>
            </div>}
          </div>);
        })}
      </Section>
      <Section title="4. Surveillance et Alitement">
        <div className="eval-info-grid">
          <Field label="Peut rester seul 1-2h le jour ?">
            <select value={avsSurveillance.seul} onChange={e=>setAvsSurveillance({...avsSurveillance,seul:e.target.value})} className="eval-input-sm" style={{width:'100%'}}><option value="non">Non</option><option value="oui">Oui</option></select>
          </Field>
          <Field label="Surveillance de jour"><label className="eval-checkbox"><input type="checkbox" checked={avsSurveillance.jour} onChange={e=>setAvsSurveillance({...avsSurveillance,jour:e.target.checked})}/> Oui</label></Field>
          <Field label="Surveillance de nuit"><label className="eval-checkbox"><input type="checkbox" checked={avsSurveillance.nuit} onChange={e=>setAvsSurveillance({...avsSurveillance,nuit:e.target.checked})}/> Oui</label></Field>
          <Field label="Motif si non"><input type="text" value={avsSurveillance.motif} onChange={e=>setAvsSurveillance({...avsSurveillance,motif:e.target.value})} className="eval-input-sm" style={{width:'100%'}}/></Field>
          <Field label="Qui surveille ?"><input type="text" value={avsSurveillance.qui} onChange={e=>setAvsSurveillance({...avsSurveillance,qui:e.target.value})} className="eval-input-sm" style={{width:'100%'}} placeholder="ex: Amie et Spitex"/></Field>
        </div>
      </Section>
      <Section title="5. Soins médicaux permanents"><Field label="Besoins de soins permanents ? (médicaments quotidiens, pansements, etc.)"><input type="text" className="eval-input-sm" style={{width:'100%'}} placeholder="Décrire les soins nécessaires"/></Field></Section>
      <div className="contrat-section"><p style={{fontSize:'0.75rem',color:'var(--cf-text-muted)'}}>Formulaire officiel AVS 009.002 — Version 01/24. Par l'envoi, la personne atteste avoir fourni des informations complètes et conformes à la vérité.</p></div>
      <Signatures p={p} provider="SA24 Sàrl — Le Directeur" />
    </div></div>);
  }

  /* ── MOYENS AUXILIAIRES AVS ────────── */
  function renderMoyensAVS() {
    const p = selectedPatient;
    const types = ['Appareil(s) auditif(s)', 'Fauteuil roulant', 'Chaussures orthopédiques', 'Perruque', 'Lunettes/loupes', 'Appareil orthophonique', 'Épithèse faciale'];
    return (<div className="contrat-form"><div className="contrat-form-header"><HelpCircle size={20} /> Demande de Moyens Auxiliaires — AVS (form. 009.001)</div><div className="contrat-form-body">
      <Section title="1. Demande"><Field label="Type de moyen auxiliaire"><select value={moyenType} onChange={e=>setMoyenType(e.target.value)} className="eval-input-sm" style={{width:'100%'}}><option value="">Sélectionner...</option>{types.map(t=><option key={t} value={t}>{t}</option>)}</select></Field></Section>
      <Section title="2. Renseignements Personnels"><PatientBox p={p} /><div className="eval-info-grid" style={{marginTop:12}}>
        <Field label="N° AVS"><strong>{p.avs || '—'}</strong></Field>
        <Field label="État civil"><input type="text" className="eval-input-sm" style={{width:'100%'}} /></Field>
        <Field label="Curatelle"><label className="eval-checkbox"><input type="checkbox"/> Oui</label></Field>
        <Field label="Prestations complémentaires"><label className="eval-checkbox"><input type="checkbox"/> Oui</label></Field>
        <Field label="Caisse-maladie"><input type="text" className="eval-input-sm" style={{width:'100%'}} /></Field>
      </div></Section>
      <Section title="3. Origine de l'atteinte"><div className="eval-occas-grid">{['Accident','Autre origine','Maladie'].map(o=>(<label key={o} className="eval-checkbox"><input type="radio" name="moyen-origine" value={o}/> {o}</label>))}</div></Section>
      <Section title="4. Prescription médicale">
        <Field label="Prescrit par un médecin spécialiste ?"><label className="eval-checkbox"><input type="checkbox"/> Oui</label></Field>
        <Field label="Nom et adresse du médecin"><input type="text" className="eval-input-sm" style={{width:'100%'}} /></Field>
      </Section>
      <Section title="5. Fournisseur du moyen auxiliaire">
        <Field label="Société / adresse"><input type="text" value={moyenFournisseur} onChange={e=>setMoyenFournisseur(e.target.value)} className="eval-input-sm" style={{width:'100%'}} placeholder="Nom, adresse, téléphone"/></Field>
      </Section>
      <Section title="6. Versement"><Field label="Compte bancaire IBAN"><input type="text" className="eval-input-sm" style={{width:'100%'}} placeholder="CH..."/></Field></Section>
      <div className="contrat-section"><p style={{fontSize:'0.75rem',color:'var(--cf-text-muted)'}}>Formulaire officiel AVS 009.001 — Version 01/24. Annexes requises: pièces d'identité, certificats médicaux, devis, factures.</p></div>
      <Signatures p={p} provider="SA24 Sàrl — Le Directeur" />
    </div></div>);
  }

  /* ── CERTIFICAT MÉDICAL AIDE MÉNAGE ── */
  function renderCertifMed() {
    const p = selectedPatient;
    return (<div className="contrat-form"><div className="contrat-form-header"><FileSignature size={20} /> Certificat Médical — Aide et Tâches d'Assistance au Ménage (Art. 17 Oi LPC)</div><div className="contrat-form-body">
      <Section title="1. Informations sur le bénéficiaire"><PatientBox p={p} /></Section>
      <Section title="2. Attestation médicale">
        <p>Le médecin soussigné atteste que l'aide et les tâches d'assistance au ménage sont nécessaires pour la personne susmentionnée, en raison de limitations de ses capacités physiques ou mentales liées à l'âge, l'invalidité, un accident ou une maladie.</p>
        <div className="eval-info-grid" style={{marginTop:12}}>
          <Field label="Période de prise en charge — Du"><input type="date" value={certifDateDebut} onChange={e=>setCertifDateDebut(e.target.value)} className="eval-input-sm"/></Field>
          <Field label="Au"><input type="date" className="eval-input-sm"/></Field>
          <Field label="Volume d'aide requis (heures/mois)"><input type="text" value={certifHeures} onChange={e=>setCertifHeures(e.target.value)} className="eval-input-sm"/></Field>
        </div>
        <Field label="Motifs détaillés de la nécessité de l'assistance"><textarea value={certifMotif} onChange={e=>setCertifMotif(e.target.value)} placeholder="Préciser pourquoi l'assuré est dans l'impossibilité totale ou partielle d'exercer ses activités domestiques..." rows={4}/></Field>
      </Section>
      <Section title="3. Validation par le médecin traitant">
        <div className="eval-info-grid">
          <Field label="Nom du médecin"><input type="text" className="eval-input-sm" style={{width:'100%'}}/></Field>
          <Field label="Téléphone"><input type="text" className="eval-input-sm" style={{width:'100%'}}/></Field>
        </div>
      </Section>
      <Section title="4. Informations administratives">
        <p style={{fontSize:'0.78rem'}}><strong>Destinataire:</strong> Caisse de compensation du canton de Berne, Division prestations, Chutzenstrasse 10, 3007 Berne.</p>
        <p style={{fontSize:'0.78rem'}}><strong>Conditions de remboursement:</strong> Les frais d'aide à domicile sont remboursables pour les bénéficiaires de prestations complémentaires (PC) lorsque les capacités de l'assuré ne lui permettent plus d'assumer seul ses tâches ménagères.</p>
      </Section>
      <Signatures p={p} provider="Médecin traitant — Timbre et signature" />
    </div></div>);
  }

  /* ── ORDONNANCE INCONTINENCE ───────── */
  function renderOrdonnanceIncont() {
    const p = selectedPatient;
    return (<div className="contrat-form"><div className="contrat-form-header"><Droplets size={20} /> Ordonnance Médicale — Produits d'Incontinence</div><div className="contrat-form-body">
      <Section title="Informations du Résident"><PatientBox p={p} /><div className="eval-info-grid" style={{marginTop:10}}>
        <Field label="Assurance maladie"><input type="text" className="eval-input-sm" style={{width:'100%'}} placeholder="ex: Helsana"/></Field>
        <Field label="N° carte d'assurance"><input type="text" className="eval-input-sm" style={{width:'100%'}}/></Field>
      </div></Section>
      <Section title="Médecin traitant"><Field label="Nom et téléphone"><input type="text" value={incontMedecin} onChange={e=>setIncontMedecin(e.target.value)} className="eval-input-sm" style={{width:'100%'}} placeholder="ex: Dr Angela Buzatu, 032 487 45 45"/></Field></Section>
      <Section title="Prescription">
        <Field label="Type d'incontinence">
          <div className="eval-occas-grid">{[
            {v:'moyenne',l:'Incontinence moyenne (15.01.01.00.1)'},
            {v:'severe',l:'Incontinence sévère (15.01.02.00.1)'},
            {v:'totale',l:'Incontinence totale (15.01.03.00.1)'}
          ].map(o=>(<label key={o.v} className="eval-checkbox"><input type="radio" name="incont" value={o.v} checked={incontType===o.v} onChange={()=>setIncontType(o.v)}/> {o.l}</label>))}</div>
        </Field>
        <div className="eval-info-grid" style={{marginTop:10}}>
          <Field label="Validité du"><input type="date" value={incontDebut} onChange={e=>setIncontDebut(e.target.value)} className="eval-input-sm"/></Field>
          <Field label="Au"><input type="date" value={incontFin} onChange={e=>setIncontFin(e.target.value)} className="eval-input-sm"/></Field>
        </div>
      </Section>
      <Section title="Justification médicale"><textarea value={incontJustif} onChange={e=>setIncontJustif(e.target.value)} placeholder="Ex: Incontinence totale, utilise 2-3 pants par jour, la nuit un pant très absorbant et alèse de lit..." rows={3}/></Section>
      <Signatures p={p} provider="Médecin — Signature et cachet" />
    </div></div>);
  }

  /* ── FORMULAIRE LIMA INCONTINENCE ──── */
  function renderLimaIncont() {
    const p = selectedPatient;
    const addLigne = () => setLimaProduits([...limaProduits, {code:'',desc:'',qte:'',freq:''}]);
    const updateLigne = (i:number,field:string,val:string) => {
      const n = [...limaProduits]; n[i] = {...n[i],[field]:val}; setLimaProduits(n);
    };
    return (<div className="contrat-form"><div className="contrat-form-header"><Scale size={20} /> Formulaire LIMA — Produits d'Incontinence (Bon de commande)</div><div className="contrat-form-body">
      <Section title="Identification du Patient"><PatientBox p={p} />
        <div className="eval-info-grid" style={{marginTop:10}}>
          <Field label="Assurance maladie"><input type="text" className="eval-input-sm" style={{width:'100%'}}/></Field>
          <Field label="N° carte d'assurance"><input type="text" className="eval-input-sm" style={{width:'100%'}}/></Field>
          <Field label="N° décision AI (si applicable)"><input type="text" className="eval-input-sm" style={{width:'100%'}}/></Field>
          <Field label="Validité — du"><input type="date" value={limaDebut} onChange={e=>setLimaDebut(e.target.value)} className="eval-input-sm"/></Field>
          <Field label="Validité — au"><input type="date" value={limaFin} onChange={e=>setLimaFin(e.target.value)} className="eval-input-sm"/></Field>
        </div>
      </Section>
      <Section title="Médecin prescripteur">
        <div className="eval-info-grid">
          <Field label="Nom du médecin"><input type="text" className="eval-input-sm" style={{width:'100%'}}/></Field>
          <Field label="N° RCC / GLN"><input type="text" className="eval-input-sm" style={{width:'100%'}}/></Field>
        </div>
      </Section>
      <Section title="Produits prescrits">
        <div style={{overflowX:'auto'}}>
          <table className="lima-table">
            <thead><tr><th style={{width:80}}>Code LIMA</th><th>Désignation du produit</th><th style={{width:70}}>Qté/mois</th><th style={{width:100}}>Fréquence</th><th style={{width:40}}></th></tr></thead>
            <tbody>
              {limaProduits.map((l,i)=>(
                <tr key={i}>
                  <td><input type="text" value={l.code} onChange={e=>updateLigne(i,'code',e.target.value)} className="eval-input-sm" style={{width:'100%'}} placeholder="15.01.01"/></td>
                  <td><input type="text" value={l.desc} onChange={e=>updateLigne(i,'desc',e.target.value)} className="eval-input-sm" style={{width:'100%'}} placeholder="ex: Pants absorbants Tena Flex Plus M"/></td>
                  <td><input type="text" value={l.qte} onChange={e=>updateLigne(i,'qte',e.target.value)} className="eval-input-sm" style={{width:'100%'}} placeholder="90"/></td>
                  <td><input type="text" value={l.freq} onChange={e=>updateLigne(i,'freq',e.target.value)} className="eval-input-sm" style={{width:'100%'}} placeholder="3x/jour"/></td>
                  <td><button className="cf-btn-circle" onClick={()=>setLimaProduits(limaProduits.filter((_,j)=>j!==i))} style={{width:28,height:28}}><X size={12}/></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="cf-btn cf-btn-secondary cf-btn-sm" onClick={addLigne} style={{marginTop:8}}><Plus size={14}/> Ajouter un produit</button>
      </Section>
      <Section title="Justification médicale"><textarea rows={3} placeholder="Description clinique justifiant la prescription des produits LIMA ci-dessus..."/></Section>
      <Signatures p={p} provider="Médecin prescripteur — Signature et cachet" />
    </div></div>);
  }

  /* ── SUIVI / ÉVALUATION INCONTINENCE ── */
  function renderSuiviIncont() {
    const p = selectedPatient;
    const s = suiviIncont; const u = (f:string,v:any)=>setSuiviIncont({...suiviIncont,[f]:v});
    return (<div className="contrat-form"><div className="contrat-form-header"><Droplets size={20} /> Suivi & Évaluation — Protection d'Incontinence</div><div className="contrat-form-body">
      <Section title="Identification"><PatientBox p={p} /></Section>
      <Section title="Évaluation">
        <div className="eval-info-grid">
          <Field label="Date de l'évaluation"><input type="date" value={s.date} onChange={e=>u('date',e.target.value)} className="eval-input-sm"/></Field>
          <Field label="Type d'incontinence">
            <select value={s.type} onChange={e=>u('type',e.target.value)} className="eval-input-sm" style={{width:'100%'}}>
              <option value="">Sélectionner...</option>
              <option value="urinaire">Incontinence urinaire</option>
              <option value="fecale">Incontinence fécale</option>
              <option value="mixte">Incontinence mixte (urinaire + fécale)</option>
            </select>
          </Field>
          <Field label="Protection actuelle"><input type="text" value={s.protection} onChange={e=>u('protection',e.target.value)} className="eval-input-sm" style={{width:'100%'}} placeholder="ex: Pants Tena Flex Plus M"/></Field>
          <Field label="Nombre de changes / jour"><input type="text" value={s.changes} onChange={e=>u('changes',e.target.value)} className="eval-input-sm" style={{width:'100%'}} placeholder="ex: 3"/></Field>
          <Field label="Fréquence des fuites"><input type="text" value={s.fuites} onChange={e=>u('fuites',e.target.value)} className="eval-input-sm" style={{width:'100%'}} placeholder="ex: Quotidiennes, nocturnes"/></Field>
          <Field label="État cutané"><input type="text" value={s.peau} onChange={e=>u('peau',e.target.value)} className="eval-input-sm" style={{width:'100%'}} placeholder="ex: Intact, rougeurs, mycoses"/></Field>
          <Field label="Niveau de satisfaction"><select value={s.satisfaction} onChange={e=>u('satisfaction',e.target.value)} className="eval-input-sm" style={{width:'100%'}}><option value="">—</option><option value="bonne">Bonne</option><option value="moyenne">Moyenne</option><option value="insuffisante">Insuffisante</option></select></Field>
        </div>
      </Section>
      <Section title="Observations / Remarques"><textarea value={s.remarques} onChange={e=>u('remarques',e.target.value)} rows={3} placeholder="Changements recommandés, ajustements, remarques du patient..."/></Section>
      <Section title="Recommandations">
        <div className="eval-occas-grid">
          {['Maintien de la protection actuelle','Changement de produit','Augmentation du nombre de changes','Ajout d\'une alèse de lit','Consultation spécialisée (urologue)','Soins de peau renforcés'].map(r=>(<label key={r} className="eval-checkbox"><input type="checkbox"/> {r}</label>))}
        </div>
      </Section>
      <Signatures p={p} provider="Infirmier(ère) référent(e) — Date et signature" />
    </div></div>);
  }

  /* ── DOSSIER DE TRANSFERT ──────────── */
  function renderDossierTransfert() {
    const p = selectedPatient;
    return (<div className="contrat-form"><div className="contrat-form-header"><ArrowRight size={20} /> Dossier de Transfert — Patient (Document confidentiel)</div><div className="contrat-form-body">
      <Section title="Coordonnées Patient"><PatientBox p={p} /></Section>
      <Section title="Motif du transfert"><textarea value={transfertMotif} onChange={e=>setTransfertMotif(e.target.value)} placeholder="Ex: Hospitalisation, changement de prestataire, admission en EMS..." rows={2}/></Section>
      <Section title="Établissement de destination">
        <div className="eval-info-grid">
          <Field label="Nom"><input type="text" value={transfertEtab.nom} onChange={e=>setTransfertEtab({...transfertEtab,nom:e.target.value})} className="eval-input-sm" style={{width:'100%'}}/></Field>
          <Field label="Service"><input type="text" value={transfertEtab.service} onChange={e=>setTransfertEtab({...transfertEtab,service:e.target.value})} className="eval-input-sm" style={{width:'100%'}}/></Field>
          <Field label="Adresse"><input type="text" value={transfertEtab.adresse} onChange={e=>setTransfertEtab({...transfertEtab,adresse:e.target.value})} className="eval-input-sm" style={{width:'100%'}}/></Field>
        </div>
      </Section>
      <Section title="Documents joints"><div className="eval-occas-grid">{['Ordonnance médicale','Liste des médicaments','Dossier de soins','Évaluation en cours','Rapport infirmier','Signes vitaux récents'].map(d=>(<label key={d} className="eval-checkbox"><input type="checkbox"/> {d}</label>))}</div></Section>
      <Signatures p={p} provider="SA24 — Référent / Établissement destinataire" />
    </div></div>);
  }

  /* ── HELPERS ───────────────────────── */
  function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return <div className="contrat-section"><h4>{title}</h4>{children}</div>;
  }
  function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return <div><label className="field-label">{label}</label><div className="field-value">{children}</div></div>;
  }
  function Signatures({ p, provider }: { p: any; provider: string }) {
    return (<div className="contrat-signatures">
      <div><strong>Patient: {p?.name || ''}</strong><br/>Né(e) le {p?.dob || ''} · AVS {p?.avs || ''}<br/><span className="sig-line">Date et signature</span></div>
      <div><strong>{provider}</strong><br/><span className="sig-line">Date et signature / cachet</span></div>
    </div>);
  }

  /* ── MAIN ──────────────────────────── */
  const content = (
    <div className="cf-contrats-page cf-hub-root">
      <header className="section-header-v7">
        <div className="cf-pills-nav">
          <button className={`cf-pill-btn ${activeView==='catalog'?'active':''}`} onClick={()=>setActiveView('catalog')}><FileText size={16}/> Contrats & Formulaires</button>
          <button className={`cf-pill-btn ${activeView==='history'?'active':''}`} onClick={()=>setActiveView('history')}><History size={16}/> Historique</button>
        </div>
      </header>
      <div className="contrats-hub-content">
        {activeView==='catalog'?(
          <div className="catalog-grid">
            <div className="catalog-left">
              <div className="search-section">
                <div className="search-bar-v4"><Search size={18}/><input type="text" placeholder="Rechercher un patient..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)}/></div>
                {searchQuery && filteredPatients.length>0 && (<div className="search-results-dropdown">{filteredPatients.map(p=>(<div key={p.id} className="search-res-item" onClick={()=>{setSelectedPatient(p);setSearchQuery('');}}><User size={14}/><span>{p.name}</span><span className="res-city">{p.city}</span></div>))}</div>)}
              </div>
              {selectedPatient?(
                <motion.div initial={{opacity:0}} animate={{opacity:1}} className="patient-selection-card">
                  <div className="sel-header"><div className="sel-info"><h3>{selectedPatient.name}</h3><p>{selectedPatient.address} · {selectedPatient.city} · AVS {selectedPatient.avs}</p></div><button className="cf-btn-circle" onClick={()=>{setSelectedPatient(null);setActiveForm(null);}}><X size={18}/></button></div>
                  <div className="doc-categories">
                    <div className="category-group"><h4>Contrats</h4>
                      <DocBtn form="CONTRAT_SOINS" icon={Stethoscope} label="Contrat de Soins" />
                      <DocBtn form="CONTRAT_MENAGE" icon={Home} label="Contrat Ménage" />
                    </div>
                    <div className="category-group"><h4>Évaluations</h4>
                      <DocBtn form="EVAL_MENAGE" icon={ClipboardList} label="Évaluation Ménage" />
                    </div>
                    <div className="category-group"><h4>Formulaires Officiels</h4>
                      <DocBtn form="ALLOC_AVS" icon={ShieldCheck} label="Allocation Impotence AVS (009.002)" />
                      <DocBtn form="MOYENS_AVS" icon={HelpCircle} label="Moyens Auxiliaires AVS (009.001)" />
                      <DocBtn form="CERTIF_MED" icon={FileSignature} label="Certificat Médical Aide Ménage (Art.17 Oi LPC)" />
                      <DocBtn form="ORD_INCONT" icon={Droplets} label="Ordonnance Incontinence" />
                      <DocBtn form="LIMA_INCONT" icon={Scale} label="Formulaire LIMA Incontinence" />
                      <DocBtn form="SUIVI_INCONT" icon={Heart} label="Suivi / Évaluation Incontinence" />
                      <DocBtn form="DOSSIER_TRANSFERT" icon={ArrowRight} label="Dossier de Transfert" />
                    </div>
                  </div>
                </motion.div>
              ):(<div className="no-selection-state"><Users size={48} strokeWidth={1}/><p>Sélectionnez un patient pour générer un document</p></div>)}
            </div>
            <div className="catalog-right">
              <AnimatePresence mode="wait">
                {activeForm&&selectedPatient?(
                  <motion.div key={activeForm} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="form-preview-card">
                    {activeForm==='CONTRAT_SOINS'&&renderContratSoins()}
                    {activeForm==='CONTRAT_MENAGE'&&renderContratMenage()}
                    {activeForm==='EVAL_MENAGE'&&renderEvalMenage()}
                    {activeForm==='ALLOC_AVS'&&renderAllocAVS()}
                    {activeForm==='MOYENS_AVS'&&renderMoyensAVS()}
                    {activeForm==='CERTIF_MED'&&renderCertifMed()}
                    {activeForm==='ORD_INCONT'&&renderOrdonnanceIncont()}
                    {activeForm==='LIMA_INCONT'&&renderLimaIncont()}
                    {activeForm==='SUIVI_INCONT'&&renderSuiviIncont()}
                    {activeForm==='DOSSIER_TRANSFERT'&&renderDossierTransfert()}
                    <div className="form-footer">
                      <button className="cf-btn cf-btn-secondary" onClick={()=>setActiveForm(null)}>Annuler</button>
                      <button className="cf-btn cf-btn-secondary" onClick={handleDownloadPDF}><Download size={16}/> Télécharger PDF</button>
                      <button className="cf-btn cf-btn-primary" onClick={()=>setShowPdfPreview(true)}><Printer size={16}/> Aperçu / Imprimer</button>
                    </div>
                  </motion.div>
                ):(<div className="form-placeholder"><FileText size={48} strokeWidth={1}/><p>{selectedPatient?'Choisissez un type de document':'Sélectionnez un patient puis un document'}</p></div>)}
              </AnimatePresence>
            </div>
          </div>
        ):(<div className="history-view"><div className="history-view-inner" style={{padding:40,textAlign:'center',color:'var(--cf-text-muted)'}}>Aucun document généré</div></div>)}
      </div>
      <AnimatePresence>{showPdfPreview&&activeForm&&selectedPatient&&(()=>{
        const refNumber = `SA24-${activeForm}-${format(new Date(), 'yyyyMMdd')}-${selectedPatient?.id || '001'}`;
        const formTitleMap: Record<string,string> = {
          CONTRAT_SOINS: 'CONTRAT DE COLLABORATION — Soins et Accompagnement à Domicile',
          CONTRAT_MENAGE: 'CONTRAT DE PRESTATION DE SERVICE — Services Ménagers',
          EVAL_MENAGE: "FORMULAIRE D'ÉVALUATION — Aide au Ménage",
          ALLOC_AVS: "DEMANDE D'ALLOCATION POUR IMPOTENT — AVS (form. 009.002)",
          MOYENS_AVS: 'DEMANDE DE MOYENS AUXILIAIRES — AVS (form. 009.001)',
          CERTIF_MED: "CERTIFICAT MÉDICAL — Aide et Tâches d'Assistance au Ménage (Art. 17 Oi LPC)",
          ORD_INCONT: 'ORDONNANCE MÉDICALE — Produits d\'Incontinence',
          LIMA_INCONT: 'FORMULAIRE LIMA — Produits d\'Incontinence (Bon de commande)',
          SUIVI_INCONT: 'SUIVI & ÉVALUATION — Protection d\'Incontinence',
          DOSSIER_TRANSFERT: 'DOSSIER DE TRANSFERT — Patient (Document confidentiel)',
        };
        const formTitle = formTitleMap[activeForm] || activeForm;
        return (<motion.div className="pdf-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setShowPdfPreview(false)}>
          <motion.div className="pdf-modal" initial={{scale:0.95}} animate={{scale:1}} exit={{scale:0.95}} onClick={e=>e.stopPropagation()}>
            <div className="pdf-modal-header">
              <div>
                <h3>Aperçu avant impression</h3>
                <span className="pdf-modal-subtitle">Format A4 — Document officiel</span>
              </div>
              <div style={{display:'flex',gap:8}}>
                <button className="cf-btn cf-btn-secondary" onClick={()=>setShowPdfPreview(false)}>Annuler</button>
                <button className="cf-btn cf-btn-secondary" onClick={()=>{handleDownloadPDF();setShowPdfPreview(false);}}><Download size={16}/> Télécharger PDF</button>
                <button className="cf-btn cf-btn-primary" onClick={handlePrint}><Printer size={16}/> Imprimer</button>
              </div>
            </div>
            <div className="pdf-modal-body">
              <div className="pdf-document" ref={printRef}>
                {/* ── Watermark ── */}
                <div className="pdf-watermark">SA24</div>

                {/* ── Official Header ── */}
                <div className="pdf-official-header">
                  <div className="pdf-official-logo">
                    <div className="pdf-logo-icon">SA24</div>
                    <div className="pdf-logo-text">
                      <strong>Soins & Accompagnement 24 Sàrl</strong>
                      <span>Soins infirmiers, aide et accompagnement à domicile</span>
                    </div>
                  </div>
                  <div className="pdf-official-contact">
                    <div>Rue de l'Envers 19, 2605 Sonceboz</div>
                    <div>Tél : +41 79 952 41 22</div>
                    <div>Email : infos@sa24.ch</div>
                    <div>IDE : www.soins-accompagnement24.ch</div>
                  </div>
                </div>

                {/* ── Separator ── */}
                <div className="pdf-header-separator"></div>

                {/* ── Document Meta ── */}
                <div className="pdf-meta-row">
                  <div className="pdf-meta-item">
                    <span className="pdf-meta-label">Référence</span>
                    <span className="pdf-meta-value">{refNumber}</span>
                  </div>
                  <div className="pdf-meta-item">
                    <span className="pdf-meta-label">Date</span>
                    <span className="pdf-meta-value">{format(new Date(), 'dd MMMM yyyy', { locale: fr })}</span>
                  </div>
                  <div className="pdf-meta-item">
                    <span className="pdf-meta-label">Lieu</span>
                    <span className="pdf-meta-value">Sonceboz, Suisse</span>
                  </div>
                  <div className="pdf-meta-item">
                    <span className="pdf-meta-label">Statut</span>
                    <span className="pdf-meta-value pdf-meta-draft">BROUILLON</span>
                  </div>
                </div>

                {/* ── Document Title ── */}
                <h2 className="pdf-doc-title">{formTitle}</h2>

                {/* ── Patient Block ── */}
                <div className="pdf-patient-block">
                  <div className="pdf-patient-block-header">Bénéficiaire / Patient</div>
                  <div className="pdf-patient-block-body">
                    <div className="pdf-patient-row">
                      <div className="pdf-patient-field">
                        <label>Nom complet</label>
                        <strong>{selectedPatient.name}</strong>
                      </div>
                      <div className="pdf-patient-field">
                        <label>N° AVS</label>
                        <strong>{selectedPatient.avs || '—'}</strong>
                      </div>
                    </div>
                    <div className="pdf-patient-row">
                      <div className="pdf-patient-field">
                        <label>Adresse</label>
                        <span>{selectedPatient.address || '—'}</span>
                      </div>
                      <div className="pdf-patient-field">
                        <label>Date de naissance</label>
                        <span>{selectedPatient.dob || '—'}</span>
                      </div>
                    </div>
                    {selectedPatient.phone && (
                      <div className="pdf-patient-row">
                        <div className="pdf-patient-field">
                          <label>Téléphone</label>
                          <span>{selectedPatient.phone}</span>
                        </div>
                        <div className="pdf-patient-field">
                          <label>Email</label>
                          <span>{selectedPatient.email || '—'}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* ── Content (rendered form) ── */}
                <div className="pdf-preview-content">
                  {activeForm==='CONTRAT_SOINS'&&<div className="pdf-rendered-form">{renderContratSoins()}</div>}
                  {activeForm==='CONTRAT_MENAGE'&&<div className="pdf-rendered-form">{renderContratMenage()}</div>}
                  {activeForm==='EVAL_MENAGE'&&<div className="pdf-rendered-form">{renderEvalMenage()}</div>}
                  {activeForm==='ALLOC_AVS'&&<div className="pdf-rendered-form">{renderAllocAVS()}</div>}
                  {activeForm==='MOYENS_AVS'&&<div className="pdf-rendered-form">{renderMoyensAVS()}</div>}
                  {activeForm==='CERTIF_MED'&&<div className="pdf-rendered-form">{renderCertifMed()}</div>}
                  {activeForm==='ORD_INCONT'&&<div className="pdf-rendered-form">{renderOrdonnanceIncont()}</div>}
                  {activeForm==='LIMA_INCONT'&&<div className="pdf-rendered-form">{renderLimaIncont()}</div>}
                  {activeForm==='SUIVI_INCONT'&&<div className="pdf-rendered-form">{renderSuiviIncont()}</div>}
                  {activeForm==='DOSSIER_TRANSFERT'&&<div className="pdf-rendered-form">{renderDossierTransfert()}</div>}
                </div>

                {/* ── Signatures Block ── */}
                <div className="pdf-signatures-official">
                  <div className="pdf-sig-block">
                    <div className="pdf-sig-line"></div>
                    <span className="pdf-sig-label">Date et signature du Patient / Représentant</span>
                    <span className="pdf-sig-name">{selectedPatient.name}</span>
                  </div>
                  <div className="pdf-sig-block">
                    <div className="pdf-sig-line"></div>
                    <span className="pdf-sig-label">Pour SA24 Sàrl — Le Directeur</span>
                    <span className="pdf-sig-name">Van Hieu Do, Infirmier</span>
                  </div>
                </div>

                {/* ── Confidentiality Notice ── */}
                <div className="pdf-confidentiality">
                  <strong>CONFIDENTIEL</strong> — Document contenant des données personnelles et médicales protégées par la Loi fédérale sur la protection des données (LPD, RS 235.1). Toute reproduction, diffusion ou utilisation non autorisée est strictement interdite.
                </div>

                {/* ── Official Footer ── */}
                <div className="pdf-official-footer">
                  <div className="pdf-footer-left">
                    <strong>Soins & Accompagnement 24 Sàrl</strong><br/>
                    Rue de l'Envers 19, 2605 Sonceboz · Suisse<br/>
                    IDE : CHE-123.456.789 · TVA : CHE-123.456.789 TVA
                  </div>
                  <div className="pdf-footer-right">
                    {refNumber}<br/>
                    Généré le {format(new Date(), 'dd.MM.yyyy à HH:mm', { locale: fr })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>);
      })()}</AnimatePresence>
    </div>
  );

  function DocBtn({ form, icon: Icon, label }: { form: string; icon: any; label: string }) {
    return <button className={`doc-btn ${activeForm===form?'active':''}`} onClick={()=>setActiveForm(form)}><Icon size={16}/> {label}</button>;
  }

  if (noLayout) return content;
  return <Layout title="" showBack>{content}</Layout>;
};

export default ContratsPatients;
