import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Existing routes (GET /, GET /:id, POST /) ...

// Add observation to patient
router.post('/:id/observations', authenticateJWT, async (req: AuthRequest, res) => {
  const { content } = req.body;
  const authorName = (req as any).user?.name || 'Inconnu';
  
  try {
    const observation = await prisma.observation.create({
      data: {
        content,
        author: authorName,
        patientId: req.params.id as string,
        date: new Date()
      }
    });
    res.status(201).json(observation);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add observation' });
  }
});

// Helper for export to ensure we don't break existing file structure
// I'll actually just update the whole file in the next step to be safe.
export default router;
