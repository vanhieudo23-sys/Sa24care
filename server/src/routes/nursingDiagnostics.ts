import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(authenticateJWT);

function param(req: Request, key: string): string {
  return (req.params as Record<string, string>)[key];
}

function queryStr(val: unknown): string | undefined {
  if (typeof val === 'string') return val;
  if (Array.isArray(val) && typeof val[0] === 'string') return val[0];
  return undefined;
}

// --- CATALOG: List all nursing diagnostics ---
router.get('/catalog', async (req: Request, res: Response) => {
  try {
    const domain = queryStr(req.query.domain);
    const search = queryStr(req.query.search);
    const domainName = queryStr(req.query.domainName);
    const where: any = {};
    if (domain) where.domain = domain;
    if (domainName) where.domainName = domainName;
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { code: { contains: search } },
      ];
    }
    const diagnostics = await prisma.nursingDiagnostic.findMany({
      where,
      orderBy: [{ domain: 'asc' }, { code: 'asc' }],
    });
    res.json(diagnostics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch nursing diagnostics catalog' });
  }
});

// --- PATIENT DIAGNOSTICS: Get all diagnoses for a patient ---
router.get('/patient/:patientId', async (req: Request, res: Response) => {
  try {
    const patientId = param(req, 'patientId');
    const status = queryStr(req.query.status);
    const where: any = { patientId };
    if (status) where.status = status;

    const patientDiags = await prisma.patientNursingDiagnostic.findMany({
      where,
      include: { diagnostic: true },
      orderBy: { diagnosedAt: 'desc' },
    });
    res.json(patientDiags);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch patient diagnoses' });
  }
});

// --- Assign a diagnostic to a patient ---
router.post('/patient/:patientId', async (req: Request, res: Response) => {
  try {
    const patientId = param(req, 'patientId');
    const { diagnosticId, notes } = req.body;

    const existing = await prisma.patientNursingDiagnostic.findUnique({
      where: { patientId_diagnosticId: { patientId, diagnosticId } },
    });
    if (existing) {
      return res.status(409).json({ error: 'Diagnostic already assigned to patient' });
    }

    const pd = await prisma.patientNursingDiagnostic.create({
      data: {
        patientId,
        diagnosticId,
        notes: notes || null,
        status: 'ACTIVE',
      },
      include: { diagnostic: true },
    });
    res.status(201).json(pd);
  } catch (error) {
    res.status(500).json({ error: 'Failed to assign diagnostic' });
  }
});

// --- Update patient diagnostic status or notes ---
router.patch('/patient/:patientId/:diagId', async (req: Request, res: Response) => {
  try {
    const patientId = param(req, 'patientId');
    const diagId = param(req, 'diagId');
    const { status, notes } = req.body;

    const data: any = {};
    if (status) data.status = status;
    if (notes !== undefined) data.notes = notes;
    if (status === 'RESOLVED' || status === 'INACTIVE') data.resolvedAt = new Date();

    const pd = await prisma.patientNursingDiagnostic.update({
      where: {
        patientId_diagnosticId: { patientId, diagnosticId: diagId },
      },
      data,
      include: { diagnostic: true },
    });
    res.json(pd);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update patient diagnostic' });
  }
});

// --- Remove a diagnostic from a patient ---
router.delete('/patient/:patientId/:diagId', async (req: Request, res: Response) => {
  try {
    const patientId = param(req, 'patientId');
    const diagId = param(req, 'diagId');
    await prisma.patientNursingDiagnostic.delete({
      where: {
        patientId_diagnosticId: { patientId, diagnosticId: diagId },
      },
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove patient diagnostic' });
  }
});

export default router;
