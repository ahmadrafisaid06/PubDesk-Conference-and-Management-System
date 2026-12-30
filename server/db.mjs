import mysql from 'mysql2/promise'
import { AsyncLocalStorage } from 'node:async_hooks'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = path.resolve(__dirname, '..')
export const UPLOADS_DIR = path.join(__dirname, 'uploads')

fs.mkdirSync(UPLOADS_DIR, { recursive: true })

function loadEnvFile() {
  const envPath = path.join(ROOT_DIR, '.env')
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/)
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eqIdx = line.indexOf('=')
    if (eqIdx === -1) continue
    const key = line.slice(0, eqIdx).trim()
    let val = line.slice(eqIdx + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val
    }
  }
}

loadEnvFile()

const sslMode = String(process.env.MYSQL_SSL || '').trim().toLowerCase()
const sslConfig =
  sslMode === 'true' || sslMode === '1'
    ? { rejectUnauthorized: false }
    : sslMode === 'strict'
      ? { rejectUnauthorized: true }
      : undefined

export const MYSQL_CONFIG = {
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD ?? '',
  database: process.env.MYSQL_DATABASE || 'pubdesk',
  ...(sslConfig ? { ssl: sslConfig } : {}),
}

let pool = null
const txStorage = new AsyncLocalStorage()

function sanitizeParams(params = []) {
  return params.map((v) => (v === undefined ? null : v))
}

export function getPool() {
  if (!pool) {
    throw new Error('MySQL pool belum diinisialisasi. Panggil initDatabase() terlebih dahulu.')
  }
  return pool
}

function getExecutor() {
  return txStorage.getStore() || getPool()
}

export async function withTransaction(fn) {
  if (txStorage.getStore()) {
    return fn()
  }
  const conn = await getPool().getConnection()
  try {
    await conn.beginTransaction()
    const result = await txStorage.run(conn, fn)
    await conn.commit()
    return result
  } catch (err) {
    try {
      await conn.rollback()
    } catch {
      // ignore rollback error
    }
    throw err
  } finally {
    conn.release()
  }
}

export async function dbAll(sql, params = []) {
  const [rows] = await getExecutor().execute(sql, sanitizeParams(params))
  return rows
}

export async function dbGet(sql, params = []) {
  const rows = await dbAll(sql, params)
  return rows[0] || null
}

export async function dbRun(sql, params = []) {
  const [result] = await getExecutor().execute(sql, sanitizeParams(params))
  return {
    insertId: Number(result?.insertId || 0),
    affectedRows: Number(result?.affectedRows || 0),
  }
}

function estimateUsdFromIdr(idrStr) {
  const digits = Number(String(idrStr || '').replace(/[^0-9]/g, ''))
  if (!digits || Number.isNaN(digits)) return '$50'
  const usd = Math.max(5, Math.round(digits / 15000 / 5) * 5)
  return `$${usd}`
}

async function ensureColumn(tableName, columnName, alterSql) {
  const col = await dbGet(
    'SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?',
    [MYSQL_CONFIG.database, tableName, columnName]
  )
  if (!col) {
    await getPool().query(alterSql)
  }
}

async function backfillUsdFees() {
  const existingConfs = await dbAll('SELECT id, fees_json FROM conferences')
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
        await dbRun('UPDATE conferences SET fees_json = ? WHERE id = ?', [JSON.stringify(migrated), row.id])
      }
    } catch {
      // ignore malformed fees_json
    }
  }
}

