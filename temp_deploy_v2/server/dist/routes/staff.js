"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Get all staff
router.get('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const staff = await prisma.staff.findMany();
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
        const staff = await prisma.staff.create({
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
// Delete staff
router.delete('/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        await prisma.staff.delete({
            where: { id: String(req.params.id) }
        });
        res.status(204).send();
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to delete staff' });
    }
});
exports.default = router;
