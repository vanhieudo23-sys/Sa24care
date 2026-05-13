"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateAppointment = exports.getPendingValidation = exports.generateSalaryPDF = exports.detectDuplicates = exports.launchBillingCycle = exports.calculateParticipation = exports.generateQRBill = exports.generateTarmedXML = exports.getBillingAnalytics = void 0;
const prisma_1 = require("../utils/prisma");
// LAMal OPAS tariffs (2026)
const TARIFS_LAMAL = {
    A: 76.90, // Évaluation et conseils
    B: 63.00, // Examens et traitements
    C: 52.60, // Soins de base
};
const TARIF_MENAGE = 37.90; // CHF/h
const TARIF_TRANSPORT = 45.00; // CHF/h (ou 0.70/km)
const TARIF_REPAS = 14.00; // CHF/unité
const PARTICIPATION_JOURNALIERE_BERNE = 15.35; // CHF/jour
const TVA_RATE = 0.077;
function genInvoiceNum() {
    const n = new Date();
    return `F-${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}${String(n.getDate()).padStart(2, '0')}${String(n.getHours()).padStart(2, '0')}${String(Math.floor(Math.random() * 100)).padStart(2, '0')}`;
}
function formatCHF(v) {
    return `${v.toLocaleString('fr-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} CHF`;
}
function escapeXml(unsafe) {
    return unsafe.replace(/[<>&'"]/g, (c) => {
        switch (c) {
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '&': return '&amp;';
            case '\'': return '&apos;';
            case '"': return '&quot;';
            default: return c;
        }
    });
}
// ==================== BILLING ANALYTICS ====================
const getBillingAnalytics = async (req, res) => {
    try {
        const { year, month } = req.query;
        const y = parseInt(year) || new Date().getFullYear();
        const m = parseInt(month) || new Date().getMonth() + 1;
        const startDate = new Date(y, m - 1, 1);
        const endDate = new Date(y, m, 0);
        const appointments = await prisma_1.prisma.appointment.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                estValide: true
            },
        });
        let soinsA = 0, soinsB = 0, soinsC = 0, menages = 0, transport = 0, participation = 0;
        for (const a of appointments) {
            const hours = (a.durationMinutes || 0) / 60;
            if (a.appointmentType?.includes('A') || a.description?.toLowerCase()?.includes('cat a'))
                soinsA += hours * TARIFS_LAMAL.A;
            else if (a.appointmentType?.includes('B') || a.description?.toLowerCase()?.includes('cat b'))
                soinsB += hours * TARIFS_LAMAL.B;
            else if (a.appointmentType?.includes('C') || a.description?.toLowerCase()?.includes('cat c'))
                soinsC += hours * TARIFS_LAMAL.C;
            else if (a.appointmentType?.includes('menage'))
                menages += hours * TARIF_MENAGE;
            else if (a.appointmentType?.includes('transport'))
                transport += hours * TARIF_TRANSPORT;
        }
        const allInvoices = await prisma_1.prisma.invoice.findMany({
            where: { date: { gte: startDate, lte: endDate } },
        });
        const totalInvoiced = allInvoices.reduce((s, i) => s + i.amount, 0);
        const avances = await prisma_1.prisma.avanceArgentPatient.findMany({
            where: { date: { gte: startDate, lte: endDate } },
        });
        const totalAvances = avances.reduce((s, a) => s + a.montant, 0);
        res.json({
            period: { month: m, year: y },
            totaux: {
                soinsA: Math.round(soinsA * 100) / 100,
                soinsB: Math.round(soinsB * 100) / 100,
                soinsC: Math.round(soinsC * 100) / 100,
                menages: Math.round(menages * 100) / 100,
                transport: Math.round(transport * 100) / 100,
                total: Math.round(totalInvoiced * 100) / 100,
            },
            avances: Math.round(totalAvances * 100) / 100,
            invoiceCount: allInvoices.length,
            appointmentCount: appointments.length,
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de l\'analyse de facturation' });
    }
};
exports.getBillingAnalytics = getBillingAnalytics;
// ==================== TARMED XML GENERATION ====================
const generateTarmedXML = async (req, res) => {
    try {
        const { ordonnance_id, ordonnance_ids, patientId, fromDate, toDate } = req.body;
        if (patientId) {
            const appointments = await prisma_1.prisma.appointment.findMany({
                where: {
                    patientId,
                    date: {
                        gte: fromDate ? new Date(fromDate) : new Date(new Date().getFullYear(), 0, 1),
                        lte: toDate ? new Date(toDate) : new Date(),
                    },
                },
                include: { patient: true, employee: true },
            });
            const invoiceNum = genInvoiceNum();
            let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<invoice:request xmlns:invoice="http://www.forum-datenaustausch.ch/invoice" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.forum-datenaustausch.ch/invoice generalInvoiceRequest_450.xsd" role="production" language="fr">\n`;
            xml += `  <invoice:generalInvoiceRequest>\n`;
            xml += `    <invoice:request_id>${invoiceNum}</invoice:request_id>\n`;
            xml += `    <invoice:request_date>${new Date().toISOString().split('T')[0]}</invoice:request_date>\n`;
            for (const a of appointments) {
                const tarif = a.appointmentType?.includes('A') ? TARIFS_LAMAL.A : a.appointmentType?.includes('B') ? TARIFS_LAMAL.B : TARIFS_LAMAL.C;
                const amount = ((a.durationMinutes || 60) / 60) * tarif;
                xml += `    <invoice:service>\n`;
                xml += `      <invoice:code>${escapeXml(a.appointmentType || '001')}</invoice:code>\n`;
                xml += `      <invoice:tariff_type>001</invoice:tariff_type>\n`;
                xml += `      <invoice:amount unit="CHF">${amount.toFixed(2)}</invoice:amount>\n`;
                xml += `      <invoice:session_date>${new Date(a.date).toISOString().split('T')[0]}</invoice:session_date>\n`;
                xml += `      <invoice:provider_id>${escapeXml(a.employeeId || '')}</invoice:provider_id>\n`;
                xml += `    </invoice:service>\n`;
            }
            xml += `  </invoice:generalInvoiceRequest>\n</invoice:request>`;
            res.setHeader('Content-Type', 'application/xml');
            return res.status(200).send(xml);
        }
        if (ordonnance_ids && Array.isArray(ordonnance_ids)) {
            const results = ordonnance_ids.map(id => ({ id, xml: `<?xml version="1.0" encoding="UTF-8"?>\n<Tarmed><Ordonnance id="${id}"/></Tarmed>`, invoiceNumber: genInvoiceNum() }));
            return res.status(200).json({ results });
        }
        if (ordonnance_id) {
            const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<Tarmed><Ordonnance id="${ordonnance_id}"/></Tarmed>`;
            res.setHeader('Content-Type', 'application/xml');
            return res.status(200).send(xml);
        }
        res.status(400).json({ error: 'Paramètres manquants (patientId, ordonnance_id ou ordonnance_ids)' });
    }
    catch (error) {
        console.error('generateTarmedXML error:', error);
        res.status(500).json({ error: 'Erreur lors de la génération XML Tarmed' });
    }
};
exports.generateTarmedXML = generateTarmedXML;
// ==================== QR-BILL GENERATION ====================
const generateQRBill = async (req, res) => {
    try {
        const { invoiceId } = req.params;
        const invoice = await prisma_1.prisma.invoice.findUnique({ where: { id: invoiceId } });
        if (!invoice)
            return res.status(404).json({ error: 'Facture non trouvée' });
        const patientData = await prisma_1.prisma.patient.findUnique({ where: { id: invoice.patientId } });
        const bankingInfo = await prisma_1.prisma.bankingInfo.findFirst({ where: { isActive: true } });
        const qrBill = {
            invoice: invoice.invoiceNum,
            creditor: {
                name: bankingInfo?.companyName || 'Soins & Accompagnement 24 SA',
                iban: bankingInfo?.qrIban || bankingInfo?.iban || 'CH44 3000 0123 4567 8901 2',
                address: bankingInfo?.address || 'Rue de la Gare 1',
                postalCode: bankingInfo?.postalCode || '2605',
                city: bankingInfo?.city || 'Sonceboz',
                country: 'CH',
            },
            debtor: {
                name: patientData ? `${patientData.firstName} ${patientData.lastName}` : 'N/A',
                address: patientData?.address || '',
            },
            amount: invoice.amount,
            currency: 'CHF',
            reference: invoice.invoiceNum,
            message: `Facture ${invoice.invoiceNum} - Soins & Accompagnement 24`,
            payableBy: new Date(new Date(invoice.date).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        };
        res.json(qrBill);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la génération du QR-bill' });
    }
};
exports.generateQRBill = generateQRBill;
// ==================== PARTICIPATION CANTONALE ====================
const calculateParticipation = async (req, res) => {
    try {
        const { patientId, month, year } = req.query;
        const m = parseInt(month) || new Date().getMonth() + 1;
        const y = parseInt(year) || new Date().getFullYear();
        const startDate = new Date(y, m - 1, 1);
        const endDate = new Date(y, m, 0);
        const appointments = await prisma_1.prisma.appointment.findMany({
            where: { date: { gte: startDate, lte: endDate }, ...(patientId ? { patientId: patientId } : {}) },
            include: { patient: true },
        });
        // Group by patient and count unique days
        const patientDays = new Map();
        for (const a of appointments) {
            const day = new Date(a.date).toISOString().split('T')[0];
            const entry = patientDays.get(a.patientId) || { patient: a.patient, days: new Set(), count: 0 };
            entry.days.add(day);
            entry.count++;
            patientDays.set(a.patientId, entry);
        }
        const participations = Array.from(patientDays.entries()).map(([pid, data]) => ({
            patientId: pid,
            patientName: `${data.patient.firstName} ${data.patient.lastName}`,
            days: data.days.size,
            prestations: data.count,
            tarifJournalier: PARTICIPATION_JOURNALIERE_BERNE,
            zone: 'Berne',
            total: Math.round(data.days.size * PARTICIPATION_JOURNALIERE_BERNE * 100) / 100,
        }));
        const total = Math.round(participations.reduce((s, p) => s + p.total, 0) * 100) / 100;
        res.json({ participations, total, period: { month: m, year: y }, tarifJournalier: PARTICIPATION_JOURNALIERE_BERNE, canton: 'Berne' });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du calcul des participations' });
    }
};
exports.calculateParticipation = calculateParticipation;
// ==================== BILLING CYCLE ====================
const launchBillingCycle = async (req, res) => {
    try {
        const { month, year, type } = req.body;
        const m = parseInt(month) || new Date().getMonth() + 1;
        const y = parseInt(year) || new Date().getFullYear();
        const startDate = new Date(y, m - 1, 1);
        const endDate = new Date(y, m, 0);
        const appointments = await prisma_1.prisma.appointment.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                estValide: true
            },
            include: { patient: true },
        });
        // Group by patient
        const patientGroups = new Map();
        for (const a of appointments) {
            if (!patientGroups.has(a.patientId)) {
                patientGroups.set(a.patientId, { patient: a.patient, prestations: [] });
            }
            patientGroups.get(a.patientId).prestations.push(a);
        }
        const invoices = [];
        for (const [pid, data] of patientGroups) {
            const amount = data.prestations.reduce((s, p) => {
                const hours = (p.durationMinutes || 60) / 60;
                const tarif = (p.appointmentType || '').includes('menage') ? TARIF_MENAGE : TARIFS_LAMAL.C;
                return s + hours * tarif;
            }, 0);
            if (amount > 0) {
                const invoice = await prisma_1.prisma.invoice.create({
                    data: {
                        invoiceNum: genInvoiceNum(),
                        patientId: pid,
                        amount: Math.round(amount * 100) / 100,
                        type: type || 'soins',
                        status: 'PENDING',
                        periodStart: startDate,
                        periodEnd: endDate,
                    },
                });
                invoices.push(invoice);
            }
        }
        res.json({
            success: true,
            message: `Cycle de facturation lancé - ${invoices.length} factures générées`,
            invoicesGenerated: invoices.length,
            totalAmount: Math.round(invoices.reduce((s, i) => s + i.amount, 0) * 100) / 100,
            invoices,
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du lancement du cycle de facturation' });
    }
};
exports.launchBillingCycle = launchBillingCycle;
// ==================== DOUBLONS DETECTION ====================
const detectDuplicates = async (req, res) => {
    try {
        const appointments = await prisma_1.prisma.appointment.findMany({
            where: { date: { gte: new Date(new Date().setMonth(new Date().getMonth() - 1)) } },
            include: { patient: true, employee: true },
        });
        const seen = new Map();
        for (const a of appointments) {
            const key = `${a.patientId}-${new Date(a.date).toISOString().split('T')[0]}-${a.appointmentType}`;
            if (!seen.has(key))
                seen.set(key, []);
            seen.get(key).push(a);
        }
        const duplicates = [];
        for (const [key, entries] of seen) {
            if (entries.length > 1) {
                duplicates.push({
                    key,
                    patient: `${entries[0].patient.firstName} ${entries[0].patient.lastName}`,
                    date: new Date(entries[0].date).toISOString().split('T')[0],
                    type: entries[0].appointmentType,
                    count: entries.length,
                    entries: entries.map(e => ({ id: e.id, employee: `${e.employee.firstName} ${e.employee.lastName}`, time: e.startTime })),
                });
            }
        }
        res.json({ duplicates, total: duplicates.length });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la détection des doublons' });
    }
};
exports.detectDuplicates = detectDuplicates;
// ==================== SALARY PDF (HTML) ====================
const generateSalaryPDF = async (req, res) => {
    try {
        const { salary_data, employeeId, periodMonth, periodYear } = req.body;
        let data = salary_data;
        if (!data && employeeId) {
            const emp = await prisma_1.prisma.staff.findUnique({ where: { id: employeeId } });
            if (emp) {
                const hours = 160;
                const overtime = 0;
                // Recalculate inline
                const hourlyRate = emp.rate || 42.50;
                const overtimeRate = hourlyRate * 1.25;
                const baseSalary = emp.baseSalary || hourlyRate * 160;
                const overtimePay = overtime * overtimeRate;
                const grossSalary = baseSalary + overtimePay;
                const AVS_RATE = 5.3, AC_RATE = 1.1, LPP_RATE = 7.0, IJ_RATE = 1.2;
                const totalDeductions = grossSalary * (AVS_RATE + AC_RATE + LPP_RATE + IJ_RATE) / 100;
                const netSalary = grossSalary - totalDeductions;
                data = {
                    employee: { name: `${emp.firstName} ${emp.lastName}`, role: emp.role },
                    period: { month: periodMonth || 4, year: periodYear || 2026 },
                    prestations: { count: Math.ceil(hours / 8), total_hours: hours },
                    salary_calculation: { net_salary: netSalary },
                };
            }
        }
        if (!data)
            return res.status(400).json({ error: 'Données salariales manquantes' });
        const months = ['', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
        const monthName = months[data.period?.month || 4];
        const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Helvetica', Arial, sans-serif; margin: 30px; color: #1a1a1a; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #1e3a8a; padding-bottom: 15px; }
          .header h2 { color: #1e3a8a; margin: 0; font-size: 24px; }
          .header p { color: #64748b; margin: 5px 0 0 0; font-size: 14px; }
          .section { margin-bottom: 25px; }
          .section-title { font-weight: 700; font-size: 15px; background: #f1f5f9; padding: 8px 12px; border-radius: 6px; margin-bottom: 12px; color: #1e3a8a; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
          td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
          .label { width: 55%; }
          .value { width: 45%; text-align: right; font-weight: 600; }
          .total-row td { background: #fef3c7; font-weight: 700; font-size: 15px; border-bottom: 2px solid #f59e0b; }
          .net-row td { background: #d1fae5; font-weight: 700; font-size: 16px; border-bottom: 2px solid #10b981; color: #065f46; }
          .footer { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 15px; }
          .company-name { font-size: 12px; color: #475569; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>FICHE DE PAIE MENSUELLE</h2>
          <p>${data.employee?.name || 'N/A'} | ${monthName} ${data.period?.year || 2026}</p>
        </div>
        <div class="section">
          <div class="section-title">RÉCAPITULATIF DES PRESTATIONS</div>
          <table>
            <tr><td class="label">Jours travaillés</td><td class="value">${data.prestations?.count || 0}</td></tr>
            <tr><td class="label">Heures totales</td><td class="value">${data.prestations?.total_hours || 0} h</td></tr>
          </table>
        </div>
        <div class="section">
          <div class="section-title">CALCUL DE LA PAIE</div>
          <table>
            <tr class="net-row">
              <td class="label">SALAIRE NET</td>
              <td class="value">${(data.salary_calculation?.net_salary || 0).toFixed(2)} CHF</td>
            </tr>
          </table>
        </div>
        <div class="footer">
          <p class="company-name">Soins & Accompagnement 24 SA — Rue de la Gare 1, 2605 Sonceboz</p>
          <p>Document généré le ${new Date().toLocaleDateString('fr-CH')}</p>
        </div>
      </body>
      </html>
    `;
        res.status(200).json({
            success: true,
            html: htmlContent,
            filename: `Fiche Paie ${data.employee?.name || 'Employe'} - ${monthName}/${data.period?.year || 2026}.pdf`
        });
    }
    catch (error) {
        console.error('generateSalaryPDF error:', error);
        res.status(500).json({ error: 'Erreur lors de la génération du PDF de salaire' });
    }
};
exports.generateSalaryPDF = generateSalaryPDF;
// ==================== PENDING VALIDATION ====================
const getPendingValidation = async (req, res) => {
    try {
        const { month, year } = req.query;
        const m = parseInt(month) || new Date().getMonth() + 1;
        const y = parseInt(year) || new Date().getFullYear();
        const startDate = new Date(y, m - 1, 1);
        const endDate = new Date(y, m, 0);
        const pending = await prisma_1.prisma.appointment.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                estValide: false,
            },
            include: { patient: true, employee: true },
            orderBy: { date: 'asc' },
        });
        res.json(pending);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la récupération des prestations à valider' });
    }
};
exports.getPendingValidation = getPendingValidation;
const validateAppointment = async (req, res) => {
    try {
        const id = req.params.id;
        const appointment = await prisma_1.prisma.appointment.update({
            where: { id },
            data: {
                estValide: true,
                validatedAt: new Date(),
                validatedById: req.user?.id,
            },
        });
        res.json(appointment);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la validation de la prestation' });
    }
};
exports.validateAppointment = validateAppointment;
