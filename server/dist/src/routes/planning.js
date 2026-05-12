"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const planning_controller_1 = require("../controllers/planning.controller");
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
router.post('/planning-data', auth_1.authenticateJWT, planning_controller_1.getPlanningData);
// Get all staff members
router.get('/staff', auth_1.authenticateJWT, async (req, res) => {
    try {
        const staff = await prisma_1.prisma.staff.findMany();
        res.json(staff);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch staff' });
    }
});
// Get all tours
router.get('/tours', auth_1.authenticateJWT, async (req, res) => {
    try {
        const tours = await prisma_1.prisma.tour.findMany({
            include: {
                shifts: { include: { staff: true } }
            }
        });
        res.json(tours);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch tours' });
    }
});
// Assign shift
router.post('/shifts', auth_1.authenticateJWT, async (req, res) => {
    const { staffId, tourId, date } = req.body;
    try {
        const shift = await prisma_1.prisma.shift.create({
            data: { staffId, tourId, date: new Date(date) },
            include: { staff: true, tour: true }
        });
        res.status(201).json(shift);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to assign shift' });
    }
});
// GET /prestations — list all appointments
router.get('/prestations', auth_1.authenticateJWT, async (req, res) => {
    try {
        const appointments = await prisma_1.prisma.appointment.findMany({
            include: {
                patient: { select: { id: true, firstName: true, lastName: true } },
                employee: { select: { id: true, firstName: true, lastName: true, role: true } }
            },
            orderBy: { date: 'desc' },
            take: 500,
        });
        const prestations = appointments.map(a => ({
            id: a.id,
            employeeId: a.employeeId,
            employeeName: a.employee ? `${a.employee.firstName} ${a.employee.lastName}` : '',
            patientId: a.patientId,
            patientName: a.patient ? `${a.patient.firstName} ${a.patient.lastName}` : '',
            type: a.appointmentType,
            date: a.date.toISOString().split('T')[0],
            startTime: a.startTime,
            endTime: a.endTime || '',
            durationMinutes: a.durationMinutes || 0,
            status: a.status,
            notes: a.notes || '',
        }));
        res.json({ success: true, prestations, count: prestations.length });
    }
    catch (error) {
        console.error('Fetch prestations error:', error);
        res.status(500).json({ error: 'Failed to fetch prestations' });
    }
});
// GET /prestations — list appointments for a month (as prestations)
router.post('/prestations', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { month } = req.body; // format: "2026-04"
        if (!month)
            return res.status(400).json({ error: 'month required (YYYY-MM)' });
        const [year, monthNum] = month.split('-').map(Number);
        const startDate = new Date(year, monthNum - 1, 1);
        const endDate = new Date(year, monthNum, 0, 23, 59, 59);
        const appointments = await prisma_1.prisma.appointment.findMany({
            where: {
                date: { gte: startDate, lte: endDate }
            },
            include: {
                patient: { select: { id: true, firstName: true, lastName: true } },
                employee: { select: { id: true, firstName: true, lastName: true, role: true } }
            },
            orderBy: { date: 'asc' }
        });
        const prestations = appointments.map(a => ({
            id: a.id,
            employeeId: a.employeeId,
            employeeName: a.employee ? `${a.employee.firstName} ${a.employee.lastName}` : '',
            patientId: a.patientId,
            patientName: a.patient ? `${a.patient.firstName} ${a.patient.lastName}` : '',
            type: a.appointmentType,
            code: '',
            date: a.date.toISOString().split('T')[0],
            dayNumber: a.date.getDate(),
            startTime: a.startTime,
            endTime: a.endTime || '',
            durationMinutes: a.durationMinutes || 0,
            status: a.status,
            notes: a.notes || '',
        }));
        res.json({ success: true, prestations, count: prestations.length });
    }
    catch (error) {
        console.error('Fetch prestations error:', error);
        res.status(500).json({ error: 'Failed to fetch prestations' });
    }
});
// POST /prestations/create — create a new appointment
router.post('/prestations/create', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { employeeId, patientId, type, date, startTime, endTime, durationMinutes, notes, status } = req.body;
        if (!employeeId || !patientId || !date || !startTime) {
            return res.status(400).json({ error: 'employeeId, patientId, date, startTime required' });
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
                location: '',
            },
            include: {
                patient: { select: { id: true, firstName: true, lastName: true } },
                employee: { select: { id: true, firstName: true, lastName: true } }
            }
        });
        res.status(201).json({
            success: true,
            prestation: {
                id: appointment.id,
                employeeId: appointment.employeeId,
                employeeName: appointment.employee ? `${appointment.employee.firstName} ${appointment.employee.lastName}` : '',
                patientId: appointment.patientId,
                patientName: appointment.patient ? `${appointment.patient.firstName} ${appointment.patient.lastName}` : '',
                type: appointment.appointmentType,
                code: '',
                date: appointment.date.toISOString().split('T')[0],
                dayNumber: appointment.date.getDate(),
                startTime: appointment.startTime,
                endTime: appointment.endTime || '',
                durationMinutes: appointment.durationMinutes || 0,
                status: appointment.status,
                notes: appointment.notes || '',
            }
        });
    }
    catch (error) {
        console.error('Create prestation error:', error);
        res.status(500).json({ error: 'Failed to create prestation' });
    }
});
// PUT /prestations/:id — update an appointment
router.put('/prestations/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { id } = req.params;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const updateData = {};
        const { employeeId, patientId, type, date, startTime, endTime, durationMinutes, notes, status, validatedAt, patientSignature } = req.body;
        if (employeeId)
            updateData.employeeId = employeeId;
        if (patientId)
            updateData.patientId = patientId;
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
        if (patientSignature !== undefined)
            updateData.patientSignature = patientSignature;
        if (status) {
            updateData.status = status;
            if (status === 'completed') {
                updateData.estValide = true;
                updateData.validatedAt = validatedAt ? new Date(validatedAt) : new Date();
            }
        }
        const appointment = await prisma_1.prisma.appointment.update({
            where: { id },
            data: updateData,
            include: {
                patient: { select: { id: true, firstName: true, lastName: true } },
                employee: { select: { id: true, firstName: true, lastName: true } }
            }
        });
        res.json({ success: true, prestation: appointment });
    }
    catch (error) {
        console.error('Update prestation error:', error);
        res.status(500).json({ error: 'Failed to update prestation' });
    }
});
// DELETE /prestations/:id
router.delete('/prestations/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { id } = req.params;
        await prisma_1.prisma.appointment.delete({ where: { id } });
        res.json({ success: true, deleted: true });
    }
    catch (error) {
        console.error('Delete prestation error:', error);
        res.status(500).json({ error: 'Failed to delete prestation' });
    }
});
// Employee prestations
router.post('/employee-prestations', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { employee_id, date } = req.body;
        if (!employee_id || !date) {
            return res.status(400).json({ error: 'employee_id and date are required' });
        }
        const prestations = await prisma_1.prisma.appointment.findMany({
            where: {
                employeeId: employee_id,
                date: {
                    gte: new Date(date),
                    lt: new Date(new Date(date).setDate(new Date(date).getDate() + 1))
                }
            },
            include: {
                patient: { select: { id: true, firstName: true, lastName: true, address: true } },
                employee: { select: { id: true, firstName: true, lastName: true, role: true } }
            },
            orderBy: { startTime: 'asc' }
        });
        res.json({
            success: true,
            prestations: prestations.map(a => ({
                id: a.id,
                patientId: a.patientId,
                patientName: a.patient ? `${a.patient.firstName} ${a.patient.lastName}` : '',
                patientAddress: a.patient?.address || '',
                type: a.appointmentType,
                date: a.date.toISOString().split('T')[0],
                startTime: a.startTime,
                endTime: a.endTime || '',
                durationMinutes: a.durationMinutes || 0,
                status: a.status,
                notes: a.notes || '',
            })),
            count: prestations.length
        });
    }
    catch (error) {
        console.error('Employee prestations error:', error);
        res.status(500).json({ error: 'Failed to fetch employee prestations' });
    }
});
// Upsert availability
router.post('/availability', auth_1.authenticateJWT, async (req, res) => {
    const { staffId, date, type, startTime, endTime } = req.body;
    try {
        const availability = await prisma_1.prisma.availability.upsert({
            where: {
                employeeId_date: {
                    employeeId: staffId,
                    date: new Date(date)
                }
            },
            update: { type, startTime, endTime },
            create: {
                employeeId: staffId,
                date: new Date(date),
                type,
                startTime,
                endTime
            }
        });
        res.json({ success: true, availability });
    }
    catch (error) {
        console.error('Availability update error:', error);
        res.status(500).json({ error: 'Failed to update availability' });
    }
});
// GET /capacity-analysis — analyze capacity vs load
router.post('/capacity-analysis', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { month } = req.body;
        if (!month)
            return res.status(400).json({ error: 'month required' });
        const [year, monthNum] = month.split('-').map(Number);
        const startDate = new Date(year, monthNum - 1, 1);
        const endDate = new Date(year, monthNum, 0, 23, 59, 59);
        const [availabilities, appointments, staff] = await Promise.all([
            prisma_1.prisma.availability.findMany({
                where: { date: { gte: startDate, lte: endDate }, type: 'T' }
            }),
            prisma_1.prisma.appointment.findMany({
                where: { date: { gte: startDate, lte: endDate } }
            }),
            prisma_1.prisma.staff.findMany({
                where: { status: 'ACTIVE' },
                select: { id: true, firstName: true, lastName: true, role: true }
            })
        ]);
        // Group data by employee and day
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const analysis = {};
        staff.forEach(s => {
            analysis[s.id] = {
                info: s,
                days: {}
            };
        });
        availabilities.forEach(av => {
            const day = av.date.getDate();
            if (analysis[av.employeeId]) {
                let capacityMinutes = 0;
                if (av.startTime && av.endTime && av.startTime.includes(':') && av.endTime.includes(':')) {
                    const [sh, sm] = av.startTime.split(':').map(Number);
                    const [eh, em] = av.endTime.split(':').map(Number);
                    if (!isNaN(sh) && !isNaN(sm) && !isNaN(eh) && !isNaN(em)) {
                        capacityMinutes = (eh * 60 + em) - (sh * 60 + sm);
                        if (capacityMinutes < 0)
                            capacityMinutes += 24 * 60; // Handle overnight shift
                    }
                }
                analysis[av.employeeId].days[day] = {
                    capacityMinutes,
                    startTime: av.startTime,
                    endTime: av.endTime,
                    workloadMinutes: 0,
                    prestations: []
                };
            }
        });
        appointments.forEach(ap => {
            const day = ap.date.getDate();
            if (analysis[ap.employeeId] && analysis[ap.employeeId].days[day]) {
                analysis[ap.employeeId].days[day].workloadMinutes += (ap.durationMinutes || 0);
                analysis[ap.employeeId].days[day].prestations.push({
                    id: ap.id,
                    patientId: ap.patientId,
                    duration: ap.durationMinutes,
                    time: ap.startTime
                });
            }
        });
        res.json({ success: true, analysis });
    }
    catch (error) {
        console.error('Capacity analysis error:', error);
        res.status(500).json({ error: 'Failed to perform capacity analysis' });
    }
});
exports.default = router;
