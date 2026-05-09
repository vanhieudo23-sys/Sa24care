import { Router, Request, Response } from 'express';
import { sendEmail, EmailType } from '../services/emailService';

const router = Router();

router.post('/send', async (req: Request, res: Response) => {
  const { to, subject, htmlContent, type, attachments } = req.body;

  if (!to || !subject || !htmlContent || !type) {
    return res.status(400).json({ error: 'Missing required fields (to, subject, htmlContent, type)' });
  }

  try {
    const result = await sendEmail({
      to,
      subject,
      htmlContent,
      type: type as EmailType,
      attachments
    });
    res.json({ success: true, result });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to send email' });
  }
});

export default router;
