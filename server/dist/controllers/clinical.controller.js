"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reformulateObservation = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const reformulateObservation = async (req, res) => {
    try {
        const { observation } = req.body;
        if (!observation) {
            return res.status(400).json({ error: 'Observation text is required' });
        }
        // Integration with LLM API ported from Deno
        res.status(200).json({
            reformulated_text: 'Observation reformulée (simulation)'
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.reformulateObservation = reformulateObservation;
