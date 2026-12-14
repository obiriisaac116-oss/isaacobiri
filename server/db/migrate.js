'use strict';
const db = require('./database');

function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS content (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      section    TEXT UNIQUE NOT NULL,
      data       TEXT NOT NULL,
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL,
      email      TEXT NOT NULL,
      subject    TEXT,
      phone      TEXT,
      message    TEXT NOT NULL,
      ip         TEXT,
      read       INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_content_section  ON content(section);
  `);
  console.log('✓ Database migrated');
}

migrate();
module.exports = { migrate };
