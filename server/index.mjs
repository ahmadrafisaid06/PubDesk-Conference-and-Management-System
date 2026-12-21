import express from 'express'
import cors from 'cors'
import multer from 'multer'
import fs from 'node:fs'
import path from 'node:path'
import { db, UPLOADS_DIR, hashPassword, verifyPassword, createMinimalPdfBuffer } from './db.mjs'
import { seedIfEmpty } from './seed.mjs'

seedIfEmpty()

const app = express()
const PORT = Number(process.env.PORT) || 3001

app.use(cors())
app.use(express.json({ limit: '5mb' }))
app.use('/uploads', express.static(UPLOADS_DIR))

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const cleanBase = path.basename(file.originalname, path.extname(file.originalname)).replace(/[^a-zA-Z0-9_-]/g, '_')
    const unique = `${Date.now()}_${cleanBase}.pdf`
    cb(null, unique)
  },
})

const uploadPdf = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isPdf = file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')
    if (!isPdf) return cb(new Error('Format file tidak valid. Hanya dokumen PDF (.pdf) yang diperbolehkan.'))
    cb(null, true)
  },
})

const imageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const rawExt = path.extname(file.originalname).toLowerCase()
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
    const ext = allowedExts.includes(rawExt) ? rawExt : '.png'
    const cleanBase = path.basename(file.originalname, rawExt).replace(/[^a-zA-Z0-9_-]/g, '_') || 'seminar'
    cb(null, `${Date.now()}_${cleanBase}${ext}`)
  },
})

const uploadImage = multer({
  storage: imageStorage,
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

function safeJson(str, fallback) {
  try {
    return str ? JSON.parse(str) : fallback
  } catch {
    return fallback
  }
}

function addActivity(text, isGreen = false) {
  db.prepare('INSERT INTO activities (id, text, time, is_green) VALUES (?, ?, ?, ?)').run(
    String(Date.now()) + '-' + Math.random().toString(36).slice(2, 6),
    text,
    'Baru saja',
    isGreen ? 1 : 0
  )
}

function addNotification({ audience, userEmail = '', title, message = '', actionView = '' }) {
  db.prepare(
    'INSERT INTO notifications (id, audience, user_email, title, message, time, read, action_view) VALUES (?, ?, ?, ?, ?, ?, 0, ?)'
  ).run('n-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), audience, userEmail, title, message, 'Baru saja', actionView)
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
  }
}

function mapSubmission(row) {
  const history = db
    .prepare('SELECT round, date, status, notes, revision_deadline AS revisionDeadline FROM decision_history WHERE paper_id = ? ORDER BY round ASC, id ASC')
    .all(row.id)
  const assignments = db
    .prepare('SELECT reviewer_name AS reviewer, status, score_orig AS scoreOrig, score_metod AS scoreMetod, score_kej AS scoreKej, recommendation, comment FROM review_assignments WHERE paper_id = ?')
    .all(row.id)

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

function mapSession(row) {
  const paperIds = safeJson(row.paper_ids_json, [])
  const assignedPapers = paperIds
    .map((pid) => db.prepare('SELECT id, title FROM submissions WHERE id = ?').get(pid))
    .filter(Boolean)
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

function mapRegistration(row) {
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
  }
}

// ─────────────────────────────────────────
// HEALTH
// ─────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  const counts = {
    users: db.prepare('SELECT COUNT(*) AS c FROM users').get().c,
    conferences: db.prepare('SELECT COUNT(*) AS c FROM conferences').get().c,
    submissions: db.prepare('SELECT COUNT(*) AS c FROM submissions').get().c,
    registrations: db.prepare('SELECT COUNT(*) AS c FROM registrations').get().c,
    sessions: db.prepare('SELECT COUNT(*) AS c FROM sessions').get().c,
  }
  res.json({ ok: true, database: 'sqlite', counts })
})

// ─────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────
app.post('/api/auth/login', (req, res) => {
  const { email = '', password = '', role } = req.body || {}
  const cleanEmail = String(email).trim().toLowerCase()
  if (!cleanEmail || !password) {
    return res.status(400).json({ error: 'Email dan kata sandi wajib diisi.' })
  }
  const user = db.prepare('SELECT * FROM users WHERE lower(email) = ?').get(cleanEmail)
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Email atau kata sandi tidak sesuai.' })
  }
  if (role && user.role !== role) {
    return res.status(403).json({ error: `Akun ini terdaftar sebagai ${user.role}, bukan ${role}.` })
  }
  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      institution: user.institution,
      role: user.role,
    },
  })
})

