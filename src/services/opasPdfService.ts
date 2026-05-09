import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format, isValid, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

/* ================================================================
   SA24 — Marque et coordonnees officielles
   ================================================================ */
const SA24 = {
  name: "Soins & Accompagnement 24 S\u00e0rl",
  addr: "Rue de l'Envers 19, 2605 Sonceboz",
  addrLine1: "Rue de l'Envers 19",
  addrLine2: "2605 Sonceboz",
  tel: "+41 79 952 41 22",
  email: "infos@sa24.ch",
  web: "www.soins-accompagnement24.ch",
  rcc: "CHE-xxx.xxx.xxx",
};

/* ================================================================
   LOGO
   ================================================================ */
let cachedLogoData: { src: string; w: number; h: number } | null = null;

function loadLogoBase64(): Promise<{ src: string; w: number; h: number } | null> {
  if (cachedLogoData) return Promise.resolve(cachedLogoData);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxW = 280;
      const ratio = maxW / img.naturalWidth;
      canvas.width = maxW;
      canvas.height = img.naturalHeight * ratio;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      cachedLogoData = { src: canvas.toDataURL('image/png'), w: img.naturalWidth, h: img.naturalHeight };
      resolve(cachedLogoData);
    };
    img.onerror = () => resolve(null);
    img.src = '/logo-sa24.jpg';
  });
}

/* ================================================================
   UTILITAIRES
   ================================================================ */
const safeFormat = (dateStr: any, fmt: string) => {
  if (!dateStr) return '';
  try {
    const d = typeof dateStr === 'string' ? parseISO(dateStr) : new Date(dateStr);
    return isValid(d) ? format(d, fmt, { locale: fr }) : '';
  } catch { return ''; }
};

const formatDate = (dateStr: string) => safeFormat(dateStr, 'dd.MM.yyyy');
const formatDateLong = (dateStr: string) => safeFormat(dateStr, 'dd MMMM yyyy');

const wrapText = (doc: jsPDF, text: string, maxWidth: number): string[] => {
  return doc.splitTextToSize(text, maxWidth);
};

/* ================================================================
   GENERATEUR PDF — MANDAT OPAS COMPLET
   ================================================================ */
