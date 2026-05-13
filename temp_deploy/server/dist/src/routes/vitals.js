"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
// GET /patient/:patientId — get vital signs for patient
router.get('/patient/:patientId', auth_1.authenticateJWT, async (req, res) => {
    try {
        const vitals = await prisma_1.prisma.vitalSign.findMany({
            where: { patientId: req.params.patientId },
            orderBy: { date: 'desc' }
        });
        res.json({ data: vitals, count: vitals.length });
    }
    catch (error) {
        console.error('Fetch vitals error:', error);
        res.status(500).json({ error: 'Failed to fetch vitals' });
    }
});
// POST / — create vital sign
router.post('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { patientId, type, value, date } = req.body;
        if (!patientId || !type || !value) {
            return res.status(400).json({ error: 'patientId, type, value are required' });
        }
        const vital = await prisma_1.prisma.vitalSign.create({
            data: {
                patientId,
                type,
                value: String(value),
                date: date ? new Date(date) : new Date()
            }
        });
        res.status(201).json(vital);
    }
    catch (error) {
        console.error('Create vital sign error:', error);
        res.status(500).json({ error: 'Failed to create vital sign' });
    }
});
exports.default = router;
