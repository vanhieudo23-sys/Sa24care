import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

/* ================================================================
   SA24 — Marque et coordonnees officielles
   ================================================================ */
const SA24 = {
  name: 'Soins & Accompagnement 24 Sarl',
  addr: "Rue de l'Envers 19, 2605 Sonceboz",
  tel: '+41 79 952 41 22',
  email: 'infos@sa24.ch',
  web: 'www.soins-accompagnement24.ch',
  dark: [30, 58, 95] as [number, number, number],
  tear: [13, 148, 136] as [number, number, number],
};

/* ================================================================
   HEADER & FOOTER officiels SA24 (sur chaque page)
   ================================================================ */
function addPageHeader(doc: jsPDF, page: number, total: number) {
  const w = doc.internal.pageSize.getWidth();
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, w, 25, 'F');
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text(SA24.name, 20, 11);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`${SA24.addr} | ${SA24.tel} | ${SA24.email}`, 20, 17);
  doc.text(`Page ${page} / ${total}`, w - 25, 11, { align: 'right' });
  doc.text(SA24.web, w - 25, 17, { align: 'right' });
  // separator line
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(20, 26, w - 20, 26);
}

function addEvalHeader(doc: jsPDF, page: number, total: number) {
  const w = doc.internal.pageSize.getWidth();
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text(SA24.name, 20, 11);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`${SA24.addr}`, 20, 16);
  doc.text(`Tel: ${SA24.tel} | Email: ${SA24.email}`, 20, 21);
  doc.text(SA24.web, w - 25, 11, { align: 'right' });
  doc.text(`Page ${page}/${total}`, w - 25, 16, { align: 'right' });
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(20, 26, w - 20, 26);
}

function addFooterNote(doc: jsPDF, text: string) {
  const h = doc.internal.pageSize.getHeight();
  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(148, 163, 184);
  doc.text(text, 20, h - 12);
}

/* ================================================================
   SIGNATURE BLOCK
   ================================================================ */
function addSignatureBlock(doc: jsPDF, y: number, leftLabel: string, rightLabel: string): number {
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(leftLabel, 25, y);
  doc.text(rightLabel, 115, y);
  y += 6;
  doc.setDrawColor(180, 188, 204);
  doc.setLineWidth(0.4);
  doc.line(25, y + 14, 85, y + 14);
  doc.line(115, y + 14, 175, y + 14);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(148, 163, 184);
  doc.text('Date et signature', 25, y + 19);
  doc.text('Date et signature', 115, y + 19);
  return y + 24;
}

/* ================================================================
   SECTION TITLE HELPER
   ================================================================ */
function sectionTitle(doc: jsPDF, y: number, num: string, title: string): number {
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text(`${num}. ${title}`, 20, y);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(20, y + 3, 190, y + 3);
  return y + 8;
}

/* ================================================================
   1. CONTRAT DE PRESTATION DE SERVICE — MENAGE (2 pages)
   ================================================================ */
