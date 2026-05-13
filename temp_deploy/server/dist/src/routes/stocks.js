"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const logger_1 = require("../utils/logger");
const router = (0, express_1.Router)();
// GET / — list all stocks with optional search
router.get('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const search = req.query.search;
        const where = {};
        if (search) {
            where.name = { contains: search };
        }
        const stocks = await prisma_1.prisma.stock.findMany({
            orderBy: { name: 'asc' },
            ...(Object.keys(where).length > 0 ? { where: where } : {}),
        });
        res.json({ data: stocks, count: stocks.length });
    }
    catch (error) {
        logger_1.logger.error('Fetch stocks error:', error.stack);
        res.status(500).json({ error: 'Failed to fetch stocks' });
    }
});
// POST / — create stock item
router.post('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { name, category, currentQuantity, unit, minimumThreshold, supplier, limaCode } = req.body;
        if (!name)
            return res.status(400).json({ error: 'Name is required' });
        const stock = await prisma_1.prisma.stock.create({
            data: {
                name,
                category: category || 'Divers',
                currentQuantity: currentQuantity || 0,
                unit: unit || 'pièce',
                minimumThreshold: minimumThreshold || 0,
                supplier: supplier || '',
                limaCode: limaCode || '',
            },
        });
        res.status(201).json(stock);
    }
    catch (error) {
        logger_1.logger.error('Create stock error:', error.stack);
        res.status(500).json({ error: 'Failed to create stock' });
    }
});
// PUT /:id — update stock
router.put('/:id', auth_1.authenticateJWT, async (req, res) => {
    const stockId = req.params.id;
    try {
        const { name, category, currentQuantity, unit, minimumThreshold, supplier, limaCode } = req.body;
        const updateData = {};
        if (name !== undefined)
            updateData.name = name;
        if (category !== undefined)
            updateData.category = category;
        if (currentQuantity !== undefined)
            updateData.currentQuantity = currentQuantity;
        if (unit !== undefined)
            updateData.unit = unit;
        if (minimumThreshold !== undefined)
            updateData.minimumThreshold = minimumThreshold;
        if (supplier !== undefined)
            updateData.supplier = supplier;
        if (limaCode !== undefined)
            updateData.limaCode = limaCode;
        const stock = await prisma_1.prisma.stock.update({
            where: { id: stockId },
            data: updateData,
        });
        res.json(stock);
    }
    catch (error) {
        logger_1.logger.error('Update stock error:', error.stack);
        res.status(500).json({ error: 'Failed to update stock' });
    }
});
exports.default = router;
