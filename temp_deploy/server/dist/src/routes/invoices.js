"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
// GET / — list invoices with filters
router.get('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, parseInt(req.query.limit) || 50);
        const skip = (page - 1) * limit;
        const { patientId, status, dateFrom, dateTo } = req.query;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where = {};
        if (patientId)
            where.patientId = patientId;
        if (status)
            where.status = status;
        if (dateFrom || dateTo) {
            where.date = {};
            if (dateFrom)
                where.date.gte = new Date(dateFrom);
            if (dateTo)
                where.date.lte = new Date(dateTo);
        }
        const [invoices, total] = await Promise.all([
            prisma_1.prisma.invoice.findMany({
                where,
                skip,
                take: limit,
                orderBy: { date: 'desc' },
                include: {
                    patient: { select: { id: true, firstName: true, lastName: true } }
                }
            }),
            prisma_1.prisma.invoice.count({ where })
        ]);
        res.json({
            data: invoices,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasMore: page < Math.ceil(total / limit)
            }
        });
    }
    catch (error) {
        console.error('Fetch invoices error:', error);
        res.status(500).json({ error: 'Failed to fetch invoices' });
    }
});
// GET /:id — single invoice with patient info
router.get('/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        const invoice = await prisma_1.prisma.invoice.findUnique({
            where: { id: req.params.id },
            include: {
                patient: true
            }
        });
        if (!invoice)
            return res.status(404).json({ error: 'Invoice not found' });
        res.json(invoice);
    }
    catch (error) {
        console.error('Fetch invoice error:', error);
        res.status(500).json({ error: 'Failed to fetch invoice' });
    }
});
// POST / — create invoice
router.post('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { patientId, invoiceNum, date, periodStart, periodEnd, amount, status, type } = req.body;
        if (!patientId || !invoiceNum || !periodStart || !periodEnd || !amount || !type) {
            return res.status(400).json({ error: 'patientId, invoiceNum, periodStart, periodEnd, amount, type are required' });
        }
        const invoice = await prisma_1.prisma.invoice.create({
            data: {
                patientId,
                invoiceNum,
                date: date ? new Date(date) : new Date(),
                periodStart: new Date(periodStart),
                periodEnd: new Date(periodEnd),
                amount: parseFloat(amount),
                status: status || 'PENDING',
                type
            },
            include: {
                patient: { select: { id: true, firstName: true, lastName: true } }
            }
        });
        res.status(201).json(invoice);
    }
    catch (error) {
        console.error('Create invoice error:', error);
        res.status(500).json({ error: 'Failed to create invoice' });
    }
});
// PUT /:id — update invoice (status)
router.put('/:id', auth_1.authenticateJWT, async (req, res) => {
    try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const updateData = {};
        const { status, amount, type, date, periodStart, periodEnd } = req.body;
        if (status)
            updateData.status = status;
        if (amount !== undefined)
            updateData.amount = parseFloat(amount);
        if (type)
            updateData.type = type;
        if (date)
            updateData.date = new Date(date);
        if (periodStart)
            updateData.periodStart = new Date(periodStart);
        if (periodEnd)
            updateData.periodEnd = new Date(periodEnd);
        const invoice = await prisma_1.prisma.invoice.update({
            where: { id: req.params.id },
            data: updateData,
            include: {
                patient: { select: { id: true, firstName: true, lastName: true } }
            }
        });
        res.json(invoice);
    }
    catch (error) {
        console.error('Update invoice error:', error);
        res.status(500).json({ error: 'Failed to update invoice' });
    }
});
exports.default = router;
