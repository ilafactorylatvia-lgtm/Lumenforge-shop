// SQLite storage (Node's built-in node:sqlite — no native dependencies)
// plus file blob storage under DATA_DIR/blobs. The tables mirror the
// original Space schema one for one; money is integer cents, timestamps
// are epoch milliseconds.
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { config } from "./config.js";

fs.mkdirSync(config.dataDir, { recursive: true });
export const blobsDir = path.join(config.dataDir, "blobs");
fs.mkdirSync(blobsDir, { recursive: true });
export const jobsDir = path.join(config.dataDir, "jobs");
fs.mkdirSync(jobsDir, { recursive: true });

const db = new DatabaseSync(path.join(config.dataDir, "lumenforge.db"));
db.exec("PRAGMA journal_mode = WAL;");
db.exec(`
CREATE TABLE IF NOT EXISTS gen_sessions (
  id TEXT PRIMARY KEY,
  used INTEGER NOT NULL DEFAULT 0,
  cooldown_until INTEGER,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS generations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  design_id TEXT NOT NULL,
  pet_name TEXT NOT NULL,
  blob_key TEXT NOT NULL,
  svg_blob_key TEXT,
  svg_text TEXT,
  quality TEXT,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS generation_jobs (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  design_id TEXT NOT NULL,
  pet_name TEXT NOT NULL,
  quality TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'running',
  error TEXT,
  generation_id INTEGER,
  is_owner INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  generation_id INTEGER NOT NULL,
  design_id TEXT NOT NULL,
  pet_name TEXT NOT NULL,
  size_mm INTEGER NOT NULL,
  metal TEXT NOT NULL,
  back_option TEXT NOT NULL,
  back_design_id TEXT,
  back_line1 TEXT,
  back_phone TEXT NOT NULL,
  design_scale INTEGER,
  snapshot_blob_key TEXT,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  street TEXT NOT NULL,
  city TEXT NOT NULL,
  postcode TEXT NOT NULL,
  country TEXT NOT NULL,
  zone TEXT NOT NULL,
  product_price_cents INTEGER NOT NULL,
  delivery_price_cents INTEGER NOT NULL,
  total_cents INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  status TEXT NOT NULL DEFAULT 'payment_setup_pending',
  stripe_checkout_session_id TEXT,
  stripe_payment_ref TEXT,
  checkout_url TEXT,
  checkout_error TEXT,
  email_status TEXT NOT NULL DEFAULT 'not_queued',
  email_error TEXT,
  reminder_sent_at INTEGER,
  lang TEXT NOT NULL DEFAULT 'en',
  owner_email_to TEXT NOT NULL,
  owner_email_subject TEXT NOT NULL,
  owner_email_body TEXT NOT NULL,
  fulfilment_token TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  paid_at INTEGER
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
CREATE TABLE IF NOT EXISTS event_counts (
  day TEXT NOT NULL,
  event TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, event)
);
CREATE TABLE IF NOT EXISTS email_identities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  token TEXT NOT NULL UNIQUE,
  marketing_consent INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS design_saves (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email_id INTEGER NOT NULL,
  generation_id INTEGER NOT NULL,
  token TEXT NOT NULL UNIQUE,
  email_status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS support_chats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  ip TEXT NOT NULL DEFAULT '',
  locale TEXT NOT NULL DEFAULT 'en',
  role TEXT NOT NULL,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS support_escalations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  emailed INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
`);

// Column additions for databases created before they existed (the
// CREATE TABLE statements above only cover fresh databases). Guarded by
// a table_info check so every boot is a no-op once the columns are in.
{
  const orderColumns = new Set(
    db.prepare("PRAGMA table_info(orders)").all().map((c) => c.name),
  );
  for (const [name, type] of [
    ["design_scale", "INTEGER"],
    ["snapshot_blob_key", "TEXT"],
    ["reminder_sent_at", "INTEGER"],
    ["lang", "TEXT NOT NULL DEFAULT 'en'"],
  ]) {
    if (!orderColumns.has(name)) {
      db.exec(`ALTER TABLE orders ADD COLUMN ${name} ${type}`);
    }
  }
  // Owner-mode jobs (the workshop's own generations through the shop
  // generator) neither consume preview attempts nor count in the
  // funnel; the flag rides on the job row so settleJob can tell them
  // apart from customer jobs.
  const jobColumns = new Set(
    db.prepare("PRAGMA table_info(generation_jobs)").all().map((c) => c.name),
  );
  if (!jobColumns.has("is_owner")) {
    db.exec("ALTER TABLE generation_jobs ADD COLUMN is_owner INTEGER NOT NULL DEFAULT 0");
  }
}

export { db };