app.post('/api/auth/register', (req, res) => {
  const { name = '', email = '', institution = '', password = '' } = req.body || {}
  const cleanName = String(name).trim()
  const cleanEmail = String(email).trim().toLowerCase()
  const cleanInst = String(institution).trim()

  if (!cleanName || !cleanEmail || !cleanInst || !password) {
    return res.status(400).json({ error: 'Seluruh field registrasi (nama, email, institusi, kata sandi) wajib diisi.' })
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Kata sandi minimal terdiri dari 6 karakter.' })
  }
  const existing = db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(cleanEmail)
  if (existing) {
    return res.status(409).json({ error: 'Email sudah digunakan oleh akun lain.' })
  }

  const info = db
    .prepare('INSERT INTO users (name, email, institution, password_hash, role) VALUES (?, ?, ?, ?, ?)')
    .run(cleanName, cleanEmail, cleanInst, hashPassword(password), 'author')

  addActivity(`Akun author baru terdaftar: ${cleanName}`, true)

  res.status(201).json({
    user: {
      id: Number(info.lastInsertRowid),
      name: cleanName,
      email: cleanEmail,
      institution: cleanInst,
      role: 'author',
    },
  })
})

app.put('/api/auth/admin-profile', (req, res) => {
  const { currentEmail, name, email, newPassword } = req.body || {}
  const user = db.prepare("SELECT * FROM users WHERE role = 'admin' AND lower(email) = ?").get(String(currentEmail || 'admin@pubdesk.org').toLowerCase())
    || db.prepare("SELECT * FROM users WHERE role = 'admin' LIMIT 1").get()
  if (!user) return res.status(404).json({ error: 'Akun admin tidak ditemukan.' })

  const nextName = String(name || user.name).trim()
  const nextEmail = String(email || user.email).trim().toLowerCase()
  const nextHash = newPassword ? hashPassword(newPassword) : user.password_hash

  db.prepare('UPDATE users SET name = ?, email = ?, password_hash = ? WHERE id = ?').run(nextName, nextEmail, nextHash, user.id)
  res.json({ user: { name: nextName, email: nextEmail, role: 'admin' } })
})

