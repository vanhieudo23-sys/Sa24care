"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const logger_1 = require("../utils/logger");
const router = (0, express_1.Router)();
// GET / — list all partners
router.get('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const partners = await prisma_1.prisma.caregiver.findMany({
            orderBy: { fullName: 'asc' },
            select: {
                id: true,
                email: true,
                fullName: true,
                type: true,
                lastLogin: true,
                createdAt: true,
            },
        });
        res.json({ data: partners, count: partners.length });
    }
    catch (error) {
        logger_1.logger.error('Fetch partners error:', error.stack);
        res.status(500).json({ error: 'Failed to fetch partners' });
    }
});
// POST / — create partner
router.post('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { email, fullName, type } = req.body;
        if (!email || !fullName)
            return res.status(400).json({ error: 'Email and full name are required' });
        const partner = await prisma_1.prisma.caregiver.create({
            data: {
                email,
                fullName,
                type: type || 'independent',
                password: Math.random().toString(36).slice(-8),
            },
        });
        res.status(201).json(partner);
    }
    catch (error) {
        logger_1.logger.error('Create partner error:', error.stack);
        res.status(500).json({ error: 'Failed to create partner' });
    }
});
// POST /register — Partner registration with Patient AVS check
router.post('/register', async (req, res) => {
    const { email, patientAvs, fullName } = req.body;
    try {
        // 1. Verify patient AVS
        const patient = await prisma_1.prisma.patient.findFirst({
            where: { avsNumber: patientAvs }
        });
        if (!patient) {
            return res.status(404).json({ error: 'Patient non trouvé avec ce numéro AVS. Veuillez contacter l\'administration.' });
        }
        // 2. Generate automatic password
        const tempPassword = Math.random().toString(36).slice(-8);
        // 3. Create or update partner
        const partner = await prisma_1.prisma.caregiver.upsert({
            where: { email },
            update: { password: tempPassword, fullName: fullName || undefined },
            create: {
                email,
                password: tempPassword,
                fullName: fullName || 'Partenaire Médical',
                type: 'independent'
            }
        });
        // In a real app, send email here. For demo, return it.
        res.json({
            message: 'Inscription réussie. Votre mot de passe a été généré automatiquement.',
            tempPassword // Returning for demo purposes
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Échec de l\'inscription' });
    }
});
// POST /login — Secure portal login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const partner = await prisma_1.prisma.caregiver.findUnique({ where: { email } });
        if (!partner || partner.password !== password) {
            return res.status(401).json({ error: 'Identifiants invalides' });
        }
        // Record history
        await prisma_1.prisma.partnerLoginHistory.create({
            data: {
                partnerId: partner.id,
                ipAddress: req.ip,
                userAgent: req.headers['user-agent']
            }
        });
        await prisma_1.prisma.caregiver.update({
            where: { id: partner.id },
            data: { lastLogin: new Date() }
        });
        res.json({ partner, token: 'fake-jwt-token' }); // In real app, generate real JWT
    }
    catch (error) {
        res.status(500).json({ error: 'Échec de la connexion' });
    }
});
// GET /history — Connection history
router.get('/history/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        const history = await prisma_1.prisma.partnerLoginHistory.findMany({
            where: { partnerId: req.params.id },
            orderBy: { loginTime: 'desc' },
            take: 10
        });
        res.json(history);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch history' });
    }
});
// POST /change-password
router.post('/change-password', auth_1.authenticateJWT, async (req, res) => {
    const { id, newPassword } = req.body;
    try {
        await prisma_1.prisma.caregiver.update({
            where: { id },
            data: { password: newPassword }
        });
        res.json({ message: 'Mot de passe mis à jour' });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update password' });
    }
});
exports.default = router;