export async function initDatabase() {
  if (pool) return pool

  const baseConnConfig = {
    host: MYSQL_CONFIG.host,
    port: MYSQL_CONFIG.port,
    user: MYSQL_CONFIG.user,
    password: MYSQL_CONFIG.password,
    multipleStatements: true,
    ...(MYSQL_CONFIG.ssl ? { ssl: MYSQL_CONFIG.ssl } : {}),
  }

  let bootstrapConn = null
  try {
    bootstrapConn = await mysql.createConnection({
      ...baseConnConfig,
      database: MYSQL_CONFIG.database,
    })
  } catch (err) {
    if (err?.code !== 'ER_BAD_DB_ERROR') {
      throw err
    }
    bootstrapConn = await mysql.createConnection(baseConnConfig)
    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${MYSQL_CONFIG.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    )
    await bootstrapConn.changeUser({ database: MYSQL_CONFIG.database })
  }

  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.mysql.sql'), 'utf-8')
    await bootstrapConn.query(schemaSql)
  } finally {
    await bootstrapConn.end()
  }

  pool = mysql.createPool({
    ...baseConnConfig,
    database: MYSQL_CONFIG.database,
    waitForConnections: true,
    connectionLimit: 10,
    charset: 'utf8mb4',
  })

  // Ensure upgrade columns if database tables already existed
  await ensureColumn('conferences', 'image_url', "ALTER TABLE conferences ADD COLUMN image_url VARCHAR(500) NOT NULL DEFAULT '' AFTER date_range;")
  await ensureColumn('conferences', 'payment_info', 'ALTER TABLE conferences ADD COLUMN payment_info TEXT NULL AFTER registration_terms_json;')
  await ensureColumn('notifications', 'paper_id', "ALTER TABLE notifications ADD COLUMN paper_id VARCHAR(64) NOT NULL DEFAULT '' AFTER user_email;")
  await ensureColumn('registrations', 'checked_in', 'ALTER TABLE registrations ADD COLUMN checked_in TINYINT(1) NOT NULL DEFAULT 0 AFTER status;')
  await ensureColumn('registrations', 'checked_in_at', "ALTER TABLE registrations ADD COLUMN checked_in_at VARCHAR(100) NOT NULL DEFAULT '' AFTER checked_in;")
  await ensureColumn('registrations', 'attendance_proof_file', "ALTER TABLE registrations ADD COLUMN attendance_proof_file VARCHAR(255) NOT NULL DEFAULT '' AFTER checked_in_at;")
  await ensureColumn('registrations', 'attendance_proof_url', "ALTER TABLE registrations ADD COLUMN attendance_proof_url VARCHAR(500) NOT NULL DEFAULT '' AFTER attendance_proof_file;")
  await ensureColumn('registrations', 'attendance_notes', 'ALTER TABLE registrations ADD COLUMN attendance_notes TEXT NULL AFTER attendance_proof_url;')
  await ensureColumn('registrations', 'attendance_submitted_at', "ALTER TABLE registrations ADD COLUMN attendance_submitted_at VARCHAR(100) NOT NULL DEFAULT '' AFTER attendance_notes;")
  await ensureColumn('review_assignments', 'response_status', "ALTER TABLE review_assignments ADD COLUMN response_status VARCHAR(32) NOT NULL DEFAULT 'accepted' AFTER submitted_at;")
  await ensureColumn('review_assignments', 'decline_reason', "ALTER TABLE review_assignments ADD COLUMN decline_reason VARCHAR(500) NOT NULL DEFAULT '' AFTER response_status;")

  const regStatusCol = await dbGet(
    'SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?',
    [MYSQL_CONFIG.database, 'registrations', 'status']
  )
  if (regStatusCol?.COLUMN_TYPE && !String(regStatusCol.COLUMN_TYPE).includes('Menunggu Pembayaran')) {
    await getPool().query(
      "ALTER TABLE registrations MODIFY COLUMN status ENUM('Menunggu Pembayaran', 'Menunggu Verifikasi', 'Terdaftar', 'Dibatalkan') NOT NULL DEFAULT 'Menunggu Pembayaran';"
    )
  }

  await backfillUsdFees()
  await backfillPaymentInfoAndTransactions()
  return pool
}

