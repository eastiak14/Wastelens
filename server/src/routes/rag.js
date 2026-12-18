import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/database.js';
import { queryRAG } from '../services/ragService.js';

const router = express.Router();

// POST /api/rag/query
router.post('/query', async (req, res) => {
  try {
    const { query, category } = req.body;
    if (!query) return res.status(400).json({ error: 'query is required' });

    const result = await queryRAG(query, category || null);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/rag/knowledge — list all knowledge base entries
router.get('/knowledge', (req, res) => {
  try {
    const db = getDb();
    const entries = db.prepare('SELECT id, category, title, content, source, created_at FROM market_knowledge ORDER BY category, created_at DESC').all();
    res.json({ entries, count: entries.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/rag/knowledge — add custom market knowledge document
router.post('/knowledge', (req, res) => {
  try {
    const { category, title, content, source = 'custom_entry' } = req.body;
    if (!category?.trim() || !title?.trim() || !content?.trim()) {
      return res.status(400).json({ error: 'category, title, and content are required.' });
    }

    const db = getDb();
    const id = uuidv4();
    db.prepare(`
      INSERT INTO market_knowledge (id, category, title, content, source)
      VALUES (?, ?, ?, ?, ?)
    `).run([id, category.trim(), title.trim(), content.trim(), source.trim()]);

    const created = db.prepare('SELECT * FROM market_knowledge WHERE id = ?').get(id);
    res.status(201).json({ entry: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