export function buildContratMenage(
  doc: jsPDF,
  patient: { firstName: string; lastName: string; address: string; dob: string; avs: string },
) {
  const w = doc.internal.pageSize.getWidth();
  let y = 34;
  const totalPages = 2;

  // --- PAGE 1 ---
  addPageHeader(doc, 1, totalPages);

  // Title
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text('CONTRAT DE PRESTATION DE SERVICE', w / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Services Menagers a Domicile', w / 2, y, { align: 'center' });
  y += 12;

  // 1. Parties
  y = sectionTitle(doc, y, '1', 'Parties au contrat');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Prestataire : ${SA24.name}, ${SA24.addr}`, 20, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('represente par son Directeur.', 20, y);
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Client / Mandant : ${patient.firstName} ${patient.lastName}`, 20, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(patient.address || '', 20, y);
  y += 10;

  // 2. Objet et Description des Prestations
  y = sectionTitle(doc, y, '2', 'Objet et Description des Prestations');
  const prestations = [
    ['Entretien des sols', 'Aspiration, balayage, lavage et brossage de tous les revetements.'],
    ['Surfaces et poussiere', 'Depoussierage des meubles, etageres, bibelots et appareils electroniques.'],
    ['Sanitaires', 'Nettoyage complet des salles de bain (baignoire, douche, lavabo, WC, miroirs).'],
    ['Cuisine', 'Entretien des plans de travail, eviers et appareils menagers (four, refrigerateur, micro-ondes).'],
    ['Linge & Literie', 'Changement des draps, lessive et repassage selon les modalites convenues.'],
    ['Courses', 'Achat et rangement des produits alimentaires et menagers selon la liste fournie par le client.'],
    ['Gestion des dechets', 'Sortie des poubelles dans les conteneurs officiels prevus a la fin de chaque passage.'],
    ['Securite', 'Le nettoyage des cadres de fenetres est limite aux parties accessibles sans danger.'],
  ];
  prestations.forEach(([titre, desc]) => {
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(titre, 20, y);
    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(desc, 25, y);
    y += 6;
  });

  // 3. Modalites Financieres
  y = sectionTitle(doc, y, '3', 'Modalites Financieres');
  const finances = [
    ['Tarif horaire :', 'CHF 37.90 pour toutes les prestations menageres et de courses.'],
    ['Facturation :', 'Facturation mensuelle detaillee. Paiement par virement bancaire sous 30 jours.'],
    ['Revision tarifaire :', 'Le tarif peut etre ajuste selon le cout de la vie avec un preavis de 3 mois par ecrit.'],
  ];
  finances.forEach(([label, val]) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(label, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(val, 70, y);
    y += 6;
  });

  // --- PAGE 2 ---
  doc.addPage();
  addPageHeader(doc, 2, totalPages);
  y = 34;

  // Horaires
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Horaires :', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Interventions du lundi au vendredi, de 9h a 17h, selon le planning convenu.', 55, y);
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Courses :', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Le client fournit la liste et les fonds necessaires de preference la veille de l\'intervention.', 55, y);
  y += 10;

  // 4. Materiel et Fournitures
  y = sectionTitle(doc, y, '4', 'Materiel et Fournitures');
  const materiel = [
    ['Equipement :', 'Le client fournit le materiel (aspirateur, balais, chiffons) et les produits de nettoyage en bon etat de fonctionnement.'],
    ['Dechets :', 'Le client fournit les sacs poubelles officiels conformes aux regles communales.'],
    ['Urgences :', 'En cas de besoin, le prestataire peut fournir le materiel necessaire, facture en fin de mois.'],
  ];
  materiel.forEach(([label, val]) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(label, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(val, 70, y);
    y += 6;
  });
  y += 4;

  // 5. Engagements
  y = sectionTitle(doc, y, '5', 'Engagements et Responsabilites');
  const eng = [
    ['Professionnalisme :', 'Le prestataire garantit un travail de qualite, respectant les normes d\'hygiene, de securite et la confidentialite.'],
    ['Signalement :', 'Le prestataire informe immediatement le client en cas de dommage. Le client signale toute anomalie constatee.'],
    ['Assurances :', 'Le prestataire dispose d\'une RC professionnelle. Le client doit posseder une assurance habitation couvrant les tiers.'],
    ['Respect Mutuel :', 'Le client traite le personnel avec respect et facilite l\'acces securise au domicile.'],
  ];
  eng.forEach(([label, val]) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(label, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(val, 75, y);
    y += 6;
  });
  y += 4;

  // 6. Resiliation
  y = sectionTitle(doc, y, '6', 'Resiliation et Litiges');
  const resiliation = [
    ['Preavis :', 'Resiliation par ecrit avec un preavis de 15 jours ouvrables. Resiliation immediate en cas de manquement grave.'],
    ['Fin automatique :', 'Le contrat prend fin en cas de deces, placement en EMS ou demenagement definitif.'],
    ['Litiges :', 'Solution amiable privilegiee. A defaut, for juridique au domicile du client. Droit applicable : droit suisse.'],
  ];
  resiliation.forEach(([label, val]) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(label, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(val, 63, y);
    y += 6;
  });
  y += 6;

  // Signatures
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Le Client ou son representant`, 25, y);
  doc.text(`Pour ${SA24.name}`, 115, y);
  y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`${patient.firstName} ${patient.lastName}`, 25, y);
  doc.text('Le Directeur', 115, y);
  y += 5;
  if (patient.dob) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`Ne(e) le : ${patient.dob}`, 25, y);
    y += 4;
  }
  if (patient.avs) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`No AVS : ${patient.avs}`, 25, y);
    y += 4;
  }
  y = addSignatureBlock(doc, y, 'Date et signature', 'Date et cachet');
  y += 4;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text(`Fait a Sonceboz, le ${format(new Date(), 'dd MMMM yyyy', { locale: fr })} — En deux exemplaires originaux`, 20, y);

  // Footer
  addFooterNote(doc, `Soins & Accompagnement 24 Sarl — Contrat de prestation de service — Page 2 sur ${totalPages}`);
}

/* ================================================================
   2. CONTRAT DE COLLABORATION — SOINS (3 pages)
   ================================================================ */
export function buildContratSoins(
  doc: jsPDF,
  patient: { firstName: string; lastName: string; address: string; dob: string; avs: string },
) {
  const w = doc.internal.pageSize.getWidth();
  let y = 34;
  const totalPages = 3;

  // --- PAGE 1 ---
  addPageHeader(doc, 1, totalPages);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text('CONTRAT DE COLLABORATION', w / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Soins et Accompagnement a Domicile', w / 2, y, { align: 'center' });
  y += 12;

  // 1. Parties
  y = sectionTitle(doc, y, '1', 'Parties au contrat');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Le present contrat est conclu entre :`, 20, y); y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`${SA24.name}, ${SA24.addr}, represente par son Directeur.`, 20, y); y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Patient / representant administratif : ${patient.firstName} ${patient.lastName}`, 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(patient.address || '', 20, y);
  y += 10;

  // 2. Objectif et Prestations
  y = sectionTitle(doc, y, '2', 'Objectif et Prestations de Services');
  const services = [
    ['Soins Medicaux', 'Actes infirmiers conformes aux besoins specifiques et aux ordonnances medicales (OPAS Art. 7).'],
    ['Suivi Dynamique', 'Reevaluation constante des besoins selon l\'evolution de l\'etat de sante, avec transmission au medecin traitant.'],
    ['Accompagnement Quotidien', 'Soutien dans les activites de la vie quotidienne afin de favoriser l\'autonomie.'],
    ['Coordination de Reseau', 'Mobilisation des partenaires (medecins, familles, specialistes) pour garantir securite et qualite de vie.'],
    ['Continuite des Soins', 'Transfert rigoureux du dossier en cas d\'hospitalisation, visite medicale ou placement definitif.'],
  ];
  services.forEach(([titre, desc]) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(titre, 20, y); y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(desc, 25, y); y += 6;
  });
  y += 2;

  // 3. LPD
  y = sectionTitle(doc, y, '3', 'Protection des Donnees et Confidentialite');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const lpdText = [
    `${SA24.name} respecte strictement la Loi federale sur la protection des donnees (LPD, RS 235.1).`,
    'Toutes les donnees medicales et personnelles sont traitees de maniere confidentielle conformement aux normes de sante en vigueur.',
    'Le patient accepte que ses donnees soient partagees uniquement entre les professionnels de sante impliques dans l\'execution du present contrat.',
  ];
  lpdText.forEach(t => { doc.text(t, 20, y); y += 5; });
  y += 4;

  // 4. Engagements du Patient
  y = sectionTitle(doc, y, '4', 'Engagements du Patient');
  const engagements = [
    ['Respect Mutuel', 'Traiter le personnel soignant et d\'accompagnement avec dignite et respect.'],
    ['Participation Active', 'S\'impliquer dans la planification des soins, respecter les consignes medicales et les rendez-vous.'],
    ['Transparence', 'Fournir des informations precises sur son etat de sante et signaler immediatement tout changement.'],
    ['Obligations Financieres', 'S\'acquitter des factures et participations a sa charge dans les delais convenus.'],
  ];
  engagements.forEach(([titre, desc]) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(titre, 20, y); y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(desc, 25, y); y += 6;
  });

  // --- PAGE 2 ---
  doc.addPage();
  addPageHeader(doc, 2, totalPages);
  y = 34;

  // 5. Dispositions Financieres
  y = sectionTitle(doc, y, '5', 'Dispositions Financieres');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Le contrat est conclu pour une duree indeterminee. Le paiement est du dans les 30 jours suivant la reception de la facture.', 20, y);
  y += 7;

  // A. Tiers Payant
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('A. Facturation Assurance Maladie (Tiers Payant)', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Les soins infirmiers (Art. 7 OPAS) et les produits LiMA sont factures directement a votre assurance maladie.', 25, y); y += 4;
  doc.text('Participation legale obligatoire pour les patients de 65 ans et plus : CHF 15.35 par jour de traitement.', 25, y);
  y += 7;

  // B. Prestations Privees
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('B. Prestations Privees (a la charge du patient)', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const tarifs = [
    'Aide-menagere : CHF 37.90 / heure',
    'Accompagnement specifique : CHF 45.00 / heure',
    'Soutien administratif : CHF 1.00 / minute',
    'Transport medicalise : CHF 1.30 / kilometre',
  ];
  tarifs.forEach(t => { doc.text(t, 25, y); y += 4; });
  y += 4;

  // C. Options
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('C. Options de Facturation', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Envoi electronique : gratuit', 25, y); y += 4;
  doc.text('Envoi postal : CHF 1.50 de frais de gestion', 25, y);
  y += 8;

  // 6. Resiliation
  y = sectionTitle(doc, y, '6', 'Resiliation et Litiges');
  const fin = [
    ['Modalites de depart :', 'Chaque partie peut resilier le contrat avec un preavis de 15 jours ouvrables par ecrit.'],
    ['Fin automatique :', 'Le contrat prend fin immediatement en cas de deces ou d\'institutionnalisation permanente.'],
    ['Mediation :', 'En cas de litige, une solution amiable est privilegiee. A defaut, les autorites competentes (APEA, SAP) peuvent etre saisies. Droit applicable : droit suisse.'],
  ];
  fin.forEach(([label, val]) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(label, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(val, 73, y);
    y += 6;
  });
  y += 8;

  // Signatures
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Le Patient ou son representant`, 25, y);
  doc.text(`Pour ${SA24.name}`, 115, y);
  y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`${patient.firstName} ${patient.lastName}`, 25, y);
  doc.text('Le Directeur', 115, y);
  y += 5;
  if (patient.dob) { doc.setFont('helvetica', 'normal'); doc.setTextColor(100, 116, 139); doc.text(`Ne(e) le : ${patient.dob}`, 25, y); y += 4; }
  if (patient.avs) { doc.setFont('helvetica', 'normal'); doc.setTextColor(100, 116, 139); doc.text(`No AVS : ${patient.avs}`, 25, y); y += 4; }
  y = addSignatureBlock(doc, y, 'Date et signature', 'Date et cachet');
  y += 4;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text(`Fait a Sonceboz, le ${format(new Date(), 'dd MMMM yyyy', { locale: fr })} — En deux exemplaires originaux`, 20, y);

  addFooterNote(doc, `Soins & Accompagnement 24 Sarl — Contrat de collaboration soins — Page 3 sur ${totalPages}`);
}

/* ================================================================
   3. CERTIFICAT MEDICAL — AIDE AU MENAGE (1 page)
   ================================================================ */