async function backfillPaymentInfoAndTransactions() {
  const confs = await dbAll('SELECT id, short_name, payment_info FROM conferences')
  for (const c of confs) {
    const payStr = String(c.payment_info || '').trim()
    if (!payStr) {
      const defaultPay = `Bank Mandiri • No. Rek 137-00-1234567-8 a.n. Panitia ${c.short_name} / Unit P3M\nPayPal (International) • payments@pubdesk.org`
      await dbRun('UPDATE conferences SET payment_info = ? WHERE id = ?', [defaultPay, c.id])
    } else if (!/paypal/i.test(payStr) && payStr.includes('137-00-1234567-8')) {
      const updatedPay = `${payStr}\nPayPal (International) • payments@pubdesk.org`
      await dbRun('UPDATE conferences SET payment_info = ? WHERE id = ?', [updatedPay, c.id])
    }
  }

  const regs = await dbAll('SELECT * FROM registrations ORDER BY seq ASC')
  for (const r of regs) {
    const existingTrx = await dbGet('SELECT id FROM transactions WHERE registration_id = ?', [r.id])
    if (existingTrx) continue

    const trxStatus =
      r.status === 'Terdaftar'
        ? 'Lunas'
        : r.status === 'Menunggu Verifikasi'
          ? 'Menunggu Verifikasi'
          : r.status === 'Dibatalkan'
            ? 'Ditolak'
            : 'Menunggu Pembayaran'
    const cleanNum = String(r.id).replace(/[^A-Za-z0-9]/g, '')
    const trxId = `TRX-${cleanNum}`
    const invoiceNum = `INV-${new Date().getFullYear()}-${cleanNum}`
    const currency = String(r.fee_amount || '').trim().startsWith('$') ? 'USD' : 'IDR'
    const isPaid = trxStatus === 'Lunas'

    await dbRun(
      `INSERT IGNORE INTO transactions (
        id, invoice_number, registration_id, conference_id, conference_short_name,
        user_email, user_name, amount, currency, payment_method, sender_name,
        transfer_date, notes, proof_file, proof_url, status, rejection_reason,
        verified_by, created_at, paid_at, verified_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        trxId,
        invoiceNum,
        r.id,
        r.conference_id,
        r.conference_short_name,
        r.user_email,
        r.user_name,
        r.fee_amount || '-',
        currency,
        'Transfer Bank',
        isPaid ? r.user_name : '',
        isPaid ? r.registered_at : '',
        isPaid ? 'Pembayaran terverifikasi pada sistem.' : '',
        '',
        '',
        trxStatus,
        trxStatus === 'Ditolak' ? 'Pendaftaran dibatalkan.' : '',
        isPaid ? 'Admin PubDesk' : '',
        r.registered_at || '-',
        isPaid ? r.registered_at || '-' : '',
        isPaid ? r.registered_at || '-' : '',
      ]
    )
  }
}

export async function getAuthSecret() {
  const row = await dbGet("SELECT value FROM app_config WHERE `key` = 'auth_secret'")
  if (row?.value) return row.value
  const secret = crypto.randomBytes(32).toString('hex')
  await dbRun("INSERT IGNORE INTO app_config (`key`, value) VALUES ('auth_secret', ?)", [secret])
  const stored = await dbGet("SELECT value FROM app_config WHERE `key` = 'auth_secret'")
  return stored.value
}

export async function ensureReviewerUsersSync() {
  const reviewers = await dbAll('SELECT * FROM reviewers')
  const defaultHash = hashPassword('password123')
  for (const rev of reviewers) {
    const cleanEmail = String(rev.email || '').trim().toLowerCase()
    if (!cleanEmail) continue
    const exists = await dbGet('SELECT id FROM users WHERE LOWER(email) = ?', [cleanEmail])
    if (!exists) {
      await dbRun(
        'INSERT INTO users (name, email, institution, password_hash, role) VALUES (?, ?, ?, ?, ?)',
        [rev.name, cleanEmail, rev.institution, defaultHash, 'reviewer']
      )
    }
    await dbRun('UPDATE review_assignments SET reviewer_name = ? WHERE reviewer_id = ? AND reviewer_name != ?', [
      rev.name,
      rev.id,
      rev.name,
    ])
  }
}

export async function backfillPaperActivities() {
  const subs = await dbAll('SELECT * FROM submissions ORDER BY seq ASC')
  for (const s of subs) {
    const cntRow = await dbGet('SELECT COUNT(*) AS c FROM paper_activities WHERE paper_id = ?', [s.id])
    if (Number(cntRow?.c || 0) > 0) continue

    await dbRun(
      'INSERT INTO paper_activities (paper_id, actor, event_type, description, event_date) VALUES (?, ?, ?, ?, ?)',
      [
        s.id,
        'Author',
        'submitted',
        `Makalah "${s.title}" dikirim ke ${s.conference} (${s.manuscript_file || `manuscript_${s.id}.pdf`}).`,
        s.submitted_at || 'Terdaftar',
      ]
    )

    const assigns = await dbAll('SELECT * FROM review_assignments WHERE paper_id = ? ORDER BY id ASC', [s.id])
    for (const a of assigns) {
      await dbRun(
        'INSERT INTO paper_activities (paper_id, actor, event_type, description, event_date) VALUES (?, ?, ?, ?, ?)',
        [s.id, 'Admin', 'assigned', `Manuskrip ditugaskan ke ${a.reviewer_name} (Deadline: ${a.deadline}).`, a.assigned_date || '-']
      )
      if (a.status === 'Selesai') {
        const avg =
          a.score_orig && a.score_metod && a.score_kej
            ? ((Number(a.score_orig) + Number(a.score_metod) + Number(a.score_kej)) / 3).toFixed(1)
            : '-'
        await dbRun(
          'INSERT INTO paper_activities (paper_id, actor, event_type, description, event_date) VALUES (?, ?, ?, ?, ?)',
          [
            s.id,
            a.reviewer_name,
            'review_submitted',
            `Penilaian review dikirim — Rekomendasi: ${a.recommendation || '-'}, Skor rata-rata: ${avg} / 5.`,
            a.submitted_at || 'Selesai',
          ]
        )
      }
    }

    const decs = await dbAll('SELECT * FROM decision_history WHERE paper_id = ? ORDER BY round ASC, id ASC', [s.id])
    for (const d of decs) {
      const dlText = d.revision_deadline ? ` • Batas revisi: ${d.revision_deadline}` : ''
      const noteText = d.notes ? ` — "${d.notes}"` : ''
      await dbRun(
        'INSERT INTO paper_activities (paper_id, actor, event_type, description, event_date) VALUES (?, ?, ?, ?, ?)',
        [s.id, 'Editor / Admin', 'decision', `Keputusan Putaran #${d.round}: ${d.status}${dlText}${noteText}`, d.date || '-']
      )
    }

    if (s.revision_file || s.status === 'Revised') {
      const noteSuffix = s.revision_notes ? ` — Catatan Author: "${s.revision_notes}"` : ''
      await dbRun(
        'INSERT INTO paper_activities (paper_id, actor, event_type, description, event_date) VALUES (?, ?, ?, ?, ?)',
        [
          s.id,
          'Author',
          'revision_uploaded',
          `File revisi "${s.revision_file || `revisi_${s.id}.pdf`}" diunggah${noteSuffix}.`,
          s.revision_submitted_at || 'Baru diunggah',
        ]
      )
    }

    if (s.final_file || s.status === 'Camera Ready' || s.status === 'Published') {
      await dbRun(
        'INSERT INTO paper_activities (paper_id, actor, event_type, description, event_date) VALUES (?, ?, ?, ?, ?)',
        [
          s.id,
          'Author',
          'final_uploaded',
          `File Camera Ready "${s.final_file || `final_${s.id}.pdf`}" diterima sistem.`,
          s.final_submitted_at || 'Diterima',
        ]
      )
    }

    if (s.status === 'Published') {
      await dbRun(
        'INSERT INTO paper_activities (paper_id, actor, event_type, description, event_date) VALUES (?, ?, ?, ?, ?)',
        [
          s.id,
          'Admin',
          'published',
          `Makalah resmi diterbitkan di ${s.pub_proceedings || s.conference}${s.pub_doi ? ` (DOI: ${s.pub_doi})` : ''}.`,
          'Published',
        ]
      )
    }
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
  try {
    const filePath = path.join(UPLOADS_DIR, safeName)
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, createMinimalPdfBuffer(title, lines))
    }
  } catch {
    // ignore read-only disk; download endpoint falls back to dynamic PDF
  }
  return `/uploads/${encodeURIComponent(safeName)}`
}

