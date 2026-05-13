"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const logger_1 = require("../utils/logger");
const router = (0, express_1.Router)();
// GET / — list all availabilities
router.get('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const availabilities = await prisma_1.prisma.availability.findMany({
            orderBy: { date: 'asc' },
            include: { employee: { select: { id: true, firstName: true, lastName: true } } },
        });
        res.json({ data: availabilities, count: availabilities.length });
    }
    catch (error) {
        logger_1.logger.error('Fetch availabilities error:', error.stack);
        res.status(500).json({ error: 'Failed to fetch availabilities' });
    }
});
// GET /employee/:employeeId — get availabilities for employee
router.get('/employee/:employeeId', auth_1.authenticateJWT, async (req, res) => {
    try {
        const availabilities = await prisma_1.prisma.availability.findMany({
            where: { employeeId: req.params.employeeId },
            orderBy: { date: 'asc' }
        });
        res.json({ data: availabilities, count: availabilities.length });
    }
    catch (error) {
        console.error('Fetch availabilities error:', error);
        res.status(500).json({ error: 'Failed to fetch availabilities' });
    }
});
// POST / — create availability
router.post('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { employeeId, date, type, startTime, endTime, isFullDay, reason } = req.body;
        if (!employeeId || !date) {
            return res.status(400).json({ error: 'employeeId, date are required' });
        }
        const availability = await prisma_1.prisma.availability.create({
            data: {
                employeeId,
                date: new Date(date),
                type: type || 'I',
                startTime: startTime || null,
                endTime: endTime || null,
                isFullDay: isFullDay || false,
                reason: reason || null
            },
            include: {
                employee: { select: { id: true, firstName: true, lastName: true, role: true } }
            }
        });
        res.status(201).json(availability);
    }
    catch (error) {
        console.error('Create availability error:', error);
        res.status(500).json({ error: 'Failed to create availability' });
    }
});
// DELETE /:id
router.delete('/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        await prisma_1.prisma.availability.delete({ where: { id: req.params.id } });
        res.json({ success: true, deleted: true });
    }
    catch (error) {
        console.error('Delete availability error:', error);
        res.status(500).json({ error: 'Failed to delete availability' });
    }
});
exports.default = router;
