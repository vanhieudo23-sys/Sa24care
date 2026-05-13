"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPayrollOverview = exports.sendAndArchiveSalarySlip = exports.getSalarySlips = exports.generateSalarySlip = exports.calculateBatchPayroll = exports.calculateSalary = void 0;
const prisma_1 = require("../utils/prisma");
// Swiss social contribution rates (2026)
const SOCIAL_CHARGES = {
    AVS: { name: 'AVS / AI / APG', total: 10.6, employee: 5.3, employer: 5.3 },
    AC: { name: 'Assurance-chômage (AC)', total: 2.2, employee: 1.1, employer: 1.1 },
    LPP: { name: 'LPP / Prévoyance professionnelle', total: 14.0, employee: 7.0, employer: 7.0 },
    IJ: { name: 'Indemnités journalières (IJ)', total: 2.4, employee: 1.2, employer: 1.2 },
    LAA: { name: 'Accidents professionnels (LAA)', total: 1.8, employee: 0, employer: 1.8 },
    AF: { name: 'Allocations familiales (AF)', total: 2.2, employee: 0, employer: 2.2 },
};
const MONTHS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
function calculateFullPayroll(employee, hoursWorked, overtimeHours, periodMonth, periodYear) {
    const hourlyRate = employee.rate || 42.50;
    const overtimeRate = hourlyRate * 1.25;
    const baseSalary = employee.baseSalary || hourlyRate * 160;
    const overtimePay = overtimeHours * overtimeRate;
    const grossSalary = baseSalary + overtimePay;
    const deductions = Object.values(SOCIAL_CHARGES).map(c => ({
        name: c.name,
        totalRate: c.total,
        employeeRate: c.employee,
        employerRate: c.employer,
        employeeAmount: grossSalary * c.employee / 100,
        employerAmount: grossSalary * c.employer / 100,
        totalAmount: grossSalary * c.total / 100,
    }));
    const totalEmployeeDeductions = deductions.reduce((s, d) => s + d.employeeAmount, 0);
    const totalEmployerContributions = deductions.reduce((s, d) => s + d.employerAmount, 0);
    const netSalary = grossSalary - totalEmployeeDeductions;
    const totalCost = grossSalary + totalEmployerContributions;
    return {
        employee: { id: employee.id, name: `${employee.firstName} ${employee.lastName}`, role: employee.role, contract: employee.contractType || 'CDI', hourlyRate, overtimeRate, baseSalary },
        period: { month: MONTHS_FR[periodMonth], year: periodYear, monthNum: periodMonth + 1 },
        hoursWorked, overtimeHours,
        grossSalary: Math.round(grossSalary * 100) / 100,
        deductions: deductions.map(d => ({ ...d, employeeAmount: Math.round(d.employeeAmount * 100) / 100, employerAmount: Math.round(d.employerAmount * 100) / 100, totalAmount: Math.round(d.totalAmount * 100) / 100 })),
        totalEmployeeDeductions: Math.round(totalEmployeeDeductions * 100) / 100,
        totalEmployerContributions: Math.round(totalEmployerContributions * 100) / 100,
        netSalary: Math.round(netSalary * 100) / 100,
        totalCost: Math.round(totalCost * 100) / 100,
    };
}
// ==================== PAYROLL CALCULATION ====================
const calculateSalary = async (req, res) => {
    try {
        const { employeeId, periodMonth, periodYear, hoursWorked, overtimeHours } = req.body;
        if (!employeeId)
            return res.status(400).json({ error: 'employeeId requis' });
        const employee = await prisma_1.prisma.staff.findUnique({ where: { id: employeeId } });
        if (!employee)
            return res.status(404).json({ error: 'Employé non trouvé' });
        const month = periodMonth ?? new Date().getMonth();
        const year = periodYear ?? new Date().getFullYear();
        const hours = hoursWorked ?? 160;
        const overtime = overtimeHours ?? 0;
        const payroll = calculateFullPayroll(employee, hours, overtime, month, year);
        res.json(payroll);
    }
    catch (error) {
        console.error('calculateSalary error:', error);
        res.status(500).json({ error: 'Erreur lors du calcul du salaire' });
    }
};
exports.calculateSalary = calculateSalary;
const calculateBatchPayroll = async (req, res) => {
    try {
        const { periodMonth, periodYear, employeeIds } = req.body;
        const month = periodMonth ?? new Date().getMonth();
        const year = periodYear ?? new Date().getFullYear();
        const where = { status: 'ACTIVE' };
        if (employeeIds && employeeIds.length > 0) {
            where.id = { in: employeeIds };
        }
        const employees = await prisma_1.prisma.staff.findMany({ where });
        const results = employees.map(emp => {
            const hoursWorked = 160; // default, should come from prestations
            const overtimeHours = 0;
            return calculateFullPayroll(emp, hoursWorked, overtimeHours, month, year);
        });
        const summary = {
            totalGross: Math.round(results.reduce((s, r) => s + r.grossSalary, 0) * 100) / 100,
            totalNet: Math.round(results.reduce((s, r) => s + r.netSalary, 0) * 100) / 100,
            totalEmployerCost: Math.round(results.reduce((s, r) => s + r.totalCost, 0) * 100) / 100,
            employeeCount: results.length,
        };
        res.json({ results, summary });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du calcul batch des salaires' });
    }
};
exports.calculateBatchPayroll = calculateBatchPayroll;
// ==================== SALARY SLIPS ====================
const generateSalarySlip = async (req, res) => {
    try {
        const { employeeId, periodMonth, periodYear, hoursWorked, overtimeHours } = req.body;
        if (!employeeId)
            return res.status(400).json({ error: 'employeeId requis' });
        const employee = await prisma_1.prisma.staff.findUnique({ where: { id: employeeId } });
        if (!employee)
            return res.status(404).json({ error: 'Employé non trouvé' });
        const month = periodMonth ?? new Date().getMonth();
        const year = periodYear ?? new Date().getFullYear();
        const hours = hoursWorked ?? 160;
        const overtime = overtimeHours ?? 0;
        const payroll = calculateFullPayroll(employee, hours, overtime, month, year);
        const startDate = new Date(year, month, 1);
        const endDate = new Date(year, month + 1, 0);
        const slip = await prisma_1.prisma.salarySlip.create({
            data: {
                employeeId: employee.id,
                employeeName: `${employee.firstName} ${employee.lastName}`,
                periodMonth: `${MONTHS_FR[month]} ${year}`,
                periodStart: startDate,
                periodEnd: endDate,
                salaryBase: payroll.hoursWorked,
                hoursWorked: payroll.hoursWorked,
                grossSalary: payroll.grossSalary,
                deductions: JSON.stringify(payroll.deductions),
                allowances: JSON.stringify({ overtimePay: payroll.overtimeHours }),
                netSalary: payroll.netSalary,
                status: 'draft',
            },
        });
        res.status(201).json({ slip, payroll });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la génération de la fiche de salaire' });
    }
};
exports.generateSalarySlip = generateSalarySlip;
const getSalarySlips = async (req, res) => {
    try {
        const { employeeId, month, year, status } = req.query;
        const where = {};
        if (employeeId)
            where.employeeId = employeeId;
        if (status)
            where.status = status;
        if (month && year)
            where.periodMonth = { contains: `${MONTHS_FR[parseInt(month) - 1]} ${year}` };
        const slips = await prisma_1.prisma.salarySlip.findMany({
            where,
            orderBy: { id: 'desc' },
        });
        res.json(slips);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement des fiches de salaire' });
    }
};
exports.getSalarySlips = getSalarySlips;
const sendAndArchiveSalarySlip = async (req, res) => {
    try {
        const { slipId, employee_id, send_email, archive } = req.body;
        const id = slipId || employee_id;
        if (!id)
            return res.status(400).json({ error: 'ID requis' });
        const updateData = { status: 'sent', sentDate: new Date() };
        if (archive)
            updateData.pdfUrl = `/archive/salary_slips/${id}.pdf`;
        const slip = await prisma_1.prisma.salarySlip.findUnique({ where: { id } });
        if (!slip)
            return res.status(404).json({ error: 'Fiche de salaire non trouvée' });
        const updated = await prisma_1.prisma.salarySlip.update({ where: { id }, data: updateData });
        res.json({ success: true, message: 'Fiche de salaire envoyée et archivée', slip: updated });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de l\'envoi de la fiche de salaire' });
    }
};
exports.sendAndArchiveSalarySlip = sendAndArchiveSalarySlip;
const getPayrollOverview = async (req, res) => {
    try {
        const { year, month } = req.query;
        const y = parseInt(year) || new Date().getFullYear();
        const m = parseInt(month) || new Date().getMonth() + 1;
        const monthSlips = await prisma_1.prisma.salarySlip.findMany({
            where: {
                periodStart: { gte: new Date(y, m - 1, 1) },
                periodEnd: { lte: new Date(y, m, 0) },
            },
        });
        const totalGross = monthSlips.reduce((s, slip) => s + slip.grossSalary, 0);
        const totalNet = monthSlips.reduce((s, slip) => s + slip.netSalary, 0);
        const allEmployees = await prisma_1.prisma.staff.findMany({ where: { status: 'ACTIVE' } });
        const baseSalaries = allEmployees.reduce((s, e) => s + (e.baseSalary || 0), 0);
        res.json({
            period: `${MONTHS_FR[m - 1]} ${y}`,
            totalGross: Math.round(totalGross * 100) / 100,
            totalNet: Math.round(totalNet * 100) / 100,
            totalEmployerCost: Math.round(baseSalaries * 1.196 * 100) / 100,
            slipCount: monthSlips.length,
            employeeCount: allEmployees.length,
            averageSalary: allEmployees.length > 0 ? Math.round(baseSalaries / allEmployees.length * 100) / 100 : 0,
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement de l\'aperçu de paie' });
    }
};
exports.getPayrollOverview = getPayrollOverview;
