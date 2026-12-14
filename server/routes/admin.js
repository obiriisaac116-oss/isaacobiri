'use strict';
const express  = require('express');
const router   = express.Router();
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');
const db       = require('../db/database');
const auth     = require('../middleware/auth');

// ── Upload config ──────────────────────────────────────────────────
const UPLOAD_DIR = path.join(__dirname, '../../public/images/uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext  = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safe = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
    cb(null, safe);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif|pdf/i;
    if (allowed.test(path.extname(file.originalname)) || allowed.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only images and PDFs are allowed'));
    }
  }
});

// ── Auth ──────────────────────────────────────────────────────────
// POST /api/admin/login
router.post('/login', (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: 'Password required' });

  const row = db.prepare(`SELECT value FROM settings WHERE key = 'admin_password_hash'`).get();
  if (!row) return res.status(500).json({ error: 'Admin not configured. Run: npm run seed' });

  if (!bcrypt.compareSync(password, row.value))
    return res.status(401).json({ error: 'Wrong password' });

  const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '24h' });
  res.json({ ok: true, token, expiresIn: 86400 });
});

// POST /api/admin/change-password
router.post('/change-password', auth, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword)
    return res.status(400).json({ error: 'Both current and new password are required' });
  if (newPassword.length < 8)
    return res.status(400).json({ error: 'New password must be at least 8 characters' });

  const row = db.prepare(`SELECT value FROM settings WHERE key = 'admin_password_hash'`).get();
  if (!bcrypt.compareSync(currentPassword, row.value))
    return res.status(401).json({ error: 'Current password is wrong' });

  const hash = bcrypt.hashSync(newPassword, 12);
  db.prepare(`UPDATE settings SET value = ? WHERE key = 'admin_password_hash'`).run(hash);
  res.json({ ok: true });
});

// ── Content ───────────────────────────────────────────────────────
// GET /api/admin/content
router.get('/content', auth, (req, res) => {
  const rows = db.prepare('SELECT section, data FROM content').all();
  const result = {};
  for (const row of rows) {
    try { result[row.section] = JSON.parse(row.data); }
    catch { result[row.section] = row.data; }
  }
  res.json(result);
});

// PUT /api/admin/content
router.put('/content', auth, (req, res) => {
  const updates = req.body;
  if (typeof updates !== 'object' || Array.isArray(updates))
    return res.status(400).json({ error: 'Body must be an object of sections' });

  const upsert = db.prepare(
    `INSERT INTO content (section, data, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(section) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`
  );
  const run = db.transaction(() => {
    for (const [section, value] of Object.entries(updates)) {
      upsert.run(section, JSON.stringify(value));
    }
  });
  try {
    run();
    res.json({ ok: true, updated: Object.keys(updates) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/admin/content/:section
router.put('/content/:section', auth, (req, res) => {
  const { section } = req.params;
  try {
    db.prepare(
      `INSERT INTO content (section, data, updated_at) VALUES (?, ?, datetime('now'))
       ON CONFLICT(section) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`
    ).run(section, JSON.stringify(req.body));
    res.json({ ok: true, section });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── File Upload ───────────────────────────────────────────────────
// POST /api/admin/upload
router.post('/upload', auth, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const url = `/images/uploads/${req.file.filename}`;
  res.json({ ok: true, url, name: req.file.filename, size: req.file.size });
});

// DELETE /api/admin/upload/:filename
router.delete('/upload/:filename', auth, (req, res) => {
  const filename = path.basename(req.params.filename); // prevent path traversal
  const filepath = path.join(UPLOAD_DIR, filename);
  if (!fs.existsSync(filepath)) return res.status(404).json({ error: 'File not found' });
  fs.unlinkSync(filepath);
  res.json({ ok: true });
});

// GET /api/admin/uploads  — list uploaded files
router.get('/uploads', auth, (req, res) => {
  const files = fs.readdirSync(UPLOAD_DIR)
    .filter(f => f !== '.gitkeep')
    .map(f => ({
      name: f,
      url: `/images/uploads/${f}`,
      size: fs.statSync(path.join(UPLOAD_DIR, f)).size
    }));
  res.json(files);
});

// ── Messages ──────────────────────────────────────────────────────
// GET /api/admin/messages
router.get('/messages', auth, (req, res) => {
  const messages = db.prepare(
    `SELECT id, name, email, subject, phone, message, ip, read, created_at
     FROM messages ORDER BY created_at DESC LIMIT 100`
  ).all();
  const unread = db.prepare(`SELECT COUNT(*) as n FROM messages WHERE read = 0`).get().n;
  res.json({ messages, unread });
});

// PATCH /api/admin/messages/:id/read
router.patch('/messages/:id/read', auth, (req, res) => {
  db.prepare(`UPDATE messages SET read = 1 WHERE id = ?`).run(req.params.id);
  res.json({ ok: true });
});

// DELETE /api/admin/messages/:id
router.delete('/messages/:id', auth, (req, res) => {
  db.prepare(`DELETE FROM messages WHERE id = ?`).run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
