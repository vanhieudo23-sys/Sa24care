import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get all staff
router.get('/', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const staff = await prisma.staff.findMany();
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch staff' });
  }
});

// Create staff
router.post('/', authenticateJWT, async (req: Request, res: Response) => {
  const { firstName, lastName, role, phone, email, rate, baseSalary, contractType } = req.body;
  try {
    const staff = await prisma.staff.create({
      data: {
        firstName,
        lastName,
        role,
        phone,
        email,
        rate: parseFloat(rate) || 0,
        baseSalary: parseFloat(baseSalary) || 0,
        contractType: contractType || 'CDI'
      }
    });
    res.status(201).json(staff);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create staff' });
  }
});

// Delete staff
router.delete('/:id', authenticateJWT, async (req: Request, res: Response) => {
  try {
    await prisma.staff.delete({
      where: { id: String(req.params.id) }
    });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete staff' });
  }
});

export default router;
