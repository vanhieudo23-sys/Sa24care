import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get OPAS Catalog
router.get('/catalog', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const prestations = await prisma.prestationOPAS.findMany({
      orderBy: { code: 'asc' }
    });
    res.json(prestations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch OPAS catalog' });
  }
});

// Get OPAS Plans for a patient
router.get('/plans/:patientId', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const plans = await prisma.planOPASPatient.findMany({
      where: { patientId: String(req.params.patientId) },
      orderBy: { dateDebut: 'desc' }
    });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch OPAS plans' });
  }
});

// Create/Update OPAS Plan
router.post('/plans', authenticateJWT, async (req: Request, res: Response) => {
  const { patientId, dateDebut, dateFin, motif, status, prestations } = req.body;
  try {
    const plan = await prisma.planOPASPatient.create({
      data: {
        patientId,
        dateDebut: new Date(dateDebut),
        dateFin: new Date(dateFin),
        status: status || 'brouillon',
        prestations: JSON.stringify(prestations)
      }
    });
    res.status(201).json(plan);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save OPAS plan' });
  }
});

export default router;
