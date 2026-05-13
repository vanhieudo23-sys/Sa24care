import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { getPlanningData, savePlanningChanges } from '../controllers/planning.controller';

const router = Router();
const prisma = new PrismaClient();

router.post('/planning-data', authenticateJWT, getPlanningData);
router.post('/save-changes', authenticateJWT, savePlanningChanges);

// Get all staff members
router.get('/staff', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const staff = await prisma.staff.findMany();
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch staff' });
  }
});

// Get all tours
router.get('/tours', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const tours = await prisma.tour.findMany({
      include: {
        shifts: {
          include: { staff: true }
        }
      }
    });
    res.json(tours);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tours' });
  }
});

// Assign staff to a tour (Create shift)
router.post('/shifts', authenticateJWT, async (req: Request, res: Response) => {
  const { staffId, tourId, date } = req.body;
  try {
    const shift = await prisma.shift.create({
      data: {
        staffId,
        tourId,
        date: new Date(date)
      },
      include: { staff: true, tour: true }
    });
    res.status(201).json(shift);
  } catch (error) {
    res.status(500).json({ error: 'Failed to assign shift' });
  }
});


// Get employee prestations with calculated routing and travel time
router.post('/employee-prestations', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const { employeeId, date } = req.body;
    if (!employeeId || !date) {
      return res.status(400).json({ error: 'employeeId and date are required' });
    }
    
    // TODO: Implement distance calculation between consecutive shifts/appointments
    // and assign travel_time_minutes and kilometers
    res.status(200).json({ success: true, prestations: [] });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch employee prestations' });
  }
});

export default router;
