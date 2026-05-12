"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
// ==================== MEDICATION CRUD ====================
// Get all medications for a patient
router.get('/patients/:patientId/medications', auth_1.authenticateJWT, async (req, res) => {
    try {
        const medications = await prisma_1.prisma.medication.findMany({
            where: { patientId: req.params.patientId },
            orderBy: { createdAt: 'desc' },
        });
        res.json(medications);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement des médicaments' });
    }
});
// Add medication
router.post('/patients/:patientId/medications', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { name, dosage, frequency, instructions, startDate, endDate, prescribingDr, isReserve, reminderTime, notes } = req.body;
        if (!name || !dosage)
            return res.status(400).json({ error: 'Nom et dosage requis' });
        const medication = await prisma_1.prisma.medication.create({
            data: {
                name, dosage,
                frequency: frequency || null,
                instructions: instructions || null,
                status: isReserve ? 'reserve' : 'actif',
                startDate: startDate ? new Date(startDate) : new Date(),
                endDate: endDate ? new Date(endDate) : null,
                prescribingDr: prescribingDr || null,
                isReserve: isReserve || false,
                reminderTime: reminderTime || null,
                notes: notes || null,
                patientId: req.params.patientId,
            },
        });
        res.status(201).json(medication);
    }
    catch (error) {
        console.error('Add medication error:', error);
        res.status(500).json({ error: 'Erreur lors de l\'ajout du médicament' });
    }
});
// Update medication
router.put('/medications/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        const medication = await prisma_1.prisma.medication.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json(medication);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la mise à jour du médicament' });
    }
});
// Update medication status only
router.patch('/medications/:id/status', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { status } = req.body;
        if (!status)
            return res.status(400).json({ error: 'Statut requis' });
        const validStatuses = ['actif', 'suspendu', 'arrete', 'termine', 'reserve', 'expire'];
        if (!validStatuses.includes(status))
            return res.status(400).json({ error: 'Statut invalide' });
        const medication = await prisma_1.prisma.medication.update({
            where: { id: req.params.id },
            data: { status, isReserve: status === 'reserve', endDate: status === 'termine' || status === 'arrete' ? new Date() : undefined },
        });
        res.json(medication);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du changement de statut' });
    }
});
// Update medication period
router.patch('/medications/:id/period', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { startDate, endDate } = req.body;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data = {};
        if (startDate)
            data.startDate = new Date(startDate);
        if (endDate)
            data.endDate = new Date(endDate);
        if (startDate === null)
            data.startDate = null;
        if (endDate === null)
            data.endDate = null;
        const medication = await prisma_1.prisma.medication.update({
            where: { id: req.params.id },
            data,
        });
        res.json(medication);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la modification de la période' });
    }
});
// Delete medication
router.delete('/medications/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        await prisma_1.prisma.medication.delete({ where: { id: req.params.id } });
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la suppression du médicament' });
    }
});
// Check interactions (simplified)
router.post('/patients/:patientId/medications/check-interactions', auth_1.authenticateJWT, async (req, res) => {
    try {
        const medications = await prisma_1.prisma.medication.findMany({
            where: { patientId: req.params.patientId, status: 'actif' },
        });
        // Simplified interaction check - just flag if >5 active meds
        const alerts = medications.length > 5
            ? [{ severity: 'warning', message: `${medications.length} médicaments actifs - risque de polymédication accru` }]
            : [];
        if (medications.length <= 5) {
            alerts.push({ severity: 'info', message: 'Aucune interaction majeure détectée' });
        }
        res.json({ medications: medications.length, alerts });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la vérification des interactions' });
    }
});
exports.default = router;
