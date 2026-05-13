"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_1 = require("../middleware/auth");
const client_1 = require("@prisma/client");
const billing_controller_1 = require("../controllers/billing.controller");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
router.use(auth_1.authenticateJWT);
// Get all invoices
router.get('/invoices', async (req, res) => {
    try {
        const invoices = await prisma.invoice.findMany({
            include: { patient: true },
            orderBy: { date: 'desc' }
        });
        res.json(invoices);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch invoices' });
    }
});
// Get Avances Argent
router.get('/avances', async (req, res) => {
    try {
        const avances = await prisma.avanceArgentPatient.findMany({
            include: { patient: true, employee: true },
            orderBy: { date: 'desc' }
        });
        res.json(avances);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch advances' });
    }
});
// Get Daycare Attendance
router.get('/daycare', async (req, res) => {
    try {
        const daycare = await prisma.daycareAttendance.findMany({
            include: { patient: true },
            orderBy: { date: 'desc' }
        });
        res.json(daycare);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch daycare data' });
    }
});
router.post('/tarmed-xml', billing_controller_1.generateTarmedXML);
router.post('/salary-pdf', billing_controller_1.generateSalaryPDF);
exports.default = router;
