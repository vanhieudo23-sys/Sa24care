import { Request, Response, NextFunction } from 'express';

// Whitelist of intents that the UI is allowed to request
const ALLOWED_INTENTS = [
  'invoice_preparation',
  'monthly_planning',
  'salary_preparation',
  'hiring_document'
];

export default function validateGooseIntent(req: Request, res: Response, next: NextFunction) {
  const { intent } = req.body;
  if (!intent || !ALLOWED_INTENTS.includes(intent)) {
    return res.status(400).json({ error: 'Intent non autorisé' });
  }
  next();
}
