'use strict';
const express   = require('express');
const rateLimit = require('express-rate-limit');
const router    = express.Router();
const db        = require('../db/database');

const limiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages sent. Please try again in an hour.' }
});

// POST /api/contact
router.post('/', limiter, (req, res) => {
  const { name, email, subject, phone, message, _gotcha } = req.body;

  // Honeypot: if _gotcha is filled, silently accept but don't save
  if (_gotcha) return res.json({ ok: true });

  // Validation
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ error: 'Valid email is required' });
  if (!message || message.trim().length < 5)
    return res.status(400).json({ error: 'Message is too short' });

  const ip = req.ip || req.connection?.remoteAddress || 'unknown';

  try {
    db.prepare(
      `INSERT INTO messages (name, email, subject, phone, message, ip)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      name.trim().slice(0, 100),
      email.trim().slice(0, 200),
      (subject || '').trim().slice(0, 200),
      (phone || '').trim().slice(0, 30),
      message.trim().slice(0, 2000),
      ip
    );
    res.json({ ok: true, message: 'Message received. I will reply within 24 hours.' });
  } catch (e) {
    console.error('Contact save error:', e);
    res.status(500).json({ error: 'Could not save your message. Please email directly.' });
  }
});

module.exports = router;
