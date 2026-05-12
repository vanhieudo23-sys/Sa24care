"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Get OPAS Catalog
router.get('/catalog', auth_1.authenticateJWT, async (req, res) => {
    try {
        const prestations = await prisma.prestationOPAS.findMany({
            orderBy: { code: 'asc' }
        });
        res.json(prestations);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch OPAS catalog' });
    }
});
// Get OPAS Plans for a patient
router.get('/plans/:patientId', auth_1.authenticateJWT, async (req, res) => {
    try {
        const plans = await prisma.planOPASPatient.findMany({
            where: { patientId: String(req.params.patientId) },
            orderBy: { dateDebut: 'desc' }
        });
        res.json(plans);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch OPAS plans' });
    }
});
// Create/Update OPAS Plan
router.post('/plans', auth_1.authenticateJWT, async (req, res) => {
    const { patientId, dateDebut, dateFin, motif, status, prestations } = req.body;
    try {
        const plan = await prisma.planOPASPatient.create({
            data: {
                patientId,
                dateDebut: new Date(dateDebut),
                dateFin: new Date(dateFin),
                status: status || 'brouillon',
                prestations: JSON.stringify(prestations)
            }
        });
        res.status(201).json(plan);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to save OPAS plan' });
    }
});
exports.default = router;
