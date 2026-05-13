"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
// GET /patient/:patientId — get observations for a patient
router.get('/patient/:patientId', auth_1.authenticateJWT, async (req, res) => {
    try {
        const observations = await prisma_1.prisma.clinicalObservation.findMany({
            where: { patientId: req.params.patientId },
            orderBy: { date: 'desc' },
            include: {
                observedBy: { select: { id: true, firstName: true, lastName: true, role: true } }
            }
        });
        res.json({ data: observations, count: observations.length });
    }
    catch (error) {
        console.error('Fetch observations error:', error);
        res.status(500).json({ error: 'Failed to fetch observations' });
    }
});
// POST / — create observation
router.post('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { patientId, observedById, category, observation, severity } = req.body;
        if (!patientId || !observedById || !category || !observation) {
            return res.status(400).json({ error: 'patientId, observedById, category, observation are required' });
        }
        const record = await prisma_1.prisma.clinicalObservation.create({
            data: {
                patientId,
                observedById,
                category,
                observation,
                severity: severity || 'normal',
                date: new Date()
            },
            include: {
                observedBy: { select: { id: true, firstName: true, lastName: true, role: true } }
            }
        });
        res.status(201).json(record);
    }
    catch (error) {
        console.error('Create observation error:', error);
        res.status(500).json({ error: 'Failed to create observation' });
    }
});
exports.default = router;
