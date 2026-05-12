"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const logger_1 = require("../utils/logger");
const router = (0, express_1.Router)();
const PATIENT_SELECT = {
    id: true, firstName: true, lastName: true, dob: true, gender: true,
    address: true, phone: true, email: true,
    insuranceName: true, insuranceNumber: true, insuranceCardNumber: true, insuranceType: true,
    status: true, avsNumber: true, allergies: true, buildingAccess: true,
    diagnostics: true, geographicZone: true, notes: true,
    createdAt: true, updatedAt: true,
};
// Get all patients with pagination
router.get('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
        const skip = (page - 1) * limit;
        const search = req.query.search;
        const status = req.query.status;
        const where = {};
        if (search) {
            where.OR = [
                { firstName: { contains: search } },
                { lastName: { contains: search } },
                { address: { contains: search } },
                { phone: { contains: search } },
                { email: { contains: search } },
            ];
        }
        if (status && status !== 'all') {
            where.status = status.toUpperCase();
        }
        const [patients, total] = await Promise.all([
            prisma_1.prisma.patient.findMany({
                where,
                select: PATIENT_SELECT,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' }
            }),
            prisma_1.prisma.patient.count({ where })
        ]);
        res.json({
            data: patients,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    }
    catch (error) {
        logger_1.logger.error('Fetch patients error:', error.stack);
        res.status(500).json({ error: 'Failed to fetch patients' });
    }
});
// Get patient by ID (with limited relations)
router.get('/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        const patient = await prisma_1.prisma.patient.findUnique({
            where: { id: req.params.id },
            include: {
                medications: { orderBy: { createdAt: 'desc' }, take: 20 },
                observations: { orderBy: { date: 'desc' }, take: 20 },
                vitalSigns: { orderBy: { date: 'desc' }, take: 20 },
            }
        });
        if (!patient)
            return res.status(404).json({ error: 'Patient not found' });
        res.json(patient);
    }
    catch (error) {
        logger_1.logger.error('Fetch patient error:', error.stack);
        res.status(500).json({ error: 'Failed to fetch patient' });
    }
});
// Create patient (admin only)
router.post('/', auth_1.authenticateJWT, auth_1.requireAdmin, async (req, res) => {
    const { firstName, lastName, phone, email, address, dob, avsNumber, insuranceName, insuranceNumber, representativeName, representativeRelation, representativePhone, representativeEmail } = req.body;
    if (!firstName || !lastName) {
        return res.status(400).json({ error: 'First name and last name are required' });
    }
    try {
        const duplicates = [];
        if (avsNumber && avsNumber.trim()) {
            const avsMatch = await prisma_1.prisma.patient.findFirst({
                where: {
                    firstName: { equals: firstName },
                    lastName: { equals: lastName },
                    avsNumber: { equals: avsNumber }
                }
            });
            if (avsMatch)
                duplicates.push(avsMatch);
        }
        if (dob && address && address.trim()) {
            const parsedDob = new Date(dob);
            if (!isNaN(parsedDob.getTime())) {
                const dobAddrMatch = await prisma_1.prisma.patient.findFirst({
                    where: {
                        firstName: { equals: firstName },
                        lastName: { equals: lastName },
                        dob: parsedDob,
                        address: { equals: address }
                    }
                });
                if (dobAddrMatch && !duplicates.find(d => d.id === dobAddrMatch.id)) {
                    duplicates.push(dobAddrMatch);
                }
            }
        }
        if (duplicates.length > 0) {
            return res.status(409).json({
                error: 'Doublon détecté',
                duplicates: duplicates.map(d => ({
                    id: d.id,
                    firstName: d.firstName,
                    lastName: d.lastName,
                    dob: d.dob,
                    address: d.address,
                    avsNumber: d.avsNumber,
                    status: d.status
                }))
            });
        }
        const patient = await prisma_1.prisma.patient.create({
            data: {
                firstName,
                lastName,
                phone: phone || null,
                email: email || null,
                address: address || null,
                dob: dob ? new Date(dob) : null,
                avsNumber: avsNumber || null,
                insuranceName: insuranceName || null,
                insuranceNumber: insuranceNumber || null,
                representativeName: representativeName || null,
                representativeRelation: representativeRelation || null,
                representativePhone: representativePhone || null,
                representativeEmail: representativeEmail || null,
                status: 'ACTIVE'
            },
            select: PATIENT_SELECT
        });
        res.status(201).json(patient);
    }
    catch (error) {
        logger_1.logger.error('Create patient error:', error.stack);
        res.status(500).json({ error: 'Failed to create patient' });
    }
});
// Delete patient (admin only)
router.delete('/:id', auth_1.authenticateJWT, auth_1.requireAdmin, async (req, res) => {
    const patientId = req.params.id;
    try {
        await prisma_1.prisma.patient.delete({ where: { id: patientId } });
        res.status(204).send();
    }
    catch (error) {
        const prismaError = error;
        if (prismaError?.code === 'P2025') {
            return res.status(404).json({ error: 'Patient not found' });
        }
        logger_1.logger.error('Delete patient error:', error.stack);
        res.status(500).json({ error: 'Failed to delete patient' });
    }
});
// Update patient (admin only)
router.put('/:id', auth_1.authenticateJWT, auth_1.requireAdmin, async (req, res) => {
    const patientId = req.params.id;
    try {
        const allowedFields = [
            'firstName', 'lastName', 'phone', 'email', 'address',
            'insuranceName', 'insuranceNumber', 'insuranceType', 'insuranceCardNumber',
            'avsNumber', 'allergies', 'buildingAccess', 'diagnostics', 'geographicZone',
            'notes', 'gender', 'status',
            'representativeName', 'representativeRelation', 'representativePhone', 'representativeEmail'
        ];
        const updateData = {};
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }
        if (req.body.dob) {
            const parsedDob = new Date(req.body.dob);
            if (!isNaN(parsedDob.getTime())) {
                updateData.dob = parsedDob;
            }
        }
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ error: 'No valid fields to update' });
        }
        const patient = await prisma_1.prisma.patient.update({
            where: { id: patientId },
            data: updateData,
            select: PATIENT_SELECT
        });
        res.json(patient);
    }
    catch (error) {
        const prismaError = error;
        if (prismaError?.code === 'P2025') {
            return res.status(404).json({ error: 'Patient not found' });
        }
        logger_1.logger.error('Update patient error:', error.stack);
        res.status(500).json({ error: 'Failed to update patient' });
    }
});
// Add observation
router.post('/:id/observations', auth_1.authenticateJWT, async (req, res) => {
    const patientId = req.params.id;
    const { content, author } = req.body;
    if (!content)
        return res.status(400).json({ error: 'Content is required' });
    try {
        const observation = await prisma_1.prisma.observation.create({
            data: {
                content,
                author: author || 'Soignant',
                patientId,
                date: new Date()
            }
        });
        res.status(201).json(observation);
    }
    catch (error) {
        logger_1.logger.error('Add observation error:', error.stack);
        res.status(500).json({ error: 'Failed to add observation' });
    }
});
// Add medication
router.post('/:id/medications', auth_1.authenticateJWT, async (req, res) => {
    const patientId = req.params.id;
    const { name, dosage, frequency, notes } = req.body;
    if (!name)
        return res.status(400).json({ error: 'Medication name is required' });
    try {
        const medication = await prisma_1.prisma.medication.create({
            data: {
                name,
                dosage: dosage || null,
                frequency: frequency || null,
                notes: notes || null,
                patientId
            }
        });
        res.status(201).json(medication);
    }
    catch (error) {
        logger_1.logger.error('Add medication error:', error.stack);
        res.status(500).json({ error: 'Failed to add medication' });
    }
});
// Add vital sign
router.post('/:id/vitals', auth_1.authenticateJWT, async (req, res) => {
    const patientId = req.params.id;
    const { type, value, date } = req.body;
    if (!type || !value)
        return res.status(400).json({ error: 'Type and value are required' });
    try {
        const vital = await prisma_1.prisma.vitalSign.create({
            data: {
                type,
                value: String(value),
                date: date ? new Date(date) : new Date(),
                patientId
            }
        });
        res.status(201).json(vital);
    }
    catch (error) {
        logger_1.logger.error('Add vital sign error:', error.stack);
        res.status(500).json({ error: 'Failed to add vital sign' });
    }
});
// Add care contract
router.post('/:id/contracts', auth_1.authenticateJWT, async (req, res) => {
    const patientId = req.params.id;
    const { contractType, startDate, endDate, hoursPerWeek, hourlyRate, customContent, status: contractStatus } = req.body;
    if (!contractType)
        return res.status(400).json({ error: 'Contract type is required' });
    try {
        const hours = hoursPerWeek ? parseFloat(hoursPerWeek) : null;
        const rate = hourlyRate ? parseFloat(hourlyRate) : null;
        if (hoursPerWeek && isNaN(hours)) {
            return res.status(400).json({ error: 'Invalid hours per week' });
        }
        if (hourlyRate && isNaN(rate)) {
            return res.status(400).json({ error: 'Invalid hourly rate' });
        }
        const contract = await prisma_1.prisma.careContract.create({
            data: {
                patientId,
                contractType,
                startDate: startDate ? new Date(startDate) : new Date(),
                endDate: endDate ? new Date(endDate) : null,
                hoursPerWeek: hours,
                hourlyRate: rate,
                customContent: customContent || '',
                status: contractStatus || 'active'
            }
        });
        res.status(201).json(contract);
    }
    catch (error) {
        logger_1.logger.error('Save contract error:', error.stack);
        res.status(500).json({ error: 'Failed to save contract' });
    }
});
// Get care protocols for a patient
router.get('/:id/protocols', auth_1.authenticateJWT, async (req, res) => {
    try {
        const protocols = await prisma_1.prisma.careProtocol.findMany({
            where: { patientId: req.params.id },
            orderBy: { startDate: 'desc' },
            take: 50
        });
        res.json(protocols);
    }
    catch (error) {
        logger_1.logger.error('Fetch protocols error:', error.stack);
        res.status(500).json({ error: 'Failed to fetch care protocols' });
    }
});
// Add a care protocol
router.post('/:id/protocols', auth_1.authenticateJWT, async (req, res) => {
    const patientId = req.params.id;
    const { name, description, type, startDate, endDate, notes } = req.body;
    if (!name)
        return res.status(400).json({ error: 'Protocol name is required' });
    try {
        const protocol = await prisma_1.prisma.careProtocol.create({
            data: {
                patientId,
                name,
                description: description || null,
                type: type || '',
                startDate: startDate ? new Date(startDate) : new Date(),
                endDate: endDate ? new Date(endDate) : null,
                notes: notes || ''
            }
        });
        res.status(201).json(protocol);
    }
    catch (error) {
        logger_1.logger.error('Add protocol error:', error.stack);
        res.status(500).json({ error: 'Failed to add care protocol' });
    }
});
exports.default = router;