// ─────────────────────────────────────────
// BOOTSTRAP ENDPOINTS
// ─────────────────────────────────────────
app.get('/api/public/bootstrap', (_req, res) => {
  const conferences = db.prepare('SELECT * FROM conferences').all().map(mapConference)
  const sessions = db.prepare('SELECT * FROM sessions').all().map(mapSession)
  const published = db
    .prepare("SELECT * FROM submissions WHERE status = 'Published'")
    .all()
    .map((s) => ({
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

app.get('/api/author/bootstrap', (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase()
  const allSubs = db.prepare('SELECT * FROM submissions ORDER BY rowid DESC').all().map(mapSubmission)
  const submissions = email ? allSubs.filter((s) => !s.authorEmail || s.authorEmail.toLowerCase() === email) : allSubs

  const allRegs = db.prepare('SELECT * FROM registrations ORDER BY rowid DESC').all().map(mapRegistration)
  const registrations = email ? allRegs.filter((r) => r.userEmail.toLowerCase() === email) : allRegs

  const notifs = db
    .prepare("SELECT id, user_email AS userEmail, title, message, time, read, action_view AS actionView FROM notifications WHERE audience = 'author' ORDER BY rowid DESC")
    .all()
    .filter((n) => !email || !n.userEmail || n.userEmail.toLowerCase() === email)
    .map((n) => ({ ...n, read: Boolean(n.read) }))

  res.json({ submissions, registrations, notifications: notifs })
})

app.get('/api/admin/bootstrap', (_req, res) => {
  const conferences = db.prepare('SELECT * FROM conferences').all().map(mapConference)
  const registrations = db.prepare('SELECT * FROM registrations ORDER BY rowid DESC').all().map(mapRegistration)
  const submissions = db.prepare('SELECT * FROM submissions ORDER BY rowid DESC').all().map(mapSubmission)
  const reviewers = db.prepare('SELECT * FROM reviewers').all().map((r) => {
    const cnt = db.prepare('SELECT COUNT(*) AS c FROM review_assignments WHERE reviewer_name = ?').get(r.name).c
    return {
      id: r.id,
      name: r.name,
      email: r.email,
      institution: r.institution,
      expertise: r.expertise,
      paperCount: cnt,
      status: r.status,
    }
  })
  const monitoring = db
    .prepare(
      `SELECT id, paper_id AS paperId, reviewer_name AS reviewer, assigned_date AS assignedDate,
              deadline, status, score_orig AS scoreOrig, score_metod AS scoreMetod, score_kej AS scoreKej,
              recommendation, comment
       FROM review_assignments ORDER BY id DESC`
    )
    .all()
  const sessions = db.prepare('SELECT * FROM sessions').all().map(mapSession)
  const activities = db
    .prepare('SELECT id, text, time, is_green AS isGreen FROM activities ORDER BY rowid DESC LIMIT 20')
    .all()
    .map((a) => ({ ...a, isGreen: Boolean(a.isGreen) }))

  res.json({ conferences, registrations, submissions, reviewers, monitoring, sessions, activities })
})

app.get('/api/reviewer/bootstrap', (req, res) => {
  const email = String(req.query.email || 'budi.santoso@univ.ac.id').trim().toLowerCase()
  const reviewer = db.prepare('SELECT * FROM reviewers WHERE lower(email) = ?').get(email)
    || db.prepare('SELECT * FROM reviewers LIMIT 1').get()

  const rows = reviewer
    ? db
        .prepare(
          `SELECT ra.*, s.title, s.category, s.abstract, s.keywords, s.manuscript_file, s.manuscript_url,
                  s.revision_file, s.revision_url, s.final_file, s.final_url, s.status AS submission_status
           FROM review_assignments ra
           JOIN submissions s ON s.id = ra.paper_id
           WHERE ra.reviewer_name = ?
           ORDER BY ra.id DESC`
        )
        .all(reviewer.name)
    : []

  const assignedPapers = rows.map((r) => {
    let revStatus = 'Belum direview'
    let badgeClass = 'rev-badge-gray'
    if (r.status === 'Selesai') {
      revStatus = 'Completed'
      badgeClass = 'rev-badge-green'
    } else if (r.status === 'Dalam proses' || r.status === 'Terlambat') {
      revStatus = 'In Review'
      badgeClass = 'rev-badge-yellow'
    }
    return {
      id: r.paper_id,
      title: r.title,
      shortTitle: r.title.length > 26 ? r.title.slice(0, 23) + '...' : r.title,
      track: r.category,
      assignedDate: r.assigned_date,
      deadline: r.deadline,
      status: revStatus,
      badgeClass,
      abstract: r.abstract,
      keywords: r.keywords || r.category,
      fileName: r.manuscript_file || `manuscript_${r.paper_id}.pdf`,
      fileUrl: r.manuscript_url || '',
      revisionFile: r.revision_file || undefined,
      revisionUrl: r.revision_url || undefined,
      finalFile: r.final_file || undefined,
      finalUrl: r.final_url || undefined,
      fileSize: 'PDF Document',
      originalitas: r.score_orig ? String(r.score_orig) : undefined,
      metodologi: r.score_metod ? String(r.score_metod) : undefined,
      kejelasan: r.score_kej ? String(r.score_kej) : undefined,
      komentar: r.comment || undefined,
      rekomendasi: r.recommendation || undefined,
      submittedAt: r.submitted_at || undefined,
    }
  })

  const notifications = db
    .prepare("SELECT id, title, time, action_view AS actionView FROM notifications WHERE audience = 'reviewer' ORDER BY rowid DESC")
    .all()

  res.json({ reviewer, assignedPapers, notifications })
})

// ─────────────────────────────────────────
// FILE UPLOAD (REAL PDF)
// ─────────────────────────────────────────
app.post('/api/uploads/pdf', uploadPdf.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Harap pilih file PDF yang valid.' })
  }
  res.json({
    filename: req.file.originalname,
    storedName: req.file.filename,
    url: `/uploads/${encodeURIComponent(req.file.filename)}`,
    size: req.file.size,
  })
})

app.post('/api/uploads/image', uploadImage.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Harap pilih file gambar yang valid (JPG, PNG, WEBP, GIF).' })
  }
  res.json({
    filename: req.file.originalname,
    storedName: req.file.filename,
    url: `/uploads/${encodeURIComponent(req.file.filename)}`,
    size: req.file.size,
  })
})

app.get('/api/submissions/:id/download', (req, res) => {
  const sub = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  if (!sub) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })

  const storedUrl = sub.final_url || sub.revision_url || sub.manuscript_url
  if (storedUrl && storedUrl.startsWith('/uploads/')) {
    const fileNameOnDisk = decodeURIComponent(storedUrl.replace('/uploads/', ''))
    const fullPath = path.join(UPLOADS_DIR, path.basename(fileNameOnDisk))
    if (fs.existsSync(fullPath)) {
      return res.download(fullPath, sub.final_file || sub.revision_file || sub.manuscript_file || `${sub.id}.pdf`)
    }
  }

  const pdfBuf = createMinimalPdfBuffer(`${sub.id}: ${sub.title}`, [
    `Author: ${sub.authors} (${sub.author_email})`,
    `Affiliation: ${sub.affiliation}`,
    `Conference: ${sub.conference} - ${sub.category}`,
    `Status: ${sub.status}`,
    'Abstract:',
    sub.abstract || '-',
  ])
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename="${sub.manuscript_file || sub.id + '.pdf'}"`)
  res.send(pdfBuf)
})

// ─────────────────────────────────────────
// CONFERENCES / SEMINARS
// ─────────────────────────────────────────
app.post('/api/conferences', (req, res) => {
  const c = req.body || {}
  if (!c.shortName || !c.title) {
    return res.status(400).json({ error: 'Singkatan dan judul seminar wajib diisi.' })
  }
  const id = c.id || (String(c.shortName).toLowerCase().replace(/[^a-z0-9]+/g, '') + '-' + Date.now().toString().slice(-3))
  db.prepare(`
    INSERT INTO conferences (
      id, short_name, title, tagline, location, dates, date_range, image_url, color_from, color_to,
      description, submission_deadline, registration_open, cfp_summary,
      topics_json, fees_json, deadlines_json, timeline_json, cfp_requirements_json, registration_terms_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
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
    JSON.stringify(c.registrationTerms || [])
  )
  addActivity(`Seminar baru ditambahkan: ${c.shortName}`, true)
  const created = db.prepare('SELECT * FROM conferences WHERE id = ?').get(id)
  res.status(201).json({ conference: mapConference(created) })
})

