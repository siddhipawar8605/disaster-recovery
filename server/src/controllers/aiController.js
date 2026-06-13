import { analyzeDisaster } from '../utils/ai.js';

// Live AI preview while the victim is typing their report.
export async function analyze(req, res) {
  const { title = '', description = '', location = '' } = req.body;
  if (!description.trim())
    return res.status(400).json({ message: 'Description is required' });
  const result = await analyzeDisaster({ title, description, location });
  res.json(result);
}
