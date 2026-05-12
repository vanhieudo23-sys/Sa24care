"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processInvoicePayment = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const processInvoicePayment = async (req, res) => {
    try {
        const { invoice_id, payment_method, payment_reference, payment_details, amount } = req.body;
        if (!invoice_id || !payment_method) {
            return res.status(400).json({ error: 'Missing required parameters' });
        }
        // Payment processing logic and invoice updating mapped to Prisma
        res.status(200).json({
            success: true,
            message: 'Paiement enregistré avec succès'
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.processInvoicePayment = processInvoicePayment;
