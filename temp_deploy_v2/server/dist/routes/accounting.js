"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Get Chart of Accounts
router.get('/accounts', auth_1.authenticateJWT, async (req, res) => {
    try {
        const accounts = await prisma.accountChart.findMany({
            orderBy: { accountNumber: 'asc' }
        });
        res.json(accounts);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch accounts' });
    }
});
// Get Profit & Loss Report
router.get('/reports/pl', auth_1.authenticateJWT, async (req, res) => {
    try {
        // 1. Calculate Income (from Invoices)
        const invoices = await prisma.invoice.findMany();
        const totalIncome = invoices.reduce((sum, inv) => sum + inv.amount, 0);
        // 2. Calculate Expenses (from Salary Slips)
        const salarySlips = await prisma.salarySlip.findMany();
        const totalSalaries = salarySlips.reduce((sum, slip) => sum + slip.grossSalary, 0);
        // 3. Other dummy expenses for now (fixed costs)
        const totalOtherExpenses = 2500; // Rent, insurance, etc.
        const totalExpenses = totalSalaries + totalOtherExpenses;
        res.json({
            income: totalIncome,
            expenses: totalExpenses,
            netResult: totalIncome - totalExpenses,
            details: {
                invoices: totalIncome,
                salaries: totalSalaries,
                other: totalOtherExpenses
            }
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to generate P&L report' });
    }
});
// Get Budget
router.get('/budget', auth_1.authenticateJWT, async (req, res) => {
    try {
        const budget = await prisma.budget.findMany({
            where: { year: 2026 }
        });
        res.json(budget);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch budget' });
    }
});
exports.default = router;
