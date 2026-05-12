"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
// POST / — Submit or update a timesheet
router.post('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { employeeId, periodStart, periodEnd, totals, detail } = req.body;
        if (!employeeId || !periodStart || !periodEnd) {
            return res.status(400).json({ error: 'employeeId, periodStart, periodEnd are required' });
        }
        // Upsert: if timesheet for this employee + period already exists, update it
        const existing = await prisma_1.prisma.timesheet.findFirst({
            where: {
                employeeId,
                periodStart: new Date(periodStart),
                periodEnd: new Date(periodEnd),
            },
        });
        const data = {
            employeeId,
            employeeName: req.body.employeeName || null,
            periodStart: new Date(periodStart),
            periodEnd: new Date(periodEnd),
            status: 'submitted',
            plannedMin: totals?.plannedMin || 0,
            realizedMin: totals?.realizedMin || 0,
            travelMin: totals?.travelMin || 0,
            km: totals?.km || 0,
            pauseMin: totals?.pauseMin || 0,
            specialMin: totals?.specialMin || 0,
            specialKm: totals?.specialKm || 0,
            avances: totals?.avances || 0,
            parking: totals?.parking || 0,
            foyerJour: totals?.foyerJour || 0,
            argentPoche: totals?.argentPoche || 0,
            detail: detail ? JSON.stringify(detail) : null,
            submittedAt: new Date(),
        };
        let timesheet;
        if (existing) {
            timesheet = await prisma_1.prisma.timesheet.update({ where: { id: existing.id }, data });
        }
        else {
            timesheet = await prisma_1.prisma.timesheet.create({ data });
        }
        res.status(200).json({ success: true, timesheet });
    }
    catch (error) {
        console.error('Timesheet submit error:', error);
        res.status(500).json({ error: 'Failed to submit timesheet' });
    }
});
// GET /employee/:employeeId — Get all timesheets for an employee
router.get('/employee/:employeeId', auth_1.authenticateJWT, async (req, res) => {
    try {
        const timesheets = await prisma_1.prisma.timesheet.findMany({
            where: { employeeId: req.params.employeeId },
            orderBy: { periodStart: 'desc' },
        });
        res.json({ success: true, timesheets });
    }
    catch (error) {
        console.error('Fetch timesheets error:', error);
        res.status(500).json({ error: 'Failed to fetch timesheets' });
    }
});
// GET /period — Get timesheet for a specific employee + period
router.get('/period', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { employeeId, periodStart, periodEnd } = req.query;
        if (!employeeId || !periodStart || !periodEnd) {
            return res.status(400).json({ error: 'employeeId, periodStart, periodEnd are required' });
        }
        const timesheet = await prisma_1.prisma.timesheet.findFirst({
            where: {
                employeeId: employeeId,
                periodStart: new Date(periodStart),
                periodEnd: new Date(periodEnd),
            },
        });
        res.json({ success: true, timesheet });
    }
    catch (error) {
        console.error('Fetch timesheet error:', error);
        res.status(500).json({ error: 'Failed to fetch timesheet' });
    }
});
// PUT /:id/validate — Admin validates a timesheet
router.put('/:id/validate', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { validatedBy } = req.body;
        const timesheet = await prisma_1.prisma.timesheet.update({
            where: { id: req.params.id },
            data: {
                status: 'validated',
                validatedAt: new Date(),
                validatedBy: validatedBy || null,
            },
        });
        res.json({ success: true, timesheet });
    }
    catch (error) {
        console.error('Validate timesheet error:', error);
        res.status(500).json({ error: 'Failed to validate timesheet' });
    }
});
// PUT /:id/reject — Admin rejects a timesheet
router.put('/:id/reject', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { notes } = req.body;
        const timesheet = await prisma_1.prisma.timesheet.update({
            where: { id: req.params.id },
            data: {
                status: 'rejected',
                validatedAt: null,
                validatedBy: null,
                notes: notes || null,
            },
        });
        res.json({ success: true, timesheet });
    }
    catch (error) {
        console.error('Reject timesheet error:', error);
        res.status(500).json({ error: 'Failed to reject timesheet' });
    }
});
// GET /pending — Admin: get all submitted (pending) timesheets for validation
router.get('/pending', auth_1.authenticateJWT, async (_req, res) => {
    try {
        const timesheets = await prisma_1.prisma.timesheet.findMany({
            where: { status: 'submitted' },
            orderBy: { submittedAt: 'asc' },
        });
        res.json({ success: true, timesheets, count: timesheets.length });
    }
    catch (error) {
        console.error('Fetch pending timesheets error:', error);
        res.status(500).json({ error: 'Failed to fetch pending timesheets' });
    }
});
exports.default = router;
