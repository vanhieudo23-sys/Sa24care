"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Existing routes (GET /, GET /:id, POST /) ...
// Add observation to patient
router.post('/:id/observations', auth_1.authenticateJWT, async (req, res) => {
    const { content } = req.body;
    const authorName = req.user?.name || 'Inconnu';
    try {
        const observation = await prisma.observation.create({
            data: {
                content,
                author: authorName,
                patientId: req.params.id,
                date: new Date()
            }
        });
        res.status(201).json(observation);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to add observation' });
    }
});
// Helper for export to ensure we don't break existing file structure
// I'll actually just update the whole file in the next step to be safe.
exports.default = router;
