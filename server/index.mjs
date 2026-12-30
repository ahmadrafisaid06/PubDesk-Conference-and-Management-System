import express from 'express'
import cors from 'cors'
import multer from 'multer'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import {
  dbAll,
  dbGet,
  dbRun,
  withTransaction,
  initDatabase,
  MYSQL_CONFIG,
  ROOT_DIR,
  UPLOADS_DIR,
  hashPassword,
  verifyPassword,
  createMinimalPdfBuffer,
  saveUploadedFileBuffer,
  loadStoredUploadFile,
  deleteStoredUploadFile,
  backfillPaperActivities,
  getAuthSecret,
  ensureReviewerUsersSync,
} from './db.mjs'
import { seedIfEmpty } from './seed.mjs'
import {
  getSmtpConfig,
  sendPasswordResetEmail,
  sendReviewerReminderEmail,
} from './mailer.mjs'

let AUTH_SECRET = ''

function signAuthToken(user) {
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url')
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url')
  return `${encoded}.${sig}`
}

function verifyAuthToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null
  const [encoded, sig] = token.split('.')
  if (!encoded || !sig) return null
  const expected = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url')
  if (sig.length !== expected.length) return null
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'))
    if (!payload?.email || !payload?.role || Number(payload.exp) < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

async function getRequestUser(req) {
  const header = String(req.headers.authorization || '')
  const headerToken = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  const queryToken = typeof req.query?.token === 'string' ? req.query.token.trim() : ''
  const token = headerToken || queryToken
  const payload = verifyAuthToken(token)
  if (!payload) return null
  const user = await dbGet('SELECT id, name, email, institution, role FROM users WHERE LOWER(email) = ?', [
    String(payload.email).toLowerCase(),
  ])
  if (!user) return null
  if (user.role === 'reviewer') {
    const revRow = await dbGet('SELECT status FROM reviewers WHERE LOWER(email) = ?', [user.email.toLowerCase()])
    if (revRow && revRow.status === 'Nonaktif') return null
  }
  return user
}

function requireRole(allowedRoles) {
  return async (req, res, next) => {
    const user = await getRequestUser(req)
    if (!user) {
      return res.status(401).json({ error: 'Sesi login tidak valid atau telah berakhir. Silakan masuk kembali.' })
    }
    if (Array.isArray(allowedRoles) && !allowedRoles.includes(user.role)) {
      return res.status(403).json({ error: 'Anda tidak memiliki hak akses untuk fitur ini.' })
    }
    req.authUser = user
    next()
  }
}

const app = express()
const PORT = Number(process.env.PORT) || 3001
const DIST_DIR = path.join(ROOT_DIR, 'dist')

app.set('trust proxy', 1)

const allowedCorsOrigins = String(process.env.CORS_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

app.use(
  cors(
    allowedCorsOrigins.length > 0
      ? {
          origin(origin, cb) {
            if (!origin || allowedCorsOrigins.includes(origin)) {
              return cb(null, true)
            }
            return cb(new Error('Origin tidak diizinkan oleh kebijakan CORS.'))
          },
          credentials: true,
        }
      : undefined
  )
)
app.use(express.json({ limit: '5mb' }))
app.get('/uploads/:filename', async (req, res, next) => {
  try {
    const stored = await loadStoredUploadFile(req.params.filename)
    if (!stored) return next()
    res.setHeader('Content-Type', stored.mimeType)
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    return res.send(stored.buffer)
  } catch (err) {
    return next(err)
  }
})
app.use('/uploads', express.static(UPLOADS_DIR))

function createRateLimiter({ windowMs, max, message }) {
  const buckets = new Map()
  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown'
    const now = Date.now()
    const entry = buckets.get(key)
    if (!entry || entry.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs })
      if (buckets.size > 1000) {
        for (const [k, v] of buckets) {
          if (v.resetAt <= now) buckets.delete(k)
        }
      }
      return next()
    }
    if (entry.count >= max) {
      return res.status(429).json({ error: message })
    }
    entry.count += 1
    next()
  }
}

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: 'Terlalu banyak percobaan login/registrasi. Silakan coba lagi dalam 15 menit.',
})

const otpLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Terlalu banyak permintaan kode OTP. Silakan tunggu beberapa menit sebelum mencoba lagi.',
})

const memoryStorage = multer.memoryStorage()

const uploadPdf = multer({
  storage: memoryStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isPdf = file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')
    if (!isPdf) return cb(new Error('Format file tidak valid. Hanya dokumen PDF (.pdf) yang diperbolehkan.'))
    cb(null, true)
  },
})

const uploadImage = multer({
  storage: memoryStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedMime = /^image\/(jpeg|jpg|png|webp|gif)$/i.test(file.mimetype || '')
    const allowedExt = /\.(jpe?g|png|webp|gif)$/i.test(file.originalname || '')
    if (!allowedMime && !allowedExt) {
      return cb(new Error('Format gambar tidak valid. Gunakan JPG, PNG, WEBP, atau GIF.'))
    }
    cb(null, true)
  },
})

function createProofUploader(errorLabel, options = {}) {
  const {
    allowedMimeRegex = /^image\/(jpeg|jpg|png)$/i,
    allowedExtRegex = /\.(jpe?g|png)$/i,
    formatHint = 'JPG atau PNG',
  } = options

  return multer({
    storage: memoryStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const okMime = allowedMimeRegex.test(file.mimetype || '')
      const okExt = allowedExtRegex.test(file.originalname || '')
      if (!okExt || (file.mimetype && !okMime)) {
        return cb(new Error(`Format ${errorLabel} tidak valid. Gunakan ${formatHint} (maks. 5 MB).`))
      }
      cb(null, true)
    },
  })
}

const uploadPaymentProof = createProofUploader('bukti pembayaran')
const uploadAttendanceProof = createProofUploader('bukti kehadiran')

function safeJson(str, fallback) {
  try {
    return str ? JSON.parse(str) : fallback
  } catch {
    return fallback
  }
}

function formatNowId() {
  const now = new Date()
  const datePart = now.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  const timePart = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
  return `${datePart}, ${timePart}`
}

async function addActivity(text, isGreen = false) {
  await dbRun('INSERT INTO activities (id, text, time, is_green) VALUES (?, ?, ?, ?)', [
    String(Date.now()) + '-' + Math.random().toString(36).slice(2, 6),
    text,
    'Baru saja',
    isGreen ? 1 : 0,
  ])
}

async function addPaperActivity(paperId, actor, eventType, description, eventDate = formatNowId()) {
  if (!paperId) return
  await dbRun(
    'INSERT INTO paper_activities (paper_id, actor, event_type, description, event_date) VALUES (?, ?, ?, ?, ?)',
    [paperId, actor, eventType, description, eventDate]
  )
}

async function addNotification({ audience, userEmail = '', paperId = '', title, message = '', actionView = '' }) {
  await dbRun(
    'INSERT INTO notifications (id, audience, user_email, paper_id, title, message, time, `read`, action_view) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)',
    [
      'n-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      audience,
      userEmail,
      paperId,
      title,
      message,
      formatNowId(),
      actionView,
    ]
  )
}

function makeInPlaceholders(values) {
  return values.map(() => '?').join(', ')
}

async function nextPrefixedId(tableName, prefix, minBase = 0, padWidth = 0) {
  const rows = await dbAll(`SELECT id FROM ${tableName}`)
  let maxNum = minBase
  for (const row of rows) {
    const match = String(row.id || '').match(/(\d+)$/)
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]))
    }
  }
  const nextNum = maxNum + 1
  return `${prefix}${padWidth > 0 ? String(nextNum).padStart(padWidth, '0') : nextNum}`
}

async function removeUnusedUploadFiles(urls = []) {
  const candidates = new Set()
  for (const rawUrl of urls) {
    const cleanUrl = String(rawUrl || '').trim().split('?')[0]
    if (!cleanUrl.startsWith('/uploads/')) continue
    try {
      const base = path.basename(decodeURIComponent(cleanUrl.replace('/uploads/', '')))
      if (base) candidates.add(base)
    } catch {
      // ignore malformed uri component
    }
  }
  if (candidates.size === 0) return

  const [confRows, subRows, regRows, trxRows] = await Promise.all([
    dbAll('SELECT image_url FROM conferences'),
    dbAll('SELECT manuscript_url, revision_url, final_url FROM submissions'),
    dbAll('SELECT attendance_proof_url FROM registrations'),
    dbAll('SELECT proof_url FROM transactions'),
  ])

  const referencedFiles = new Set()
  const collectRef = (url) => {
    const clean = String(url || '').trim().split('?')[0]
    if (!clean.startsWith('/uploads/')) return
    try {
      const base = path.basename(decodeURIComponent(clean.replace('/uploads/', '')))
      if (base) referencedFiles.add(base)
    } catch {
      // ignore
    }
  }
  for (const row of confRows) collectRef(row.image_url)
  for (const row of subRows) {
    collectRef(row.manuscript_url)
    collectRef(row.revision_url)
    collectRef(row.final_url)
  }
  for (const row of regRows) collectRef(row.attendance_proof_url)
  for (const row of trxRows) collectRef(row.proof_url)

  for (const fileName of candidates) {
    if (referencedFiles.has(fileName)) continue
    await deleteStoredUploadFile(fileName)
  }
}

async function removePapersFromSessions(paperIds = []) {
  if (!paperIds.length) return
  const removeSet = new Set(paperIds.map((id) => String(id)))
  const sessionRows = await dbAll('SELECT id, paper_ids_json FROM sessions')
  for (const ses of sessionRows) {
    const current = safeJson(ses.paper_ids_json, [])
    if (!Array.isArray(current) || current.length === 0) continue
    const filtered = current.filter((pid) => !removeSet.has(String(pid)))
    if (filtered.length !== current.length) {
      await dbRun('UPDATE sessions SET paper_ids_json = ? WHERE id = ?', [JSON.stringify(filtered), ses.id])
    }
  }
}

async function deleteSubmissionsCompletely(paperIds = []) {
  const uniqueIds = [...new Set(paperIds.filter(Boolean))]
  if (uniqueIds.length === 0) return []
  const ph = makeInPlaceholders(uniqueIds)
  const rows = await dbAll(
    `SELECT id, manuscript_url, revision_url, final_url FROM submissions WHERE id IN (${ph})`,
    uniqueIds
  )
  const fileUrls = []
  for (const r of rows) {
    fileUrls.push(r.manuscript_url, r.revision_url, r.final_url)
  }

  await dbRun(`DELETE FROM decision_history WHERE paper_id IN (${ph})`, uniqueIds)
  await dbRun(`DELETE FROM review_assignments WHERE paper_id IN (${ph})`, uniqueIds)
  await dbRun(`DELETE FROM paper_activities WHERE paper_id IN (${ph})`, uniqueIds)
  await dbRun(`DELETE FROM notifications WHERE paper_id IN (${ph})`, uniqueIds)
  await removePapersFromSessions(uniqueIds)
  await dbRun(`DELETE FROM submissions WHERE id IN (${ph})`, uniqueIds)
  return fileUrls
}

async function deleteRegistrationsCompletely(regIds = [], extraEmails = []) {
  const uniqueRegIds = [...new Set(regIds.filter(Boolean))]
  const cleanEmails = [...new Set(extraEmails.map((e) => String(e || '').trim().toLowerCase()).filter(Boolean))]
  const fileUrls = []

  if (uniqueRegIds.length > 0) {
    const ph = makeInPlaceholders(uniqueRegIds)
    const regRows = await dbAll(`SELECT id, attendance_proof_url FROM registrations WHERE id IN (${ph})`, uniqueRegIds)
    const trxRows = await dbAll(`SELECT id, proof_url FROM transactions WHERE registration_id IN (${ph})`, uniqueRegIds)
    for (const r of regRows) fileUrls.push(r.attendance_proof_url)
    for (const t of trxRows) fileUrls.push(t.proof_url)
    await dbRun(`DELETE FROM transactions WHERE registration_id IN (${ph})`, uniqueRegIds)
    await dbRun(`DELETE FROM registrations WHERE id IN (${ph})`, uniqueRegIds)
  }

  if (cleanEmails.length > 0) {
    const eph = makeInPlaceholders(cleanEmails)
    const orphanTrx = await dbAll(
      `SELECT id, proof_url FROM transactions WHERE LOWER(TRIM(user_email)) IN (${eph})`,
      cleanEmails
    )
    for (const t of orphanTrx) fileUrls.push(t.proof_url)
    await dbRun(`DELETE FROM transactions WHERE LOWER(TRIM(user_email)) IN (${eph})`, cleanEmails)
    await dbRun(`DELETE FROM registrations WHERE LOWER(TRIM(user_email)) IN (${eph})`, cleanEmails)
  }

  return fileUrls
}

function mapConference(row) {
  return {
    id: row.id,
    shortName: row.short_name,
    title: row.title,
    tagline: row.tagline,
    location: row.location,
    dates: row.dates,
    dateRange: row.date_range,
    imageUrl: row.image_url || '',
    colorFrom: row.color_from,
    colorTo: row.color_to,
    description: row.description,
    submissionDeadline: row.submission_deadline,
    registrationOpen: Boolean(row.registration_open),
    cfpSummary: row.cfp_summary,
    topics: safeJson(row.topics_json, []),
    fees: safeJson(row.fees_json, []),
    deadlines: safeJson(row.deadlines_json, []),
    timeline: safeJson(row.timeline_json, []),
    cfpRequirements: safeJson(row.cfp_requirements_json, []),
    registrationTerms: safeJson(row.registration_terms_json, []),
    paymentInfo:
      row.payment_info ||
      `Bank Mandiri • No. Rek 137-00-1234567-8 a.n. Panitia ${row.short_name} / Unit P3M\nPayPal (International) • payments@pubdesk.org`,
  }
}

async function checkPresenterPaymentStatus(sub) {
  const email = String(sub?.author_email || '').trim().toLowerCase()
  const confName = String(sub?.conference || '').trim().toLowerCase()
  if (!email || !confName) {
    return {
      paid: false,
      regStatus: null,
      message: 'Data penulis atau seminar pada makalah belum lengkap untuk memverifikasi status pembayaran.',
    }
  }
  const reg = await dbGet(
    `SELECT r.status
     FROM registrations r
     LEFT JOIN conferences c ON c.id = r.conference_id
     WHERE LOWER(r.user_email) = ?
       AND (LOWER(r.conference_short_name) = ? OR LOWER(COALESCE(c.short_name, '')) = ?)
       AND r.status != 'Dibatalkan'
     ORDER BY (r.status = 'Terdaftar') DESC, r.seq DESC
     LIMIT 1`,
    [email, confName, confName]
  )
  if (!reg) {
    return {
      paid: false,
      regStatus: null,
      message: `Presenter (${sub.author_email}) belum mendaftar dan melunasi biaya registrasi seminar ${sub.conference}. Harap selesaikan pendaftaran & pembayaran terlebih dahulu.`,
    }
  }
  if (reg.status !== 'Terdaftar') {
    return {
      paid: false,
      regStatus: reg.status,
      message: `Pembayaran registrasi seminar ${sub.conference} masih berstatus "${reg.status}". Proses hanya dapat dilanjutkan setelah pembayaran diverifikasi Lunas (Terdaftar).`,
    }
  }
  return { paid: true, regStatus: 'Terdaftar', message: '' }
}