export function buildCertificatMedical(
  doc: jsPDF,
  patient: { firstName: string; lastName: string; address: string; dob: string; avs: string },
  params: { startDate: string; period: string; hoursPerMonth: string; reason: string },
) {
  const w = doc.internal.pageSize.getWidth();
  let y = 34;
  const totalPages = 1;

  addPageHeader(doc, 1, totalPages);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text('CERTIFICAT MEDICAL', w / 2, y, { align: 'center' });
  y += 7;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('AIDE ET TACHES D\'ASSISTANCE AU MENAGE', w / 2, y, { align: 'center' });
  y += 5;
  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text("Conformement a l'article 17 Oi LPC — Caisse de compensation du canton de Berne", w / 2, y, { align: 'center' });
  y += 12;

  // 1. Infos beneficiaire
  y = sectionTitle(doc, y, '1', 'Informations sur le beneficiaire');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Nom et prenom : ${patient.firstName} ${patient.lastName}`, 20, y); y += 5;
  if (patient.avs) { doc.text(`Numero AVS : ${patient.avs}`, 20, y); y += 5; }
  if (patient.dob) { doc.text(`Date de naissance : ${patient.dob}`, 20, y); y += 5; }
  doc.text(`Adresse : ${patient.address || '—'}`, 20, y);
  y += 10;

  // 2. Attestation medicale
  y = sectionTitle(doc, y, '2', 'Attestation medicale');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Le medecin soussigne atteste que l'aide et les taches d'assistance au menage sont necessaires pour`, 20, y); y += 4;
  doc.text(`la personne susmentionnee, en raison de limitations de ses capacites physiques ou mentales liees`, 20, y); y += 4;
  doc.text(`a l'age, l'invalidite, un accident ou une maladie.`, 20, y);
  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Periode de prise en charge : Du ${format(new Date(params.startDate), 'dd.MM.yyyy')} au ${params.period}`, 20, y); y += 5;
  doc.text(`Volume d'aide requis : ${params.hoursPerMonth} heures par mois`, 20, y);
  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Motifs detailles de la necessite de l\'assistance :', 20, y); y += 5;
  doc.text(`(Preciser pourquoi l'assure est dans l'impossibilite totale ou partielle d'exercer ses activites domestiques)`, 25, y); y += 6;
  if (params.reason) { doc.text(params.reason, 25, y); y += 10; }

  // 3. Validation medecin
  y = sectionTitle(doc, y, '3', 'Validation par le medecin traitant');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Nom du medecin : ___________________________________________', 20, y); y += 6;
  doc.text('Telephone : _______________________________________________', 20, y); y += 6;
  doc.text('Lieu et date :', 20, y); y += 5;
  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(148, 163, 184);
  doc.text('Timbre et signature du medecin :', 20, y);
  y += 10;

  // 4. Infos administratives
  y = sectionTitle(doc, y, '4', 'Informations administratives');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Destinataire :', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Ce formulaire doit etre complete par le medecin traitant et transmis a la Caisse de compensation', 20, y); y += 4;
  doc.text('du canton de Berne, Division prestations, Chutzenstrasse 10, 3007 Berne.', 20, y);
  y += 7;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Conditions de remboursement :', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Les frais d\'aide a domicile sont remboursables pour les beneficiaires de prestations complementaires', 20, y); y += 4;
  doc.text('(PC) lorsque les capacites de l\'assure ne lui permettent plus d\'assumer seul ses taches menageres.', 20, y);

  addFooterNote(doc, `${SA24.name} — Certificat Medical Aide au Menage — Conforme LPC`);
}

/* ================================================================
   4. FORMULAIRE D'EVALUATION — AIDE AU MENAGE (2 pages)
   ================================================================ */
export function buildEvaluationMenage(
  doc: jsPDF,
  patient: { firstName: string; lastName: string; address: string; phone: string },
  evalData: {
    district: string; pieces: string; etage: string; personnes: string;
    frequence: string; duree: string; remboursement: string; pc: string;
    tasks: { id: string; label: string; resp: string; frequency: string }[];
    remarques?: string; evaluateur?: string; dateEval?: string; prochaineEval?: string;
    client?: string; signatureClient?: string;
  },
) {
  const w = doc.internal.pageSize.getWidth();
  let y = 34;
  const totalPages = 2;

  // --- PAGE 1 ---
  addEvalHeader(doc, 1, totalPages);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text("FORMULAIRE D'EVALUATION", w / 2, y, { align: 'center' });
  y += 7;
  doc.setFontSize(10);
  doc.text('AIDE AU MENAGE', w / 2, y, { align: 'center' });
  y += 12;

  // 1. Informations Generales
  y = sectionTitle(doc, y, '1', 'INFORMATIONS GENERALES');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  const infos = [
    `Patient: ${patient.firstName} ${patient.lastName}`,
    `Adresse: ${patient.address || '—'}`,
    `Telephone: ${patient.phone || '—'}`,
    `District: ${evalData.district || '—'}`,
    `Duree de la prestation (h/semaine): ${evalData.duree}`,
    `Duree de l'intervention: ${evalData.duree}`,
    `Frequence (fois/semaine): ${evalData.frequence}`,
    `Remboursement assurance: ${evalData.remboursement || 'NON'}`,
    `Prestations Complementaires: ${evalData.pc || 'NON'}`,
  ];
  infos.forEach(i => { doc.text(i, 20, y); y += 4.5; });
  y += 4;

  // 2. Repartition des taches
  y = sectionTitle(doc, y, '2', 'REPARTITION DES TACHES');
  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('C = Client, E = Entourage, SA24 = Soins & Accompagnement24', 20, y);
  y += 7;

  // Tasks grid grouped by category
  const categories = [
    { name: 'Cuisine', tasks: ['Nettoyage du sol', 'Surveillance refrigerateur', 'Cuisiniere et plan de travail', 'Vaisselle'] },
    { name: 'Sanitaires', tasks: ['Nettoyage du sol', 'Desinfection WC/lavabo/baignoire', 'Carrelage/miroirs'] },
    { name: 'Chambre & Sejour', tasks: ['Sols et poussiere', 'Refection du lit', 'Depoussierage meubles'] },
    { name: 'Lessive', tasks: ['Lavage', 'Etendage/sechage', 'Repassage'] },
  ];

  categories.forEach(cat => {
    // Draw category header
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(20, y, 170, 5, 'FD');
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(cat.name, 22, y + 3.5);
    doc.text('C', 85, y + 3.5, { align: 'center' });
    doc.text('E', 100, y + 3.5, { align: 'center' });
    doc.text('SA24', 115, y + 3.5, { align: 'center' });
    y += 6;

    cat.tasks.forEach(tName => {
      const task = evalData.tasks.find(t => t.label === tName);
      const resp = task?.resp || '';
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(tName, 22, y + 2);
      // Highlight assigned column
      ['C', 'E', 'SA24'].forEach(col => {
        if (resp === col) {
          doc.setFillColor(13, 148, 136);
          doc.circle(resp === 'SA24' ? 115 : resp === 'C' ? 85 : 100, y + 1.5, 2.5, 'F');
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(255, 255, 255);
          doc.text('✕', resp === 'SA24' ? 115 : resp === 'C' ? 85 : 100, y + 2.5, { align: 'center' });
        }
      });
      y += 4;
    });
    y += 3;
  });

  // --- PAGE 2 ---
  doc.addPage();
  addEvalHeader(doc, 2, totalPages);
  y = 34;

  // Taches de soutien
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Taches de soutien', 20, y);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Accompagnement aux courses — Aide pour les achats et le rangement', 22, y + 6);
  y += 10;
  doc.text('Soutien administratif legers — Ouverture courrier, classement, tri', 22, y + 3);
  y += 6;
  doc.text('Surveillance/vigilance quotidienne — Presence et controle regulier', 22, y + 3);
  y += 6;
  doc.text('Petites courses de proximite — Courses rapides secteur proche', 22, y + 3);
  y += 6;
  doc.text('Accompagnement exterieur — Rendez-vous medicaux/admin, sorties', 22, y + 3);
  y += 12;

  // Remarques
  if (evalData.remarques) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text('Remarques :', 20, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(evalData.remarques, 20, y + 5);
    y += 12;
  }

  // Signatures
  y += 6;
  addSignatureBlock(doc, y, "L'evaluateur", 'Le client / representant');
  y += 30;

  if (evalData.evaluateur) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(evalData.evaluateur, 25, y);
    y += 4;
  }
  if (evalData.dateEval) {
    doc.setFontSize(7);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text(`Date d'evaluation : ${evalData.dateEval}`, 25, y);
    y += 4;
  }
  if (evalData.prochaineEval) {
    doc.setFontSize(7);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text(`Prochaine evaluation : ${evalData.prochaineEval}`, 25, y);
    y += 4;
  }

  addFooterNote(doc, `${SA24.name} — Formulaire d'evaluation Aide au Menage`);
}

/* ================================================================
   5. DOSSIER DE TRANSFERT
   ================================================================ */
