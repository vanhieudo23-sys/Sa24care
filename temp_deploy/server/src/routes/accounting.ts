import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get Chart of Accounts
router.get('/accounts', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const accounts = await prisma.accountChart.findMany({
      orderBy: { accountNumber: 'asc' }
    });
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch accounts' });
  }
});

// Get Profit & Loss Report
router.get('/reports/pl', authenticateJWT, async (req: Request, res: Response) => {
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
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate P&L report' });
  }
});

// Get Budget
router.get('/budget', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const budget = await prisma.budget.findMany({
      where: { year: 2026 }
    });
    res.json(budget);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch budget' });
  }
});

export default router;
