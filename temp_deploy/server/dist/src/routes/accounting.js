"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
// ==================== ACCOUNTS ====================
router.get('/accounts', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { type, segment } = req.query;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where = { isActive: true };
        if (type)
            where.type = type;
        if (segment)
            where.segment = segment;
        const accounts = await prisma_1.prisma.accountChart.findMany({ where, orderBy: { accountNumber: 'asc' } });
        res.json(accounts);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement du plan comptable' });
    }
});
router.post('/accounts', auth_1.authenticateJWT, async (req, res) => {
    try {
        const account = await prisma_1.prisma.accountChart.create({ data: req.body });
        res.status(201).json(account);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la création du compte' });
    }
});
// ==================== PROFIT & LOSS ====================
router.get('/reports/pl', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { year, month, segment } = req.query;
        const y = parseInt(year) || new Date().getFullYear();
        const m = parseInt(month) || new Date().getMonth() + 1;
        const startDate = new Date(y, m - 1, 1);
        const endDate = new Date(y, m, 0);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where = { date: { gte: startDate, lte: endDate } };
        if (segment && segment !== 'all') {
            where.patient = { geographicZone: segment };
        }
        const invoices = await prisma_1.prisma.invoice.findMany({ where });
        const totalIncome = invoices.reduce((s, i) => s + i.amount, 0);
        const salarySlips = await prisma_1.prisma.salarySlip.findMany({
            where: { periodStart: { gte: startDate }, periodEnd: { lte: endDate } },
        });
        const totalSalaries = salarySlips.reduce((s, slip) => s + slip.grossSalary, 0);
        // Calculate employer social contributions (approx 19.6% of gross)
        const employerContributions = totalSalaries * 0.196;
        // Other expenses from avances
        const avances = await prisma_1.prisma.avanceArgentPatient.findMany({ where });
        const totalAvances = avances.reduce((s, a) => s + a.montant, 0);
        const totalExpenses = totalSalaries + employerContributions + totalAvances + 2500; // +fixed costs
        const netResult = totalIncome - totalExpenses;
        res.json({
            period: { month: m, year: y },
            income: {
                total: Math.round(totalIncome * 100) / 100,
                invoices: Math.round(totalIncome * 100) / 100,
            },
            expenses: {
                total: Math.round(totalExpenses * 100) / 100,
                salaries: Math.round(totalSalaries * 100) / 100,
                employerContributions: Math.round(employerContributions * 100) / 100,
                avances: Math.round(totalAvances * 100) / 100,
                fixedCosts: 2500,
            },
            netResult: Math.round(netResult * 100) / 100,
            margin: totalIncome > 0 ? Math.round(netResult / totalIncome * 1000) / 10 : 0,
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la génération du P&L' });
    }
});
// ==================== BALANCE SHEET ====================
router.get('/reports/balance-sheet', auth_1.authenticateJWT, async (req, res) => {
    try {
        const allInvoices = await prisma_1.prisma.invoice.findMany({ where: { status: { not: 'PAID' } } });
        const receivables = allInvoices.reduce((s, i) => s + i.amount, 0);
        const bankingInfo = await prisma_1.prisma.bankingInfo.findFirst({ where: { isActive: true } });
        // Simplified Swiss PME balance sheet
        const assets = {
            liquidAssets: 124500, // Should come from actual bank data
            receivables: Math.round(receivables * 100) / 100,
            equipment: 25000,
            vehicles: 45000,
            totalActif: 124500 + receivables + 25000 + 45000,
        };
        const liabilities = {
            supplierDebts: 32100,
            vatDue: 8400,
            socialChargesDue: 12400,
            totalShortTerm: 32100 + 8400 + 12400,
            capital: 100000,
            retainedEarnings: 342000,
            resultPeriod: assets.totalActif - (32100 + 8400 + 12400 + 100000 + 342000),
            totalPassif: assets.totalActif,
        };
        res.json({ assets, liabilities, date: new Date().toISOString().split('T')[0] });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la génération du bilan' });
    }
});
// ==================== BUDGET ====================
router.get('/budget', auth_1.authenticateJWT, async (req, res) => {
    try {
        const year = parseInt(req.query.year) || new Date().getFullYear();
        const budgets = await prisma_1.prisma.budget.findMany({ where: { year }, orderBy: { category: 'asc' } });
        res.json(budgets);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement du budget' });
    }
});
router.post('/budget', auth_1.authenticateJWT, async (req, res) => {
    try {
        const budget = await prisma_1.prisma.budget.create({ data: req.body });
        res.status(201).json(budget);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la création du budget' });
    }
});
// ==================== TRANSACTIONS ====================
router.get('/transactions', auth_1.authenticateJWT, async (req, res) => {
    try {
        const { month, year, segment, limit } = req.query;
        const l = parseInt(limit) || 100;
        const y = parseInt(year) || new Date().getFullYear();
        const m = parseInt(month) || new Date().getMonth() + 1;
        const startDate = new Date(y, m - 1, 1);
        const endDate = new Date(y, m, 0);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where = { date: { gte: startDate, lte: endDate } };
        if (segment && segment !== 'all') {
            where.patient = { geographicZone: segment }; // Approximation for segment filtering
        }
        const invoices = await prisma_1.prisma.invoice.findMany({
            where,
            orderBy: { date: 'desc' },
            take: l,
            include: { patient: { select: { firstName: true, lastName: true, geographicZone: true } } },
        });
        const avances = await prisma_1.prisma.avanceArgentPatient.findMany({
            where,
            orderBy: { date: 'desc' },
            take: l,
            include: { patient: { select: { firstName: true, lastName: true, geographicZone: true } } },
        });
        const transactions = [
            ...invoices.map(i => ({
                id: `INV-${i.invoiceNum}`,
                date: new Date(i.date).toISOString().split('T')[0],
                description: `Facture ${i.patient.firstName} ${i.patient.lastName}`,
                category: 'Produit',
                amount: i.amount.toFixed(2),
                type: 'in',
                segment: i.patient.geographicZone
            })),
            ...avances.map(a => ({
                id: `AVC-${a.id.slice(0, 6)}`,
                date: new Date(a.date).toISOString().split('T')[0],
                description: `Avance ${a.patient.firstName} ${a.patient.lastName} - ${a.categorie}`,
                category: 'Charge',
                amount: a.montant.toFixed(2),
                type: 'out',
                segment: a.patient.geographicZone
            })),
        ].sort((a, b) => b.date.localeCompare(a.date));
        const filteredTransactions = transactions.slice(0, l);
        const totalIn = transactions.filter(t => t.type === 'in').reduce((s, t) => s + parseFloat(t.amount), 0);
        const totalOut = transactions.filter(t => t.type === 'out').reduce((s, t) => s + parseFloat(t.amount), 0);
        res.json({
            transactions: filteredTransactions,
            summary: {
                totalEntries: Math.round(totalIn * 100) / 100,
                totalSorties: Math.round(totalOut * 100) / 100,
                netResult: Math.round((totalIn - totalOut) * 100) / 100,
            },
        });
    }
    catch (error) {
        console.error('Transactions fetch error:', error);
        res.status(500).json({ error: 'Erreur lors du chargement des transactions' });
    }
});
// ==================== BANK RECONCILIATION ====================
router.get('/reconciliation', auth_1.authenticateJWT, async (req, res) => {
    try {
        const invoices = await prisma_1.prisma.invoice.findMany({ where: { status: 'PAID' }, orderBy: { date: 'desc' }, take: 100 });
        const bankingInfo = await prisma_1.prisma.bankingInfo.findFirst({ where: { isActive: true } });
        const pendingReconciliation = invoices.map(i => ({
            invoiceId: i.id,
            invoiceNum: i.invoiceNum,
            date: i.date,
            amount: i.amount,
            status: 'à rapprocher',
        }));
        res.json({
            bankAccount: bankingInfo?.qrIban || bankingInfo?.iban || 'N/A',
            pendingCount: pendingReconciliation.length,
            totalPending: Math.round(invoices.reduce((s, i) => s + i.amount, 0) * 100) / 100,
            items: pendingReconciliation,
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du rapprochement bancaire' });
    }
});
exports.default = router;