export function buildDossierTransfert(
  doc: jsPDF,
  patient: { firstName: string; lastName: string; address: string; dob: string; avs: string; phone?: string; email?: string },
) {
  const w = doc.internal.pageSize.getWidth();
  let y = 34;
  const totalPages = 2;

  addPageHeader(doc, 1, totalPages);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text('DOSSIER DE TRANSFERT', w / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Informations patient — Transmission securisee', w / 2, y, { align: 'center' });
  y += 14;

  // 1. Patient
  y = sectionTitle(doc, y, '1', 'IDENTITE DU PATIENT');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Nom, prenom : ${patient.firstName} ${patient.lastName}`, 20, y); y += 5;
  if (patient.dob) { doc.text(`Date de naissance : ${patient.dob}`, 20, y); y += 5; }
  if (patient.avs) { doc.text(`No AVS : ${patient.avs}`, 20, y); y += 5; }
  doc.text(`Adresse : ${patient.address || '—'}`, 20, y); y += 5;
  if (patient.phone) { doc.text(`Telephone : ${patient.phone}`, 20, y); y += 5; }
  y += 6;

  // 2. Situation medicale
  y = sectionTitle(doc, y, '2', 'SITUATION MEDICALE');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const medFields = [
    'Diagnostic medical principal : _______________________________________________________',
    'Traitement en cours : ______________________________________________________________',
    'Allergies connues : ________________________________________________________________',
    'Medecin traitant : _________________________________________________________________',
    'Telephone medecin : _______________________________________________________________',
  ];
  medFields.forEach(f => { doc.text(f, 20, y); y += 6; });
  y += 4;

  // 3. Situation sociale
  y = sectionTitle(doc, y, '3', 'SITUATION SOCIALE ET HABITAT');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const socialFields = [
    'Situation familiale : _______________________________________________________________',
    'Personne de reference : ____________________________________________________________',
    'Telephone reference : _____________________________________________________________',
    'Type d\'habitat : __________________________________________________________________',
    'Acces au logement : _______________________________________________________________',
  ];
  socialFields.forEach(f => { doc.text(f, 20, y); y += 6; });
  y += 4;

  // --- PAGE 2 ---
  doc.addPage();
  addPageHeader(doc, 2, totalPages);
  y = 34;

  // 4. Soins et accompagnement
  y = sectionTitle(doc, y, '4', 'SOINS ET ACCOMPAGNEMENT');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const soinsFields = [
    'Soins requis : _____________________________________________________________________',
    'Frequence des interventions : ______________________________________________________',
    'Materiel specifique : ______________________________________________________________',
    'Transport medical : ________________________________________________________________',
  ];
  soinsFields.forEach(f => { doc.text(f, 20, y); y += 6; });
  y += 6;

  // 5. Observations
  y = sectionTitle(doc, y, '5', 'OBSERVATIONS COMPLEMENTAIRES');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  for (let i = 0; i < 3; i++) {
    doc.text('____________________________________________________________________________________', 20, y);
    y += 6;
  }
  y += 6;

  // 6. Transmission
  y = sectionTitle(doc, y, '6', 'TRANSMISSION ET SIGNATURES');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Document transmis par ${SA24.name} a : _________________________________`, 20, y); y += 6;
  doc.text('Date de transmission : _____________________________________________________________', 20, y);
  y += 10;

  y = addSignatureBlock(doc, y, 'Responsable SA24', 'Destinataire');
  y += 4;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text(`Fait a Sonceboz, le ${format(new Date(), 'dd MMMM yyyy', { locale: fr })}`, 20, y);

  addFooterNote(doc, `${SA24.name} — Dossier de transfert — Page 2 sur ${totalPages}`);
}

/* ================================================================
   6. ORDONNANCE INCONTINENCE
   ================================================================ */
export function buildOrdonnanceIncontinence(
  doc: jsPDF,
  patient: { firstName: string; lastName: string; address: string; dob: string; avs: string },
  params: { medecinNom: string; medecinTel: string; dateDebut: string; dateFin: string; quantite: string },
) {
  const w = doc.internal.pageSize.getWidth();
  let y = 34;
  const totalPages = 1;

  addPageHeader(doc, 1, totalPages);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text('ORDONNANCE MEDICALE', w / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Produits pour incontinence — Liste des moyens et appareils (LiMA)', w / 2, y, { align: 'center' });
  y += 14;

  // 1. Patient
  y = sectionTitle(doc, y, '1', 'INFORMATIONS DU PATIENT');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Nom, prenom : ${patient.firstName} ${patient.lastName}`, 20, y); y += 5;
  if (patient.dob) { doc.text(`Date de naissance : ${patient.dob}`, 20, y); y += 5; }
  if (patient.avs) { doc.text(`No AVS : ${patient.avs}`, 20, y); y += 5; }
  doc.text(`Adresse : ${patient.address || '—'}`, 20, y);
  y += 10;

  // 2. Produits
  y = sectionTitle(doc, y, '2', 'PRODUITS PRESCRITS');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Produits pour incontinence :', 20, y); y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Quantite prescrite : ${params.quantite}`, 20, y);
  y += 10;

  // 3. Periode
  y = sectionTitle(doc, y, '3', 'PERIODE DE VALIDITE');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Du ${format(new Date(params.dateDebut), 'dd.MM.yyyy')} au ${format(new Date(params.dateFin), 'dd.MM.yyyy')}`, 20, y);
  y += 10;

  // 4. Medecin
  y = sectionTitle(doc, y, '4', 'MEDECIN PRESCRIPTEUR');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Nom du medecin : ${params.medecinNom || '________________________________'}`, 20, y); y += 6;
  doc.text(`Telephone : ${params.medecinTel || '________________________________'}`, 20, y);
  y += 8;

  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(148, 163, 184);
  doc.text('Cachet et signature du medecin', 20, y);

  y += 15;

  addFooterNote(doc, `${SA24.name} — Ordonnance Incontinence — Conforme LiMA`);
}

/* ================================================================
   7. CONTRAT FOYER DE JOUR (2 pages)
   ================================================================ */
