"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
// GET / — list all appointments with pagination and optional filters
router.get('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, parseInt(req.query.limit) || 50);
        const skip = (page - 1) * limit;
        const { patientId, employeeId, dateFrom, dateTo, status, type } = req.query;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where = {};
        if (patientId)
            where.patientId = patientId;
        if (employeeId)
            where.employeeId = employeeId;
        if (status)
            where.status = status;
        if (type)
            where.appointmentType = type;
        if (dateFrom || dateTo) {
            where.date = {};
            if (dateFrom)
                where.date.gte = new Date(dateFrom);
            if (dateTo)
                where.date.lte = new Date(dateTo);
        }
        const [appointments, total] = await Promise.all([
            prisma_1.prisma.appointment.findMany({
                where,
                skip,
                take: limit,
                orderBy: { date: 'desc' },
                include: {
                    patient: { select: { id: true, firstName: true, lastName: true } },
                    employee: { select: { id: true, firstName: true, lastName: true, role: true } }
                }
            }),
            prisma_1.prisma.appointment.count({ where })
        ]);
        res.json({
            data: appointments,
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
        console.error('Fetch prestations error:', error);
        res.status(500).json({ error: 'Failed to fetch prestations' });
    }
});
// GET /:id — get single prestation with patient+staff details
router.get('/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        const appointment = await prisma_1.prisma.appointment.findUnique({
            where: { id: req.params.id },
            include: {
                patient: true,
                employee: true
            }
        });
        if (!appointment)
            return res.status(404).json({ error: 'Prestation not found' });
        res.json(appointment);
    }
    catch (error) {
        console.error('Fetch prestation error:', error);
        res.status(500).json({ error: 'Failed to fetch prestation' });
    }
});
// POST / — create new appointment
router.post('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { patientId, employeeId, type, date, startTime, endTime, durationMinutes, notes, status } = req.body;
        if (!patientId || !employeeId || !date || !startTime) {
            return res.status(400).json({ error: 'patientId, employeeId, date, startTime are required' });
        }
        const appointment = await prisma_1.prisma.appointment.create({
            data: {
                patientId,
                employeeId,
                title: type || 'Prestation',
                appointmentType: type || 'care',
                date: new Date(date),
                startTime,
                endTime: endTime || '',
                durationMinutes: durationMinutes || 30,
                notes: notes || '',
                status: status || 'scheduled',
                location: ''
            },
            include: {
                patient: { select: { id: true, firstName: true, lastName: true } },
                employee: { select: { id: true, firstName: true, lastName: true, role: true } }
            }
        });
        res.status(201).json(appointment);
    }
    catch (error) {
        console.error('Create prestation error:', error);
        res.status(500).json({ error: 'Failed to create prestation' });
    }
});
// PUT /:id — update appointment
router.put('/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        const id = req.params.id;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const updateData = {};
        const { patientId, employeeId, type, date, startTime, endTime, durationMinutes, notes, status } = req.body;
        if (patientId)
            updateData.patientId = patientId;
        if (employeeId)
            updateData.employeeId = employeeId;
        if (type) {
            updateData.appointmentType = type;
            updateData.title = type;
        }
        if (date)
            updateData.date = new Date(date);
        if (startTime)
            updateData.startTime = startTime;
        if (endTime !== undefined)
            updateData.endTime = endTime;
        if (durationMinutes !== undefined)
            updateData.durationMinutes = durationMinutes;
        if (notes !== undefined)
            updateData.notes = notes;
        if (status)
            updateData.status = status;
        const appointment = await prisma_1.prisma.appointment.update({
            where: { id },
            data: updateData,
            include: {
                patient: { select: { id: true, firstName: true, lastName: true } },
                employee: { select: { id: true, firstName: true, lastName: true, role: true } }
            }
        });
        res.json(appointment);
    }
    catch (error) {
        console.error('Update prestation error:', error);
        res.status(500).json({ error: 'Failed to update prestation' });
    }
});
// DELETE /:id — delete appointment
router.delete('/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        await prisma_1.prisma.appointment.delete({ where: { id: req.params.id } });
        res.json({ success: true, deleted: true });
    }
    catch (error) {
        console.error('Delete prestation error:', error);
        res.status(500).json({ error: 'Failed to delete prestation' });
    }
});
// GET /employee/:employeeId — get today's prestations for an employee
router.get('/employee/:employeeId', auth_1.authenticateJWT, async (req, res) => {
    try {
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        const prestations = await prisma_1.prisma.appointment.findMany({
            where: {
                employeeId: req.params.employeeId,
                date: { gte: startOfDay, lt: endOfDay }
            },
            include: {
                patient: { select: { id: true, firstName: true, lastName: true, address: true } },
                employee: { select: { id: true, firstName: true, lastName: true, role: true } }
            },
            orderBy: { startTime: 'asc' }
        });
        res.json({ success: true, prestations, count: prestations.length });
    }
    catch (error) {
        console.error('Employee prestations error:', error);
        res.status(500).json({ error: 'Failed to fetch employee prestations' });
    }
});
// GET /employee/:employeeId/date/:date — get prestations for specific date
router.get('/employee/:employeeId/date/:date', auth_1.authenticateJWT, async (req, res) => {
    try {
        const employeeId = req.params.employeeId;
        const date = req.params.date;
        const targetDate = new Date(date);
        const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
        const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate() + 1);
        const prestations = await prisma_1.prisma.appointment.findMany({
            where: {
                employeeId,
                date: { gte: startOfDay, lt: endOfDay }
            },
            include: {
                patient: { select: { id: true, firstName: true, lastName: true, address: true, latitude: true, longitude: true } },
                employee: { select: { id: true, firstName: true, lastName: true, role: true } }
            },
            orderBy: { startTime: 'asc' }
        });
        res.json({ success: true, prestations, count: prestations.length });
    }
    catch (error) {
        console.error('Employee date prestations error:', error);
        res.status(500).json({ error: 'Failed to fetch prestations for date' });
    }
});
exports.default = router;