async function mapSubmission(row) {
  const [history, assignments, paymentCheck] = await Promise.all([
    dbAll(
      'SELECT round, date, status, notes, revision_deadline AS revisionDeadline FROM decision_history WHERE paper_id = ? ORDER BY round ASC, id ASC',
      [row.id]
    ),
    dbAll(
      'SELECT reviewer_name AS reviewer, status, score_orig AS scoreOrig, score_metod AS scoreMetod, score_kej AS scoreKej, recommendation, comment FROM review_assignments WHERE paper_id = ?',
      [row.id]
    ),
    checkPresenterPaymentStatus(row),
  ])

  const reviewerNotes = assignments
    .filter((a) => a.comment || a.recommendation || a.scoreOrig !== null)
    .map((a) => ({
      reviewer: a.reviewer,
      note: a.comment || '-',
      originalitas: a.scoreOrig ?? undefined,
      metodologi: a.scoreMetod ?? undefined,
      kejelasan: a.scoreKej ?? undefined,
      rekomendasi: a.recommendation || undefined,
    }))

  return {
    id: row.id,
    paperId: row.id,
    title: row.title,
    author: row.authors,
    authors: row.authors,
    authorEmail: row.author_email,
    affiliation: row.affiliation,
    conference: row.conference,
    category: row.category,
    abstract: row.abstract,
    keywords: row.keywords,
    manuscriptFile: row.manuscript_file,
    manuscriptUrl: row.manuscript_url,
    revisionFile: row.revision_file || undefined,
    revisionUrl: row.revision_url || undefined,
    revisionNotes: row.revision_notes || undefined,
    revisionSubmittedAt: row.revision_submitted_at || undefined,
    revisionDeadline: row.revision_deadline || undefined,
    finalFile: row.final_file || undefined,
    finalUrl: row.final_url || undefined,
    finalSubmittedAt: row.final_submitted_at || undefined,
    finalReturnedReason: row.final_returned_reason || undefined,
    presenterPaid: paymentCheck.paid,
    presenterRegStatus: paymentCheck.regStatus || undefined,
    status: row.status,
    date: row.submitted_at,
    submittedAt: row.submitted_at,
    decisionNotes: row.decision_notes || undefined,
    decisionHistory: history.length > 0 ? history : undefined,
    reviewerNotes,
    publicationInfo: {
      proceedings: row.pub_proceedings || `Prosiding ${row.conference}`,
      volume: row.pub_volume || 'Vol. 1',
      isbn: row.pub_isbn || '978-602-456-789-0',
      doi: row.pub_doi || 'Segera tersedia',
      pages: row.pub_pages || '-',
      deadline: '6 Nov 2026',
    },
  }
}

async function mapSession(row) {
  const paperIds = safeJson(row.paper_ids_json, [])
  const assignedPapers = (
    await Promise.all(paperIds.map((pid) => dbGet('SELECT id, title FROM submissions WHERE id = ?', [pid])))
  ).filter(Boolean)
  return {
    id: row.id,
    conferenceId: row.conference_id,
    conference: row.conference,
    name: row.name,
    time: row.time,
    location: row.location,
    chair: row.chair,
    paperIds,
    paperTitles: assignedPapers.map((p) => `${p.id} — ${p.title}`),
    paperCount: assignedPapers.length,
  }
}

function mapTransaction(row) {
  if (!row) return undefined
  return {
    id: row.id,
    invoiceNumber: row.invoice_number,
    registrationId: row.registration_id,
    conferenceId: row.conference_id,
    conferenceShortName: row.conference_short_name,
    userEmail: row.user_email,
    userName: row.user_name,
    amount: row.amount,
    currency: row.currency || 'IDR',
    paymentMethod: row.payment_method || 'Transfer Bank',
    senderName: row.sender_name || '',
    transferDate: row.transfer_date || '',
    notes: row.notes || '',
    proofFile: row.proof_file || '',
    proofUrl: row.proof_url || '',
    status: row.status,
    rejectionReason: row.rejection_reason || '',
    verifiedBy: row.verified_by || '',
    createdAt: row.created_at,
    paidAt: row.paid_at || '',
    verifiedAt: row.verified_at || '',
  }
}

function mapRegistration(row, trxRow = null) {
  const trx = trxRow ? mapTransaction(trxRow) : undefined
  return {
    id: row.id,
    conferenceId: row.conference_id,
    conferenceShortName: row.conference_short_name,
    seminarId: row.conference_id,
    seminarName: row.conference_short_name,
    userEmail: row.user_email,
    email: row.user_email,
    userName: row.user_name,
    name: row.user_name,
    institution: row.institution,
    category: row.category,
    participationType: row.participation_type,
    phone: row.phone,
    feeAmount: row.fee_amount,
    registeredAt: row.registered_at,
    status: row.status,
    checkedIn: Boolean(row.checked_in),
    checkedInAt: row.checked_in_at || '',
    attendanceProofFile: row.attendance_proof_file || '',
    attendanceProofUrl: row.attendance_proof_url || '',
    attendanceNotes: row.attendance_notes || '',
    attendanceSubmittedAt: row.attendance_submitted_at || '',
    ...(trx ? { transaction: trx } : {}),
  }
}

// ─────────────────────────────────────────
// HEALTH
// ─────────────────────────────────────────
app.get('/api/health', async (_req, res) => {
  try {
    const [usersRow, confRow, subRow, regRow, sesRow] = await Promise.all([
      dbGet('SELECT COUNT(*) AS c FROM users'),
      dbGet('SELECT COUNT(*) AS c FROM conferences'),
      dbGet('SELECT COUNT(*) AS c FROM submissions'),
      dbGet('SELECT COUNT(*) AS c FROM registrations'),
      dbGet('SELECT COUNT(*) AS c FROM sessions'),
    ])
    const counts = {
      users: Number(usersRow?.c || 0),
      conferences: Number(confRow?.c || 0),
      submissions: Number(subRow?.c || 0),
      registrations: Number(regRow?.c || 0),
      sessions: Number(sesRow?.c || 0),
    }
    res.json({
      ok: true,
      database: 'mysql',
      databaseName: MYSQL_CONFIG.database,
      storage: fs.existsSync(UPLOADS_DIR) ? 'ready' : 'missing',
      uptimeSeconds: Math.round(process.uptime()),
      counts,
    })
  } catch (err) {
    res.status(503).json({
      ok: false,
      database: 'disconnected',
      error: err?.message || 'Koneksi database bermasalah.',
    })
  }
})

// ─────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────
app.post('/api/auth/login', authLimiter, async (req, res) => {
  const { email = '', password = '', role } = req.body || {}
  const cleanEmail = String(email).trim().toLowerCase()
  if (!cleanEmail || !password) {
    return res.status(400).json({ error: 'Email dan kata sandi wajib diisi.' })
  }
  const user = await dbGet('SELECT * FROM users WHERE LOWER(email) = ?', [cleanEmail])
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Email atau kata sandi tidak sesuai.' })
  }
  if (user.role === 'reviewer') {
    const revRow = await dbGet('SELECT status FROM reviewers WHERE LOWER(email) = ?', [cleanEmail])
    if (revRow && revRow.status === 'Nonaktif') {
      return res.status(403).json({ error: 'Akun reviewer Anda berstatus Nonaktif. Hubungi Administrator / Sekretariat.' })
    }
  }
  if (role && user.role !== role) {
    return res.status(403).json({ error: `Akun ini terdaftar sebagai ${user.role}, bukan ${role}.` })
  }
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    institution: user.institution,
    role: user.role,
  }
  res.json({
    user: safeUser,
    token: signAuthToken(safeUser),
  })
})

app.post('/api/auth/register', authLimiter, async (req, res) => {
  const { name = '', email = '', institution = '', password = '' } = req.body || {}
  const cleanName = String(name).trim()
  const cleanEmail = String(email).trim().toLowerCase()
  const cleanInst = String(institution).trim()

  if (!cleanName || !cleanEmail || !cleanInst || !password) {
    return res.status(400).json({ error: 'Seluruh field registrasi (nama, email, institusi, kata sandi) wajib diisi.' })
  }
  if (String(password).length < 8) {
    return res.status(400).json({ error: 'Kata sandi minimal terdiri dari 8 karakter.' })
  }
  const existing = await dbGet('SELECT id FROM users WHERE LOWER(email) = ?', [cleanEmail])
  if (existing) {
    return res.status(409).json({ error: 'Email sudah digunakan oleh akun lain.' })
  }

  const info = await dbRun('INSERT INTO users (name, email, institution, password_hash, role) VALUES (?, ?, ?, ?, ?)', [
    cleanName,
    cleanEmail,
    cleanInst,
    hashPassword(password),
    'author',
  ])

  await addActivity(`Akun author baru terdaftar: ${cleanName}`, true)

  const safeUser = {
    id: Number(info.insertId),
    name: cleanName,
    email: cleanEmail,
    institution: cleanInst,
    role: 'author',
  }
  res.status(201).json({
    user: safeUser,
    token: signAuthToken(safeUser),
  })
})

app.get('/api/auth/me', async (req, res) => {
  const user = await getRequestUser(req)
  if (!user) {
    return res.status(401).json({ error: 'Sesi login tidak valid atau telah berakhir.' })
  }
  res.json({ user })
})

app.post('/api/auth/forgot-password', otpLimiter, async (req, res) => {
  const cleanEmail = String(req.body?.email || '').trim().toLowerCase()
  if (!cleanEmail) {
    return res.status(400).json({ error: 'Harap masukkan alamat email akun Anda.' })
  }
  const user = await dbGet('SELECT id, name, email, role FROM users WHERE LOWER(email) = ?', [cleanEmail])
  if (!user) {
    return res.status(404).json({ error: 'Email tidak terdaftar dalam sistem PubDesk.' })
  }
  if (user.role === 'reviewer') {
    const revRow = await dbGet('SELECT status FROM reviewers WHERE LOWER(email) = ?', [cleanEmail])
    if (revRow && revRow.status === 'Nonaktif') {
      return res.status(403).json({ error: 'Akun reviewer Anda berstatus Nonaktif. Hubungi Administrator.' })
    }
  }

  const smtp = await getSmtpConfig()
  const code = String(Math.floor(100000 + Math.random() * 900000))
  const expiresAt = Date.now() + 15 * 60 * 1000
  await dbRun(
    'INSERT INTO password_resets (email, code, expires_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE code = VALUES(code), expires_at = VALUES(expires_at), created_at = NOW()',
    [cleanEmail, code, expiresAt]
  )

  if (smtp.configured) {
    try {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        role: user.role,
        code,
      })
      return res.json({
        ok: true,
        email: user.email,
        role: user.role,
        emailSent: true,
        message: `Kode verifikasi 6 digit telah dikirim ke email ${user.email} (berlaku 15 menit). Periksa Kotak Masuk atau folder Spam.`,
      })
    } catch (err) {
      return res.status(500).json({
        error: `Gagal mengirim kode verifikasi ke email (${user.email}): ${err?.message || 'Periksa pengaturan SMTP pada .env.'}`,
      })
    }
  }

  res.json({
    ok: true,
    email: user.email,
    role: user.role,
    emailSent: false,
    verificationCode: code,
    message: `Kode verifikasi pemulihan untuk ${user.email} siap digunakan (berlaku 15 menit).`,
  })
})

app.post('/api/auth/reset-password', otpLimiter, async (req, res) => {
  const cleanEmail = String(req.body?.email || '').trim().toLowerCase()
  const code = String(req.body?.code || '').trim()
  const newPassword = String(req.body?.newPassword || '')

  if (!cleanEmail || !code || !newPassword) {
    return res.status(400).json({ error: 'Email, kode verifikasi, dan kata sandi baru wajib diisi.' })
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'Kata sandi baru minimal harus terdiri dari 8 karakter.' })
  }
  const entry = await dbGet('SELECT code, expires_at AS expiresAt FROM password_resets WHERE LOWER(email) = ?', [cleanEmail])
  if (!entry || entry.code !== code || Number(entry.expiresAt) < Date.now()) {
    return res.status(400).json({ error: 'Kode verifikasi tidak valid atau sudah kedaluwarsa.' })
  }
  const info = await dbRun('UPDATE users SET password_hash = ? WHERE LOWER(email) = ?', [
    hashPassword(newPassword),
    cleanEmail,
  ])
  if (info.affectedRows === 0) {
    return res.status(404).json({ error: 'Akun tidak ditemukan.' })
  }
  await dbRun('DELETE FROM password_resets WHERE LOWER(email) = ?', [cleanEmail])
  res.json({ ok: true, message: 'Kata sandi berhasil diperbarui. Silakan login dengan kata sandi baru.' })
})

app.put('/api/auth/change-password', requireRole(['author', 'reviewer', 'admin']), async (req, res) => {
  const { currentPassword = '', newPassword = '' } = req.body || {}
  const user = await dbGet('SELECT * FROM users WHERE id = ?', [req.authUser.id])
  if (!user) return res.status(404).json({ error: 'Akun tidak ditemukan.' })
  if (!currentPassword || !verifyPassword(currentPassword, user.password_hash)) {
    return res.status(400).json({ error: 'Kata sandi saat ini tidak sesuai.' })
  }
  if (String(newPassword).length < 8) {
    return res.status(400).json({ error: 'Kata sandi baru minimal terdiri dari 8 karakter.' })
  }
  await dbRun('UPDATE users SET password_hash = ? WHERE id = ?', [hashPassword(newPassword), user.id])
  res.json({ ok: true, message: 'Kata sandi berhasil diperbarui.' })
})

app.put('/api/auth/profile', requireRole(['author', 'reviewer', 'admin']), async (req, res) => {
  const user = await dbGet('SELECT * FROM users WHERE id = ?', [req.authUser.id])
  if (!user) return res.status(404).json({ error: 'Akun tidak ditemukan.' })

  const nextName = String(req.body?.name ?? user.name).trim()
  const nextInst = String(req.body?.institution ?? user.institution).trim()
  if (!nextName || !nextInst) {
    return res.status(400).json({ error: 'Nama lengkap dan institusi wajib diisi.' })
  }

  await dbRun('UPDATE users SET name = ?, institution = ? WHERE id = ?', [nextName, nextInst, user.id])
  if (user.role === 'reviewer') {
    const revRow = await dbGet('SELECT id, name FROM reviewers WHERE LOWER(email) = ?', [
      String(user.email).toLowerCase(),
    ])
    await dbRun('UPDATE reviewers SET name = ?, institution = ? WHERE LOWER(email) = ?', [
      nextName,
      nextInst,
      String(user.email).toLowerCase(),
    ])
    if (revRow) {
      await dbRun('UPDATE review_assignments SET reviewer_name = ? WHERE reviewer_id = ? OR LOWER(reviewer_name) = LOWER(?)', [
        nextName,
        revRow.id,
        revRow.name,
      ])
    }
  }

  const safeUser = {
    id: user.id,
    name: nextName,
    email: user.email,
    institution: nextInst,
    role: user.role,
  }
  res.json({ user: safeUser, token: signAuthToken(safeUser) })
})