export function buildContratFoyerJour(
  doc: jsPDF,
  patient: { firstName: string; lastName: string; address: string; dob: string; avs: string },
  params: {
    dateDebut: string; dateFin: string; joursParSemaine: string;
    heuresParJour: string; typeAccueil: string; transport: string;
    repas: string; besoinsSpecifiques: string;
  },
) {
  const w = doc.internal.pageSize.getWidth();
  let y = 34;
  const totalPages = 2;

  addPageHeader(doc, 1, totalPages);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text('CONTRAT DE FOYER DE JOUR', w / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Accueil et accompagnement therapeutique de jour', w / 2, y, { align: 'center' });
  y += 14;

  // 1. Parties
  y = sectionTitle(doc, y, '1', 'Parties au contrat');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Prestataire : ${SA24.name}, ${SA24.addr}`, 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('represente par son Directeur.', 20, y); y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Beneficiaire : ${patient.firstName} ${patient.lastName}`, 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(patient.address || '', 20, y); y += 5;
  if (patient.dob) { doc.text(`Ne(e) le : ${patient.dob}`, 20, y); y += 5; }
  y += 5;

  // 2. Objet
  y = sectionTitle(doc, y, '2', 'Objet du contrat');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Le present contrat a pour objet l\'accueil et l\'accompagnement therapeutique de jour', 20, y); y += 4;
  doc.text('du beneficiaire dans le cadre du foyer de jour de SA24. Les prestations incluent :', 20, y); y += 6;

  const prestationsFJ = [
    ['Accueil et securite', 'Encadrement dans un environnement securise et adapte.'],
    ['Animation therapeutique', 'Activites de stimulation cognitive (memoire, orientation, langage).'],
    ['Activites sociales', 'Ateliers de groupe, jeux, discussions, sorties adaptees.'],
    ['Soins de base', 'Aide a la toilette, habillage, mobilisation selon les besoins.'],
    ['Repas', 'Service de repas equilibres (dejeuner, diner). Regimes particuliers sur demande.'],
    ['Surveillance medicale', 'Prise de constantes, gestion des medicaments selon ordonnance.'],
    ['Transport', 'Organisation du transport aller-retour selon les modalites convenues.'],
  ];
  prestationsFJ.forEach(([titre, desc]) => {
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(titre, 20, y); y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(desc, 25, y); y += 5;
  });
  y += 4;

  // 3. Modalites pratiques
  y = sectionTitle(doc, y, '3', 'Modalites pratiques');
  const modalites = [
    `Frequence : ${params.joursParSemaine} jour(s) par semaine`,
    `Horaires : ${params.heuresParJour} heures par jour (08h30 - 17h00)`,
    `Type d'accueil : ${params.typeAccueil || 'Accueil de jour therapeutique'}`,
    `Transport : ${params.transport || 'Organise par SA24'}`,
    `Repas : ${params.repas || 'Repas de midi inclus'}`,
  ];
  modalites.forEach(m => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(m, 20, y); y += 5;
  });
  y += 6;

  // 4. Modalites financieres
  y = sectionTitle(doc, y, '4', 'Modalites financieres');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Tarif journalier :', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Selon convention avec les organismes financeurs (assurance maladie, PC).', 70, y); y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Facturation :', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Mensuelle, directement a l\'organisme payeur designe ou au beneficiaire.', 70, y); y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Absences :', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Toute absence doit etre communiquee 24h a l\'avance. Les absences non annoncees peuvent etre facturees.', 70, y);
  y += 10;

  // --- PAGE 2 ---
  doc.addPage();
  addPageHeader(doc, 2, totalPages);
  y = 34;

  // 5. Engagements du beneficiaire
  y = sectionTitle(doc, y, '5', 'Engagements du beneficiaire et de son entourage');
  const engFJ = [
    'Respecter les horaires definis et prevenir en cas d\'absence ou de retard.',
    'Fournir les informations medicales necessaires a une prise en charge adaptee.',
    'Informer de tout changement dans l\'etat de sante ou les traitements en cours.',
    'Respecter le reglement interieur du foyer de jour.',
    'S\'acquitter des frais dans les delais convenus.',
  ];
  engFJ.forEach(e => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`— ${e}`, 20, y);
    y += 5;
  });
  y += 6;

  // 6. Besoins specifiques
  if (params.besoinsSpecifiques) {
    y = sectionTitle(doc, y, '6', 'Besoins specifiques identifies');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(params.besoinsSpecifiques, 20, y);
    y += 10;
  }

  // 7. Protection des donnees
  y = sectionTitle(doc, y, params.besoinsSpecifiques ? '7' : '6', 'Protection des donnees et confidentialite');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`${SA24.name} respecte strictement la Loi federale sur la protection des donnees (LPD).`, 20, y); y += 4;
  doc.text('Les donnees medicales et personnelles du beneficiaire sont traitees de maniere confidentielle.', 20, y); y += 4;
  doc.text('Elles ne sont partagees qu\'entre les professionnels impliques dans la prise en charge.', 20, y);
  y += 10;

  // 8. Duree et resiliation
  const s = params.besoinsSpecifiques ? '8' : '7';
  y = sectionTitle(doc, y, s, 'Duree, resiliation et litiges');
  const duree = [
    [`Periode :`, `Du ${format(new Date(params.dateDebut), 'dd.MM.yyyy')} au ${format(new Date(params.dateFin), 'dd.MM.yyyy')}`],
    ['Resiliation :', 'Preavis de 30 jours par ecrit. Resiliation immediate en cas de manquement grave ou de deces.'],
    ['Litiges :', 'Solution amiable privilegiee. A defaut, for juridique au domicile du beneficiaire. Droit suisse applicable.'],
  ];
  duree.forEach(([label, val]) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(label, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(val, 60, y);
    y += 6;
  });
  y += 8;

  // Signatures
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Le Beneficiaire ou son representant`, 25, y);
  doc.text(`Pour ${SA24.name}`, 115, y);
  y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`${patient.firstName} ${patient.lastName}`, 25, y);
  doc.text('Le Directeur', 115, y);
  y += 5;
  if (patient.dob) { doc.setFont('helvetica', 'normal'); doc.setTextColor(100, 116, 139); doc.text(`Ne(e) le : ${patient.dob}`, 25, y); y += 4; }
  if (patient.avs) { doc.setFont('helvetica', 'normal'); doc.setTextColor(100, 116, 139); doc.text(`No AVS : ${patient.avs}`, 25, y); y += 4; }
  y = addSignatureBlock(doc, y, 'Date et signature', 'Date et cachet');
  y += 4;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text(`Fait a Sonceboz, le ${format(new Date(), 'dd MMMM yyyy', { locale: fr })} — En deux exemplaires originaux`, 20, y);

  addFooterNote(doc, `${SA24.name} — Contrat Foyer de Jour — Page 2 sur ${totalPages}`);
}

/* ================================================================
   8. DECLARATION DES BESOINS EN SOINS — HÔTES FOYER DE JOUR (2 pages)
   ================================================================ */
export function buildDeclarationBesoinsFoyerJour(
  doc: jsPDF,
  patient: { firstName: string; lastName: string; address: string; dob: string; avs: string },
  params: {
    diagnostic: string; soinsInfirmiers: string; gestionMedicaments: string;
    aideAVQ: string; mobilite: string; alimentation: string;
    comportement: string; materiel: string; observations: string;
    medecinTraitant: string; telMedecin: string;
  },
) {
  const w = doc.internal.pageSize.getWidth();
  let y = 34;
  const totalPages = 2;

  addPageHeader(doc, 1, totalPages);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text('DECLARATION DES BESOINS EN SOINS', w / 2, y, { align: 'center' });
  y += 7;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Hotes du Foyer de Jour — Evaluation des besoins', w / 2, y, { align: 'center' });
  y += 3;
  doc.setFontSize(7);
  doc.text('Conformement aux articles 7 et 7a OPAS / Ordonnance sur les prestations de l\'assurance des soins', w / 2, y, { align: 'center' });
  y += 12;

  // 1. Identite du patient
  y = sectionTitle(doc, y, '1', 'IDENTITE DE L\'HÔTE');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Nom, prenom : ${patient.firstName} ${patient.lastName}`, 20, y); y += 5;
  if (patient.dob) { doc.text(`Date de naissance : ${patient.dob}`, 20, y); y += 5; }
  if (patient.avs) { doc.text(`No AVS : ${patient.avs}`, 20, y); y += 5; }
  doc.text(`Adresse : ${patient.address || '—'}`, 20, y);
  y += 8;

  // 2. Evaluation medicale
  y = sectionTitle(doc, y, '2', 'EVALUATION MEDICALE');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Diagnostic medical principal :', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(params.diagnostic || '_______________________________________________________________', 25, y); y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Medecin traitant :', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`${params.medecinTraitant || '___________________________'} — Tel: ${params.telMedecin || '___________________________'}`, 25, y);
  y += 10;

  // 3. Besoins en soins
  y = sectionTitle(doc, y, '3', 'BESOINS EN SOINS INFIRMIERS');
  const soinsCategories = [
    ['Soins infirmiers requis :', params.soinsInfirmiers || 'Aucun soin specifique identifie a ce jour.'],
    ['Gestion des medicaments :', params.gestionMedicaments || 'Le patient gere ses medicaments de maniere autonome.'],
    ['Surveillance clinique :', 'Prise des constantes vitales, surveillance de l\'etat general selon protocole.'],
    ['Soins de plaies :', 'A evaluer selon prescription medicale en cours.'],
  ];
  soinsCategories.forEach(([label, val]) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(label, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(val, 75, y);
    y += 5;
  });
  y += 6;

  // 4. Aide aux AVQ
  y = sectionTitle(doc, y, '4', 'AIDE AUX ACTIVITES DE LA VIE QUOTIDIENNE (AVQ)');
  const avqItems = [
    ['Toilette / hygiene :', params.aideAVQ || 'Autonome — Surveillance si besoin'],
    ['Habillage / deshabillage :', 'Aide partielle ou totale selon l\'etat du jour.'],
    ['Mobilite / transferts :', params.mobilite || 'Autonome — Surveillance de la securite.'],
    ['Alimentation / hydratation :', params.alimentation || 'Autonome — Aide au coupage des aliments si necessaire.'],
    ['Elimination :', 'Accompagnement aux toilettes selon les capacites.'],
  ];
  avqItems.forEach(([label, val]) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text(label, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(val, 75, y);
    y += 5;
  });
  y += 4;

  // --- PAGE 2 ---
  doc.addPage();
  addPageHeader(doc, 2, totalPages);
  y = 34;

  // 5. Aspects psycho-comportementaux
  y = sectionTitle(doc, y, '5', 'ASPECTS PSYCHO-COMPORTEMENTAUX ET COGNITIFS');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Etat cognitif et comportemental :', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(params.comportement || 'Pas de trouble du comportement signale a ce jour.', 25, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Risques identifies :', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const risques = ['Chutes', 'Denutrition', 'Deshydratation', 'Isolement social', 'Troubles cognitifs (desorientation, agitation)'];
  risques.forEach(r => { doc.text(`☐ ${r}`, 22, y); y += 4; });
  y += 6;

  // 6. Materiel specifique
  y = sectionTitle(doc, y, '6', 'MATERIEL SPECIFIQUE NECESSAIRE');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(params.materiel || 'Aucun materiel specifique requis. Mobilier et equipement standard du foyer de jour.', 20, y);
  y += 8;

  // 7. Observations et planification
  y = sectionTitle(doc, y, '7', 'OBSERVATIONS ET PLANIFICATION DES SOINS');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(params.observations || 'Observations complementaires : ______________________________________________', 20, y);
  y += 10;

  // 8. Validation
  y = sectionTitle(doc, y, '8', 'VALIDATION ET SIGNATURES');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`L'Infirmier(ere) responsable SA24`, 25, y);
  doc.text(`Le Medecin traitant`, 115, y);
  y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  const nomInfirmier = '___________________________';
  const nomMedecin = params.medecinTraitant || '___________________________';
  doc.text(nomInfirmier, 25, y);
  doc.text(nomMedecin, 115, y);
  y += 11;
  y = addSignatureBlock(doc, y, 'Date et signature', 'Date, signature et cachet');
  y += 4;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text(`Document etabli le ${format(new Date(), 'dd MMMM yyyy', { locale: fr })} — ${SA24.name}`, 20, y);

  addFooterNote(doc, `${SA24.name} — Declaration des besoins en soins — Foyer de Jour`);
}