export const generateOPASPDF = async (
  patient: {
    lastName?: string;
    firstName?: string;
    address?: string;
    postalCode?: string;
    city?: string;
    dob?: string;
    avs?: string;
    insuranceName?: string;
    insuranceNumber?: string;
    cardNumber?: string;
    phone?: string;
  },
  prestations: Array<{
    code: string;
    label: string;
    quantite: number;
    tarifUnitaire: number;
    domaine?: string;
    frequence?: string;
    dureeMinutes?: number;
    categorie?: string;
    instructions?: string;
    qualif?: string;
  }>,
  totals: { A?: number; B?: number; C?: number; N?: number },
  extra: {
    motif?: string;
    validFrom?: string;
    validTo?: string;
    duration?: string;
    diagnostics?: string;
    medecinNom?: string;
    medecinRcc?: string;
    medecinAdresse?: string;
    medecinTel?: string;
  } = {}
) => {
  try {
    const logo = await loadLogoBase64();
    const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();
    const m = 18;

    // Police par défaut
    doc.setFont('helvetica');

    // --- EN-TÊTE : LOGO + INFOS SA24 ---
    const logoW = 42;
    if (logo) {
      const logoH = logoW * (logo.h / logo.w);
      doc.addImage(logo.src, 'PNG', m, 12, logoW, logoH);
    }

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text(SA24.addr, m, 36);
    doc.text(`T\u00e9l: ${SA24.tel} | E-mail: ${SA24.email}`, m, 40);
    doc.text(`Web: ${SA24.web}`, m, 44);

    // --- CADRE PATIENT ---
    const cardW = 75;
    const cardX = w - m - cardW;
    doc.setDrawColor(180, 180, 180);
    doc.setLineWidth(0.2);
    doc.rect(cardX, 12, cardW, 38);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('PATIENT / CLIENT', cardX + 3, 17);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);

    const pFull = `${patient.lastName || ''} ${patient.firstName || ''}`.toUpperCase();
    let cardY = 23;
    doc.text(pFull || 'N/A', cardX + 3, cardY); cardY += 5;
    if (patient.dob) { doc.text(`N\u00e9(e): ${formatDate(patient.dob)}`, cardX + 3, cardY); cardY += 5; }
    if (patient.address) { doc.text(patient.address, cardX + 3, cardY); cardY += 5; }
    if (patient.avs) { doc.text(`AVS: ${patient.avs}`, cardX + 3, cardY); cardY += 5; }
    else { doc.text(`N\u00b0 Assur\u00e9: ${patient.insuranceNumber || ''}`, cardX + 3, cardY); cardY += 5; }

    // --- LIGNE DE SÉPARATION ---
    doc.setDrawColor(30, 58, 95);
    doc.setLineWidth(0.6);
    doc.line(m, 52, w - m, 52);

    // --- TITRE DU DOCUMENT ---
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text('PRESCRIPTION M\u00c9DICALE (OPAS)', w / 2, 62, { align: 'center' });
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 100, 100);
    doc.text("(Ordonnance au sens de l'article 7 OPAS / OAMal)", w / 2, 68, { align: 'center' });

    // === 1. INDICATIONS ET DIAGNOSTICS ===
    let y = 80;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text('1. INDICATIONS M\u00c9DICALES ET DIAGNOSTICS', m, y);
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(m, y + 2, w - m, y + 2);
    y += 8;

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);

    const motifText = extra.motif || 'Maladie / Accident';
    doc.text(`Type de prescription : ${motifText}`, m, y); y += 5;

    const dateFrom = formatDate(extra.validFrom || '');
    const dateTo = formatDate(extra.validTo || '');
    const duree = extra.duration || (dateFrom && dateTo ? `${dateFrom} \u2013 ${dateTo}` : '\u00e0 d\u00e9finir');
    doc.text(`Validit\u00e9 : du ${dateFrom} au ${dateTo} (${duree})`, m, y); y += 7;

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text('Diagnostics infirmiers / Observations cliniques :', m, y); y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    const diagText = extra.diagnostics || "Aucun diagnostic sp\u00e9cifi\u00e9. \u00c9valuation g\u00e9riatrique standard des besoins en soins \u00e0 domicile.";
    const diagLines = wrapText(doc, diagText, w - m * 2);
    diagLines.forEach(line => { doc.text(line, m, y); y += 4; });
    y += 4;

    // === 2. RÉSUMÉ DES PRESTATIONS ===
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text('2. R\u00c9SUM\u00c9 DES PRESTATIONS', m, y); y += 5;

    const sumA = totals?.A || 0;
    const sumB = totals?.B || 0;
    const sumC = totals?.C || 0;
    const sumN = totals?.N || 0;

    autoTable(doc, {
      startY: y,
      margin: { left: m, right: m },
      head: [['Art. OPAS', 'Cat\u00e9gorie de soins', 'Temps hebdo. estim\u00e9', 'Co\u00fbt mensuel est. (CHF)']],
      body: [
        ['Art. 7 al. 2 let. a', 'A : \u00c9valuation, conseils et coordination', `${Math.round(sumA / 60 * 100) / 100 || 0} h`, `${(sumA).toFixed(2)}`],
        ['Art. 7 al. 2 let. b', 'B : Examens et traitements (soins techniques)', `${Math.round(sumB / 60 * 100) / 100 || 0} h`, `${(sumB).toFixed(2)}`],
        ['Art. 7 al. 2 let. c', 'C : Soins de base', `${Math.round(sumC / 60 * 100) / 100 || 0} h`, `${(sumC).toFixed(2)}`],
        ...(sumN > 0 ? [['Hors OPAS', 'M\u00e9nage / Aide domestique', `${Math.round(sumN / 60 * 100) / 100 || 0} h`, `${(sumN).toFixed(2)}`]] : []),
      ],
      theme: 'striped',
      headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontSize: 8.5, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8.5, cellPadding: 2.5, textColor: [50, 50, 50] },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      columnStyles: {
        0: { cellWidth: 35, fontStyle: 'bold' },
        2: { halign: 'right' },
        3: { halign: 'right', fontStyle: 'bold' },
      },
      foot: [[
        { content: 'TOTAL MENSUEL ESTIM\u00c9', colSpan: 3, styles: { halign: 'right', fontStyle: 'bold', fontSize: 9 } },
        { content: `${(sumA + sumB + sumC + sumN).toFixed(2)} CHF`, styles: { fontStyle: 'bold', fontSize: 9, halign: 'right' } }
      ]],
      footStyles: { fillColor: [240, 242, 245], textColor: [30, 58, 95] },
    });
    y = (doc as any).lastAutoTable.finalY + 10;

    // === 3. MÉDECIN PRESCRIPTEUR ===
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text('3. M\u00c9DECIN PRESCRIPTEUR', m, y);
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(m, y + 2, w - m, y + 2);
    y += 8;

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    doc.text(`Nom du m\u00e9decin : ${extra.medecinNom || '___________________________________'}`, m, y); y += 6;
    doc.text(`RCC / GLN : ${extra.medecinRcc || '___________________________________________'}`, m, y);
    doc.text(`Adresse / Timbre : ${extra.medecinAdresse || '____________________________________'}`, w / 2 + 5, y); y += 7;
    doc.text(`T\u00e9l\u00e9phone : ${extra.medecinTel || '___________________________________________'}`, m, y);
    y += 6;

    // === PAGE 2 : DÉTAIL DES PRESTATIONS ===
    if (prestations.length > 0) {
      doc.addPage();

      // Header page 2
      if (logo) {
        const logoH2 = logoW * (logo.h / logo.w);
        doc.addImage(logo.src, 'PNG', m, 12, logoW, logoH2);
      }
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 58, 95);
      doc.text('ANNEXE : D\u00c9TAIL DES PRESTATIONS OPAS', w / 2, 24, { align: 'center' });

      // Tableau détaillé
      const prestationBody = prestations.map((p) => {
        const duree = p.dureeMinutes ? `${p.dureeMinutes} min` : (p.frequence || '\u2014');
        const total = p.quantite * p.tarifUnitaire;
        return [
          p.code,
          p.label + (p.instructions ? `\n\u2192 ${p.instructions}` : ''),
          p.categorie || (p.domaine || '\u2014'),
          p.frequence || '\u2014',
          duree,
          p.qualif || 'ASSC/IDE',
          { content: `${total.toFixed(2)}`, styles: { halign: 'right' } },
        ];
      });

      autoTable(doc, {
        startY: 30,
        margin: { left: m, right: m },
        head: [['Code', 'Prestation & Instructions', 'Cat.', 'Fr\u00e9quence', 'Dur\u00e9e', 'Qualif.', 'CHF/mois']],
        body: prestationBody,
        theme: 'grid',
        styles: { fontSize: 7.5, cellPadding: 2.5, textColor: [50, 50, 50] },
        headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontSize: 7.5, fontStyle: 'bold' },
        columnStyles: {
          0: { cellWidth: 16, fontStyle: 'bold' },
          1: { cellWidth: 55 },
          2: { cellWidth: 14, halign: 'center' },
          3: { cellWidth: 22, halign: 'center' },
          4: { cellWidth: 18, halign: 'center' },
          5: { cellWidth: 18, halign: 'center' },
          6: { cellWidth: 22, halign: 'right' },
        },
        foot: [[
          { content: 'TOTAL MENSUEL', colSpan: 6, styles: { halign: 'right', fontStyle: 'bold', fontSize: 8.5 } },
          { content: `${(sumA + sumB + sumC).toFixed(2)} CHF`, styles: { fontStyle: 'bold', fontSize: 8.5, halign: 'right' } },
        ]],
        footStyles: { fillColor: [240, 242, 245], textColor: [30, 58, 95] },
      });

      y = (doc as any).lastAutoTable.finalY + 8;
    }

    // === CALCUL EXACT ===
    const totalGlobalA = prestations.filter(p => p.domaine === 'A').reduce((s, p) => s + p.quantite * p.tarifUnitaire, 0);
    const totalGlobalB = prestations.filter(p => p.domaine === 'B').reduce((s, p) => s + p.quantite * p.tarifUnitaire, 0);
    const totalGlobalC = prestations.filter(p => p.domaine === 'C').reduce((s, p) => s + p.quantite * p.tarifUnitaire, 0);
    const totalGlobal = totalGlobalA + totalGlobalB + totalGlobalC;

    // --- RÉCAPITULATIF FINANCIER ---
    if (prestations.length > 0 && y < h - 60) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 58, 95);
      doc.text('R\u00c9CAPITULATIF FINANCIER', m, y); y += 6;

      autoTable(doc, {
        startY: y,
        margin: { left: m, right: m },
        head: [['Domaine', 'Total CHF/mois', 'Part assurance', 'Part patient (quote-part)']],
        body: [
          ['A - \u00c9valuation & Conseils', `${totalGlobalA.toFixed(2)}`, `${(totalGlobalA * 0.9).toFixed(2)}`, `${(totalGlobalA * 0.1).toFixed(2)}`],
          ['B - Examens & Traitements', `${totalGlobalB.toFixed(2)}`, `${(totalGlobalB * 0.9).toFixed(2)}`, `${(totalGlobalB * 0.1).toFixed(2)}`],
          ['C - Soins de Base', `${totalGlobalC.toFixed(2)}`, `${(totalGlobalC * 0.9).toFixed(2)}`, `${(totalGlobalC * 0.1).toFixed(2)}`],
        ],
        theme: 'plain',
        headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
        bodyStyles: { fontSize: 8, textColor: [50, 50, 50] },
        columnStyles: { 0: { fontStyle: 'bold' }, 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
        foot: [[
          { content: 'TOTAL', colSpan: 1, styles: { fontStyle: 'bold', fontSize: 9 } },
          { content: `${totalGlobal.toFixed(2)}`, styles: { halign: 'right', fontStyle: 'bold', fontSize: 9 } },
          { content: `${(totalGlobal * 0.9).toFixed(2)}`, styles: { halign: 'right', fontStyle: 'bold', fontSize: 9 } },
          { content: `${(totalGlobal * 0.1).toFixed(2)}`, styles: { halign: 'right', fontStyle: 'bold', fontSize: 9 } },
        ]],
        footStyles: { fillColor: [240, 242, 245], textColor: [30, 58, 95], fontStyle: 'bold' },
      });

      y = (doc as any).lastAutoTable.finalY + 5;
      doc.setFontSize(7);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(120, 120, 120);
      doc.text('* Estimation bas\u00e9e sur une quote-part de 10% et franchise \u00e9puis\u00e9e. Montants indicatifs sujets \u00e0 validation par l\'assureur.', m, y);
    }

    // === 4. SIGNATURES ===
    if (y < h - 50) {
      y = Math.max(y + 15, h - 55);
    }

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.text('Signature du m\u00e9decin prescripteur', m, y);
    doc.text(`Signature de l'organisation (SA24)`, w - m - 60, y);
    y += 4;

    doc.setDrawColor(150, 150, 150);
    doc.setLineWidth(0.4);
    doc.line(m, y + 12, m + 65, y + 12);
    doc.line(w - m - 65, y + 12, w - m, y + 12);
    y += 16;

    doc.setFontSize(7);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(130, 130, 130);
    doc.text('Lieu et date : __________________________', m, y);
    doc.text(`Sonceboz, le ${format(new Date(), 'dd.MM.yyyy')}`, w - m - 65, y);

    // --- PIED DE PAGE ---
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      const footY = h - 8;
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(160, 160, 160);
      doc.text(
        `${SA24.name} \u2014 Mandat OPAS \u2014 G\u00e9n\u00e9r\u00e9 le ${format(new Date(), 'dd.MM.yyyy \u00e0 HH:mm')} \u2014 Page ${i}/${pageCount}`,
        w / 2,
        footY,
        { align: 'center' }
      );
    }

    // Téléchargement
    const fileName = `OPAS_Mandat_${patient.lastName || 'Patient'}_${format(new Date(), 'yyyyMMdd_HHmm')}.pdf`;
    doc.save(fileName);

    return fileName;
  } catch (error) {
    console.error('Erreur génération PDF OPAS:', error);
    throw error;
  }
};