app.put('/api/auth/admin-profile', requireRole(['admin']), async (req, res) => {
  const { currentEmail, name, email, newPassword } = req.body || {}
  const user =
    (await dbGet("SELECT * FROM users WHERE role = 'admin' AND LOWER(email) = ?", [
      String(currentEmail || req.authUser.email).toLowerCase(),
    ])) || (await dbGet('SELECT * FROM users WHERE id = ?', [req.authUser.id]))
  if (!user) return res.status(404).json({ error: 'Akun admin tidak ditemukan.' })

  const nextName = String(name || user.name).trim()
  const nextEmail = String(email || user.email).trim().toLowerCase()
  if (newPassword && String(newPassword).length < 8) {
    return res.status(400).json({ error: 'Kata sandi baru minimal terdiri dari 8 karakter.' })
  }
  const nextHash = newPassword ? hashPassword(newPassword) : user.password_hash

  await dbRun('UPDATE users SET name = ?, email = ?, password_hash = ? WHERE id = ?', [
    nextName,
    nextEmail,
    nextHash,
    user.id,
  ])
  const safeUser = { id: user.id, name: nextName, email: nextEmail, role: 'admin' }
  res.json({ user: safeUser, token: signAuthToken(safeUser) })
})

app.post('/api/admin/users', requireRole(['admin']), async (req, res) => {
  const { name = '', email = '', institution = '', role = 'author', password = '', expertise = 'Umum' } = req.body || {}
  const cleanName = String(name).trim()
  const cleanEmail = String(email).trim().toLowerCase()
  const cleanInst = String(institution).trim()
  const cleanRole = ['author', 'reviewer', 'admin'].includes(role) ? role : 'author'

  if (!cleanName || !cleanEmail || !cleanInst || !password) {
    return res.status(400).json({ error: 'Nama, email, institusi, role, dan kata sandi wajib diisi.' })
  }
  if (String(password).length < 8) {
    return res.status(400).json({ error: 'Kata sandi minimal harus terdiri dari 8 karakter.' })
  }
  if (await dbGet('SELECT id FROM users WHERE LOWER(email) = ?', [cleanEmail])) {
    return res.status(409).json({ error: 'Email sudah digunakan oleh akun lain.' })
  }

  const info = await dbRun('INSERT INTO users (name, email, institution, password_hash, role) VALUES (?, ?, ?, ?, ?)', [
    cleanName,
    cleanEmail,
    cleanInst,
    hashPassword(password),
    cleanRole,
  ])

  let revRow = null
  if (cleanRole === 'reviewer') {
    const existingRev = await dbGet('SELECT * FROM reviewers WHERE LOWER(email) = ?', [cleanEmail])
    if (!existingRev) {
      const revId = await nextPrefixedId('reviewers', 'RV-', 100, 3)
      await dbRun('INSERT INTO reviewers (id, name, email, institution, expertise, status) VALUES (?, ?, ?, ?, ?, ?)', [
        revId,
        cleanName,
        cleanEmail,
        cleanInst,
        String(expertise || 'Umum').trim(),
        'Aktif',
      ])
      revRow = await dbGet('SELECT * FROM reviewers WHERE id = ?', [revId])
    } else {
      revRow = existingRev
    }
  }

  await addActivity(`Akun baru (${cleanRole}) ditambahkan: ${cleanName}`, true)
  const created = await dbGet('SELECT id, name, email, institution, role, created_at AS createdAt FROM users WHERE id = ?', [
    Number(info.insertId),
  ])
  res.status(201).json({
    user: {
      ...created,
      status: cleanRole === 'reviewer' ? revRow?.status || 'Aktif' : 'Aktif',
      expertise: revRow?.expertise || '',
    },
  })
})

app.put('/api/admin/users/:id', requireRole(['admin']), async (req, res) => {
  const userId = Number(req.params.id)
  const existing = await dbGet('SELECT * FROM users WHERE id = ?', [userId])
  if (!existing) return res.status(404).json({ error: 'Akun pengguna tidak ditemukan.' })

  const { name, email, institution, role, status = 'Aktif', newPassword, expertise } = req.body || {}
  const nextName = String(name ?? existing.name).trim()
  const nextEmail = String(email ?? existing.email).trim().toLowerCase()
  const nextInst = String(institution ?? existing.institution).trim()
  const nextRole = ['author', 'reviewer', 'admin'].includes(role) ? role : existing.role

  if (!nextName || !nextEmail || !nextInst) {
    return res.status(400).json({ error: 'Nama, email, dan institusi tidak boleh kosong.' })
  }
  const emailOwner = await dbGet('SELECT id FROM users WHERE LOWER(email) = ?', [nextEmail])
  if (emailOwner && emailOwner.id !== userId) {
    return res.status(409).json({ error: 'Email tersebut sudah digunakan oleh akun lain.' })
  }
  if (existing.role === 'admin' && nextRole !== 'admin') {
    const adminCount = Number((await dbGet("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'"))?.c || 0)
    if (adminCount <= 1) {
      return res.status(400).json({ error: 'Minimal harus terdapat satu akun Administrator aktif.' })
    }
    if (userId === req.authUser.id) {
      return res.status(400).json({ error: 'Anda tidak dapat menurunkan role akun Admin yang sedang dipakai login.' })
    }
  }
  if (newPassword && String(newPassword).length < 8) {
    return res.status(400).json({ error: 'Kata sandi baru minimal terdiri dari 8 karakter.' })
  }

  const nextHash = newPassword ? hashPassword(newPassword) : existing.password_hash
  await dbRun('UPDATE users SET name = ?, email = ?, institution = ?, role = ?, password_hash = ? WHERE id = ?', [
    nextName,
    nextEmail,
    nextInst,
    nextRole,
    nextHash,
    userId,
  ])

  const prevEmail = String(existing.email).trim().toLowerCase()
  if (prevEmail !== nextEmail) {
    await dbRun('UPDATE submissions SET author_email = ? WHERE LOWER(TRIM(author_email)) = ?', [nextEmail, prevEmail])
    await dbRun('UPDATE registrations SET user_email = ? WHERE LOWER(TRIM(user_email)) = ?', [nextEmail, prevEmail])
    await dbRun('UPDATE transactions SET user_email = ? WHERE LOWER(TRIM(user_email)) = ?', [nextEmail, prevEmail])
    await dbRun('UPDATE notifications SET user_email = ? WHERE LOWER(TRIM(user_email)) = ?', [nextEmail, prevEmail])
    await dbRun('DELETE FROM password_resets WHERE LOWER(TRIM(email)) = ?', [prevEmail])
  }

  let revRow =
    (await dbGet('SELECT * FROM reviewers WHERE LOWER(email) = ?', [prevEmail])) ||
    (await dbGet('SELECT * FROM reviewers WHERE LOWER(email) = ?', [nextEmail]))

  if (nextRole === 'reviewer') {
    const nextRevStatus = status === 'Nonaktif' ? 'Nonaktif' : 'Aktif'
    const nextExpertise = String(expertise || revRow?.expertise || 'Umum').trim()
    if (revRow) {
      const prevRevName = revRow.name
      await dbRun('UPDATE reviewers SET name = ?, email = ?, institution = ?, expertise = ?, status = ? WHERE id = ?', [
        nextName,
        nextEmail,
        nextInst,
        nextExpertise,
        nextRevStatus,
        revRow.id,
      ])
      await dbRun('UPDATE review_assignments SET reviewer_name = ? WHERE reviewer_id = ? OR LOWER(reviewer_name) = LOWER(?)', [
        nextName,
        revRow.id,
        prevRevName,
      ])
      revRow = await dbGet('SELECT * FROM reviewers WHERE id = ?', [revRow.id])
    } else {
      const revId = await nextPrefixedId('reviewers', 'RV-', 100, 3)
      await dbRun('INSERT INTO reviewers (id, name, email, institution, expertise, status) VALUES (?, ?, ?, ?, ?, ?)', [
        revId,
        nextName,
        nextEmail,
        nextInst,
        nextExpertise,
        nextRevStatus,
      ])
      revRow = await dbGet('SELECT * FROM reviewers WHERE id = ?', [revId])
    }
  } else if (revRow) {
    await dbRun('DELETE FROM review_assignments WHERE reviewer_id = ? OR LOWER(TRIM(reviewer_name)) = LOWER(?)', [
      revRow.id,
      revRow.name,
    ])
    await dbRun('DELETE FROM reviewers WHERE id = ?', [revRow.id])
    revRow = null
  }

  await addActivity(`Data akun ${nextName} (${nextRole}) diperbarui oleh Admin`, false)
  const updated = await dbGet('SELECT id, name, email, institution, role, created_at AS createdAt FROM users WHERE id = ?', [
    userId,
  ])
  const responsePayload = {
    user: {
      ...updated,
      status: nextRole === 'reviewer' ? revRow?.status || 'Aktif' : 'Aktif',
      expertise: revRow?.expertise || '',
    },
  }
  if (userId === req.authUser.id && nextRole === 'admin') {
    responsePayload.token = signAuthToken({ id: updated.id, name: updated.name, email: updated.email, role: 'admin' })
  }
  res.json(responsePayload)
})

app.delete('/api/admin/users/:id', requireRole(['admin']), async (req, res) => {
  const userId = Number(req.params.id)
  const existing = await dbGet('SELECT * FROM users WHERE id = ?', [userId])
  if (!existing) return res.status(404).json({ error: 'Akun pengguna tidak ditemukan.' })
  if (userId === req.authUser.id) {
    return res.status(400).json({ error: 'Tidak dapat menghapus akun yang sedang digunakan untuk login.' })
  }
  if (existing.role === 'admin') {
    const adminCount = Number((await dbGet("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'"))?.c || 0)
    if (adminCount <= 1) {
      return res.status(400).json({ error: 'Minimal harus terdapat satu akun Administrator.' })
    }
  }

  const targetEmail = String(existing.email || '').trim().toLowerCase()
  const filesToDelete = await withTransaction(async () => {
    const collectedUrls = []

    // 1. Clean reviewer profile & review assignments matching this account
    const revRows = await dbAll('SELECT id, name FROM reviewers WHERE LOWER(TRIM(email)) = ?', [targetEmail])
    for (const rev of revRows) {
      await dbRun('DELETE FROM review_assignments WHERE reviewer_id = ? OR LOWER(TRIM(reviewer_name)) = LOWER(?)', [
        rev.id,
        rev.name,
      ])
    }
    await dbRun('DELETE FROM review_assignments WHERE LOWER(TRIM(reviewer_name)) = LOWER(?)', [existing.name])
    await dbRun('DELETE FROM reviewers WHERE LOWER(TRIM(email)) = ?', [targetEmail])

    // 2. Clean all author submissions + decision_history + review_assignments + paper_activities + session links
    const subRows = await dbAll('SELECT id FROM submissions WHERE LOWER(TRIM(author_email)) = ?', [targetEmail])
    const subUrls = await deleteSubmissionsCompletely(subRows.map((s) => s.id))
    collectedUrls.push(...subUrls)

    // 3. Clean all registrations & transactions for this email
    const regRows = await dbAll('SELECT id FROM registrations WHERE LOWER(TRIM(user_email)) = ?', [targetEmail])
    const regUrls = await deleteRegistrationsCompletely(
      regRows.map((r) => r.id),
      [targetEmail]
    )
    collectedUrls.push(...regUrls)

    // 4. Clean user notifications, password resets, and user row itself
    await dbRun('DELETE FROM notifications WHERE LOWER(TRIM(user_email)) = ?', [targetEmail])
    await dbRun('DELETE FROM password_resets WHERE LOWER(TRIM(email)) = ?', [targetEmail])
    await dbRun('DELETE FROM users WHERE id = ?', [userId])

    return collectedUrls
  })

  await removeUnusedUploadFiles(filesToDelete)
  await addActivity(`Akun ${existing.name} (${existing.email}) beserta seluruh datanya dihapus permanen oleh Admin`, false)
  res.json({ ok: true })
})

// ─────────────────────────────────────────
// BOOTSTRAP ENDPOINTS
// ─────────────────────────────────────────
app.get('/api/public/bootstrap', async (_req, res) => {
  const [confRows, sessionRows, pubRows] = await Promise.all([
    dbAll('SELECT * FROM conferences'),
    dbAll('SELECT * FROM sessions'),
    dbAll("SELECT * FROM submissions WHERE status = 'Published'"),
  ])
  const conferences = confRows.map(mapConference)
  const sessions = await Promise.all(sessionRows.map(mapSession))
  const published = pubRows.map((s) => ({
    paperId: s.id,
    title: s.title,
    authors: s.authors,
    affiliation: s.affiliation,
    proceedings: `${s.pub_proceedings || `Prosiding ${s.conference}`} • ${s.pub_volume || 'Vol. 1'}`,
    doi: s.pub_doi,
    pages: s.pub_pages,
    status: 'Published',
  }))

  res.json({ conferences, sessions, published })
})

app.get('/api/author/bootstrap', requireRole(['author', 'admin']), async (req, res) => {
  const requestedEmail = String(req.query.email || '').trim().toLowerCase()
  const email = req.authUser.role === 'admin' && requestedEmail ? requestedEmail : req.authUser.email.toLowerCase()
  const [subRows, regRows, trxRows, rawNotifs] = await Promise.all([
    dbAll('SELECT * FROM submissions ORDER BY seq DESC'),
    dbAll('SELECT * FROM registrations ORDER BY seq DESC'),
    dbAll('SELECT * FROM transactions ORDER BY seq DESC'),
    dbAll(
      "SELECT id, user_email AS userEmail, title, message, time, `read`, action_view AS actionView FROM notifications WHERE audience = 'author' ORDER BY seq DESC"
    ),
  ])

  const allSubs = await Promise.all(subRows.map(mapSubmission))
  const submissions = email ? allSubs.filter((s) => !s.authorEmail || s.authorEmail.toLowerCase() === email) : allSubs

  const trxByRegId = new Map(trxRows.map((t) => [t.registration_id, t]))
  const allRegs = regRows.map((r) => mapRegistration(r, trxByRegId.get(r.id) || null))
  const registrations = email ? allRegs.filter((r) => r.userEmail.toLowerCase() === email) : allRegs
  const transactions = (email
    ? trxRows.filter((t) => String(t.user_email || '').toLowerCase() === email)
    : trxRows
  ).map(mapTransaction)

  const notifs = rawNotifs
    .filter((n) => !email || !n.userEmail || n.userEmail.toLowerCase() === email)
    .map((n) => ({ ...n, read: Boolean(n.read) }))

  const subIds = submissions.map((s) => s.paperId)
  const activities = []

  if (subIds.length > 0) {
    const placeholders = subIds.map(() => '?').join(', ')
    const paperActRows = await dbAll(
      `SELECT id, paper_id AS paperId, actor, event_type AS eventType, description, event_date AS eventDate
       FROM paper_activities
       WHERE paper_id IN (${placeholders})
       ORDER BY id DESC
       LIMIT 25`,
      subIds
    )

    for (const row of paperActRows) {
      activities.push({
        id: `pa_${row.id}`,
        title: `[${row.paperId}] ${row.description}`,
        time: row.actor ? `${row.eventDate} • ${row.actor}` : row.eventDate,
      })
    }
  }

  for (const reg of registrations) {
    activities.push({
      id: `reg_${reg.id}`,
      title: `Pendaftaran seminar ${reg.conferenceShortName} (${reg.category} • ${reg.status})`,
      time: `${reg.registeredAt} • ${reg.participationType}`,
    })
  }

  res.json({ submissions, registrations, transactions, notifications: notifs, activities })
})