/* ================================================================
   9. DEMANDE D'AUGMENTATION — PRODUITS INCONTINENCE (1 page)
   ================================================================ */
export function buildDemandeAugmentationIncontinence(
  doc: jsPDF,
  patient: { firstName: string; lastName: string; address: string; dob: string; avs: string },
  params: {
    quantiteActuelle: string; quantiteDemandee: string;
    justification: string; medecinNom: string; medecinTel: string;
    dateDebut: string;
  },
) {
  const w = doc.internal.pageSize.getWidth();
  let y = 34;
  const totalPages = 1;

  addPageHeader(doc, 1, totalPages);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text('DEMANDE D\'AUGMENTATION', w / 2, y, { align: 'center' });
  y += 7;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Produits pour incontinence — Liste des moyens et appareils (LiMA)', w / 2, y, { align: 'center' });
  y += 5;
  doc.setFontSize(7);
  doc.text('Article 15ss LiMA — Modification de la quantite prescrite', w / 2, y, { align: 'center' });
  y += 12;

  // 1. Patient
  y = sectionTitle(doc, y, '1', 'INFORMATIONS DU PATIENT');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Nom, prenom : ${patient.firstName} ${patient.lastName}`, 20, y); y += 5;
  if (patient.dob) { doc.text(`Date de naissance : ${patient.dob}`, 20, y); y += 5; }
  if (patient.avs) { doc.text(`No AVS : ${patient.avs}`, 20, y); y += 5; }
  doc.text(`Adresse : ${patient.address || '—'}`, 20, y);
  y += 8;

  // 2. Quantites
  y = sectionTitle(doc, y, '2', 'QUANTITES ACTUELLES ET DEMANDEES');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Quantite actuellement prescrite : ${params.quantiteActuelle}`, 20, y); y += 6;
  doc.setTextColor(13, 148, 136);
  doc.text(`Quantite demandee (augmentation) : ${params.quantiteDemandee}`, 20, y);
  y += 8;

  // 3. Justification
  y = sectionTitle(doc, y, '3', 'JUSTIFICATION MEDICALE');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Motif de la demande d\'augmentation :', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('(Decrire en detail l\'evolution de la situation clinique justifiant l\'augmentation de la quantite)', 20, y); y += 5;
  if (params.justification) {
    doc.text(params.justification, 22, y);
    y += 8;
  }
  y += 4;

  // 4. Situation clinique
  y = sectionTitle(doc, y, '4', 'SITUATION CLINIQUE ACTUELLE');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const clinique = [
    'Type d\'incontinence : _____________________________________________________________',
    'Evolution depuis la derniere prescription : __________________________________________',
    'Impact sur la qualite de vie : _______________________________________________________',
    'Traitements associes : ______________________________________________________________',
  ];
  clinique.forEach(c => { doc.text(c, 20, y); y += 6; });
  y += 6;

  // 5. Medecin
  y = sectionTitle(doc, y, '5', 'MEDECIN PRESCRIPTEUR');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Nom du medecin : ${params.medecinNom || '___________________________________________________'}`, 20, y); y += 5;
  doc.text(`Telephone : ${params.medecinTel || '___________________________________________________'}`, 20, y); y += 5;
  doc.text(`Date de la demande : ${params.dateDebut ? format(new Date(params.dateDebut), 'dd.MM.yyyy') : '___________________'}`, 20, y);
  y += 10;

  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(148, 163, 184);
  doc.text('Cachet et signature du medecin (obligatoire pour validation par l\'assurance)', 20, y);

  y += 15;

  addFooterNote(doc, `${SA24.name} — Demande d'augmentation produits incontinence — Conforme LiMA`);
}

/* ================================================================
   10. FORMULAIRE DEMANDE PC-AVS (2 pages)
   ================================================================ */
export function buildFormulairePCAVS(
  doc: jsPDF,
  patient: { firstName: string; lastName: string; address: string; dob: string; avs: string },
  params: {
    canton: string; etatCivil: string; nationalite: string;
    typePC: string; debutDroit: string;
    revenuMensuel: string; fortune: string;
    loyer: string; assuranceMaladie: string;
    personnesFoyer: string; remarques: string;
  },
) {
  const w = doc.internal.pageSize.getWidth();
  let y = 34;
  const totalPages = 2;

  addPageHeader(doc, 1, totalPages);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text('DEMANDE DE PRESTATIONS COMPLEMENTAIRES', w / 2, y, { align: 'center' });
  y += 7;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Formulaire EL02 — Loi federale sur les prestations complementaires (LPC)', w / 2, y, { align: 'center' });
  y += 4;
  doc.setFontSize(7);
  doc.text('Caisse de compensation du canton de Berne — Chutzenstrasse 10, 3007 Berne', w / 2, y, { align: 'center' });
  y += 12;

  // 1. Identite
  y = sectionTitle(doc, y, '1', 'IDENTITE DU REQUERANT');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Nom, prenom : ${patient.firstName} ${patient.lastName}`, 20, y); y += 5;
  if (patient.dob) { doc.text(`Date de naissance : ${patient.dob}`, 20, y); y += 5; }
  if (patient.avs) { doc.text(`No AVS : ${patient.avs}`, 20, y); y += 5; }
  doc.text(`Adresse : ${patient.address || '—'}`, 20, y); y += 5;
  doc.text(`Canton de domicile : ${params.canton || 'Berne'}`, 20, y); y += 5;
  doc.text(`Etat civil : ${params.etatCivil || '—'}`, 20, y); y += 5;
  doc.text(`Nationalite : ${params.nationalite || 'Suisse'}`, 20, y);
  y += 10;

  // 2. Type de PC
  y = sectionTitle(doc, y, '2', 'TYPE DE PC DEMANDE');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`PC a l'AVS ☐     PC a l'AI ☐     Remboursement frais de maladie ☐`, 20, y); y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Type demande : ${params.typePC || 'PC à l\'AVS'}`, 20, y); y += 5;
  doc.text(`Debut du droit souhaite : ${params.debutDroit || '—'}`, 20, y);
  y += 10;

  // 3. Situation financiere
  y = sectionTitle(doc, y, '3', 'SITUATION FINANCIERE');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Revenus mensuels :', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Rente AVS/AI : ________________________________________    CHF / mois`, 22, y); y += 5;
  doc.text(`Autres revenus : ${params.revenuMensuel || '—'}    CHF / mois`, 22, y); y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Fortune :', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Fortune declaree : ${params.fortune || '—'}    CHF`, 22, y); y += 5;
  doc.text('Compte(s) bancaire(s) : _______________________________________________', 22, y); y += 5;
  doc.text('Immeuble(s) / propriete(s) : ___________________________________________', 22, y);
  y += 8;

  // 4. Charges
  y = sectionTitle(doc, y, '4', 'CHARGES MENSUELLES');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Loyer brut (charges comprises) : ${params.loyer || '—'}    CHF / mois`, 20, y); y += 6;
  doc.text(`Prime d'assurance maladie : ${params.assuranceMaladie || '—'}    CHF / mois`, 20, y); y += 6;
  doc.text('Frais medicaux non rembourses : ____________________________________    CHF / mois', 20, y); y += 6;
  doc.text(`Nombre de personnes au foyer : ${params.personnesFoyer || '1'}`, 20, y);
  y += 8;

  // --- PAGE 2 ---
  doc.addPage();
  addPageHeader(doc, 2, totalPages);
  y = 34;

  // 5. Documents joints
  y = sectionTitle(doc, y, '5', 'DOCUMENTS A JOINDRE OBLIGATOIREMENT');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const docsReq = [
    '☐ Copie de la decision de rente AVS/AI',
    '☐ Dernier avis de taxation fiscale',
    '☐ Contrat de bail et derniere quittance de loyer',
    '☐ Police d\'assurance maladie et derniere quittance',
    '☐ Releves de tous les comptes bancaires / postaux',
    '☐ Certificat medical pour aide au menage (si applicable)',
    '☐ Justificatifs des frais medicaux non rembourses',
  ];
  docsReq.forEach(d => { doc.text(d, 20, y); y += 5; });
  y += 8;

  // 6. Remarques
  if (params.remarques) {
    y = sectionTitle(doc, y, '6', 'REMARQUES COMPLEMENTAIRES');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(params.remarques, 20, y);
    y += 8;
  }

  // Signatures
  y += 6;
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Lieu et date : ________________________________________', 20, y);
  doc.text('Signature du requerant / representant legal :', 20, y + 8);
  y += 10;
  y = addSignatureBlock(doc, y, 'Signature', 'Reserve a l\'administration');
  y += 4;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text(`Formulaire etabli le ${format(new Date(), 'dd MMMM yyyy', { locale: fr })} — ${SA24.name}`, 20, y);

  addFooterNote(doc, `${SA24.name} — Demande PC-AVS — Conforme LPC`);
}

