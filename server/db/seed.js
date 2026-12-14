'use strict';
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

// Run migrations first
require('./migrate');

const db       = require('./database');
const bcrypt   = require('bcryptjs');
const path     = require('path');

// Pull DEFAULT_DATA from site-data.js
const siteDataPath = path.join(__dirname, '../../site-data.js');
let DEFAULT_DATA;
try {
  const src = require('fs').readFileSync(siteDataPath, 'utf8');
  const m = src.match(/const DEFAULT_DATA\s*=\s*(\{[\s\S]*?\});\s*\n/);
  if (!m) throw new Error('Could not find DEFAULT_DATA in site-data.js');
  DEFAULT_DATA = JSON.parse(m[1]);
} catch (e) {
  console.error('Could not load site-data.js:', e.message);
  process.exit(1);
}

function seed() {
  // Insert each top-level section of DEFAULT_DATA into the content table
  const insert = db.prepare(
    `INSERT OR REPLACE INTO content (section, data, updated_at)
     VALUES (?, ?, datetime('now'))`
  );

  const sections = db.transaction(() => {
    for (const [key, value] of Object.entries(DEFAULT_DATA)) {
      insert.run(key, JSON.stringify(value));
      console.log(`  ✓ seeded section: ${key}`);
    }
  });
  sections();

  // Admin password
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const hash = bcrypt.hashSync(password, 12);
  db.prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES ('admin_password_hash', ?)`)
    .run(hash);
  console.log('  ✓ admin password set');

  console.log('\n✓ Database seeded successfully');
  console.log(`  Login at /admin.html with password: ${password}`);
}

seed();
