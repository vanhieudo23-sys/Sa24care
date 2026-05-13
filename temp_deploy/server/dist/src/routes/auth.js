"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = require("../utils/prisma");
const logger_1 = require("../utils/logger");
const router = (0, express_1.Router)();
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    if (process.env.NODE_ENV === 'production') {
        console.error('FATAL: JWT_SECRET environment variable is not set. See server/.env.example');
        process.exit(1);
    }
    console.warn('WARNING: JWT_SECRET not set - auth routes will fail');
}
const generateSMSCode = () => Math.floor(100000 + Math.random() * 900000).toString();
router.post('/register', async (req, res) => {
    const { email, password, name, role, phone } = req.body;
    if (!email || !password || !name) {
        return res.status(400).json({ error: 'Email, password and name are required' });
    }
    if (!password || password.length < 12) {
        return res.status(400).json({ error: 'Password must be at least 12 characters long' });
    }
    try {
        const existingUser = await prisma_1.prisma.user.findUnique({ where: { email } });
        if (existingUser)
            return res.status(409).json({ error: 'User already exists' });
        const hashedPassword = await bcryptjs_1.default.hash(password, 12);
        const user = await prisma_1.prisma.user.create({
            data: { email, password: hashedPassword, name, role: role || 'STAFF', phone }
        });
        res.status(201).json({ message: 'User created successfully', userId: user.id });
    }
    catch (error) {
        logger_1.logger.error('Register error:', error.stack);
        res.status(500).json({ error: 'Failed to create user' });
    }
});
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    try {
        const user = await prisma_1.prisma.user.findUnique({ where: { email } });
        if (!user)
            return res.status(401).json({ error: 'Invalid credentials' });
        const isMatch = await bcryptjs_1.default.compare(password, user.password);
        if (!isMatch)
            return res.status(401).json({ error: 'Invalid credentials' });
        const phone = user.phone;
        if (!phone) {
            if (!JWT_SECRET)
                return res.status(500).json({ error: 'Server authentication is not configured' });
            const token = jsonwebtoken_1.default.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
            return res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
        }
        const code = generateSMSCode();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await prisma_1.prisma.verificationCode.deleteMany({
            where: { phone, verified: false }
        });
        await prisma_1.prisma.verificationCode.create({
            data: {
                phone,
                code,
                expiresAt
            }
        });
        logger_1.logger.info(`Verification code sent to ${email}`);
        if (!JWT_SECRET)
            return res.status(500).json({ error: 'Server authentication is not configured' });
        res.json({
            message: 'SMS verification required',
            requires2FA: true,
            phone: phone.substring(0, 4) + '****' + phone.substring(phone.length - 2),
            tempToken: jsonwebtoken_1.default.sign({ preAuthUserId: user.id, preAuthPhone: phone }, JWT_SECRET, { expiresIn: '15m' })
        });
    }
    catch (error) {
        logger_1.logger.error('Login error:', error.stack);
        res.status(500).json({ error: 'Login failed' });
    }
});
router.post('/verify-sms', async (req, res) => {
    const { tempToken, code } = req.body;
    if (!tempToken || !code) {
        return res.status(400).json({ error: 'Token and code are required' });
    }
    if (!JWT_SECRET)
        return res.status(500).json({ error: 'Server authentication is not configured' });
    try {
        const decoded = jsonwebtoken_1.default.verify(tempToken, JWT_SECRET);
        if (!decoded.preAuthUserId)
            return res.status(401).json({ error: 'Invalid token' });
        const user = await prisma_1.prisma.user.findUnique({ where: { id: decoded.preAuthUserId } });
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        const phone = decoded.preAuthPhone;
        const verification = await prisma_1.prisma.verificationCode.findFirst({
            where: { phone, code, verified: false },
            orderBy: { createdAt: 'desc' }
        });
        if (!verification) {
            return res.status(400).json({ error: 'Code invalide ou expiré' });
        }
        if (new Date() > verification.expiresAt) {
            return res.status(400).json({ error: 'Le code a expiré' });
        }
        await prisma_1.prisma.verificationCode.update({
            where: { id: verification.id },
            data: { verified: true }
        });
        const token = jsonwebtoken_1.default.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
        res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            return res.status(401).json({ error: 'Invalid or expired token' });
        }
        logger_1.logger.error('SMS verification error:', error.stack);
        res.status(500).json({ error: 'Verification failed' });
    }
});
exports.default = router;