/* ================================================================
   11. DEMANDE ALLOCATION POUR IMPOTENT (2 pages)
   ================================================================ */
export function buildDemandeAllocationImpotente(
  doc: jsPDF,
  patient: { firstName: string; lastName: string; address: string; dob: string; avs: string },
  params: {
    degreImpotence: string; debutImpotence: string;
    descriptionActes: string; besoinSurveillance: string;
    besoinSoins: string; besoinDeplacements: string;
    personneReference: string; telReference: string;
    medecinTraitant: string; telMedecin: string;
    remarques: string;
  },
) {
  const w = doc.internal.pageSize.getWidth();
  let y = 34;
  const totalPages = 2;

  addPageHeader(doc, 1, totalPages);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text('DEMANDE D\'ALLOCATION POUR IMPOTENT', w / 2, y, { align: 'center' });
  y += 7;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Formulaire 009.002 — Hilflosenentschädigung AHV — Art. 43bis LAVS', w / 2, y, { align: 'center' });
  y += 4;
  doc.setFontSize(7);
  doc.text('IV-Stelle Kanton Bern — Scheibenstrasse 70, 3001 Bern', w / 2, y, { align: 'center' });
  y += 12;

  // 1. Identite
  y = sectionTitle(doc, y, '1', 'IDENTITE DE L\'ASSURE');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Nom, prenom : ${patient.firstName} ${patient.lastName}`, 20, y); y += 5;
  if (patient.dob) { doc.text(`Date de naissance : ${patient.dob}`, 20, y); y += 5; }
  if (patient.avs) { doc.text(`No AVS : ${patient.avs}`, 20, y); y += 5; }
  doc.text(`Adresse : ${patient.address || '—'}`, 20, y);
  y += 8;

  // 2. Degre d'impotence
  y = sectionTitle(doc, y, '2', 'DEGRE D\'IMPOTENCE DEMANDE');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Degre d'impotence sollicite : ${params.degreImpotence || '—'}`, 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('(Faible : besoin d\'aide regulier pour au moins 2 actes ordinaires de la vie)', 22, y); y += 4;
  doc.text('(Moyen : besoin d\'aide regulier pour au moins 4 actes ordinaires de la vie)', 22, y); y += 4;
  doc.text('(Grave : besoin d\'aide pour tous les actes ordinaires + soins permanents)', 22, y); y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Debut de l'impotence constate : ${params.debutImpotence || '—'}`, 20, y);
  y += 8;

  // 3. Description des actes
  y = sectionTitle(doc, y, '3', 'DESCRIPTION DETAILLEE DES ACTES ORDINAIRES DE LA VIE');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Se vetir / se devetir — Se lever / s\'asseoir / se coucher — Manger', 20, y); y += 5;
  doc.text('Soins corporels — Aller aux toilettes — Se deplacer (interieur/exterieur)', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(params.descriptionActes || 'Decrivez precisement les difficultes rencontrees pour chaque acte :', 25, y); y += 6;
  doc.text('___________________________________________________________________________________', 25, y); y += 5;
  doc.text('___________________________________________________________________________________', 25, y);
  y += 8;

  // 4. Besoins specifiques
  y = sectionTitle(doc, y, '4', 'BESOINS SPECIFIQUES');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Besoin de surveillance permanente :', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(params.besoinSurveillance || '—', 25, y); y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Besoin de soins :', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(params.besoinSoins || '—', 25, y); y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Deplacements exterieurs :', 20, y); y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(params.besoinDeplacements || '—', 25, y);
  y += 8;

  // --- PAGE 2 ---
  doc.addPage();
  addPageHeader(doc, 2, totalPages);
  y = 34;

  // 5. Personne de reference
  y = sectionTitle(doc, y, '5', 'PERSONNE DE REFERENCE / AIDANT PRINCIPAL');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Nom de l'aidant : ${params.personneReference || '—'}`, 20, y); y += 5;
  doc.text(`Telephone : ${params.telReference || '—'}`, 20, y); y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Lien avec l\'assure : _______________________________________________________', 20, y);
  y += 8;

  // 6. Medecin traitant
  y = sectionTitle(doc, y, '6', 'ATTESTATION DU MEDECIN TRAITANT');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Nom du medecin : ${params.medecinTraitant || '________________________________________'}`, 20, y); y += 5;
  doc.text(`Telephone : ${params.telMedecin || '___________________________________________'}`, 20, y); y += 10;

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Le medecin soussigne certifie que l\'assure presente une impotence justifiant :', 20, y); y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('une allocation pour impotent de degre : _____ (faible / moyen / grave)', 22, y); y += 8;

  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(148, 163, 184);
  doc.text('Cachet et signature du medecin :', 20, y);
  y += 15;

  // 7. Remarques
  if (params.remarques) {
    y = sectionTitle(doc, y, '7', 'REMARQUES COMPLEMENTAIRES');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(params.remarques, 20, y);
    y += 10;
  }

  // Signatures
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Lieu et date : ________________________________________', 20, y);
  doc.text('Signature de l\'assure / representant legal :', 20, y + 10);
  y += 12;
  addSignatureBlock(doc, y, 'Signature', 'Reserve a la caisse AVS');
  y += 4;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text(`Formulaire etabli le ${format(new Date(), 'dd MMMM yyyy', { locale: fr })} — ${SA24.name}`, 20, y);

  addFooterNote(doc, `${SA24.name} — Demande Allocation pour Impotent — AVS/AI`);
}

/* ================================================================
   12. DEMANDE DE MOYENS AUXILIAIRES (2 pages)
   ================================================================ */
export function buildDemandeMoyensAuxiliaires(
  doc: jsPDF,
  patient: { firstName: string; lastName: string; address: string; dob: string; avs: string },
  params: {
    typeMoyen: string; description: string; fournisseur: string;
    devis: string; participationAssurance: string;
    justificationMedicale: string; medecinNom: string; medecinTel: string;
    remarques: string;
  },
) {
  const w = doc.internal.pageSize.getWidth();
  let y = 34;
  const totalPages = 2;

  addPageHeader(doc, 1, totalPages);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...SA24.dark);
  doc.text('DEMANDE DE MOYENS AUXILIAIRES', w / 2, y, { align: 'center' });
  y += 7;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('Formulaire 009.001 — Hilfsmittel AHV — Art. 2 al. 1 OMAV', w / 2, y, { align: 'center' });
  y += 4;
  doc.setFontSize(7);
  doc.text('IV-Stelle Kanton Bern — Scheibenstrasse 70, 3001 Bern', w / 2, y, { align: 'center' });
  y += 12;

  // 1. Identite
  y = sectionTitle(doc, y, '1', 'IDENTITE DE L\'ASSURE');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Nom, prenom : ${patient.firstName} ${patient.lastName}`, 20, y); y += 5;
  if (patient.dob) { doc.text(`Date de naissance : ${patient.dob}`, 20, y); y += 5; }
  if (patient.avs) { doc.text(`No AVS : ${patient.avs}`, 20, y); y += 5; }
  doc.text(`Adresse : ${patient.address || '—'}`, 20, y);
  y += 8;

  // 2. Moyen auxiliaire
  y = sectionTitle(doc, y, '2', 'MOYEN AUXILIAIRE DEMANDE');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text(`Type de moyen auxiliaire : ${params.typeMoyen || '—'}`, 20, y); y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Description : ${params.description || '—'}`, 22, y); y += 5;
  doc.text(`Fournisseur propose : ${params.fournisseur || '—'}`, 22, y); y += 5;
  doc.text(`Devis / prix estime : ${params.devis || '—'}    CHF`, 22, y); y += 5;
  doc.text(`Participation de l'assurance : ${params.participationAssurance || 'Selon tarif LiMA/OMAV'}`, 22, y);
  y += 8;

  // 3. Justification medicale
  y = sectionTitle(doc, y, '3', 'JUSTIFICATION MEDICALE DETAILLEE');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('(Description precise de l\'atteinte a la sante, des limitations fonctionnelles et', 20, y); y += 4;
  doc.text('de la necessite du moyen auxiliaire pour les activites quotidiennes)', 20, y); y += 6;
  if (params.justificationMedicale) {
    doc.text(params.justificationMedicale, 22, y);
    y += 10;
  } else {
    for (let i = 0; i < 3; i++) {
      doc.text('___________________________________________________________________________________', 20, y);
      y += 5;
    }
  }
  y += 4;

  // 4. Liste LiMA
  y = sectionTitle(doc, y, '4', 'LISTE LiMA — CATEGORIES COURANTES');
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const categories = [
    'Fauteuil roulant (manuel / electrique) — Accessoires et adaptations',
    'Deambulateur / rollator — Cannes et bequilles',
    'Lit medico-chirurgical — Matelas et accessoires anti-escarres',
    'Appareils auditifs — Systemes de transmission',
    'Protheses et ortheses — Chaussures orthopediques',
    'Moyens pour la vue (lunettes-loupes, systemes optiques)',
    'Appareils de communication (synthese vocale, tablettes)',
    'Materiel d\'incontinence et de stomie',
  ];
  categories.forEach(c => { doc.text(`— ${c}`, 20, y); y += 4; });
  y += 6;

  // --- PAGE 2 ---
  doc.addPage();
  addPageHeader(doc, 2, totalPages);
  y = 34;

  // 5. Medecin
  y = sectionTitle(doc, y, '5', 'ATTESTATION DU MEDECIN TRAITANT');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Nom du medecin : ${params.medecinNom || '___________________________________________________'}`, 20, y); y += 5;
  doc.text(`Telephone : ${params.medecinTel || '___________________________________________________'}`, 20, y); y += 10;

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 95);
  doc.text('Le medecin soussigne certifie que le moyen auxiliaire ci-dessus est :', 20, y); y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('☐ Necessaire et adapte a l\'atteinte a la sante de l\'assure', 22, y); y += 5;
  doc.text('☐ Indispensable pour les deplacements, les soins ou la communication', 22, y); y += 5;
  doc.text('☐ Le moyen le plus simple et economique repondant au besoin', 22, y);
  y += 10;

  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(148, 163, 184);
  doc.text('Cachet et signature du medecin :', 20, y);
  y += 15;

  // 6. Remarques
  if (params.remarques) {
    y = sectionTitle(doc, y, '6', 'REMARQUES COMPLEMENTAIRES');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(params.remarques, 20, y);
    y += 10;
  }

  // Signatures
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Lieu et date : ________________________________________', 20, y);
  doc.text('Signature de l\'assure / representant legal :', 20, y + 10);
  y += 12;
  addSignatureBlock(doc, y, 'Signature', 'Reserve a l\'assurance');
  y += 4;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text(`Formulaire etabli le ${format(new Date(), 'dd MMMM yyyy', { locale: fr })} — ${SA24.name}`, 20, y);

  addFooterNote(doc, `${SA24.name} — Demande Moyens Auxiliaires — Conforme LiMA/OMAV`);
}

/* ================================================================
   UTILITY: AI-ASSISTED ACCOMPANYING LETTER GENERATOR
   Generates text for demand letters based on patient context
   ================================================================ */
export function generateLettreAccompagnement(
  type: 'pc-avs' | 'allocation-impotente' | 'moyens-auxiliaires',
  patient: { firstName: string; lastName: string; dob: string; avs: string },
  context?: string,
): string {
  const name = `${patient.firstName} ${patient.lastName}`;
  const ref = `SA24-${type.toUpperCase()}-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
  const date = format(new Date(), 'dd MMMM yyyy', { locale: fr });

  const templates: Record<string, { subject: string; intro: string; body: string; close: string }> = {
    'pc-avs': {
      subject: 'Demande de Prestations Complementaires AVS',
      intro: `Par la presente, nous sollicitons l'octroi de prestations complementaires (PC) a l'AVS pour ${name}, ne(e) le ${patient.dob}, assuré(e) AVS ${patient.avs}.`,
      body: `M. / Mme ${patient.lastName} presente une sante fragile qui limite considerablement ses capacites dans les actes de la vie quotidienne. L'etat de sante actuel se caracterise par une fatigabilite importante, des douleurs chroniques limitant la mobilite, et une perte d'autonomie progressive necessitant un soutien regulier pour les taches menageres et les deplacements. Sur le plan psychique, la personne montre des signes d'anxiete lies a sa perte d'autonomie et un isolement social croissant. Ces elements, combines a des ressources financieres tres limitees, justifient pleinement l'octroi de prestations complementaires, sans lesquelles le maintien a domicile serait gravement compromis.`,
      close: 'Nous vous remercions de l\'attention que vous porterez a cette demande et restons a votre disposition pour toute information complementaire.',
    },
    'allocation-impotente': {
      subject: 'Demande d\'Allocation pour Impotent AVS/AI',
      intro: `Nous avons l'honneur de deposer une demande d'allocation pour impotent en faveur de ${name}, ne(e) le ${patient.dob}, assuré(e) ${patient.avs}.`,
      body: `L'evaluation clinique met en evidence une dependance significative dans les actes ordinaires de la vie. ${patient.lastName} necessite une aide reguliere et importante pour s'habiller, se laver, se nourrir et se deplacer, tant a l'interieur qu'a l'exterieur du domicile. La situation s'est aggravee au cours des derniers mois, avec une perte progressive d'autonomie liee a une deterioration de l'etat general. L'aidant principal consacre plusieurs heures par jour a l'accompagnement et a la surveillance de la personne. Sans cette aide exterieure, le placement en institution serait inevitable. Le besoin de surveillance est permanent, notamment en raison de troubles cognitifs et d'un risque de chutes.`,
      close: 'Nous vous prions d\'examiner favorablement cette demande et demeurons a votre disposition pour tout renseignement complementaire ou evaluation a domicile.',
    },
    'moyens-auxiliaires': {
      subject: 'Demande de Moyens Auxiliaires (LiMA/OMAV)',
      intro: `Par la presente, nous sollicitons la prise en charge d'un moyen auxiliaire pour ${name}, ne(e) le ${patient.dob}, assuré(e) ${patient.avs}.`,
      body: `L'etat de sante de M. / Mme ${patient.lastName} justifie pleinement le moyen auxiliaire demande. Les limitations fonctionnelles actuelles empechent la personne d'accomplir de maniere autonome les gestes essentiels de la vie quotidienne. Ce moyen auxiliaire constitue une condition indispensable au maintien a domicile et permettrait de reduire significativement la dependance vis-a-vis des aidants. Sur le plan psychologique, l'acces a cet equipement restaurerait une part d'autonomie precieuse pour le moral et la qualite de vie de la personne. La solution proposee est la plus economique et la mieux adaptee a la situation clinique.`,
      close: 'Nous vous remercions de bien vouloir examiner cette demande avec bienveillance et restons a votre disposition pour transmettre tout document ou evaluation que vous jugeriez necessaire.',
    },
  };

  const t = templates[type];
  let lettre = `${SA24.name}\n${SA24.addr}\n${SA24.tel} | ${SA24.email}\n\n`;
  lettre += `${SA24.addr}, le ${date}\n\n`;
  lettre += `Reference : ${ref}\n\n`;
  lettre += `Objet : ${t.subject}\n\n`;
  lettre += `Madame, Monsieur,\n\n`;
  lettre += `${t.intro}\n\n`;
  lettre += `${t.body}\n\n`;
  if (context) {
    lettre += `Precisions complementaires :\n${context}\n\n`;
  }
  lettre += `${t.close}\n\n`;
  lettre += `Nous vous prions d'agreer, Madame, Monsieur, nos salutations respectueuses.\n\n`;
  lettre += `${SA24.name}\nLe Directeur`;
  return lettre;
}
