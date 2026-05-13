"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = validateGooseIntent;
// Whitelist of intents that the UI is allowed to request
const ALLOWED_INTENTS = [
    'invoice_preparation',
    'monthly_planning',
    'salary_preparation',
    'hiring_document'
];
function validateGooseIntent(req, res, next) {
    const { intent } = req.body;
    if (!intent || !ALLOWED_INTENTS.includes(intent)) {
        return res.status(400).json({ error: 'Intent non autorisé' });
    }
    next();
}