app.put('/api/conferences/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM conferences WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Seminar tidak ditemukan.' })
  const c = req.body || {}
  db.prepare(`
    UPDATE conferences SET
      short_name = ?, title = ?, tagline = ?, location = ?, dates = ?, date_range = ?, image_url = ?,
      description = ?, submission_deadline = ?, registration_open = ?, cfp_summary = ?,
      topics_json = ?, fees_json = ?, deadlines_json = ?, timeline_json = ?,
      cfp_requirements_json = ?, registration_terms_json = ?
    WHERE id = ?
  `).run(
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
    req.params.id
  )
  const updated = db.prepare('SELECT * FROM conferences WHERE id = ?').get(req.params.id)
  res.json({ conference: mapConference(updated) })
})

app.delete('/api/conferences/:id', (req, res) => {
  const info = db.prepare('DELETE FROM conferences WHERE id = ?').run(req.params.id)
  if (info.changes === 0) return res.status(404).json({ error: 'Seminar tidak ditemukan.' })
  res.json({ ok: true })
})

// ─────────────────────────────────────────
// REGISTRATIONS
// ─────────────────────────────────────────
app.post('/api/registrations', (req, res) => {
  const r = req.body || {}
  if (!r.conferenceId || !r.userEmail || !r.userName) {
    return res.status(400).json({ error: 'Data pendaftaran seminar tidak lengkap.' })
  }
  const conf = db.prepare('SELECT * FROM conferences WHERE id = ?').get(r.conferenceId)
  if (conf && !conf.registration_open) {
    return res.status(400).json({ error: `Pendaftaran untuk ${conf.short_name} sudah ditutup.` })
  }
  const count = db.prepare('SELECT COUNT(*) AS c FROM registrations').get().c
  const id = r.id || `REG-${String(count + 1).padStart(3, '0')}`
  const regDate = r.registeredAt || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  db.prepare(`
    INSERT INTO registrations (
      id, conference_id, conference_short_name, user_email, user_name, institution,
      category, participation_type, phone, fee_amount, registered_at, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    r.conferenceId,
    r.conferenceShortName || conf?.short_name || r.conferenceId,
    r.userEmail,
    r.userName,
    r.institution || '-',
    r.category || 'Akademisi',
    r.participationType || 'Presenter',
    r.phone || '-',
    r.feeAmount || '-',
    regDate,
    r.status || 'Terdaftar'
  )
  addActivity(`Pendaftaran seminar baru: ${r.userName} (${r.conferenceShortName || conf?.short_name || r.conferenceId})`, true)
  const created = db.prepare('SELECT * FROM registrations WHERE id = ?').get(id)
  res.status(201).json({ registration: mapRegistration(created) })
})

app.patch('/api/registrations/:id', (req, res) => {
  const { status } = req.body || {}
  if (!['Terdaftar', 'Menunggu Verifikasi', 'Dibatalkan'].includes(status)) {
    return res.status(400).json({ error: 'Status peserta tidak valid.' })
  }
  const info = db.prepare('UPDATE registrations SET status = ? WHERE id = ?').run(status, req.params.id)
  if (info.changes === 0) return res.status(404).json({ error: 'Peserta tidak ditemukan.' })
  res.json({ ok: true, id: req.params.id, status })
})

// ─────────────────────────────────────────
// SUBMISSIONS & WORKFLOW
// ─────────────────────────────────────────
app.post('/api/submissions', (req, res) => {
  const s = req.body || {}
  if (!s.title || !s.authors || !s.category || !s.conference) {
    return res.status(400).json({ error: 'Metadata makalah wajib diisi lengkap.' })
  }
  const count = db.prepare('SELECT COUNT(*) AS c FROM submissions').get().c
  const paperId = s.paperId || s.id || `PD-${1043 + count}`
  const submittedAt = s.submittedAt || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

  db.prepare(`
    INSERT INTO submissions (
      id, title, authors, author_email, affiliation, conference, category, abstract, keywords,
      manuscript_file, manuscript_url, revision_deadline, status, submitted_at,
      pub_proceedings, pub_volume, pub_isbn, pub_doi, pub_pages
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    paperId,
    s.title,
    s.authors,
    s.authorEmail || 'rina@email.com',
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
    s.publicationInfo?.pages || '-'
  )

  addActivity(`Submission baru ${paperId} dari ${s.authors}`, true)
  const created = db.prepare('SELECT * FROM submissions WHERE id = ?').get(paperId)
  res.status(201).json({ submission: mapSubmission(created) })
})

app.put('/api/submissions/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  const b = req.body || {}
  db.prepare(`
    UPDATE submissions SET title = ?, authors = ?, conference = ?, category = ?, abstract = ?, status = ?
    WHERE id = ?
  `).run(
    b.title ?? existing.title,
    b.author ?? b.authors ?? existing.authors,
    b.conference ?? existing.conference,
    b.category ?? existing.category,
    b.abstract ?? existing.abstract,
    b.status ?? existing.status,
    req.params.id
  )
  const updated = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  res.json({ submission: mapSubmission(updated) })
})

