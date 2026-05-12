import express from 'express';
import { authenticateJWT } from '../middleware/auth';
import { PrismaClient } from '@prisma/client';
import { generateTarmedXML, generateSalaryPDF } from '../controllers/billing.controller';

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticateJWT);

// Get all invoices
router.get('/invoices', async (req: express.Request, res: express.Response) => {
  try {
    const invoices = await prisma.invoice.findMany({
      include: { patient: true },
      orderBy: { date: 'desc' }
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Get Avances Argent
router.get('/avances', async (req: express.Request, res: express.Response) => {
  try {
    const avances = await prisma.avanceArgentPatient.findMany({
      include: { patient: true, employee: true },
      orderBy: { date: 'desc' }
    });
    res.json(avances);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch advances' });
  }
});

// Get Daycare Attendance
router.get('/daycare', async (req: express.Request, res: express.Response) => {
  try {
    const daycare = await prisma.daycareAttendance.findMany({
      include: { patient: true },
      orderBy: { date: 'desc' }
    });
    res.json(daycare);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch daycare data' });
  }
});

router.post('/tarmed-xml', generateTarmedXML);
router.post('/salary-pdf', generateSalaryPDF);

export default router;
