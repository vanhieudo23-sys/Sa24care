import express from 'express';
import { execFile } from 'child_process';
import { GOOSE_BIN } from '../config';
import validateGooseIntent from '../middleware/validateGooseIntent';
import { buildPrompt } from '../utils/goosePromptBuilder';

const router = express.Router();

router.post('/', validateGooseIntent, async (req, res) => {
  const { intent, params } = req.body;
  try {
    const prompt = buildPrompt(intent, params);
    execFile(GOOSE_BIN, ['--prompt', prompt], (error, stdout, stderr) => {
      if (error) {
        console.error('Goose execution error:', error);
        return res.status(500).json({ error: 'Goose execution failed', details: stderr });
      }
      res.json({ result: stdout.trim() });
    });
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: 'Invalid request' });
  }
});

export default router;