app.delete('/api/submissions/:id', (req, res) => {
  const info = db.prepare('DELETE FROM submissions WHERE id = ?').run(req.params.id)
  if (info.changes === 0) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  res.json({ ok: true })
})

app.post('/api/submissions/:id/revision', (req, res) => {
  const existing = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  const { revisionFile, revisionUrl = '', revisionNotes = '', revisionSubmittedAt = 'Hari ini' } = req.body || {}

  db.prepare(`
    UPDATE submissions
    SET revision_file = ?, revision_url = ?, revision_notes = ?, revision_submitted_at = ?, status = 'Revised'
    WHERE id = ?
  `).run(revisionFile || `revisi_${req.params.id}.pdf`, revisionUrl, revisionNotes, revisionSubmittedAt, req.params.id)

  addActivity(`Revisi makalah ${req.params.id} diunggah oleh ${existing.authors}`, true)
  addNotification({
    audience: 'reviewer',
    title: `Paper ${req.params.id} telah mengunggah revisi`,
    actionView: 'revisi-paper',
  })
  const updated = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  res.json({ submission: mapSubmission(updated) })
})

app.post('/api/submissions/:id/final', (req, res) => {
  const existing = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  const { finalFile, finalUrl = '', finalSubmittedAt = 'Hari ini' } = req.body || {}

  db.prepare(`
    UPDATE submissions
    SET final_file = ?, final_url = ?, final_submitted_at = ?, status = 'Camera Ready'
    WHERE id = ?
  `).run(finalFile || `final_${req.params.id}.pdf`, finalUrl, finalSubmittedAt, req.params.id)

  addActivity(`Camera Ready Paper ${req.params.id} diterima sistem`, true)
  const updated = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  res.json({ submission: mapSubmission(updated) })
})

