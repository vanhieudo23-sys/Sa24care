"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdmin = exports.authenticateJWT = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    const msg = 'JWT_SECRET environment variable is not set. Authentication will fail until configured. See server/.env.example';
    if (process.env.NODE_ENV === 'production') {
        console.error('FATAL:', msg);
        process.exit(1);
    }
    console.warn('WARNING:', msg);
}
const authenticateJWT = (req, res, next) => {
    if (!JWT_SECRET) {
        res.status(500).json({ error: 'Server authentication is not configured' });
        return;
    }
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Authentication required' });
        return;
    }
    const token = authHeader.slice(7);
    if (!token) {
        res.status(401).json({ error: 'Authentication required' });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch (err) {
        const message = err instanceof jsonwebtoken_1.default.TokenExpiredError ? 'Token expired' : 'Invalid token';
        res.status(403).json({ error: message });
    }
};
exports.authenticateJWT = authenticateJWT;
const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'ADMIN') {
        res.status(403).json({ error: 'Admin access required' });
        return;
    }
    next();
};
exports.requireAdmin = requireAdmin;