const FILE_CHUNK_SIZE = 2 * 1024 * 1024

export async function saveUploadedFileBuffer({ storedName, originalName, mimeType, buffer }) {
  const safeStored = path.basename(String(storedName || 'file.bin'))
  const totalSize = Buffer.byteLength(buffer)
  const chunks = []
  for (let offset = 0; offset < totalSize; offset += FILE_CHUNK_SIZE) {
    chunks.push(buffer.subarray(offset, offset + FILE_CHUNK_SIZE))
  }
  if (chunks.length === 0) chunks.push(Buffer.alloc(0))

  await withTransaction(async () => {
    await dbRun(
      `INSERT INTO uploaded_files (stored_name, original_name, mime_type, size, chunk_count)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         original_name = VALUES(original_name),
         mime_type = VALUES(mime_type),
         size = VALUES(size),
         chunk_count = VALUES(chunk_count)`,
      [safeStored, String(originalName || safeStored).slice(0, 255), String(mimeType || 'application/octet-stream').slice(0, 120), totalSize, chunks.length]
    )
    await dbRun('DELETE FROM uploaded_file_chunks WHERE stored_name = ?', [safeStored])
    for (let i = 0; i < chunks.length; i += 1) {
      await dbRun(
        'INSERT INTO uploaded_file_chunks (stored_name, chunk_index, chunk_data) VALUES (?, ?, ?)',
        [safeStored, i, chunks[i]]
      )
    }
  })

  try {
    fs.writeFileSync(path.join(UPLOADS_DIR, safeStored), buffer)
  } catch {
    // ignore local disk write error on read-only/ephemeral hosts
  }
}

