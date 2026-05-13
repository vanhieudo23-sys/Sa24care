"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
// ==================== PDCA OBJECTIVES ====================
router.get('/objectives', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { phase } = req.query;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where = { type: { in: ['PDCA', 'OBJECTIVE'] } };
        if (phase)
            where.status = phase;
        const objectives = await prisma_1.prisma.qualityAudit.findMany({
            where,
            include: { staff: { select: { firstName: true, lastName: true } } },
            orderBy: { date: 'desc' },
        });
        res.json(objectives);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement des objectifs PDCA' });
    }
});
router.post('/objectives', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { title, description, staffId, phase, findings, actions } = req.body;
        if (!title)
            return res.status(400).json({ error: 'Titre requis' });
        const objective = await prisma_1.prisma.qualityAudit.create({
            data: { title, type: 'OBJECTIVE', status: phase || 'PLAN', description, staffId, findings, actions, date: new Date() },
        });
        res.status(201).json(objective);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la création de l\'objectif' });
    }
});
router.put('/objectives/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        const objective = await prisma_1.prisma.qualityAudit.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json(objective);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'objectif' });
    }
});
// ==================== QUALITY AUDITS ====================
router.get('/audits', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { type, status } = req.query;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where = {};
        if (type)
            where.type = type;
        if (status)
            where.status = status;
        const audits = await prisma_1.prisma.qualityAudit.findMany({
            where,
            include: { staff: true },
            orderBy: { date: 'desc' },
        });
        res.json(audits);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement des audits qualité' });
    }
});
router.post('/audits', auth_1.authenticateJWT, async (req, res) => {
    try {
        const audit = await prisma_1.prisma.qualityAudit.create({ data: { ...req.body, date: new Date() } });
        res.status(201).json(audit);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la création de l\'audit' });
    }
});
// ==================== PDCA ISSUES (alias for objectives/audits) ====================
router.get('/issues', auth_1.authenticateJWT, async (req, res) => {
    try {
        const objectives = await prisma_1.prisma.qualityAudit.findMany({
            where: { type: { in: ['PDCA', 'OBJECTIVE'] } },
            include: { staff: { select: { firstName: true, lastName: true } } },
            orderBy: { date: 'desc' },
        });
        res.json(objectives);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement des problèmes PDCA' });
    }
});
// ==================== PDCA STATS ====================
router.get('/stats', auth_1.authenticateJWT, async (req, res) => {
    try {
        const [plan, doing, check, act, total] = await Promise.all([
            prisma_1.prisma.qualityAudit.count({ where: { status: 'PLAN' } }),
            prisma_1.prisma.qualityAudit.count({ where: { status: 'DO' } }),
            prisma_1.prisma.qualityAudit.count({ where: { status: 'CHECK' } }),
            prisma_1.prisma.qualityAudit.count({ where: { status: 'ACT' } }),
            prisma_1.prisma.qualityAudit.count(),
        ]);
        res.json({ plan, do: doing, check, act, total });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement des statistiques PDCA' });
    }
});
exports.default = router;
