"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Get all patients
router.get('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const patients = await prisma.patient.findMany({
            include: { medications: true, observations: true }
        });
        res.json(patients);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch patients' });
    }
});
// Get patient by ID
router.get('/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        const patient = await prisma.patient.findUnique({
            where: { id: String(req.params.id) },
            include: { medications: true, observations: true, vitalSigns: true }
        });
        if (!patient)
            return res.status(404).json({ error: 'Patient not found' });
        res.json(patient);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch patient' });
    }
});
// Create patient
router.post('/', auth_1.authenticateJWT, async (req, res) => {
    const { firstName, lastName, phone, email, address, dob, insuranceName, insuranceNumber } = req.body;
    try {
        const patient = await prisma.patient.create({
            data: {
                firstName,
                lastName,
                phone,
                email,
                address,
                dob: dob ? new Date(dob) : null,
                insuranceName,
                insuranceNumber,
                status: 'ACTIVE'
            }
        });
        res.status(201).json(patient);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to create patient' });
    }
});
// Delete patient
router.delete('/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        await prisma.patient.delete({
            where: { id: String(req.params.id) }
        });
        res.status(204).send();
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to delete patient' });
    }
});
// Add observation
router.post('/:id/observations', auth_1.authenticateJWT, async (req, res) => {
    const { content, author } = req.body;
    try {
        const observation = await prisma.observation.create({
            data: {
                content,
                author: author || 'Anonyme',
                patientId: String(req.params.id),
                date: new Date()
            }
        });
        res.status(201).json(observation);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to add observation' });
    }
});
exports.default = router;
