"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
router.use(auth_1.authenticateJWT);
function param(req, key) {
    return req.params[key];
}
function queryStr(val) {
    if (typeof val === 'string')
        return val;
    if (Array.isArray(val) && typeof val[0] === 'string')
        return val[0];
    return undefined;
}
// --- CATALOG: List all nursing diagnostics ---
router.get('/catalog', async (req, res) => {
    try {
        const domain = queryStr(req.query.domain);
        const search = queryStr(req.query.search);
        const domainName = queryStr(req.query.domainName);
        const where = {};
        if (domain)
            where.domain = domain;
        if (domainName)
            where.domainName = domainName;
        if (search) {
            where.OR = [
                { title: { contains: search } },
                { code: { contains: search } },
            ];
        }
        const diagnostics = await prisma.nursingDiagnostic.findMany({
            where,
            orderBy: [{ domain: 'asc' }, { code: 'asc' }],
        });
        res.json(diagnostics);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch nursing diagnostics catalog' });
    }
});
// --- PATIENT DIAGNOSTICS: Get all diagnoses for a patient ---
router.get('/patient/:patientId', async (req, res) => {
    try {
        const patientId = param(req, 'patientId');
        const status = queryStr(req.query.status);
        const where = { patientId };
        if (status)
            where.status = status;
        const patientDiags = await prisma.patientNursingDiagnostic.findMany({
            where,
            include: { diagnostic: true },
            orderBy: { diagnosedAt: 'desc' },
        });
        res.json(patientDiags);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch patient diagnoses' });
    }
});
// --- Assign a diagnostic to a patient ---
router.post('/patient/:patientId', async (req, res) => {
    try {
        const patientId = param(req, 'patientId');
        const { diagnosticId, notes } = req.body;
        const existing = await prisma.patientNursingDiagnostic.findUnique({
            where: { patientId_diagnosticId: { patientId, diagnosticId } },
        });
        if (existing) {
            return res.status(409).json({ error: 'Diagnostic already assigned to patient' });
        }
        const pd = await prisma.patientNursingDiagnostic.create({
            data: {
                patientId,
                diagnosticId,
                notes: notes || null,
                status: 'ACTIVE',
            },
            include: { diagnostic: true },
        });
        res.status(201).json(pd);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to assign diagnostic' });
    }
});
// --- Update patient diagnostic status or notes ---
router.patch('/patient/:patientId/:diagId', async (req, res) => {
    try {
        const patientId = param(req, 'patientId');
        const diagId = param(req, 'diagId');
        const { status, notes } = req.body;
        const data = {};
        if (status)
            data.status = status;
        if (notes !== undefined)
            data.notes = notes;
        if (status === 'RESOLVED' || status === 'INACTIVE')
            data.resolvedAt = new Date();
        const pd = await prisma.patientNursingDiagnostic.update({
            where: {
                patientId_diagnosticId: { patientId, diagnosticId: diagId },
            },
            data,
            include: { diagnostic: true },
        });
        res.json(pd);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update patient diagnostic' });
    }
});
// --- Remove a diagnostic from a patient ---
router.delete('/patient/:patientId/:diagId', async (req, res) => {
    try {
        const patientId = param(req, 'patientId');
        const diagId = param(req, 'diagId');
        await prisma.patientNursingDiagnostic.delete({
            where: {
                patientId_diagnosticId: { patientId, diagnosticId: diagId },
            },
        });
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to remove patient diagnostic' });
    }
});
exports.default = router;