app.get('/api/admin/bootstrap', requireRole(['admin']), async (_req, res) => {
  const [confRows, regRows, trxRows, subRows, reviewerRows, monitoring, sessionRows, actRows, userRows] = await Promise.all([
    dbAll('SELECT * FROM conferences'),
    dbAll('SELECT * FROM registrations ORDER BY seq DESC'),
    dbAll('SELECT * FROM transactions ORDER BY seq DESC'),
    dbAll('SELECT * FROM submissions ORDER BY seq DESC'),
    dbAll('SELECT * FROM reviewers'),
    dbAll(
      `SELECT id, paper_id AS paperId, reviewer_name AS reviewer, assigned_date AS assignedDate,
              deadline, status, response_status AS responseStatus, decline_reason AS declineReason,
              score_orig AS scoreOrig, score_metod AS scoreMetod, score_kej AS scoreKej,
              recommendation, comment
       FROM review_assignments ORDER BY id DESC`
    ),
    dbAll('SELECT * FROM sessions'),
    dbAll('SELECT id, text, time, is_green AS isGreen FROM activities ORDER BY seq DESC LIMIT 20'),
    dbAll('SELECT id, name, email, institution, role, created_at AS createdAt FROM users ORDER BY id ASC'),
  ])

  const conferences = confRows.map(mapConference)
  const trxByRegId = new Map(trxRows.map((t) => [t.registration_id, t]))
  const registrations = regRows.map((r) => mapRegistration(r, trxByRegId.get(r.id) || null))
  const transactions = trxRows.map(mapTransaction)
  const submissions = await Promise.all(subRows.map(mapSubmission))
  const reviewers = await Promise.all(
    reviewerRows.map(async (r) => {
      const cntRow = await dbGet(
        'SELECT COUNT(*) AS c FROM review_assignments WHERE reviewer_id = ? OR LOWER(reviewer_name) = LOWER(?)',
        [r.id, r.name]
      )
      return {
        id: r.id,
        name: r.name,
        email: r.email,
        institution: r.institution,
        expertise: r.expertise,
        paperCount: Number(cntRow?.c || 0),
        status: r.status,
      }
    })
  )
  const sessions = await Promise.all(sessionRows.map(mapSession))
  const activities = actRows.map((a) => ({ ...a, isGreen: Boolean(a.isGreen) }))

  const reviewerByEmail = new Map(reviewers.map((r) => [String(r.email || '').trim().toLowerCase(), r]))
  const users = userRows.map((u) => {
    const rev = reviewerByEmail.get(String(u.email || '').trim().toLowerCase())
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      institution: u.institution,
      role: u.role,
      status: u.role === 'reviewer' ? rev?.status || 'Aktif' : 'Aktif',
      expertise: rev?.expertise || '',
      createdAt: u.createdAt,
    }
  })

  res.json({ conferences, registrations, transactions, submissions, reviewers, monitoring, sessions, activities, users })
})

app.get('/api/reviewer/bootstrap', requireRole(['reviewer', 'admin']), async (req, res) => {
  const requestedEmail = String(req.query.email || '').trim().toLowerCase()
  const email = req.authUser.role === 'admin' && requestedEmail ? requestedEmail : req.authUser.email.toLowerCase()
  const reviewer =
    (await dbGet('SELECT * FROM reviewers WHERE LOWER(email) = ?', [email])) ||
    (req.authUser.role === 'admin' ? await dbGet('SELECT * FROM reviewers LIMIT 1') : null)

  const rows = reviewer
    ? await dbAll(
        `SELECT ra.*, s.title, s.category, s.abstract, s.keywords,
                s.manuscript_file, s.manuscript_url, s.submitted_at AS paper_submitted_at,
                s.revision_file, s.revision_url, s.revision_notes, s.revision_submitted_at, s.revision_deadline,
                s.final_file, s.final_url, s.final_submitted_at,
                s.decision_notes, s.status AS submission_status
         FROM review_assignments ra
         JOIN submissions s ON s.id = ra.paper_id
         WHERE (ra.reviewer_id = ? OR LOWER(ra.reviewer_name) = LOWER(?))
         ORDER BY ra.id DESC`,
        [reviewer.id, reviewer.name]
      )
    : []

  const assignedPapers = await Promise.all(
    rows.map(async (r) => {
      let revStatus = 'Belum direview'
      let badgeClass = 'rev-badge-gray'
      if (r.status === 'Selesai') {
        revStatus = 'Completed'
        badgeClass = 'rev-badge-green'
      } else if (r.status === 'Dalam proses' || r.status === 'Terlambat') {
        revStatus = 'In Review'
        badgeClass = 'rev-badge-yellow'
      }
      const history = await dbAll(
        'SELECT id, actor, event_type AS eventType, description, event_date AS date FROM paper_activities WHERE paper_id = ? ORDER BY id ASC',
        [r.paper_id]
      )
      return {
        assignmentId: r.id,
        id: r.paper_id,
        title: r.title,
        shortTitle: r.title.length > 26 ? r.title.slice(0, 23) + '...' : r.title,
        track: r.category,
        assignedDate: r.assigned_date,
        deadline: r.deadline,
        status: revStatus,
        responseStatus: r.response_status || 'accepted',
        declineReason: r.decline_reason || '',
        submissionStatus: r.submission_status,
        submittedDate: r.paper_submitted_at || undefined,
        badgeClass,
        abstract: r.abstract,
        keywords: r.keywords || r.category,
        fileName: r.manuscript_file || `manuscript_${r.paper_id}.pdf`,
        fileUrl: r.manuscript_url || '',
        revisionFile: r.revision_file || undefined,
        revisionUrl: r.revision_url || undefined,
        revisionNotes: r.revision_notes || undefined,
        revisionSubmittedAt: r.revision_submitted_at || undefined,
        revisionDeadline: r.revision_deadline || undefined,
        finalFile: r.final_file || undefined,
        finalUrl: r.final_url || undefined,
        finalSubmittedAt: r.final_submitted_at || undefined,
        decisionNotes: r.decision_notes || undefined,
        fileSize: 'PDF Document',
        originalitas: r.score_orig ? String(r.score_orig) : undefined,
        metodologi: r.score_metod ? String(r.score_metod) : undefined,
        kejelasan: r.score_kej ? String(r.score_kej) : undefined,
        komentar: r.comment || undefined,
        rekomendasi: r.recommendation || undefined,
        submittedAt: r.submitted_at || undefined,
        history,
      }
    })
  )

  const rawNotifs = await dbAll(
    "SELECT id, paper_id AS paperId, user_email AS userEmail, title, message, time, `read`, action_view AS actionView FROM notifications WHERE audience = 'reviewer' ORDER BY seq DESC"
  )
  const notifications = rawNotifs
    .filter((n) => !reviewer || !n.userEmail || n.userEmail.toLowerCase() === reviewer.email.toLowerCase())
    .map((n) => {
      const matched = String(n.title || '').match(/(PD-\d+)/i)
      return {
        id: n.id,
        paperId: n.paperId || (matched ? matched[1].toUpperCase() : ''),
        title: n.title,
        message: n.message || '',
        time: n.time,
        read: Boolean(n.read),
        actionView: n.actionView || 'assigned-papers',
      }
    })

  res.json({ reviewer, assignedPapers, notifications })
})

