"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.savePlanningChanges = exports.getScheduledPrestationsForEmployee = exports.getPlanningData = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const getPlanningData = async (req, res) => {
    try {
        const { month } = req.body;
        if (!month) {
            return res.status(400).json({ error: 'month requis (format YYYY-MM)' });
        }
        const [year, monthNum] = month.split('-').map(Number);
        const startDate = new Date(year, monthNum - 1, 1);
        const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);
        const employees = await prisma.staff.findMany({ where: { status: 'ACTIVE' } });
        const availabilities = await prisma.availability.findMany({
            where: {
                date: {
                    gte: startDate,
                    lte: endDate
                }
            }
        });
        const absences = await prisma.absenceRequest.findMany({
            where: {
                status: 'approved',
                startDate: { lte: endDate },
                endDate: { gte: startDate }
            }
        });
        const absenceRequests = await prisma.absenceRequest.findMany({
            where: { status: 'pending' }
        });
        res.status(200).json({
            success: true,
            employees,
            availabilities,
            absences,
            absenceRequests,
            startDate,
            endDate
        });
    }
    catch (error) {
        console.error('getPlanningData error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getPlanningData = getPlanningData;
const getScheduledPrestationsForEmployee = async (req, res) => {
    try {
        const { employee_id, date } = req.body;
        if (!employee_id || !date) {
            return res.status(400).json({ error: 'employee_id et date requis' });
        }
        const employee = await prisma.staff.findUnique({
            where: { id: employee_id }
        });
        const shifts = await prisma.shift.findMany({
            where: {
                staffId: employee_id,
                date: {
                    gte: new Date(date),
                    lt: new Date(new Date(date).setDate(new Date(date).getDate() + 1))
                }
            },
            include: { tour: true }
        });
        res.status(200).json({
            success: true,
            prestations: shifts,
            count: shifts.length,
            employee: employee ? { id: employee.id, full_name: `${employee.firstName} ${employee.lastName}`, role: employee.role } : null
        });
    }
    catch (error) {
        console.error('getScheduledPrestationsForEmployee error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getScheduledPrestationsForEmployee = getScheduledPrestationsForEmployee;
const savePlanningChanges = async (req, res) => {
    try {
        const { changes } = req.body;
        if (!changes || !Array.isArray(changes)) {
            return res.status(400).json({ error: 'changes requis' });
        }
        const operations = changes.map((c) => {
            const date = new Date(c.date);
            date.setHours(12, 0, 0, 0); // Normalize to midday to avoid TZ issues
            return prisma.availability.upsert({
                where: {
                    employeeId_date: {
                        employeeId: c.employeeId,
                        date: date
                    }
                },
                update: { type: c.type },
                create: {
                    employeeId: c.employeeId,
                    date: date,
                    type: c.type,
                    isFullDay: true
                }
            });
        });
        await prisma.$transaction(operations);
        res.status(200).json({ success: true, saved: changes.length });
    }
    catch (error) {
        console.error('savePlanningChanges error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.savePlanningChanges = savePlanningChanges;