export async function loadStoredUploadFile(storedName) {
  const safeStored = path.basename(String(storedName || ''))
  if (!safeStored) return null

  const meta = await dbGet(
    'SELECT stored_name, original_name, mime_type, size FROM uploaded_files WHERE stored_name = ?',
    [safeStored]
  )
  if (meta) {
    const chunkRows = await dbAll(
      'SELECT chunk_data FROM uploaded_file_chunks WHERE stored_name = ? ORDER BY chunk_index ASC',
      [safeStored]
    )
    if (chunkRows.length > 0) {
      const buffer = Buffer.concat(chunkRows.map((row) => Buffer.isBuffer(row.chunk_data) ? row.chunk_data : Buffer.from(row.chunk_data)))
      return {
        storedName: meta.stored_name,
        originalName: meta.original_name,
        mimeType: meta.mime_type || 'application/octet-stream',
        size: buffer.length,
        buffer,
      }
    }
  }

  const diskPath = path.join(UPLOADS_DIR, safeStored)
  if (fs.existsSync(diskPath)) {
    const buffer = fs.readFileSync(diskPath)
    const ext = path.extname(safeStored).toLowerCase()
    const mimeType =
      ext === '.pdf'
        ? 'application/pdf'
        : ext === '.png'
          ? 'image/png'
          : ext === '.webp'
            ? 'image/webp'
            : ext === '.gif'
              ? 'image/gif'
              : 'image/jpeg'
    return {
      storedName: safeStored,
      originalName: safeStored,
      mimeType,
      size: buffer.length,
      buffer,
    }
  }

  return null
}

export async function deleteStoredUploadFile(storedName) {
  const safeStored = path.basename(String(storedName || ''))
  if (!safeStored) return
  await dbRun('DELETE FROM uploaded_file_chunks WHERE stored_name = ?', [safeStored])
  await dbRun('DELETE FROM uploaded_files WHERE stored_name = ?', [safeStored])
  const fullPath = path.join(UPLOADS_DIR, safeStored)
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath)
    } catch {
      // ignore fs unlink failure
    }
  }
}
