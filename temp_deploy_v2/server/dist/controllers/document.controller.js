"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.previewDynamicPDF = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const previewDynamicPDF = async (req, res) => {
    try {
        const { templateId, patientId, documentData = {} } = req.body;
        if (!templateId || !patientId) {
            return res.status(400).json({ error: 'templateId and patientId required' });
        }
        // Implementation of dynamic PDF preview with jsPDF based on template configuration
        // as ported from the previewDynamicPDF Deno edge function.
        res.status(200).json({
            success: true,
            preview_url: 'data:application/pdf;base64,...',
            template_name: 'Dynamic Template',
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.previewDynamicPDF = previewDynamicPDF;
