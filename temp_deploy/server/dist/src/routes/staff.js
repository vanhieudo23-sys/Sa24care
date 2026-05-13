"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
// Get all staff
router.get('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const staff = await prisma_1.prisma.staff.findMany();
        res.json(staff);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch staff' });
    }
});
// Create staff
router.post('/', auth_1.authenticateJWT, async (req, res) => {
    const { firstName, lastName, role, phone, email, rate, baseSalary, contractType } = req.body;
    try {
        const staff = await prisma_1.prisma.staff.create({
            data: {
                firstName,
                lastName,
                role,
                phone,
                email,
                rate: parseFloat(rate) || 0,
                baseSalary: parseFloat(baseSalary) || 0,
                contractType: contractType || 'CDI'
            }
        });
        res.status(201).json(staff);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to create staff' });
    }
});
// GET /:id/prestations — get a staff member's upcoming prestations
router.get('/:id/prestations', auth_1.authenticateJWT, async (req, res) => {
    try {
        const prestations = await prisma_1.prisma.appointment.findMany({
            where: {
                employeeId: req.params.id,
                date: { gte: new Date() }
            },
            include: {
                patient: { select: { id: true, firstName: true, lastName: true, address: true } }
            },
            orderBy: { date: 'asc' }
        });
        res.json({ data: prestations, count: prestations.length });
    }
    catch (error) {
        console.error('Fetch staff prestations error:', error);
        res.status(500).json({ error: 'Failed to fetch staff prestations' });
    }
});
// Delete staff
router.delete('/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        await prisma_1.prisma.staff.delete({
            where: { id: req.params.id }
        });
        res.status(204).send();
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to delete staff' });
    }
});
exports.default = router;
