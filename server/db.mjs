import { DatabaseSync } from 'node:sqlite'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const SERVER_DIR = __dirname
export const DB_PATH = path.join(__dirname, 'pubdesk.db')
export const UPLOADS_DIR = path.join(__dirname, 'uploads')

fs.mkdirSync(UPLOADS_DIR, { recursive: true })

export const db = new DatabaseSync(DB_PATH)
db.exec('PRAGMA foreign_keys = ON;')
db.exec('PRAGMA journal_mode = WAL;')

const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8')
db.exec(schemaSql)

// Ensure image_url column exists on pre-existing SQLite databases
const confColumns = db.prepare('PRAGMA table_info(conferences)').all()
if (!confColumns.some((col) => col.name === 'image_url')) {
  db.exec("ALTER TABLE conferences ADD COLUMN image_url TEXT NOT NULL DEFAULT '';")
}

// Backfill USD fee fields on pre-existing conferences when absent
function estimateUsdFromIdr(idrStr) {
  const digits = Number(String(idrStr || '').replace(/[^0-9]/g, ''))
  if (!digits || Number.isNaN(digits)) return '$50'
  const usd = Math.max(5, Math.round(digits / 15000 / 5) * 5)
  return `$${usd}`
}

const existingConfs = db.prepare('SELECT id, fees_json FROM conferences').all()
for (const row of existingConfs) {
  try {
    const fees = JSON.parse(row.fees_json || '[]')
    if (Array.isArray(fees) && fees.length > 0 && fees.some((f) => f && f.earlyBirdUsd === undefined)) {
      const migrated = fees.map((f) => ({
        ...f,
        earlyBirdUsd: f.earlyBirdUsd ?? estimateUsdFromIdr(f.earlyBird),
        regularUsd: f.regularUsd ?? estimateUsdFromIdr(f.regular),
        onSiteUsd: f.onSiteUsd ?? estimateUsdFromIdr(f.onSite),
      }))
      db.prepare('UPDATE conferences SET fees_json = ? WHERE id = ?').run(JSON.stringify(migrated), row.id)
    }
  } catch {
    // ignore malformed fees_json
  }
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash).split(':')
  if (!salt || !key) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const storedBuf = Buffer.from(key, 'hex')
  if (derived.length !== storedBuf.length) return false
  return crypto.timingSafeEqual(derived, storedBuf)
}

export function createMinimalPdfBuffer(title, lines) {
  const safe = (s) => String(s).replace(/[^\x20-\x7E]/g, ' ').replace(/([()\\])/g, '\\$1')
  const stream = [
    'BT',
    '/F1 13 Tf',
    '50 760 Td',
    `(${safe(title)}) Tj`,
    '/F1 10 Tf',
    '0 -22 Td',
    ...lines.flatMap((line) => [`(${safe(line)}) Tj`, '0 -16 Td']),
    'ET',
  ].join('\n')

  const objs = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ]

  let pdf = '%PDF-1.4\n'
  const offsets = [0]
  for (const obj of objs) {
    offsets.push(pdf.length)
    pdf += obj
  }
  const xrefPos = pdf.length
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
  for (const off of offsets.slice(1)) {
    pdf += String(off).padStart(10, '0') + ' 00000 n \n'
  }
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`
  return Buffer.from(pdf, 'utf-8')
}

export function ensureSeedPdf(filename, title, lines) {
  if (!filename) return ''
  const safeName = path.basename(filename)
  const filePath = path.join(UPLOADS_DIR, safeName)
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, createMinimalPdfBuffer(title, lines))
  }
  return `/uploads/${encodeURIComponent(safeName)}`
}
