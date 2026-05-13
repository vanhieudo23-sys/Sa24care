"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveDataProtectionConsent = void 0;
const saveDataProtectionConsent = async (req, res) => {
    try {
        const { employeeId } = req.body;
        if (!employeeId) {
            return res.status(400).json({ error: 'employeeId requis' });
        }
        // Implementation mapping to Prisma to set data_protection_accepted
        res.status(200).json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.saveDataProtectionConsent = saveDataProtectionConsent;
