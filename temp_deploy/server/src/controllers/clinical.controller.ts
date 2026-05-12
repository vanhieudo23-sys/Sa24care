import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const reformulateObservation = async (req: Request, res: Response) => {
  try {
    const { observation } = req.body;

    if (!observation) {
      return res.status(400).json({ error: 'Observation text is required' });
    }

    // Integration with LLM API ported from Deno

    res.status(200).json({
      reformulated_text: 'Observation reformulée (simulation)'
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
