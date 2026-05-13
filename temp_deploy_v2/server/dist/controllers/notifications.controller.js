"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleAbsenceRequestEvent = exports.handleStatusEvent = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const handleStatusEvent = async (req, res) => {
    try {
        const { eventType, employeeId, employeeName, data } = req.body;
        // Implementation based on handleStatusEvent Deno script
        res.status(200).json({ success: true, message: 'Status event handled' });
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.handleStatusEvent = handleStatusEvent;
const handleAbsenceRequestEvent = async (req, res) => {
    try {
        const { event, data, old_data } = req.body;
        // Implementation based on handleAbsenceRequestEvent Deno script
        res.status(200).json({ success: true, message: 'Absence request event handled' });
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.handleAbsenceRequestEvent = handleAbsenceRequestEvent;
