"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
router.use(auth_1.authenticateJWT);
router.get('/', async (req, res) => {
    try {
        const { search, role } = req.query;
        const where = {};
        if (search) {
            where.OR = [
                { name: { contains: String(search) } },
                { email: { contains: String(search) } },
            ];
        }
        if (role && role !== 'all') {
            where.role = String(role);
        }
        const users = await prisma.user.findMany({
            where,
            select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true },
            orderBy: { createdAt: 'desc' },
        });
        res.json(users);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});
router.get('/stats', async (_req, res) => {
    try {
        const [total, admins, staff, nurses, employees] = await Promise.all([
            prisma.user.count(),
            prisma.user.count({ where: { role: 'ADMIN' } }),
            prisma.user.count({ where: { role: 'STAFF' } }),
            prisma.user.count({ where: { role: 'NURSE' } }),
            prisma.user.count({ where: { role: 'EMPLOYEE' } }),
        ]);
        res.json({ total, admins, staff, nurses, employees });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});
router.post('/', async (req, res) => {
    try {
        const { email, password, name, role } = req.body;
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing)
            return res.status(400).json({ error: 'Un utilisateur avec cet email existe déjà' });
        const hashed = await bcryptjs_1.default.hash(password || 'changeme123', 10);
        const user = await prisma.user.create({
            data: { email, password: hashed, name, role: role || 'STAFF' },
        });
        res.status(201).json({ id: user.id, email: user.email, name: user.name, role: user.role, createdAt: user.createdAt, updatedAt: user.updatedAt });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to create user' });
    }
});
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { email, name, role, password } = req.body;
        const data = {};
        if (email !== undefined)
            data.email = String(email);
        if (name !== undefined)
            data.name = String(name);
        if (role !== undefined)
            data.role = String(role);
        if (password)
            data.password = await bcryptjs_1.default.hash(String(password), 10);
        const user = await prisma.user.update({ where: { id: String(id) }, data, select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true } });
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update user' });
    }
});
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.user.delete({ where: { id: String(id) } });
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to delete user' });
    }
});
router.post('/:id/reset-password', async (req, res) => {
    try {
        const { id } = req.params;
        const { password } = req.body;
        if (!password)
            return res.status(400).json({ error: 'Password required' });
        const hashed = await bcryptjs_1.default.hash(String(password), 10);
        await prisma.user.update({ where: { id: String(id) }, data: { password: hashed } });
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to reset password' });
    }
});
exports.default = router;