app.post('/api/submissions/:id/decision', (req, res) => {
  const existing = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  const { status, notes = '', revisionDeadline } = req.body || {}
  if (!status) return res.status(400).json({ error: 'Status keputusan wajib dipilih.' })

  const nextDeadline = status === 'Revision Required' && revisionDeadline ? revisionDeadline : existing.revision_deadline
  db.prepare('UPDATE submissions SET status = ?, decision_notes = ?, revision_deadline = ? WHERE id = ?').run(
    status,
    notes,
    nextDeadline,
    req.params.id
  )

  const currentRounds = db.prepare('SELECT COUNT(*) AS c FROM decision_history WHERE paper_id = ?').get(req.params.id).c
  const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  db.prepare(
    'INSERT INTO decision_history (paper_id, round, date, status, notes, revision_deadline) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.params.id, currentRounds + 1, dateStr, status, notes || null, status === 'Revision Required' ? revisionDeadline || null : null)

  const deadlineSuffix = status === 'Revision Required' && nextDeadline ? ` (Batas revisi: ${nextDeadline})` : ''
  addNotification({
    audience: 'author',
    userEmail: existing.author_email,
    title: `Keputusan Makalah ${req.params.id}: ${status}${deadlineSuffix}`,
    message: notes || `Keputusan panitia untuk makalah "${existing.title}": ${status}${deadlineSuffix}.`,
    actionView: ['Accepted', 'Camera Ready', 'Published'].includes(status) ? 'final-paper' : 'review-detail',
  })
  addActivity(`Keputusan ${status} dikirim ke ${existing.authors} (${req.params.id})`, true)

  const updated = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  res.json({ submission: mapSubmission(updated) })
})

app.put('/api/submissions/:id/publication', (req, res) => {
  const existing = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  const { proceedings, volume, isbn, doi, pages, publishNow } = req.body || {}

  db.prepare(`
    UPDATE submissions
    SET pub_proceedings = ?, pub_volume = ?, pub_isbn = ?, pub_doi = ?, pub_pages = ?,
        status = CASE WHEN ? = 1 THEN 'Published' ELSE status END
    WHERE id = ?
  `).run(
    proceedings ?? existing.pub_proceedings,
    volume ?? existing.pub_volume,
    isbn ?? existing.pub_isbn,
    doi ?? existing.pub_doi,
    pages ?? existing.pub_pages,
    publishNow ? 1 : 0,
    req.params.id
  )

  if (publishNow) {
    addActivity(`Makalah ${req.params.id} dipublikasikan ke prosiding`, true)
    addNotification({
      audience: 'author',
      userEmail: existing.author_email,
      title: `Makalah ${req.params.id} Telah Dipublikasikan`,
      message: `Makalah "${existing.title}" resmi terbit di ${proceedings || existing.pub_proceedings} (DOI: ${doi || existing.pub_doi}).`,
      actionView: 'final-paper',
    })
  }
  const updated = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  res.json({ submission: mapSubmission(updated) })
})

app.post('/api/submissions/publish-batch', (req, res) => {
  const { paperIds = [] } = req.body || {}
  if (!Array.isArray(paperIds) || paperIds.length === 0) {
    return res.status(400).json({ error: 'Pilih minimal satu makalah untuk dipublikasikan.' })
  }
  const stmt = db.prepare("UPDATE submissions SET status = 'Published' WHERE id = ? AND status = 'Camera Ready'")
  let count = 0
  for (const id of paperIds) {
    const info = stmt.run(id)
    count += info.changes
  }
  if (count > 0) addActivity(`${count} makalah dipublikasikan ke prosiding`, true)
  res.json({ ok: true, publishedCount: count })
})

app.post('/api/submissions/:id/return-final', (req, res) => {
  const existing = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })
  const { reason = 'Format file final belum sesuai.' } = req.body || {}
  db.prepare("UPDATE submissions SET status = 'Accepted', final_returned_reason = ? WHERE id = ?").run(reason, req.params.id)
  addNotification({
    audience: 'author',
    userEmail: existing.author_email,
    title: `File Final ${req.params.id} Dikembalikan`,
    message: `Panitia mengembalikan file final makalah "${existing.title}". Alasan: ${reason}`,
    actionView: 'final-paper',
  })
  addActivity(`File final ${req.params.id} dikembalikan ke author`, false)
  const updated = db.prepare('SELECT * FROM submissions WHERE id = ?').get(req.params.id)
  res.json({ submission: mapSubmission(updated) })
})

