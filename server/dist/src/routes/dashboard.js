"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
// GET /stats — return aggregated stats
router.get('/stats', auth_1.authenticateJWT, async (req, res) => {
    try {
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        const [totalPatients, totalStaff, activePrestations, prestationsToday, completedToday, staffOnDuty, totalInvoices] = await Promise.all([
            prisma_1.prisma.patient.count(),
            prisma_1.prisma.staff.count({ where: { status: 'ACTIVE' } }),
            prisma_1.prisma.appointment.count({ where: { status: { in: ['scheduled', 'in_progress'] } } }),
            prisma_1.prisma.appointment.count({
                where: { date: { gte: startOfDay, lt: endOfDay } }
            }),
            prisma_1.prisma.appointment.count({
                where: { date: { gte: startOfDay, lt: endOfDay }, status: 'completed' }
            }),
            prisma_1.prisma.staff.count({
                where: {
                    status: 'ACTIVE',
                    appointments: {
                        some: { date: { gte: startOfDay, lt: endOfDay } }
                    }
                }
            }),
            prisma_1.prisma.invoice.count()
        ]);
        res.json({
            totalPatients,
            totalStaff,
            activePrestations,
            prestationsToday,
            completedToday,
            staffOnDuty,
            totalInvoices
        });
    }
    catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
});
// GET /staff-today/:employeeId — dashboard data for a specific staff member
router.get('/staff-today/:employeeId', auth_1.authenticateJWT, async (req, res) => {
    try {
        const employeeId = req.params.employeeId;
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        const [todayPrestations, pendingObservations, completedCount, totalCount] = await Promise.all([
            prisma_1.prisma.appointment.findMany({
                where: { employeeId, date: { gte: startOfDay, lt: endOfDay } },
                include: {
                    patient: { select: { id: true, firstName: true, lastName: true, address: true } }
                },
                orderBy: { startTime: 'asc' }
            }),
            prisma_1.prisma.clinicalObservation.findMany({
                where: { observedById: employeeId, date: { gte: startOfDay, lt: endOfDay } },
                include: {
                    patient: { select: { id: true, firstName: true, lastName: true } }
                },
                orderBy: { date: 'desc' }
            }),
            prisma_1.prisma.appointment.count({
                where: { employeeId, date: { gte: startOfDay, lt: endOfDay }, status: 'completed' }
            }),
            prisma_1.prisma.appointment.count({
                where: { employeeId, date: { gte: startOfDay, lt: endOfDay } }
            })
        ]);
        res.json({
            employeeId,
            date: today.toISOString().split('T')[0],
            prestations: todayPrestations,
            prestationsCount: todayPrestations.length,
            completedCount,
            totalPrestations: totalCount,
            pendingObservations,
            pendingObservationsCount: pendingObservations.length
        });
    }
    catch (error) {
        console.error('Staff dashboard error:', error);
        res.status(500).json({ error: 'Failed to fetch staff dashboard' });
    }
});
exports.default = router;
