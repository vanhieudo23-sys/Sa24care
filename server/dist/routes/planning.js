"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const planning_controller_1 = require("../controllers/planning.controller");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
router.post('/planning-data', auth_1.authenticateJWT, planning_controller_1.getPlanningData);
router.post('/save-changes', auth_1.authenticateJWT, planning_controller_1.savePlanningChanges);
// Get all staff members
router.get('/staff', auth_1.authenticateJWT, async (req, res) => {
    try {
        const staff = await prisma.staff.findMany();
        res.json(staff);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch staff' });
    }
});
// Get all tours
router.get('/tours', auth_1.authenticateJWT, async (req, res) => {
    try {
        const tours = await prisma.tour.findMany({
            include: {
                shifts: {
                    include: { staff: true }
                }
            }
        });
        res.json(tours);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch tours' });
    }
});
// Assign staff to a tour (Create shift)
router.post('/shifts', auth_1.authenticateJWT, async (req, res) => {
    const { staffId, tourId, date } = req.body;
    try {
        const shift = await prisma.shift.create({
            data: {
                staffId,
                tourId,
                date: new Date(date)
            },
            include: { staff: true, tour: true }
        });
        res.status(201).json(shift);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to assign shift' });
    }
});
// Get employee prestations with calculated routing and travel time
router.post('/employee-prestations', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { employeeId, date } = req.body;
        if (!employeeId || !date) {
            return res.status(400).json({ error: 'employeeId and date are required' });
        }
        // TODO: Implement distance calculation between consecutive shifts/appointments
        // and assign travel_time_minutes and kilometers
        res.status(200).json({ success: true, prestations: [] });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch employee prestations' });
    }
});
exports.default = router;