/* ================================================================
   GENERATEUR PDF — MANDAT SIMPLE (format court)
   ================================================================ */
export const generateOPASPdfSimple = async (
  patient: { lastName?: string; firstName?: string; dob?: string; insuranceNumber?: string },
  plan: {
    domaine?: string;
    dateDebut?: string;
    dateFin?: string;
    motif?: string;
    notes?: string;
    prestations?: Array<{ code: string; label: string; quantite: number; tarifUnitaire: number; domaine?: string; frequence?: string }>;
  }
) => {
  const prestations = plan.prestations || [];
  const totals = {
    A: prestations.filter(p => p.domaine === 'A').reduce((s, p) => s + p.quantite * p.tarifUnitaire, 0),
    B: prestations.filter(p => p.domaine === 'B').reduce((s, p) => s + p.quantite * p.tarifUnitaire, 0),
    C: prestations.filter(p => p.domaine === 'C').reduce((s, p) => s + p.quantite * p.tarifUnitaire, 0),
    N: 0,
  };

  return generateOPASPDF(patient, prestations, totals, {
    motif: plan.motif || `\u00c9valuation OPAS domaine ${plan.domaine || ''}`,
    validFrom: plan.dateDebut,
    validTo: plan.dateFin,
    diagnostics: plan.notes || '',
  });
};
