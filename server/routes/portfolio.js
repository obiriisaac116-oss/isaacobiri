'use strict';
const express = require('express');
const router  = express.Router();
const db      = require('../db/database');

// GET /api/portfolio  — full portfolio JSON
router.get('/', (req, res) => {
  try {
    const rows = db.prepare('SELECT section, data FROM content').all();
    if (!rows.length) return res.status(503).json({ error: 'Database not seeded yet' });
    const result = {};
    for (const row of rows) {
      try { result[row.section] = JSON.parse(row.data); }
      catch { result[row.section] = row.data; }
    }
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/portfolio/:section  — single section
router.get('/:section', (req, res) => {
  try {
    const row = db.prepare('SELECT data FROM content WHERE section = ?').get(req.params.section);
    if (!row) return res.status(404).json({ error: 'Section not found' });
    try { res.json(JSON.parse(row.data)); }
    catch { res.json(row.data); }
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
