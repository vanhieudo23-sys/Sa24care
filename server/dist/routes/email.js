"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const emailService_1 = require("../services/emailService");
const router = (0, express_1.Router)();
router.post('/send', async (req, res) => {
    const { to, subject, htmlContent, type, attachments } = req.body;
    if (!to || !subject || !htmlContent || !type) {
        return res.status(400).json({ error: 'Missing required fields (to, subject, htmlContent, type)' });
    }
    try {
        const result = await (0, emailService_1.sendEmail)({
            to,
            subject,
            htmlContent,
            type: type,
            attachments
        });
        res.json({ success: true, result });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Failed to send email' });
    }
});
exports.default = router;
