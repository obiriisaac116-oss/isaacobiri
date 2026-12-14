'use strict';
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

// Run migrations on startup
require('./db/migrate');

const express  = require('express');
const cors     = require('cors');
const path     = require('path');

const portfolioRoutes = require('./routes/portfolio');
const adminRoutes     = require('./routes/admin');
const contactRoutes   = require('./routes/contact');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files from the project root (HTML, CSS, JS, images)
app.use(express.static(path.join(__dirname, '..')));

// Also serve uploaded images
app.use('/images/uploads', express.static(
  path.join(__dirname, '../public/images/uploads')
));

// ── API Routes ────────────────────────────────────────────────────
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/admin',     adminRoutes);
app.use('/api/contact',   contactRoutes);

// ── Health check ──────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    env: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

// ── SPA fallback — serve index.html for any unknown route ─────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../index.html'));
});

// ── Error handler ─────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

// ── Start ─────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀  Isaac Obiri Portfolio API`);
  console.log(`    http://localhost:${PORT}`);
  console.log(`    http://localhost:${PORT}/api/portfolio`);
  console.log(`    http://localhost:${PORT}/health`);
  console.log(`    Admin: http://localhost:${PORT}/admin.html\n`);
});

module.exports = app;