// --- generic row helpers -------------------------------------------------
export function getRow(table, where, value) {
  return db.prepare(`SELECT * FROM ${table} WHERE ${where} = ?`).get(value) ?? null;
}
export function insertRow(table, row) {
  const keys = Object.keys(row);
  const sql = `INSERT INTO ${table} (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`;
  const info = db.prepare(sql).run(...keys.map((k) => row[k] ?? null));
  return info;
}
export function updateRow(table, id, patch, idColumn = "id") {
  const keys = Object.keys(patch);
  if (keys.length === 0) return;
  const sql = `UPDATE ${table} SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE ${idColumn} = ?`;
  db.prepare(sql).run(...keys.map((k) => patch[k] ?? null), id);
}
export function getSetting(key) {
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get(key);
  return row ? row.value : null;
}
export function setSetting(key, value) {
  db.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
  ).run(key, value);
}

// --- typed accessors ------------------------------------------------------
export const getSessionRow = (id) => getRow("gen_sessions", "id", id);
export const getGeneration = (id) => getRow("generations", "id", id);
export function getLatestOrderForGeneration(generationId) {
  return (
    db
      .prepare("SELECT * FROM orders WHERE generation_id = ? ORDER BY created_at DESC LIMIT 1")
      .get(generationId) ?? null
  );
}
export const getJob = (id) => getRow("generation_jobs", "id", id);
export const getOrder = (id) => getRow("orders", "id", id);

export function listGenerations(sessionId, limit = 24) {
  return db
    .prepare("SELECT * FROM generations WHERE session_id = ? ORDER BY id DESC LIMIT ?")
    .all(sessionId, limit);
}

// --- saved designs by email (the light "account") -------------------------
// A customer who wants to keep a generation gives an email; the shop
// stores the pairing and emails them a restore link per design plus
// one "my designs" link per address. No passwords anywhere: the links
// are the keys, and they only ever travel to that mailbox.
export function getEmailIdentityByEmail(email) {
  return db.prepare("SELECT * FROM email_identities WHERE email = ?").get(email) ?? null;
}
export function getEmailIdentityByToken(token) {
  return db.prepare("SELECT * FROM email_identities WHERE token = ?").get(token) ?? null;
}
export function getDesignSaveByToken(token) {
  return db.prepare("SELECT * FROM design_saves WHERE token = ?").get(token) ?? null;
}
export function listDesignSaves(emailId) {
  return db
    .prepare(
      `SELECT s.*, g.design_id AS design_id, g.pet_name AS pet_name, g.blob_key AS blob_key,
              g.created_at AS generation_created_at
       FROM design_saves s JOIN generations g ON g.id = s.generation_id
       WHERE s.email_id = ? ORDER BY s.id DESC`,
    )
    .all(emailId);
}
export function listEmailIdentities(limit = 500) {
  return db
    .prepare(
      `SELECT e.*, COUNT(s.id) AS saves
       FROM email_identities e LEFT JOIN design_saves s ON s.email_id = e.id
       GROUP BY e.id ORDER BY e.id DESC LIMIT ?`,
    )
    .all(limit);
}

// Every generation across all sessions, newest first — the owner
// view's list. The latest order placed from each generation (if any)
// rides along, so the workshop can see which generations sold and at
// what size the production file was cut.
export function listAllGenerations(limit = 100) {
  return db
    .prepare(
      `SELECT g.*, o.id AS order_id, o.size_mm AS order_size_mm, o.status AS order_status
       FROM generations g
       LEFT JOIN orders o ON o.id = (
         SELECT id FROM orders WHERE generation_id = g.id ORDER BY created_at DESC LIMIT 1
       )
       ORDER BY g.id DESC LIMIT ?`,
    )
    .all(limit);
}
export function listRecentJobs(sessionId, limit = 6) {
  return db
    .prepare("SELECT * FROM generation_jobs WHERE session_id = ? ORDER BY created_at DESC LIMIT ?")
    .all(sessionId, limit);
}

// --- funnel event counters -------------------------------------------------
// Daily counts of the shop's funnel events (page_visit, design_select,
// design_generated, lettering_generated, preview_success, begin_checkout,
// order_created, purchase, order_paid), read back through the
// token-guarded getStats action. Counts only — no customer data is ever
// stored here. The day is the Europe/Riga calendar date, so a "day" of
// shop activity matches the workshop's day.
const rigaDateParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Riga",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export function rigaDay(date = new Date()) {
  const parts = Object.fromEntries(
    rigaDateParts.formatToParts(date).map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}
export function bumpEvent(event) {
  db.prepare(
    `INSERT INTO event_counts (day, event, count) VALUES (?, ?, 1)
     ON CONFLICT(day, event) DO UPDATE SET count = count + 1`,
  ).run(rigaDay(), event);
}
export function listEventCounts(sinceDay) {
  return db
    .prepare("SELECT day, event, count FROM event_counts WHERE day >= ? ORDER BY day ASC")
    .all(sinceDay);
}

// --- blobs -----------------------------------------------------------------
// Blob keys look like "generations/<sessionId>/<jobId>.png". Files live
// under DATA_DIR/blobs/<key>; the client reaches them at /blobs/<key>.
export function putBlob(key, data) {
  const file = path.join(blobsDir, key);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
}
export function blobFilePath(key) {
  const resolved = path.resolve(blobsDir, key);
  if (!resolved.startsWith(blobsDir + path.sep)) return null;
  return resolved;
}
export const blobUrl = (key) => `/blobs/${key}`;
