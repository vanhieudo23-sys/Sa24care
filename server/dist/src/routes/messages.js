"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const nodemailer_1 = __importDefault(require("nodemailer"));
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
// Configure Nodemailer (You can replace this with actual SMTP credentials in production)
const transporter = nodemailer_1.default.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.SMTP_PORT || '587'),
    auth: {
        user: process.env.SMTP_USER || 'ethereal_user',
        pass: process.env.SMTP_PASS || 'ethereal_pass'
    }
});
// GET / — list messages with pagination, filter by patientId or senderId
router.get('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, parseInt(req.query.limit) || 50);
        const skip = (page - 1) * limit;
        const { patientId, senderId } = req.query;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where = {};
        if (patientId)
            where.patientId = patientId;
        if (senderId)
            where.senderId = senderId;
        const [messages, total] = await Promise.all([
            prisma_1.prisma.patientMessage.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' }
            }),
            prisma_1.prisma.patientMessage.count({ where })
        ]);
        res.json({
            data: messages,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasMore: page < Math.ceil(total / limit)
            }
        });
    }
    catch (error) {
        console.error('Fetch messages error:', error);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
});
// POST / — create message
router.post('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { senderId, senderType, patientId, content } = req.body;
        if (!senderId || !senderType || !patientId || !content) {
            return res.status(400).json({ error: 'senderId, senderType, patientId, content are required' });
        }
        const message = await prisma_1.prisma.patientMessage.create({
            data: { senderId, senderType, patientId, content }
        });
        res.status(201).json(message);
    }
    catch (error) {
        console.error('Create message error:', error);
        res.status(500).json({ error: 'Failed to create message' });
    }
});
// PUT /:id/read — mark as read
router.put('/:id/read', auth_1.authenticateJWT, async (req, res) => {
    try {
        const message = await prisma_1.prisma.patientMessage.update({
            where: { id: req.params.id },
            data: { isRead: true, readAt: new Date() }
        });
        res.json(message);
    }
    catch (error) {
        console.error('Mark message read error:', error);
        res.status(500).json({ error: 'Failed to mark message as read' });
    }
});
// GET /patient/:patientId — get messages for a patient
router.get('/patient/:patientId', auth_1.authenticateJWT, async (req, res) => {
    try {
        const messages = await prisma_1.prisma.patientMessage.findMany({
            where: { patientId: req.params.patientId },
            orderBy: { createdAt: 'desc' }
        });
        res.json({ data: messages, count: messages.length });
    }
    catch (error) {
        console.error('Fetch patient messages error:', error);
        res.status(500).json({ error: 'Failed to fetch patient messages' });
    }
});
// POST /send-report — send external email (Doctor/Pharmacy)
router.post('/send-report', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { patientId, employeeId, type, content, prestationId } = req.body;
        if (!patientId || !type || !content) {
            return res.status(400).json({ error: 'patientId, type, and content are required' });
        }
        const patient = await prisma_1.prisma.patient.findUnique({
            where: { id: patientId }
        });
        const employee = employeeId ? await prisma_1.prisma.staff.findUnique({
            where: { id: employeeId }
        }) : null;
        if (!patient)
            return res.status(404).json({ error: 'Patient not found' });
        let targetEmail = '';
        let targetName = '';
        let subject = '';
        if (type === 'Médecin') {
            targetEmail = patient.physicianEmail || '';
            targetName = patient.physicianName || 'Docteur';
            subject = `Rapport d'intervention - Patient: ${patient.firstName} ${patient.lastName}`;
        }
        else if (type === 'Pharmacie') {
            targetEmail = patient.pharmacyEmail || '';
            targetName = patient.pharmacyName || 'Pharmacie';
            subject = `Commande / Ordonnance - Patient: ${patient.firstName} ${patient.lastName}`;
        }
        if (!targetEmail) {
            return res.status(400).json({ error: `Aucune adresse email enregistrée pour le contact ${type} de ce patient.` });
        }
        const caregiverName = employee ? `${employee.firstName} ${employee.lastName}` : 'Un soignant';
        // Build HTML Email
        const htmlContent = `
      <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #1e3a8a; color: white; padding: 20px; text-align: center;">
          <h2 style="margin: 0;">Soins & Accompagnement 24</h2>
          <p style="margin: 5px 0 0; font-size: 14px; opacity: 0.8;">Transmission Clinique / Communication</p>
        </div>
        <div style="padding: 20px;">
          <p>Bonjour ${targetName},</p>
          <p>Le soignant <strong>${caregiverName}</strong> a enregistré une nouvelle transmission concernant le patient :</p>
          <div style="background-color: #f1f5f9; padding: 15px; border-radius: 6px; margin: 15px 0;">
            <h3 style="margin-top: 0; color: #1e3a8a; font-size: 16px;">${patient.firstName} ${patient.lastName}</h3>
            <p style="margin: 0; white-space: pre-wrap;">${content}</p>
          </div>
          <p style="font-size: 13px; color: #64748b; margin-top: 30px;">
            Ceci est un message généré automatiquement depuis l'application mobile terrain SA24care.<br/>
            Ne pas répondre directement à cet email.
          </p>
        </div>
      </div>
    `;
        // Send Mail
        await transporter.sendMail({
            from: '"Soins & Accompagnement 24" <soins@sa24.ch>',
            to: targetEmail,
            subject: subject,
            html: htmlContent
        });
        // Log the communication in database
        await prisma_1.prisma.patientMessage.create({
            data: {
                senderId: employeeId || 'system',
                senderType: 'Staff',
                patientId: patientId,
                content: `[Envoi Email ${type}] - Dest: ${targetEmail}\n\n${content}`
            }
        });
        res.json({ success: true, message: `Email envoyé avec succès à ${targetName} (${targetEmail})` });
    }
    catch (error) {
        console.error('Send report error:', error);
        res.status(500).json({ error: 'Erreur lors de l\'envoi de l\'email.' });
    }
});
exports.default = router;
