const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'bot.db'));

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    channel_id TEXT UNIQUE NOT NULL,
    user_id TEXT NOT NULL,
    guild_id TEXT NOT NULL,
    subject TEXT DEFAULT 'Sem assunto',
    status TEXT DEFAULT 'open',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    closed_at DATETIME
  );

  CREATE TABLE IF NOT EXISTS blacklist (
    user_id TEXT PRIMARY KEY,
    reason TEXT DEFAULT 'Sem motivo',
    added_by TEXT NOT NULL,
    added_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    user_id TEXT,
    guild_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

const ticketQueries = {
  create: db.prepare(`
    INSERT INTO tickets (channel_id, user_id, guild_id, subject)
    VALUES (?, ?, ?, ?)
  `),
  findByChannel: db.prepare(`
    SELECT * FROM tickets WHERE channel_id = ?
  `),
  findOpenByUser: db.prepare(`
    SELECT * FROM tickets WHERE user_id = ? AND status = 'open'
  `),
  close: db.prepare(`
    UPDATE tickets SET status = 'closed', closed_at = CURRENT_TIMESTAMP
    WHERE channel_id = ?
  `),
  getAllOpen: db.prepare(`
    SELECT * FROM tickets WHERE status = 'open'
  `),
  getInactive: db.prepare(`
    SELECT * FROM tickets
    WHERE status = 'open'
    AND datetime(created_at) <= datetime('now', ? || ' hours')
  `),
};

const blacklistQueries = {
  add: db.prepare(`
    INSERT OR REPLACE INTO blacklist (user_id, reason, added_by)
    VALUES (?, ?, ?)
  `),
  remove: db.prepare(`
    DELETE FROM blacklist WHERE user_id = ?
  `),
  check: db.prepare(`
    SELECT * FROM blacklist WHERE user_id = ?
  `),
  getAll: db.prepare(`
    SELECT * FROM blacklist
  `),
};

const statsQueries = {
  log: db.prepare(`
    INSERT INTO stats (type, user_id, guild_id) VALUES (?, ?, ?)
  `),
  weeklyTickets: db.prepare(`
    SELECT COUNT(*) as total FROM stats
    WHERE type = 'ticket_created' AND guild_id = ?
    AND created_at >= datetime('now', '-7 days')
  `),
  weeklyClosedTickets: db.prepare(`
    SELECT COUNT(*) as total FROM stats
    WHERE type = 'ticket_closed' AND guild_id = ?
    AND created_at >= datetime('now', '-7 days')
  `),
  weeklySales: db.prepare(`
    SELECT COUNT(*) as total FROM stats
    WHERE type = 'sale' AND guild_id = ?
    AND created_at >= datetime('now', '-7 days')
  `),
  topUsers: db.prepare(`
    SELECT user_id, COUNT(*) as total FROM stats
    WHERE type = 'ticket_created' AND guild_id = ?
    AND created_at >= datetime('now', '-7 days')
    GROUP BY user_id ORDER BY total DESC LIMIT 5
  `),
};

module.exports = { db, ticketQueries, blacklistQueries, statsQueries };