// ─────────────────────────────────────────
// REVIEWERS & ASSIGNMENTS
// ─────────────────────────────────────────
app.post('/api/reviewers', (req, res) => {
  const { name, email, institution, expertise } = req.body || {}
  if (!name || !email || !institution || !expertise) {
    return res.status(400).json({ error: 'Seluruh field reviewer wajib diisi.' })
  }
  const cleanEmail = String(email).trim().toLowerCase()
  if (db.prepare('SELECT id FROM reviewers WHERE lower(email) = ?').get(cleanEmail)) {
    return res.status(409).json({ error: 'Email reviewer sudah terdaftar.' })
  }
  const id = `RV-${String(Math.floor(100 + Math.random() * 900))}`
  db.prepare('INSERT INTO reviewers (id, name, email, institution, expertise, status) VALUES (?, ?, ?, ?, ?, ?)').run(
    id,
    name.trim(),
    cleanEmail,
    institution.trim(),
    expertise.trim(),
    'Aktif'
  )
  // Also create login account for reviewer if not present
  if (!db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(cleanEmail)) {
    db.prepare('INSERT INTO users (name, email, institution, password_hash, role) VALUES (?, ?, ?, ?, ?)').run(
      name.trim(),
      cleanEmail,
      institution.trim(),
      hashPassword('password123'),
      'reviewer'
    )
  }
  addActivity(`Reviewer baru ditambahkan: ${name.trim()}`, false)
  res.status(201).json({ reviewer: { id, name: name.trim(), email: cleanEmail, institution: institution.trim(), expertise: expertise.trim(), paperCount: 0, status: 'Aktif' } })
})

app.put('/api/reviewers/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM reviewers WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Reviewer tidak ditemukan.' })
  const { name, email, institution, expertise, status } = req.body || {}
  db.prepare('UPDATE reviewers SET name = ?, email = ?, institution = ?, expertise = ?, status = ? WHERE id = ?').run(
    name ?? existing.name,
    email ?? existing.email,
    institution ?? existing.institution,
    expertise ?? existing.expertise,
    status ?? existing.status,
    req.params.id
  )
  res.json({ ok: true })
})

app.patch('/api/reviewers/:id/toggle', (req, res) => {
  const existing = db.prepare('SELECT * FROM reviewers WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Reviewer tidak ditemukan.' })
  const nextStatus = existing.status === 'Aktif' ? 'Nonaktif' : 'Aktif'
  db.prepare('UPDATE reviewers SET status = ? WHERE id = ?').run(nextStatus, req.params.id)
  res.json({ ok: true, status: nextStatus })
})