// ─────────────────────────────────────────
// FILE UPLOAD (REAL PDF & IMAGES STORED IN MYSQL)
// ─────────────────────────────────────────
async function persistUploadedFile(req, res, { prefix = '', defaultExt = '.png', allowedExts = ['.png', '.jpg', '.jpeg'], fallbackBase = 'file', missingError }) {
  if (!req.file) {
    return res.status(400).json({ error: missingError })
  }
  const rawExt = path.extname(req.file.originalname || '').toLowerCase()
  const ext = allowedExts.includes(rawExt) ? rawExt : defaultExt
  const cleanBase = path.basename(req.file.originalname || '', rawExt).replace(/[^a-zA-Z0-9_-]/g, '_') || fallbackBase
  const prefixSegment = prefix ? `${prefix}_` : ''
  const storedName = `${Date.now()}_${prefixSegment}${cleanBase}${ext}`
  const mimeType =
    req.file.mimetype ||
    (ext === '.pdf' ? 'application/pdf' : ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.gif' ? 'image/gif' : 'image/jpeg')

  await saveUploadedFileBuffer({
    storedName,
    originalName: req.file.originalname || storedName,
    mimeType,
    buffer: req.file.buffer,
  })

  return res.json({
    filename: req.file.originalname,
    storedName,
    url: `/uploads/${encodeURIComponent(storedName)}`,
    size: req.file.size,
  })
}

app.post('/api/uploads/pdf', requireRole(['author', 'reviewer', 'admin']), uploadPdf.single('file'), (req, res) =>
  persistUploadedFile(req, res, {
    defaultExt: '.pdf',
    allowedExts: ['.pdf'],
    fallbackBase: 'manuscript',
    missingError: 'Harap pilih file PDF yang valid.',
  })
)

app.post('/api/uploads/image', requireRole(['admin']), uploadImage.single('file'), (req, res) =>
  persistUploadedFile(req, res, {
    defaultExt: '.png',
    allowedExts: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
    fallbackBase: 'seminar',
    missingError: 'Harap pilih file gambar yang valid (JPG, PNG, WEBP, GIF).',
  })
)

app.post('/api/uploads/payment-proof', requireRole(['author', 'admin']), uploadPaymentProof.single('file'), (req, res) =>
  persistUploadedFile(req, res, {
    prefix: 'proof',
    defaultExt: '.png',
    allowedExts: ['.jpg', '.jpeg', '.png'],
    fallbackBase: 'proof',
    missingError: 'Harap pilih file bukti pembayaran (JPG atau PNG).',
  })
)

app.post('/api/uploads/attendance-proof', requireRole(['author', 'admin']), uploadAttendanceProof.single('file'), (req, res) =>
  persistUploadedFile(req, res, {
    prefix: 'attendance',
    defaultExt: '.png',
    allowedExts: ['.jpg', '.jpeg', '.png'],
    fallbackBase: 'attendance',
    missingError: 'Harap pilih file screenshot / bukti kehadiran (JPG atau PNG).',
  })
)

async function sendUploadedProofFile(res, storedUrl, displayFilename, isInline, emptyMessage) {
  const safeName = String(displayFilename || 'file.png').replace(/["\r\n]/g, '_')
  if (storedUrl && storedUrl.startsWith('/uploads/')) {
    const fileNameOnDisk = decodeURIComponent(storedUrl.replace('/uploads/', '').split('?')[0])
    const stored = await loadStoredUploadFile(fileNameOnDisk)
    if (stored) {
      res.setHeader('Content-Type', stored.mimeType)
      res.setHeader('Content-Disposition', `${isInline ? 'inline' : 'attachment'}; filename="${safeName}"`)
      return res.send(stored.buffer)
    }
  }
  return res.status(404).json({ error: emptyMessage })
}

app.get('/api/transactions/:id/proof', async (req, res) => {
  const trx = await dbGet('SELECT * FROM transactions WHERE id = ?', [req.params.id])
  if (!trx) return res.status(404).json({ error: 'Transaksi tidak ditemukan.' })

  const authUser = await getRequestUser(req)
  if (!authUser) {
    return res.status(401).json({ error: 'Sesi login dibutuhkan untuk melihat bukti transaksi ini.' })
  }
  if (authUser.role !== 'admin' && String(trx.user_email || '').toLowerCase() !== authUser.email.toLowerCase()) {
    return res.status(403).json({ error: 'Anda tidak memiliki izin mengakses bukti pembayaran ini.' })
  }

  const isInline = String(req.query.inline || '') === '1' || String(req.query.mode || '').toLowerCase() === 'preview'
  return sendUploadedProofFile(
    res,
    String(trx.proof_url || ''),
    trx.proof_file || `${trx.invoice_number}.pdf`,
    isInline,
    'File bukti transfer belum diunggah.'
  )
})

app.get('/api/registrations/:id/attendance-proof', async (req, res) => {
  const reg = await dbGet('SELECT * FROM registrations WHERE id = ?', [req.params.id])
  if (!reg) return res.status(404).json({ error: 'Data registrasi tidak ditemukan.' })

  const authUser = await getRequestUser(req)
  if (!authUser) {
    return res.status(401).json({ error: 'Sesi login dibutuhkan untuk melihat bukti kehadiran ini.' })
  }
  if (authUser.role !== 'admin' && String(reg.user_email || '').toLowerCase() !== authUser.email.toLowerCase()) {
    return res.status(403).json({ error: 'Anda tidak memiliki izin mengakses bukti kehadiran ini.' })
  }

  const isInline = String(req.query.inline || '') === '1' || String(req.query.mode || '').toLowerCase() === 'preview'
  return sendUploadedProofFile(
    res,
    String(reg.attendance_proof_url || ''),
    reg.attendance_proof_file || `kehadiran_${reg.id}.png`,
    isInline,
    'Bukti kehadiran belum diunggah.'
  )
})

app.get('/api/submissions/:id/download', async (req, res) => {
  const sub = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  if (!sub) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })

  const authUser = await getRequestUser(req)
  if (!authUser) {
    return res.status(401).json({ error: 'Sesi login dibutuhkan untuk mengakses dokumen makalah ini.' })
  }
  if (authUser.role === 'author' && sub.author_email && sub.author_email.toLowerCase() !== authUser.email.toLowerCase()) {
    return res.status(403).json({ error: 'Anda tidak memiliki izin mengakses dokumen ini.' })
  }
  if (authUser.role === 'reviewer') {
    const rev = await dbGet('SELECT id, name FROM reviewers WHERE LOWER(email) = ?', [authUser.email.toLowerCase()])
    const assigned = rev
      ? await dbGet(
          'SELECT id FROM review_assignments WHERE paper_id = ? AND (reviewer_id = ? OR LOWER(reviewer_name) = LOWER(?))',
          [sub.id, rev.id, rev.name]
        )
      : null
    if (!assigned) {
      return res.status(403).json({ error: 'Makalah ini tidak ditugaskan kepada Anda.' })
    }
  }

  const docType = String(req.query.type || '').toLowerCase()
  const isInline = String(req.query.inline || '') === '1' || String(req.query.mode || '').toLowerCase() === 'preview'
  let storedUrl = sub.final_url || sub.revision_url || sub.manuscript_url
  let downloadName = sub.final_file || sub.revision_file || sub.manuscript_file || `${sub.id}.pdf`

  if (docType === 'manuscript') {
    storedUrl = sub.manuscript_url
    downloadName = sub.manuscript_file || `${sub.id}.pdf`
  } else if (docType === 'revision') {
    if (!sub.revision_file && !sub.revision_url) {
      return res.status(404).json({ error: 'File revisi belum diunggah oleh author.' })
    }
    storedUrl = sub.revision_url
    downloadName = sub.revision_file || `revisi_${sub.id}.pdf`
  } else if (docType === 'final') {
    if (!sub.final_file && !sub.final_url) {
      return res.status(404).json({ error: 'File final paper belum diunggah oleh author.' })
    }
    storedUrl = sub.final_url
    downloadName = sub.final_file || `final_${sub.id}.pdf`
  }

  const safeFilename = String(downloadName).replace(/["\r\n]/g, '_')

  if (storedUrl && storedUrl.startsWith('/uploads/')) {
    const fileNameOnDisk = decodeURIComponent(storedUrl.replace('/uploads/', '').split('?')[0])
    const stored = await loadStoredUploadFile(fileNameOnDisk)
    if (stored) {
      res.setHeader('Content-Type', 'application/pdf')
      res.setHeader('Content-Disposition', `${isInline ? 'inline' : 'attachment'}; filename="${safeFilename}"`)
      return res.send(stored.buffer)
    }
  }

  const pdfBuf = createMinimalPdfBuffer(`${sub.id}: ${sub.title}`, [
    `Document: ${downloadName}`,
    `Author: ${sub.authors} (${sub.author_email})`,
    `Affiliation: ${sub.affiliation}`,
    `Conference: ${sub.conference} - ${sub.category}`,
    `Status: ${sub.status}`,
    'Abstract:',
    sub.abstract || '-',
  ])
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `${isInline ? 'inline' : 'attachment'}; filename="${safeFilename}"`)
  res.send(pdfBuf)
})

// ─────────────────────────────────────────
// CONFERENCES / SEMINARS
// ─────────────────────────────────────────
app.post('/api/conferences', requireRole(['admin']), async (req, res) => {
  const c = req.body || {}
  if (!c.shortName || !c.title) {
    return res.status(400).json({ error: 'Singkatan dan judul seminar wajib diisi.' })
  }
  const id = c.id || String(c.shortName).toLowerCase().replace(/[^a-z0-9]+/g, '') + '-' + Date.now().toString().slice(-3)
  await dbRun(
    `INSERT INTO conferences (
      id, short_name, title, tagline, location, dates, date_range, image_url, color_from, color_to,
      description, submission_deadline, registration_open, cfp_summary,
      topics_json, fees_json, deadlines_json, timeline_json, cfp_requirements_json, registration_terms_json, payment_info
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      c.shortName,
      c.title,
      c.tagline || 'Beyond Ideas, shaping tomorrow.',
      c.location || 'Jakarta',
      c.dates || c.dateRange || 'TBA',
      c.dateRange || `${c.location || 'Jakarta'} • ${c.dates || 'TBA'}`,
      c.imageUrl || '',
      c.colorFrom || '#dbeafe',
      c.colorTo || '#eff6ff',
      c.description || '',
      c.submissionDeadline || 'TBA',
      c.registrationOpen !== false ? 1 : 0,
      c.cfpSummary || '',
      JSON.stringify(c.topics || []),
      JSON.stringify(c.fees || []),
      JSON.stringify(c.deadlines || []),
      JSON.stringify(c.timeline || []),
      JSON.stringify(c.cfpRequirements || []),
      JSON.stringify(c.registrationTerms || []),
      c.paymentInfo ||
        `Bank Mandiri • No. Rek 137-00-1234567-8 a.n. Panitia ${c.shortName} / Unit P3M\nPayPal (International) • payments@pubdesk.org`,
    ]
  )
  await addActivity(`Seminar baru ditambahkan: ${c.shortName}`, true)
  const created = await dbGet('SELECT * FROM conferences WHERE id = ?', [id])
  res.status(201).json({ conference: mapConference(created) })
})

app.put('/api/conferences/:id', requireRole(['admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM conferences WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Seminar tidak ditemukan.' })
  const c = req.body || {}
  await dbRun(
    `UPDATE conferences SET
      short_name = ?, title = ?, tagline = ?, location = ?, dates = ?, date_range = ?, image_url = ?,
      description = ?, submission_deadline = ?, registration_open = ?, cfp_summary = ?,
      topics_json = ?, fees_json = ?, deadlines_json = ?, timeline_json = ?,
      cfp_requirements_json = ?, registration_terms_json = ?, payment_info = ?
    WHERE id = ?`,
    [
      c.shortName ?? existing.short_name,
      c.title ?? existing.title,
      c.tagline ?? existing.tagline,
      c.location ?? existing.location,
      c.dates ?? existing.dates,
      c.dateRange ?? existing.date_range,
      c.imageUrl !== undefined ? c.imageUrl : existing.image_url,
      c.description ?? existing.description,
      c.submissionDeadline ?? existing.submission_deadline,
      c.registrationOpen !== undefined ? (c.registrationOpen ? 1 : 0) : existing.registration_open,
      c.cfpSummary ?? existing.cfp_summary,
      JSON.stringify(c.topics ?? safeJson(existing.topics_json, [])),
      JSON.stringify(c.fees ?? safeJson(existing.fees_json, [])),
      JSON.stringify(c.deadlines ?? safeJson(existing.deadlines_json, [])),
      JSON.stringify(c.timeline ?? safeJson(existing.timeline_json, [])),
      JSON.stringify(c.cfpRequirements ?? safeJson(existing.cfp_requirements_json, [])),
      JSON.stringify(c.registrationTerms ?? safeJson(existing.registration_terms_json, [])),
      c.paymentInfo !== undefined ? c.paymentInfo : existing.payment_info,
      req.params.id,
    ]
  )
  const updated = await dbGet('SELECT * FROM conferences WHERE id = ?', [req.params.id])
  res.json({ conference: mapConference(updated) })
})

app.delete('/api/conferences/:id', requireRole(['admin']), async (req, res) => {
  const info = await dbRun('DELETE FROM conferences WHERE id = ?', [req.params.id])
  if (info.affectedRows === 0) return res.status(404).json({ error: 'Seminar tidak ditemukan.' })
  res.json({ ok: true })
})

// ─────────────────────────────────────────
// REGISTRATIONS & TRANSACTIONS (OPTION A)
// ─────────────────────────────────────────
app.post('/api/registrations', requireRole(['author', 'admin']), async (req, res) => {
  const r = req.body || {}
  if (!r.conferenceId || !r.userEmail || !r.userName) {
    return res.status(400).json({ error: 'Data pendaftaran seminar tidak lengkap.' })
  }
  const conf = await dbGet('SELECT * FROM conferences WHERE id = ?', [r.conferenceId])
  if (conf && !conf.registration_open) {
    return res.status(400).json({ error: `Pendaftaran untuk ${conf.short_name} sudah ditutup.` })
  }
  const cleanEmail =
    req.authUser.role === 'author'
      ? req.authUser.email.toLowerCase()
      : String(r.userEmail).trim().toLowerCase()
  const dup = await dbGet(
    "SELECT id FROM registrations WHERE conference_id = ? AND LOWER(user_email) = ? AND status != 'Dibatalkan'",
    [r.conferenceId, cleanEmail]
  )
  if (dup) {
    return res.status(409).json({ error: `Email ini sudah terdaftar pada seminar tersebut (${dup.id}).` })
  }

  const id = r.id || (await nextPrefixedId('registrations', 'REG-', 0, 3))
  const regDate =
    r.registeredAt || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  const confShort = r.conferenceShortName || conf?.short_name || r.conferenceId
  const initialRegStatus =
    req.authUser.role === 'admin' && ['Menunggu Pembayaran', 'Menunggu Verifikasi', 'Terdaftar', 'Dibatalkan'].includes(r.status)
      ? r.status
      : 'Menunggu Pembayaran'

  await dbRun(
    `INSERT INTO registrations (
      id, conference_id, conference_short_name, user_email, user_name, institution,
      category, participation_type, phone, fee_amount, registered_at, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      r.conferenceId,
      confShort,
      cleanEmail,
      String(r.userName).trim(),
      String(r.institution || '-').trim(),
      r.category || 'Akademisi',
      r.participationType || 'Presenter',
      r.phone || '-',
      r.feeAmount || '-',
      regDate,
      initialRegStatus,
    ]
  )

  const cleanNum = String(id).replace(/[^A-Za-z0-9]/g, '')
  const trxId = `TRX-${cleanNum}`
  const invoiceNumber = `INV-${new Date().getFullYear()}-${cleanNum}`
  const currency = r.currency || (String(r.feeAmount || '').trim().startsWith('$') ? 'USD' : 'IDR')
  const initialTrxStatus = initialRegStatus === 'Terdaftar' ? 'Lunas' : 'Menunggu Pembayaran'

  await dbRun(
    `INSERT INTO transactions (
      id, invoice_number, registration_id, conference_id, conference_short_name,
      user_email, user_name, amount, currency, payment_method, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      trxId,
      invoiceNumber,
      id,
      r.conferenceId,
      confShort,
      cleanEmail,
      String(r.userName).trim(),
      r.feeAmount || '-',
      currency,
      'Transfer Bank',
      initialTrxStatus,
      formatNowId(),
    ]
  )

  await addActivity(`Pendaftaran seminar baru: ${r.userName} (${confShort}) — Tagihan ${invoiceNumber}`, true)
  await addNotification({
    audience: 'author',
    userEmail: cleanEmail,
    title: `Tagihan Seminar ${confShort}: ${invoiceNumber}`,
    message: `Pendaftaran Anda tercatat (${r.feeAmount || '-'}). Silakan transfer dan unggah bukti pembayaran agar status berubah menjadi Terdaftar.`,
    actionView: 'registrations',
  })

  const [createdReg, createdTrx] = await Promise.all([
    dbGet('SELECT * FROM registrations WHERE id = ?', [id]),
    dbGet('SELECT * FROM transactions WHERE id = ?', [trxId]),
  ])
  res.status(201).json({
    registration: mapRegistration(createdReg, createdTrx),
    transaction: mapTransaction(createdTrx),
  })
})

app.post('/api/transactions/:id/pay', requireRole(['author', 'admin']), async (req, res) => {
  const trx = await dbGet('SELECT * FROM transactions WHERE id = ?', [req.params.id])
  if (!trx) return res.status(404).json({ error: 'Data transaksi tidak ditemukan.' })
  if (req.authUser.role !== 'admin' && String(trx.user_email || '').toLowerCase() !== req.authUser.email.toLowerCase()) {
    return res.status(403).json({ error: 'Anda tidak berhak mengunggah bukti untuk transaksi ini.' })
  }
  if (trx.status === 'Lunas') {
    return res.status(400).json({ error: 'Transaksi ini sudah berstatus Lunas.' })
  }

  const { senderName = '', paymentMethod = 'Transfer Bank', transferDate = '', notes = '', proofFile = '', proofUrl = '' } =
    req.body || {}
  const cleanSender = String(senderName).trim()
  const cleanProofUrl = String(proofUrl).trim()
  const cleanProofFile = String(proofFile).trim()
  if (!cleanSender) {
    return res.status(400).json({ error: 'Nama pengirim / pemilik rekening wajib diisi.' })
  }
  if (!cleanProofUrl && !cleanProofFile) {
    return res.status(400).json({ error: 'Harap unggah file bukti transfer atau pembayaran.' })
  }
  const targetForExt = cleanProofFile || cleanProofUrl.split('?')[0]
  if (!/\.(jpe?g|png)$/i.test(targetForExt)) {
    return res.status(400).json({ error: 'Bukti pembayaran wajib berformat JPG atau PNG.' })
  }

  const paidAt = formatNowId()
  await dbRun(
    `UPDATE transactions
     SET sender_name = ?, payment_method = ?, transfer_date = ?, notes = ?,
         proof_file = ?, proof_url = ?, status = 'Menunggu Verifikasi', rejection_reason = '', paid_at = ?
     WHERE id = ?`,
    [
      cleanSender,
      String(paymentMethod || 'Transfer Bank').trim(),
      String(transferDate || paidAt).trim(),
      String(notes || '').trim(),
      cleanProofFile || 'bukti_transfer',
      cleanProofUrl,
      paidAt,
      trx.id,
    ]
  )
  await dbRun("UPDATE registrations SET status = 'Menunggu Verifikasi' WHERE id = ?", [trx.registration_id])
  await addActivity(`Bukti pembayaran ${trx.invoice_number} (${trx.conference_short_name}) diunggah oleh ${trx.user_name}`, true)

  const [updatedTrx, updatedReg] = await Promise.all([
    dbGet('SELECT * FROM transactions WHERE id = ?', [trx.id]),
    dbGet('SELECT * FROM registrations WHERE id = ?', [trx.registration_id]),
  ])
  res.json({
    transaction: mapTransaction(updatedTrx),
    registration: mapRegistration(updatedReg, updatedTrx),
  })
})

app.post('/api/transactions/:id/verify', requireRole(['admin']), async (req, res) => {
  const trx = await dbGet('SELECT * FROM transactions WHERE id = ?', [req.params.id])
  if (!trx) return res.status(404).json({ error: 'Data transaksi tidak ditemukan.' })

  const { decision, reason = '' } = req.body || {}
  if (!['approve', 'reject'].includes(decision)) {
    return res.status(400).json({ error: 'Keputusan verifikasi tidak valid.' })
  }

  const verifiedAt = formatNowId()
  const verifier = req.authUser.name || 'Admin PubDesk'

  if (decision === 'approve') {
    await dbRun(
      "UPDATE transactions SET status = 'Lunas', rejection_reason = '', verified_by = ?, verified_at = ? WHERE id = ?",
      [verifier, verifiedAt, trx.id]
    )
    await dbRun("UPDATE registrations SET status = 'Terdaftar' WHERE id = ?", [trx.registration_id])
    await addActivity(`Pembayaran ${trx.invoice_number} (${trx.user_name}) diverifikasi Lunas oleh ${verifier}`, true)
    await addNotification({
      audience: 'author',
      userEmail: trx.user_email,
      title: `Pembayaran ${trx.invoice_number} Lunas (Terdaftar)`,
      message: `Pembayaran seminar ${trx.conference_short_name} sebesar ${trx.amount} telah diverifikasi oleh panitia. Status pendaftaran Anda kini Terdaftar.`,
      actionView: 'registrations',
    })
  } else {
    const cleanReason = String(reason || '').trim()
    if (!cleanReason) {
      return res.status(400).json({ error: 'Harap isi alasan penolakan bukti pembayaran.' })
    }
    await dbRun(
      "UPDATE transactions SET status = 'Ditolak', rejection_reason = ?, verified_by = ?, verified_at = ? WHERE id = ?",
      [cleanReason, verifier, verifiedAt, trx.id]
    )
    await dbRun("UPDATE registrations SET status = 'Menunggu Pembayaran' WHERE id = ?", [trx.registration_id])
    await addActivity(`Bukti bayar ${trx.invoice_number} (${trx.user_name}) ditolak: ${cleanReason}`, false)
    await addNotification({
      audience: 'author',
      userEmail: trx.user_email,
      title: `Bukti Pembayaran ${trx.invoice_number} Ditolak`,
      message: `Bukti transfer untuk ${trx.conference_short_name} ditolak oleh panitia. Alasan: "${cleanReason}". Silakan unggah ulang bukti pembayaran yang sesuai.`,
      actionView: 'registrations',
    })
  }

  const [updatedTrx, updatedReg] = await Promise.all([
    dbGet('SELECT * FROM transactions WHERE id = ?', [trx.id]),
    dbGet('SELECT * FROM registrations WHERE id = ?', [trx.registration_id]),
  ])
  res.json({
    transaction: mapTransaction(updatedTrx),
    registration: mapRegistration(updatedReg, updatedTrx),
  })
})

app.patch('/api/registrations/:id', requireRole(['admin']), async (req, res) => {
  const { status } = req.body || {}
  if (!['Menunggu Pembayaran', 'Menunggu Verifikasi', 'Terdaftar', 'Dibatalkan'].includes(status)) {
    return res.status(400).json({ error: 'Status peserta tidak valid.' })
  }
  const info = await dbRun('UPDATE registrations SET status = ? WHERE id = ?', [status, req.params.id])
  if (info.affectedRows === 0) return res.status(404).json({ error: 'Peserta tidak ditemukan.' })

  const mappedTrxStatus =
    status === 'Terdaftar'
      ? 'Lunas'
      : status === 'Menunggu Verifikasi'
        ? 'Menunggu Verifikasi'
        : status === 'Dibatalkan'
          ? 'Ditolak'
          : 'Menunggu Pembayaran'
  await dbRun('UPDATE transactions SET status = ? WHERE registration_id = ?', [mappedTrxStatus, req.params.id])
  res.json({ ok: true, id: req.params.id, status })
})

app.delete('/api/registrations/:id', requireRole(['admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM registrations WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Peserta tidak ditemukan.' })
  const filesToDelete = await withTransaction(async () => deleteRegistrationsCompletely([existing.id]))
  await removeUnusedUploadFiles(filesToDelete)
  await addActivity(`Pendaftaran peserta ${existing.user_name} (${existing.id}) dihapus oleh Admin`, false)
  res.json({ ok: true, id: req.params.id })
})

app.post('/api/registrations/:id/attendance-proof', requireRole(['author', 'admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM registrations WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Data pendaftaran peserta tidak ditemukan.' })
  if (
    req.authUser.role !== 'admin' &&
    String(existing.user_email || '').toLowerCase() !== req.authUser.email.toLowerCase()
  ) {
    return res.status(403).json({ error: 'Anda tidak berhak mengunggah bukti kehadiran untuk pendaftaran ini.' })
  }
  if (existing.status !== 'Terdaftar') {
    return res.status(400).json({
      error: 'Konfirmasi kehadiran hanya dapat dilakukan setelah pendaftaran berstatus Terdaftar (Lunas).',
    })
  }

  const { proofFile = '', proofUrl = '', notes = '' } = req.body || {}
  const cleanUrl = String(proofUrl).trim()
  const cleanFile = String(proofFile).trim()
  if (!cleanUrl && !cleanFile) {
    return res.status(400).json({ error: 'Harap unggah screenshot / foto bukti kehadiran pada konferensi.' })
  }
  const targetForExt = cleanFile || cleanUrl.split('?')[0]
  if (!/\.(jpe?g|png)$/i.test(targetForExt)) {
    return res.status(400).json({ error: 'Screenshot bukti kehadiran wajib berformat JPG atau PNG.' })
  }

  const submittedAt = formatNowId()
  await dbRun(
    `UPDATE registrations
     SET attendance_proof_file = ?, attendance_proof_url = ?, attendance_notes = ?, attendance_submitted_at = ?
     WHERE id = ?`,
    [cleanFile || 'ss_kehadiran.png', cleanUrl, String(notes || '').trim(), submittedAt, existing.id]
  )
  await addActivity(
    `Bukti kehadiran konferensi ${existing.conference_short_name} diunggah oleh ${existing.user_name}`,
    true
  )

  const [updated, trx] = await Promise.all([
    dbGet('SELECT * FROM registrations WHERE id = ?', [existing.id]),
    dbGet('SELECT * FROM transactions WHERE registration_id = ?', [existing.id]),
  ])
  res.json({ registration: mapRegistration(updated, trx) })
})

app.patch('/api/registrations/:id/checkin', requireRole(['admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM registrations WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Peserta tidak ditemukan.' })
  if (existing.status !== 'Terdaftar') {
    return res.status(400).json({ error: 'Hanya peserta berstatus Terdaftar yang dapat melakukan check-in kehadiran.' })
  }
  const nextCheckedIn = req.body?.checkedIn !== undefined ? (req.body.checkedIn ? 1 : 0) : existing.checked_in ? 0 : 1
  const checkedInAt = nextCheckedIn ? formatNowId() : ''
  await dbRun('UPDATE registrations SET checked_in = ?, checked_in_at = ? WHERE id = ?', [
    nextCheckedIn,
    checkedInAt,
    req.params.id,
  ])
  await addActivity(
    `${existing.user_name} (${existing.conference_short_name}) ${nextCheckedIn ? 'hadir / check-in' : 'dibatalkan check-in'}`,
    Boolean(nextCheckedIn)
  )
  const [updated, trx] = await Promise.all([
    dbGet('SELECT * FROM registrations WHERE id = ?', [req.params.id]),
    dbGet('SELECT * FROM transactions WHERE registration_id = ?', [req.params.id]),
  ])
  res.json({ registration: mapRegistration(updated, trx) })
})

// ─────────────────────────────────────────
// SUBMISSIONS & WORKFLOW
// ─────────────────────────────────────────
app.post('/api/submissions', requireRole(['author', 'admin']), async (req, res) => {
  const s = req.body || {}
  if (!s.title || !s.authors || !s.category || !s.conference) {
    return res.status(400).json({ error: 'Metadata makalah wajib diisi lengkap.' })
  }
  const cleanTitle = String(s.title).trim()
  const dup = await dbGet('SELECT id FROM submissions WHERE LOWER(TRIM(title)) = LOWER(?) AND LOWER(conference) = LOWER(?)', [
    cleanTitle,
    String(s.conference).trim(),
  ])
  if (dup) {
    return res.status(409).json({
      error: `Makalah dengan judul yang sama sudah pernah disubmit (${dup.id}) pada ${s.conference}.`,
    })
  }
  const paperId = s.paperId || s.id || (await nextPrefixedId('submissions', 'PD-', 1042, 0))
  const submittedAt =
    s.submittedAt || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

  await dbRun(
    `INSERT INTO submissions (
      id, title, authors, author_email, affiliation, conference, category, abstract, keywords,
      manuscript_file, manuscript_url, revision_deadline, status, submitted_at,
      pub_proceedings, pub_volume, pub_isbn, pub_doi, pub_pages
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      paperId,
      cleanTitle,
      s.authors,
      req.authUser.role === 'author' ? req.authUser.email : s.authorEmail || 'rina@email.com',
      s.affiliation || '-',
      s.conference,
      s.category,
      s.abstract || '',
      s.keywords || '',
      s.manuscriptFile || `manuscript_${paperId}.pdf`,
      s.manuscriptUrl || '',
      s.revisionDeadline || '10 Nov 2026',
      s.status || 'Submitted',
      submittedAt,
      s.publicationInfo?.proceedings || `Prosiding ${s.conference}`,
      s.publicationInfo?.volume || 'Vol. 1',
      s.publicationInfo?.isbn || '978-602-456-789-0',
      s.publicationInfo?.doi || 'Segera tersedia',
      s.publicationInfo?.pages || '-',
    ]
  )

  await addActivity(`Submission baru ${paperId} dari ${s.authors}`, true)
  await addPaperActivity(
    paperId,
    'Author',
    'submitted',
    `Makalah "${cleanTitle}" dikirim ke ${s.conference} (${s.manuscriptFile || `manuscript_${paperId}.pdf`}).`,
    submittedAt
  )
  const created = await dbGet('SELECT * FROM submissions WHERE id = ?', [paperId])
  res.status(201).json({ submission: await mapSubmission(created) })
})

app.put('/api/submissions/:id', requireRole(['author', 'admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  const b = req.body || {}

  if (req.authUser.role === 'author') {
    if (existing.author_email.toLowerCase() !== req.authUser.email.toLowerCase()) {
      return res.status(403).json({ error: 'Anda tidak berhak mengubah makalah milik author lain.' })
    }
    if (existing.status !== 'Submitted') {
      return res.status(400).json({ error: 'Makalah hanya dapat diedit selama masih berstatus Submitted (sebelum masuk proses review).' })
    }
    await dbRun(
      `UPDATE submissions SET title = ?, authors = ?, affiliation = ?, category = ?, abstract = ?, keywords = ?
      WHERE id = ?`,
      [
        b.title ?? existing.title,
        b.author ?? b.authors ?? existing.authors,
        b.affiliation ?? existing.affiliation,
        b.category ?? existing.category,
        b.abstract ?? existing.abstract,
        b.keywords ?? existing.keywords,
        req.params.id,
      ]
    )
    await addPaperActivity(req.params.id, 'Author', 'edited', 'Metadata makalah diperbarui oleh Author.')
    const updatedAuthor = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
    return res.json({ submission: await mapSubmission(updatedAuthor) })
  }

  const nextStatus = b.status ?? existing.status
  await dbRun(
    `UPDATE submissions SET title = ?, authors = ?, conference = ?, category = ?, abstract = ?, status = ?
    WHERE id = ?`,
    [
      b.title ?? existing.title,
      b.author ?? b.authors ?? existing.authors,
      b.conference ?? existing.conference,
      b.category ?? existing.category,
      b.abstract ?? existing.abstract,
      nextStatus,
      req.params.id,
    ]
  )
  await addPaperActivity(req.params.id, 'Admin', 'edited', `Data makalah diperbarui oleh Admin (Status: ${nextStatus}).`)
  const updated = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  res.json({ submission: await mapSubmission(updated) })
})

app.post('/api/submissions/:id/withdraw', requireRole(['author', 'admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  if (req.authUser.role === 'author' && existing.author_email.toLowerCase() !== req.authUser.email.toLowerCase()) {
    return res.status(403).json({ error: 'Anda tidak berhak menarik makalah milik author lain.' })
  }
  if (existing.status !== 'Submitted') {
    return res.status(400).json({ error: 'Hanya makalah berstatus Submitted yang dapat ditarik (withdraw) oleh author.' })
  }
  const filesToDelete = await withTransaction(async () => deleteSubmissionsCompletely([req.params.id]))
  await removeUnusedUploadFiles(filesToDelete)
  await addActivity(`Makalah ${existing.id} ("${existing.title}") ditarik (withdraw) oleh Author`, false)
  res.json({ ok: true, id: req.params.id })
})

app.delete('/api/submissions/:id', requireRole(['admin']), async (req, res) => {
  const existing = await dbGet('SELECT id FROM submissions WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  const filesToDelete = await withTransaction(async () => deleteSubmissionsCompletely([req.params.id]))
  await removeUnusedUploadFiles(filesToDelete)
  res.json({ ok: true })
})

app.post('/api/submissions/:id/revision', requireRole(['author', 'admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  const { revisionFile, revisionUrl = '', revisionNotes = '', revisionSubmittedAt } = req.body || {}
  const revFileName = revisionFile || `revisi_${req.params.id}.pdf`
  const submittedTime = revisionSubmittedAt || formatNowId()

  await dbRun(
    `UPDATE submissions
    SET revision_file = ?, revision_url = ?, revision_notes = ?, revision_submitted_at = ?, status = 'Revised'
    WHERE id = ?`,
    [revFileName, revisionUrl, revisionNotes, submittedTime, req.params.id]
  )

  const noteSnippet = revisionNotes ? ` — Catatan Author: "${revisionNotes}"` : ''
  await addPaperActivity(
    req.params.id,
    'Author',
    'revision_uploaded',
    `File revisi "${revFileName}" diunggah oleh Author${noteSnippet}.`,
    submittedTime
  )
  await addActivity(`Revisi makalah ${req.params.id} (${revFileName}) diunggah oleh ${existing.authors}`, true)

  const assignedRows = await dbAll(
    'SELECT DISTINCT r.email FROM review_assignments ra LEFT JOIN reviewers r ON (r.id = ra.reviewer_id OR LOWER(r.name) = LOWER(ra.reviewer_name)) WHERE ra.paper_id = ?',
    [req.params.id]
  )
  const emails = assignedRows.map((r) => r.email).filter(Boolean)
  if (emails.length > 0) {
    for (const revEmail of emails) {
      await addNotification({
        audience: 'reviewer',
        userEmail: revEmail,
        paperId: req.params.id,
        title: `Paper ${req.params.id} telah mengunggah revisi (${revFileName})`,
        message: revisionNotes || `Author telah mengunggah file revisi ${revFileName}.`,
        actionView: 'revisi-paper',
      })
    }
  } else {
    await addNotification({
      audience: 'reviewer',
      paperId: req.params.id,
      title: `Paper ${req.params.id} telah mengunggah revisi (${revFileName})`,
      message: revisionNotes || `Author telah mengunggah file revisi ${revFileName}.`,
      actionView: 'revisi-paper',
    })
  }
  const updated = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  res.json({ submission: await mapSubmission(updated) })
})

app.post('/api/submissions/:id/final', requireRole(['author', 'admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })

  const paymentCheck = await checkPresenterPaymentStatus(existing)
  if (!paymentCheck.paid) {
    return res.status(400).json({ error: paymentCheck.message })
  }

  const { finalFile, finalUrl = '', finalSubmittedAt } = req.body || {}
  const finalFileName = finalFile || `final_${req.params.id}.pdf`
  const submittedTime = finalSubmittedAt || formatNowId()

  await dbRun(
    `UPDATE submissions
    SET final_file = ?, final_url = ?, final_submitted_at = ?, status = 'Camera Ready'
    WHERE id = ?`,
    [finalFileName, finalUrl, submittedTime, req.params.id]
  )

  await addPaperActivity(
    req.params.id,
    'Author',
    'final_uploaded',
    `File Camera Ready "${finalFileName}" diterima sistem.`,
    submittedTime
  )
  await addActivity(`Camera Ready Paper ${req.params.id} diterima sistem`, true)
  const updated = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  res.json({ submission: await mapSubmission(updated) })
})

app.post('/api/submissions/:id/decision', requireRole(['admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  const { status, notes = '', revisionDeadline } = req.body || {}
  if (!status) return res.status(400).json({ error: 'Status keputusan wajib dipilih.' })

  const nextDeadline = status === 'Revision Required' && revisionDeadline ? revisionDeadline : existing.revision_deadline
  await dbRun('UPDATE submissions SET status = ?, decision_notes = ?, revision_deadline = ? WHERE id = ?', [
    status,
    notes,
    nextDeadline,
    req.params.id,
  ])

  const currentRounds = Number(
    (await dbGet('SELECT COUNT(*) AS c FROM decision_history WHERE paper_id = ?', [req.params.id]))?.c || 0
  )
  const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  await dbRun(
    'INSERT INTO decision_history (paper_id, round, date, status, notes, revision_deadline) VALUES (?, ?, ?, ?, ?, ?)',
    [
      req.params.id,
      currentRounds + 1,
      dateStr,
      status,
      notes || null,
      status === 'Revision Required' ? revisionDeadline || null : null,
    ]
  )

  const deadlineSuffix = status === 'Revision Required' && nextDeadline ? ` (Batas revisi: ${nextDeadline})` : ''
  const noteSuffix = notes ? ` — "${notes}"` : ''
  await addPaperActivity(
    req.params.id,
    'Editor / Admin',
    'decision',
    `Keputusan Putaran #${currentRounds + 1}: ${status}${deadlineSuffix}${noteSuffix}`,
    dateStr
  )
  await addNotification({
    audience: 'author',
    userEmail: existing.author_email,
    paperId: req.params.id,
    title: `Keputusan Makalah ${req.params.id}: ${status}${deadlineSuffix}`,
    message: notes || `Keputusan panitia untuk makalah "${existing.title}": ${status}${deadlineSuffix}.`,
    actionView: ['Accepted', 'Camera Ready', 'Published'].includes(status) ? 'final-paper' : 'review-detail',
  })
  await addActivity(`Keputusan ${status} dikirim ke ${existing.authors} (${req.params.id})`, true)

  const updated = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  res.json({ submission: await mapSubmission(updated) })
})

app.put('/api/submissions/:id/publication', requireRole(['admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  const { proceedings, volume, isbn, doi, pages, publishNow } = req.body || {}

  if (publishNow) {
    const paymentCheck = await checkPresenterPaymentStatus(existing)
    if (!paymentCheck.paid) {
      return res.status(400).json({ error: `Tidak dapat mempublikasikan ${existing.id}: ${paymentCheck.message}` })
    }
  }

  await dbRun(
    `UPDATE submissions
    SET pub_proceedings = ?, pub_volume = ?, pub_isbn = ?, pub_doi = ?, pub_pages = ?,
        status = CASE WHEN ? = 1 THEN 'Published' ELSE status END
    WHERE id = ?`,
    [
      proceedings ?? existing.pub_proceedings,
      volume ?? existing.pub_volume,
      isbn ?? existing.pub_isbn,
      doi ?? existing.pub_doi,
      pages ?? existing.pub_pages,
      publishNow ? 1 : 0,
      req.params.id,
    ]
  )

  if (publishNow) {
    await addPaperActivity(
      req.params.id,
      'Admin',
      'published',
      `Makalah resmi dipublikasikan ke ${proceedings || existing.pub_proceedings} (DOI: ${doi || existing.pub_doi}).`
    )
    await addActivity(`Makalah ${req.params.id} dipublikasikan ke prosiding`, true)
    await addNotification({
      audience: 'author',
      userEmail: existing.author_email,
      paperId: req.params.id,
      title: `Makalah ${req.params.id} Telah Dipublikasikan`,
      message: `Makalah "${existing.title}" resmi terbit di ${proceedings || existing.pub_proceedings} (DOI: ${doi || existing.pub_doi}).`,
      actionView: 'final-paper',
    })
  }
  const updated = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  res.json({ submission: await mapSubmission(updated) })
})

app.post('/api/submissions/publish-batch', requireRole(['admin']), async (req, res) => {
  const { paperIds = [] } = req.body || {}
  if (!Array.isArray(paperIds) || paperIds.length === 0) {
    return res.status(400).json({ error: 'Pilih minimal satu makalah untuk dipublikasikan.' })
  }
  let count = 0
  const blockedIds = []
  for (const id of paperIds) {
    const sub = await dbGet('SELECT * FROM submissions WHERE id = ?', [id])
    if (!sub) continue
    const paymentCheck = await checkPresenterPaymentStatus(sub)
    if (!paymentCheck.paid) {
      blockedIds.push(id)
      continue
    }
    const info = await dbRun("UPDATE submissions SET status = 'Published' WHERE id = ? AND status = 'Camera Ready'", [id])
    if (info.affectedRows > 0) {
      count += info.affectedRows
      await addPaperActivity(id, 'Admin', 'published', 'Makalah dipublikasikan ke prosiding (batch publish).')
    }
  }
  if (count === 0 && blockedIds.length > 0) {
    return res.status(400).json({
      error: `Makalah ${blockedIds.join(', ')} belum dapat dipublikasikan karena presenter belum melunasi biaya registrasi seminar (Terdaftar / Lunas).`,
    })
  }
  if (count > 0) await addActivity(`${count} makalah dipublikasikan ke prosiding`, true)
  res.json({ ok: true, publishedCount: count, blockedIds })
})

app.post('/api/submissions/:id/return-final', requireRole(['admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  const { reason = 'Format file final belum sesuai.' } = req.body || {}
  await dbRun("UPDATE submissions SET status = 'Accepted', final_returned_reason = ? WHERE id = ?", [reason, req.params.id])
  await addPaperActivity(
    req.params.id,
    'Admin',
    'final_returned',
    `File final dikembalikan ke Author. Alasan: "${reason}".`
  )
  await addNotification({
    audience: 'author',
    userEmail: existing.author_email,
    paperId: req.params.id,
    title: `File Final ${req.params.id} Dikembalikan`,
    message: `Panitia mengembalikan file final makalah "${existing.title}". Alasan: ${reason}`,
    actionView: 'final-paper',
  })
  await addActivity(`File final ${req.params.id} dikembalikan ke author`, false)
  const updated = await dbGet('SELECT * FROM submissions WHERE id = ?', [req.params.id])
  res.json({ submission: await mapSubmission(updated) })
})

// ─────────────────────────────────────────
// REVIEWERS & ASSIGNMENTS
// ─────────────────────────────────────────
app.post('/api/reviewers', requireRole(['admin']), async (req, res) => {
  const { name, email, institution, expertise } = req.body || {}
  if (!name || !email || !institution || !expertise) {
    return res.status(400).json({ error: 'Seluruh field reviewer wajib diisi.' })
  }
  const cleanEmail = String(email).trim().toLowerCase()
  if (await dbGet('SELECT id FROM reviewers WHERE LOWER(email) = ?', [cleanEmail])) {
    return res.status(409).json({ error: 'Email reviewer sudah terdaftar.' })
  }
  const id = await nextPrefixedId('reviewers', 'RV-', 100, 3)
  await dbRun('INSERT INTO reviewers (id, name, email, institution, expertise, status) VALUES (?, ?, ?, ?, ?, ?)', [
    id,
    name.trim(),
    cleanEmail,
    institution.trim(),
    expertise.trim(),
    'Aktif',
  ])
  if (!(await dbGet('SELECT id FROM users WHERE LOWER(email) = ?', [cleanEmail]))) {
    await dbRun('INSERT INTO users (name, email, institution, password_hash, role) VALUES (?, ?, ?, ?, ?)', [
      name.trim(),
      cleanEmail,
      institution.trim(),
      hashPassword('password123'),
      'reviewer',
    ])
  }
  await addActivity(`Reviewer baru ditambahkan: ${name.trim()}`, false)
  res.status(201).json({
    reviewer: {
      id,
      name: name.trim(),
      email: cleanEmail,
      institution: institution.trim(),
      expertise: expertise.trim(),
      paperCount: 0,
      status: 'Aktif',
    },
  })
})

app.put('/api/reviewers/:id', requireRole(['admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM reviewers WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Reviewer tidak ditemukan.' })
  const { name, email, institution, expertise, status } = req.body || {}
  const nextName = name ?? existing.name
  const nextEmail = email ? String(email).trim().toLowerCase() : existing.email
  const nextInst = institution ?? existing.institution
  await dbRun('UPDATE reviewers SET name = ?, email = ?, institution = ?, expertise = ?, status = ? WHERE id = ?', [
    nextName,
    nextEmail,
    nextInst,
    expertise ?? existing.expertise,
    status ?? existing.status,
    req.params.id,
  ])
  await dbRun("UPDATE users SET name = ?, email = ?, institution = ? WHERE role = 'reviewer' AND LOWER(email) = ?", [
    nextName,
    nextEmail,
    nextInst,
    String(existing.email).toLowerCase(),
  ])
  await dbRun('UPDATE review_assignments SET reviewer_name = ? WHERE reviewer_id = ? OR LOWER(reviewer_name) = LOWER(?)', [
    nextName,
    req.params.id,
    existing.name,
  ])
  res.json({ ok: true })
})

app.patch('/api/reviewers/:id/toggle', requireRole(['admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM reviewers WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Reviewer tidak ditemukan.' })
  const nextStatus = existing.status === 'Aktif' ? 'Nonaktif' : 'Aktif'
  await dbRun('UPDATE reviewers SET status = ? WHERE id = ?', [nextStatus, req.params.id])
  res.json({ ok: true, status: nextStatus })
})

app.post('/api/assignments', requireRole(['admin']), async (req, res) => {
  const { paperId, reviewerId, deadline = '5 Nov' } = req.body || {}
  const sub = await dbGet('SELECT * FROM submissions WHERE id = ?', [paperId])
  const rev = await dbGet('SELECT * FROM reviewers WHERE id = ?', [reviewerId])
  if (!sub || !rev) return res.status(404).json({ error: 'Makalah atau reviewer tidak ditemukan.' })

  const exists = await dbGet(
    'SELECT id FROM review_assignments WHERE paper_id = ? AND (reviewer_id = ? OR LOWER(reviewer_name) = LOWER(?))',
    [paperId, rev.id, rev.name]
  )
  let assignmentId = exists?.id || 0
  if (exists) {
    await dbRun("UPDATE review_assignments SET deadline = ?, response_status = 'pending', decline_reason = '' WHERE id = ?", [
      deadline,
      exists.id,
    ])
  } else {
    const ins = await dbRun(
      "INSERT INTO review_assignments (paper_id, reviewer_id, reviewer_name, assigned_date, deadline, status, response_status, decline_reason) VALUES (?, ?, ?, ?, ?, ?, 'pending', '')",
      [paperId, rev.id, rev.name, 'Hari ini', deadline, 'Dalam proses']
    )
    assignmentId = Number(ins.insertId || 0)
  }

  if (sub.status === 'Submitted') {
    await dbRun("UPDATE submissions SET status = 'Under Review' WHERE id = ?", [paperId])
  }
  await addPaperActivity(paperId, 'Admin', 'assigned', `Manuskrip ditugaskan ke ${rev.name} (Deadline: ${deadline}).`)
  await addNotification({
    audience: 'reviewer',
    userEmail: rev.email,
    paperId,
    title: `Makalah ${paperId} ditugaskan kepada Anda (Deadline: ${deadline})`,
    actionView: 'review-paper',
  })
  await addActivity(`${rev.name} ditugaskan ke ${paperId}`, false)
  res.status(201).json({
    ok: true,
    assignment: {
      id: assignmentId,
      paperId,
      reviewer: rev.name,
      assignedDate: 'Hari ini',
      deadline,
      status: 'Dalam proses',
      responseStatus: 'pending',
      declineReason: '',
    },
  })
})

app.delete('/api/assignments/:id', requireRole(['admin']), async (req, res) => {
  const assignId = Number(req.params.id)
  let row = Number.isFinite(assignId) && assignId > 0
    ? await dbGet('SELECT * FROM review_assignments WHERE id = ?', [assignId])
    : null

  if (!row && req.query?.paperId && req.query?.reviewerName) {
    row = await dbGet(
      'SELECT * FROM review_assignments WHERE paper_id = ? AND LOWER(reviewer_name) = LOWER(?)',
      [String(req.query.paperId), String(req.query.reviewerName)]
    )
  }
  if (!row) return res.status(404).json({ error: 'Penugasan reviewer tidak ditemukan.' })

  await dbRun('DELETE FROM review_assignments WHERE id = ?', [row.id])

  const remRow = await dbGet('SELECT COUNT(*) AS c FROM review_assignments WHERE paper_id = ?', [row.paper_id])
  let nextSubStatus = null
  if (Number(remRow?.c || 0) === 0) {
    const sub = await dbGet('SELECT status FROM submissions WHERE id = ?', [row.paper_id])
    if (sub && sub.status === 'Under Review') {
      await dbRun("UPDATE submissions SET status = 'Submitted' WHERE id = ?", [row.paper_id])
      nextSubStatus = 'Submitted'
    }
  }

  await addPaperActivity(
    row.paper_id,
    'Admin',
    'unassigned',
    `Penugasan reviewer ${row.reviewer_name} dihapus dari makalah ${row.paper_id}.`
  )
  await addActivity(`Penugasan ${row.reviewer_name} pada ${row.paper_id} dihapus`, false)
  res.json({ ok: true, id: row.id, paperId: row.paper_id, submissionStatus: nextSubStatus })
})

app.post('/api/assignments/:id/respond', requireRole(['reviewer', 'admin']), async (req, res) => {
  const assignId = Number(req.params.id)
  const row = await dbGet('SELECT * FROM review_assignments WHERE id = ?', [assignId])
  if (!row) return res.status(404).json({ error: 'Penugasan review tidak ditemukan.' })

  const { decision, reason = '' } = req.body || {}
  if (!['accepted', 'declined'].includes(decision)) {
    return res.status(400).json({ error: 'Keputusan konfirmasi penugasan tidak valid.' })
  }
  const cleanReason = String(reason || '').trim()
  if (decision === 'declined' && !cleanReason) {
    return res.status(400).json({ error: 'Harap isi alasan penolakan atau Conflict of Interest (COI).' })
  }

  await dbRun('UPDATE review_assignments SET response_status = ?, decline_reason = ? WHERE id = ?', [
    decision,
    decision === 'declined' ? cleanReason : '',
    assignId,
  ])

  if (decision === 'accepted') {
    await addPaperActivity(
      row.paper_id,
      row.reviewer_name,
      'assignment_accepted',
      `${row.reviewer_name} menyetujui penugasan review untuk makalah ${row.paper_id}.`
    )
    await addActivity(`${row.reviewer_name} menerima penugasan review ${row.paper_id}`, true)
  } else {
    await addPaperActivity(
      row.paper_id,
      row.reviewer_name,
      'assignment_declined',
      `${row.reviewer_name} menolak penugasan review (${cleanReason}).`
    )
    await addActivity(`${row.reviewer_name} menolak penugasan ${row.paper_id}: ${cleanReason}`, false)
  }

  res.json({
    ok: true,
    id: assignId,
    responseStatus: decision,
    declineReason: decision === 'declined' ? cleanReason : '',
  })
})

app.post('/api/monitoring/remind', requireRole(['admin']), async (req, res) => {
  const { reviewerName = 'all', status = 'all', paperId = '', note = '' } = req.body || {}
  const cleanNote = String(note || '').trim()

  const rows = await dbAll(
    `SELECT ra.paper_id AS paperId, ra.reviewer_id AS reviewerId, ra.reviewer_name AS reviewerName, ra.deadline, ra.status,
            s.title AS paperTitle, COALESCE(r.email, '') AS reviewerEmail
     FROM review_assignments ra
     JOIN submissions s ON s.id = ra.paper_id
     LEFT JOIN reviewers r ON (r.id = ra.reviewer_id OR LOWER(r.name) = LOWER(ra.reviewer_name))
     WHERE ra.status != 'Selesai'
     ORDER BY ra.id DESC`
  )

  const targets = rows.filter((row) => {
    if (paperId && row.paperId !== paperId) return false
    if (reviewerName && reviewerName !== 'all' && row.reviewerName !== reviewerName) return false
    if (status && status !== 'all' && row.status !== status) return false
    return true
  })

  if (targets.length === 0) {
    return res.status(400).json({ error: 'Tidak ada tugas review aktif yang menunggu penilaian untuk diingatkan.' })
  }

  const recipientNames = new Set()
  const paperIds = new Set()
  const groupedByReviewer = new Map()

  for (const t of targets) {
    recipientNames.add(t.reviewerName)
    paperIds.add(t.paperId)
    await addNotification({
      audience: 'reviewer',
      userEmail: t.reviewerEmail || '',
      paperId: t.paperId,
      title: `Pengingat Review ${t.paperId} (Tenggat: ${t.deadline})`,
      message:
        cleanNote ||
        `Sekretariat / Admin mengingatkan Anda untuk menyelesaikan evaluasi makalah "${t.paperTitle}" sebelum ${t.deadline}.`,
      actionView: 'review-paper',
    })
    await addPaperActivity(
      t.paperId,
      'Admin',
      'reminder_sent',
      `Pengingat review dikirim ke ${t.reviewerName} (Tenggat: ${t.deadline})${cleanNote ? ` — "${cleanNote}"` : ''}.`
    )

    const groupKey = `${t.reviewerEmail || ''}|${t.reviewerName}`.toLowerCase()
    if (!groupedByReviewer.has(groupKey)) {
      groupedByReviewer.set(groupKey, {
        reviewerName: t.reviewerName,
        reviewerEmail: t.reviewerEmail || '',
        tasks: [],
      })
    }
    groupedByReviewer.get(groupKey).tasks.push(t)
  }

  const smtp = await getSmtpConfig()
  const emailedRecipients = []
  const emailErrors = []
  const skippedNoEmail = []

  for (const grp of groupedByReviewer.values()) {
    if (!grp.reviewerEmail) {
      skippedNoEmail.push(grp.reviewerName)
      continue
    }
    if (!smtp.configured) continue
    try {
      await sendReviewerReminderEmail({
        to: grp.reviewerEmail,
        reviewerName: grp.reviewerName,
        tasks: grp.tasks,
        customNote: cleanNote,
      })
      emailedRecipients.push(`${grp.reviewerName} <${grp.reviewerEmail}>`)
    } catch (err) {
      emailErrors.push({
        reviewer: grp.reviewerName,
        email: grp.reviewerEmail,
        error: err?.message || 'Gagal kirim email',
      })
    }
  }

  const uniqueRecipients = Array.from(recipientNames)
  const emailTag =
    emailedRecipients.length > 0 ? ` & email (${emailedRecipients.length} reviewer)` : ''
  await addActivity(
    `Pengingat review dikirim ke ${uniqueRecipients.join(', ')} (${targets.length} tugas${emailTag})`,
    true
  )

  res.json({
    ok: true,
    sentCount: targets.length,
    recipients: uniqueRecipients,
    paperIds: Array.from(paperIds),
    emailStatus: {
      configured: smtp.configured,
      sentCount: emailedRecipients.length,
      emailedRecipients,
      emailErrors,
      skippedNoEmail,
    },
  })
})

app.post('/api/reviews/:paperId', requireRole(['reviewer', 'admin']), async (req, res) => {
  const { paperId } = req.params
  const { reviewerName = 'Dr. Budi Santoso', originalitas, metodologi, kejelasan, komentar = '', rekomendasi = '', isFinal = false } =
    req.body || {}

  const sub = await dbGet('SELECT * FROM submissions WHERE id = ?', [paperId])
  if (!sub) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })

  const statusVal = isFinal ? 'Selesai' : 'Dalam proses'
  const submittedAt = isFinal ? formatNowId() : null

  const revRow = await dbGet('SELECT id, name FROM reviewers WHERE LOWER(email) = ?', [
    String(req.authUser.email).toLowerCase(),
  ])
  const effectiveReviewerName = revRow?.name || reviewerName
  const existing = revRow
    ? await dbGet(
        'SELECT * FROM review_assignments WHERE paper_id = ? AND (reviewer_id = ? OR LOWER(reviewer_name) = LOWER(?))',
        [paperId, revRow.id, effectiveReviewerName]
      )
    : await dbGet('SELECT * FROM review_assignments WHERE paper_id = ? AND LOWER(reviewer_name) = LOWER(?)', [
        paperId,
        effectiveReviewerName,
      ])

  if (existing) {
    await dbRun(
      `UPDATE review_assignments
      SET status = ?, score_orig = ?, score_metod = ?, score_kej = ?, recommendation = ?, comment = ?, submitted_at = COALESCE(?, submitted_at)
      WHERE id = ?`,
      [
        statusVal,
        originalitas ? Number(originalitas) : existing.score_orig,
        metodologi ? Number(metodologi) : existing.score_metod,
        kejelasan ? Number(kejelasan) : existing.score_kej,
        rekomendasi || existing.recommendation,
        komentar,
        submittedAt,
        existing.id,
      ]
    )
  } else {
    const rev = await dbGet('SELECT id FROM reviewers WHERE name = ?', [reviewerName])
    await dbRun(
      `INSERT INTO review_assignments (
        paper_id, reviewer_id, reviewer_name, assigned_date, deadline, status,
        score_orig, score_metod, score_kej, recommendation, comment, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        paperId,
        rev?.id || 'RV-012',
        reviewerName,
        'Hari ini',
        '28 Okt 2026',
        statusVal,
        originalitas ? Number(originalitas) : null,
        metodologi ? Number(metodologi) : null,
        kejelasan ? Number(kejelasan) : null,
        rekomendasi || null,
        komentar,
        submittedAt,
      ]
    )
  }

  if (isFinal) {
    const avg =
      originalitas && metodologi && kejelasan
        ? ((Number(originalitas) + Number(metodologi) + Number(kejelasan)) / 3).toFixed(1)
        : '-'
    await addPaperActivity(
      paperId,
      reviewerName,
      'review_submitted',
      `Penilaian final review dikirim — Rekomendasi: ${rekomendasi || '-'}, Skor rata-rata: ${avg} / 5.`
    )
    await addActivity(`Review ${paperId} diselesaikan oleh ${reviewerName} (${rekomendasi})`, true)
  } else {
    await addPaperActivity(
      paperId,
      reviewerName,
      'review_draft',
      `Draft penilaian disimpan${rekomendasi ? ` (Rekomendasi sementara: ${rekomendasi})` : ''}.`
    )
  }
  res.json({ ok: true, status: isFinal ? 'Completed' : 'In Review' })
})

app.post('/api/reviews/:paperId/revision-evaluation', requireRole(['reviewer', 'admin']), async (req, res) => {
  const { paperId } = req.params
  const { reviewerName = 'Reviewer', decision = 'accept', notes = '' } = req.body || {}
  const sub = await dbGet('SELECT * FROM submissions WHERE id = ?', [paperId])
  if (!sub) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })

  const cleanNotes = String(notes || '').trim()
  const noteSuffix = cleanNotes ? ` — Catatan: "${cleanNotes}"` : ''

  if (decision === 'accept') {
    const revRow = await dbGet('SELECT id, name FROM reviewers WHERE LOWER(email) = ?', [
      String(req.authUser.email).toLowerCase(),
    ])
    const existingAssign = revRow
      ? await dbGet(
          'SELECT * FROM review_assignments WHERE paper_id = ? AND (reviewer_id = ? OR LOWER(reviewer_name) = LOWER(?))',
          [paperId, revRow.id, revRow.name]
        )
      : await dbGet('SELECT * FROM review_assignments WHERE paper_id = ? AND LOWER(reviewer_name) = LOWER(?)', [
          paperId,
          reviewerName,
        ])
    if (existingAssign) {
      await dbRun(
        "UPDATE review_assignments SET status = 'Selesai', recommendation = 'Accept', comment = CASE WHEN ? != '' THEN ? ELSE comment END, submitted_at = ? WHERE id = ?",
        [cleanNotes, cleanNotes, formatNowId(), existingAssign.id]
      )
    }

    await addPaperActivity(
      paperId,
      reviewerName,
      'revision_accepted',
      `Revisi disetujui oleh Reviewer (Rekomendasi: Accept)${noteSuffix}.`
    )
    await addActivity(`Reviewer ${reviewerName} menyetujui revisi makalah ${paperId}`, true)
    await addNotification({
      audience: 'author',
      userEmail: sub.author_email,
      paperId,
      title: `Revisi Makalah ${paperId} Disetujui Reviewer`,
      message: cleanNotes || `Reviewer ${reviewerName} telah memeriksa dan menyetujui revisi makalah "${sub.title}".`,
      actionView: 'review-detail',
    })
    return res.json({ ok: true, decision: 'accept', submissionStatus: sub.status })
  }

  await dbRun("UPDATE submissions SET status = 'Revision Required', decision_notes = ? WHERE id = ?", [
    cleanNotes || sub.decision_notes || 'Reviewer meminta perbaikan lanjutan.',
    paperId,
  ])
  await addPaperActivity(
    paperId,
    reviewerName,
    'revision_requested_again',
    `Reviewer meminta revisi lanjutan dari Author${noteSuffix}.`
  )
  await addActivity(`Reviewer ${reviewerName} meminta revisi lanjutan untuk ${paperId}`, false)
  await addNotification({
    audience: 'author',
    userEmail: sub.author_email,
    paperId,
    title: `Revisi Lanjutan Diminta (${paperId})`,
    message: cleanNotes || `Reviewer ${reviewerName} meminta perbaikan lanjutan pada makalah "${sub.title}".`,
    actionView: 'review-detail',
  })
  return res.json({ ok: true, decision: 'request_more', submissionStatus: 'Revision Required' })
})

// ─────────────────────────────────────────
// SESSIONS SCHEDULE
// ─────────────────────────────────────────
async function validateSessionPaperIds(paperIds) {
  if (!Array.isArray(paperIds)) return null
  for (const pid of paperIds) {
    const sub = await dbGet('SELECT id, title, status, final_file FROM submissions WHERE id = ?', [pid])
    if (!sub) {
      return `Makalah ${pid} tidak ditemukan.`
    }
    const hasFinalPaper = Boolean(sub.final_file && String(sub.final_file).trim())
    const isFinalStatus = sub.status === 'Camera Ready' || sub.status === 'Published'
    if (!hasFinalPaper || !isFinalStatus) {
      return `Makalah ${sub.id} ("${sub.title}") belum mengirimkan final paper sehingga tidak dapat dimasukkan ke jadwal sesi presentasi.`
    }
  }
  return null
}

app.post('/api/sessions', requireRole(['admin']), async (req, res) => {
  const { conferenceId, conference, name, time, location, chair = '', paperIds = [] } = req.body || {}
  if (!name) return res.status(400).json({ error: 'Nama sesi wajib diisi.' })
  const validationErr = await validateSessionPaperIds(paperIds)
  if (validationErr) return res.status(400).json({ error: validationErr })
  const id = await nextPrefixedId('sessions', 'S-', 0, 2)
  await dbRun(
    'INSERT INTO sessions (id, conference_id, conference, name, time, location, chair, paper_ids_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [
      id,
      conferenceId || 'icti2026',
      conference || 'ICTI 2026',
      name,
      time || '14 Nov • 09:00',
      location || 'Ruang A',
      chair,
      JSON.stringify(paperIds),
    ]
  )
  await addActivity(`Sesi presentasi baru ditambahkan: ${name}`, false)
  const created = await dbGet('SELECT * FROM sessions WHERE id = ?', [id])
  res.status(201).json({ session: await mapSession(created) })
})

app.put('/api/sessions/:id', requireRole(['admin']), async (req, res) => {
  const existing = await dbGet('SELECT * FROM sessions WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ error: 'Sesi tidak ditemukan.' })
  const { conferenceId, conference, name, time, location, chair, paperIds } = req.body || {}
  if (paperIds !== undefined) {
    const validationErr = await validateSessionPaperIds(paperIds)
    if (validationErr) return res.status(400).json({ error: validationErr })
  }
  await dbRun(
    'UPDATE sessions SET conference_id = ?, conference = ?, name = ?, time = ?, location = ?, chair = ?, paper_ids_json = ? WHERE id = ?',
    [
      conferenceId ?? existing.conference_id,
      conference ?? existing.conference,
      name ?? existing.name,
      time ?? existing.time,
      location ?? existing.location,
      chair ?? existing.chair,
      JSON.stringify(paperIds ?? safeJson(existing.paper_ids_json, [])),
      req.params.id,
    ]
  )
  const updated = await dbGet('SELECT * FROM sessions WHERE id = ?', [req.params.id])
  res.json({ session: await mapSession(updated) })
})

app.delete('/api/sessions/:id', requireRole(['admin']), async (req, res) => {
  const info = await dbRun('DELETE FROM sessions WHERE id = ?', [req.params.id])
  if (info.affectedRows === 0) return res.status(404).json({ error: 'Sesi tidak ditemukan.' })
  res.json({ ok: true })
})

// ─────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────
app.patch('/api/notifications/read-all', requireRole(['author', 'reviewer', 'admin']), async (req, res) => {
  const { audience = 'author', userEmail = '' } = req.body || {}
  if (userEmail) {
    await dbRun(
      "UPDATE notifications SET `read` = 1 WHERE audience = ? AND (user_email = '' OR LOWER(user_email) = ?)",
      [audience, String(userEmail).toLowerCase()]
    )
  } else {
    await dbRun('UPDATE notifications SET `read` = 1 WHERE audience = ?', [audience])
  }
  res.json({ ok: true })
})

// Serve built frontend (dist/) for single-server production hosting
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR))
  app.get('/admin', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'admin.html'))
  })
  app.get('/reviewer', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'reviewer.html'))
  })
}

// Return JSON 404 for unknown API paths so static hosting doesn't mask them
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint API tidak ditemukan.' })
})

// Global multer / server error handler
app.use((err, _req, res, _next) => {
  const status = err?.status || (err?.name === 'MulterError' ? 400 : err?.code?.startsWith?.('ER_') ? 500 : 400)
  res.status(status).json({ error: err?.message || 'Terjadi kesalahan pada server.' })
})

async function startServer() {
  try {
    await initDatabase()
    await seedIfEmpty()
    await ensureReviewerUsersSync()
    await backfillPaperActivities()
    AUTH_SECRET = await getAuthSecret()

    app.listen(PORT, () => {
      console.log(
        `PubDesk Backend API & MySQL (${MYSQL_CONFIG.host}:${MYSQL_CONFIG.port}/${MYSQL_CONFIG.database}) running at http://localhost:${PORT}`
      )
    })
  } catch (err) {
    console.error('[PubDesk] Gagal menginisialisasi database MySQL:', err?.message || err)
    if (err?.code === 'ECONNREFUSED') {
      console.error(
        `[PubDesk] Pastikan server MySQL (XAMPP / Laragon / MySQL Service) sudah berjalan di ${MYSQL_CONFIG.host}:${MYSQL_CONFIG.port} dan konfigurasi file .env sudah sesuai.`
      )
    }
    process.exit(1)
  }
}

startServer()
