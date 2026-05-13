"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_1 = require("../middleware/auth");
const billing_controller_1 = require("../controllers/billing.controller");
const prisma_1 = require("../utils/prisma");
const router = express_1.default.Router();
router.use(auth_1.authenticateJWT);
// Analytics
router.get('/analytics', billing_controller_1.getBillingAnalytics);
// Invoices
router.get('/invoices', async (req, res) => {
    try {
        const { status, patientId } = req.query;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where = {};
        if (status)
            where.status = status;
        if (patientId)
            where.patientId = patientId;
        const invoices = await prisma_1.prisma.invoice.findMany({
            where,
            include: { patient: { select: { firstName: true, lastName: true } } },
            orderBy: { date: 'desc' },
        });
        res.json(invoices);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch invoices' });
    }
});
// Avances Argent
router.get('/avances', async (req, res) => {
    try {
        const { status } = req.query;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where = {};
        if (status)
            where.status = status;
        const avances = await prisma_1.prisma.avanceArgentPatient.findMany({
            where,
            include: { patient: { select: { firstName: true, lastName: true } }, employee: { select: { firstName: true, lastName: true } } },
            orderBy: { date: 'desc' },
        });
        res.json(avances);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch advances' });
    }
});
// Daycare
router.get('/daycare', async (req, res) => {
    try {
        const daycare = await prisma_1.prisma.daycareAttendance.findMany({
            include: { patient: { select: { firstName: true, lastName: true } } },
            orderBy: { date: 'desc' },
        });
        res.json(daycare);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch daycare data' });
    }
});
// Tarmed XML
router.post('/tarmed-xml', billing_controller_1.generateTarmedXML);
// QR-Bill
router.get('/qr-bill/:invoiceId', billing_controller_1.generateQRBill);
// Participation cantonale
router.get('/participation', billing_controller_1.calculateParticipation);
// Billing cycle
router.post('/launch-cycle', billing_controller_1.launchBillingCycle);
// Duplicates
router.get('/duplicates', billing_controller_1.detectDuplicates);
// Salary PDF
router.post('/salary-pdf', billing_controller_1.generateSalaryPDF);
// Validation
router.get('/pending-validation', billing_controller_1.getPendingValidation);
router.put('/appointments/:id/validate', billing_controller_1.validateAppointment);
// Create invoice
router.post('/invoices/create', async (req, res) => {
    try {
        const { patientId, amount, type, periodStart, periodEnd, invoiceNum } = req.body;
        if (!patientId || amount === undefined)
            return res.status(400).json({ error: 'Patient et montant requis' });
        const invoice = await prisma_1.prisma.invoice.create({
            data: {
                invoiceNum: invoiceNum || `F-${Date.now()}`,
                patientId, amount: parseFloat(amount), type: type || 'soins',
                periodStart: periodStart ? new Date(periodStart) : new Date(),
                periodEnd: periodEnd ? new Date(periodEnd) : new Date(),
                status: 'PENDING',
            },
        });
        res.status(201).json(invoice);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la création de la facture' });
    }
});
// Update invoice status
router.put('/invoices/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const invoice = await prisma_1.prisma.invoice.update({
            where: { id: req.params.id },
            data: { status },
        });
        res.json(invoice);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la mise à jour de la facture' });
    }
});
// Bulk status update
router.post('/invoices/bulk-status', async (req, res) => {
    try {
        const { ids, status } = req.body;
        if (!ids || !Array.isArray(ids) || ids.length === 0)
            return res.status(400).json({ error: 'IDs requis' });
        await prisma_1.prisma.invoice.updateMany({
            where: { id: { in: ids } },
            data: { status },
        });
        res.json({ success: true, updated: ids.length, status });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la mise à jour groupée' });
    }
});
exports.default = router;