app.post('/api/assignments', (req, res) => {
  const { paperId, reviewerId, deadline = '5 Nov' } = req.body || {}
  const sub = db.prepare('SELECT * FROM submissions WHERE id = ?').get(paperId)
  const rev = db.prepare('SELECT * FROM reviewers WHERE id = ?').get(reviewerId)
  if (!sub || !rev) return res.status(404).json({ error: 'Makalah atau reviewer tidak ditemukan.' })

  const exists = db.prepare('SELECT id FROM review_assignments WHERE paper_id = ? AND reviewer_name = ?').get(paperId, rev.name)
  if (exists) {
    db.prepare('UPDATE review_assignments SET deadline = ? WHERE id = ?').run(deadline, exists.id)
  } else {
    db.prepare(
      'INSERT INTO review_assignments (paper_id, reviewer_id, reviewer_name, assigned_date, deadline, status) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(paperId, rev.id, rev.name, 'Hari ini', deadline, 'Dalam proses')
  }

  if (sub.status === 'Submitted') {
    db.prepare("UPDATE submissions SET status = 'Under Review' WHERE id = ?").run(paperId)
  }
  addNotification({
    audience: 'reviewer',
    userEmail: rev.email,
    title: `Makalah ${paperId} ditugaskan kepada Anda (Deadline: ${deadline})`,
    actionView: 'review-paper',
  })
  addActivity(`${rev.name} ditugaskan ke ${paperId}`, false)
  res.status(201).json({ ok: true })
})

app.post('/api/reviews/:paperId', (req, res) => {
  const { paperId } = req.params
  const { reviewerName = 'Dr. Budi Santoso', originalitas, metodologi, kejelasan, komentar = '', rekomendasi = '', isFinal = false } = req.body || {}

  const sub = db.prepare('SELECT * FROM submissions WHERE id = ?').get(paperId)
  if (!sub) return res.status(404).json({ error: 'Makalah tidak ditemukan.' })

  const statusVal = isFinal ? 'Selesai' : 'Dalam proses'
  const submittedAt = isFinal ? new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : null

  const existing = db.prepare('SELECT * FROM review_assignments WHERE paper_id = ? AND reviewer_name = ?').get(paperId, reviewerName)
  if (existing) {
    db.prepare(`
      UPDATE review_assignments
      SET status = ?, score_orig = ?, score_metod = ?, score_kej = ?, recommendation = ?, comment = ?, submitted_at = COALESCE(?, submitted_at)
      WHERE id = ?
    `).run(
      statusVal,
      originalitas ? Number(originalitas) : existing.score_orig,
      metodologi ? Number(metodologi) : existing.score_metod,
      kejelasan ? Number(kejelasan) : existing.score_kej,
      rekomendasi || existing.recommendation,
      komentar,
      submittedAt,
      existing.id
    )
  } else {
    const rev = db.prepare('SELECT id FROM reviewers WHERE name = ?').get(reviewerName)
    db.prepare(`
      INSERT INTO review_assignments (
        paper_id, reviewer_id, reviewer_name, assigned_date, deadline, status,
        score_orig, score_metod, score_kej, recommendation, comment, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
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
      submittedAt
    )
  }

  if (isFinal) {
    addActivity(`Review ${paperId} diselesaikan oleh ${reviewerName} (${rekomendasi})`, true)
  }
  res.json({ ok: true, status: isFinal ? 'Completed' : 'In Review' })
})

// ─────────────────────────────────────────
// SESSIONS SCHEDULE
// ─────────────────────────────────────────
app.post('/api/sessions', (req, res) => {
  const { conferenceId, conference, name, time, location, chair = '', paperIds = [] } = req.body || {}
  if (!name) return res.status(400).json({ error: 'Nama sesi wajib diisi.' })
  const count = db.prepare('SELECT COUNT(*) AS c FROM sessions').get().c
  const id = `S-0${count + 1}`
  db.prepare('INSERT INTO sessions (id, conference_id, conference, name, time, location, chair, paper_ids_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    id,
    conferenceId || 'icti2026',
    conference || 'ICTI 2026',
    name,
    time || '14 Nov • 09:00',
    location || 'Ruang A',
    chair,
    JSON.stringify(paperIds)
  )
  addActivity(`Sesi presentasi baru ditambahkan: ${name}`, false)
  const created = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id)
  res.status(201).json({ session: mapSession(created) })
})

app.put('/api/sessions/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Sesi tidak ditemukan.' })
  const { conferenceId, conference, name, time, location, chair, paperIds } = req.body || {}
  db.prepare(
    'UPDATE sessions SET conference_id = ?, conference = ?, name = ?, time = ?, location = ?, chair = ?, paper_ids_json = ? WHERE id = ?'
  ).run(
    conferenceId ?? existing.conference_id,
    conference ?? existing.conference,
    name ?? existing.name,
    time ?? existing.time,
    location ?? existing.location,
    chair ?? existing.chair,
    JSON.stringify(paperIds ?? safeJson(existing.paper_ids_json, [])),
    req.params.id
  )
  const updated = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id)
  res.json({ session: mapSession(updated) })
})

app.delete('/api/sessions/:id', (req, res) => {
  const info = db.prepare('DELETE FROM sessions WHERE id = ?').run(req.params.id)
  if (info.changes === 0) return res.status(404).json({ error: 'Sesi tidak ditemukan.' })
  res.json({ ok: true })
})

// ─────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────
app.patch('/api/notifications/read-all', (req, res) => {
  const { audience = 'author', userEmail = '' } = req.body || {}
  if (userEmail) {
    db.prepare("UPDATE notifications SET read = 1 WHERE audience = ? AND (user_email = '' OR lower(user_email) = ?)").run(
      audience,
      String(userEmail).toLowerCase()
    )
  } else {
    db.prepare('UPDATE notifications SET read = 1 WHERE audience = ?').run(audience)
  }
  res.json({ ok: true })
})

// Global multer / error handler
app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err?.message || 'Terjadi kesalahan pada server.' })
})

app.listen(PORT, () => {
  console.log(`PubDesk Backend API & SQLite running at http://localhost:${PORT}`)
})
