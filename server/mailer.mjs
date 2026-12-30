import nodemailer from 'nodemailer'

export async function getSmtpConfig() {
  const scriptUrl = String(process.env.GMAIL_SCRIPT_URL || '').trim()
  const host = String(process.env.SMTP_HOST || 'smtp.gmail.com').trim()
  const port = Number(process.env.SMTP_PORT || 587)
  const user = String(process.env.GMAIL_USER || process.env.SMTP_USER || '').trim()
  const pass = String(process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').replace(/\s+/g, '')
  const fromName = String(process.env.SMTP_FROM_NAME || 'PubDesk Conference').trim()

  return {
    scriptUrl,
    host,
    port: Number.isFinite(port) && port > 0 ? port : 587,
    user,
    pass,
    fromName,
    configured: Boolean(scriptUrl || (host && user && pass)),
  }
}

async function sendViaAppsScript(scriptUrl, { to, subject, text, html, fromName }) {
  const res = await fetch(scriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to, subject, text, html, fromName }),
    redirect: 'follow',
  })

  const rawBody = await res.text()
  let parsed = null
  try {
    parsed = JSON.parse(rawBody)
  } catch {
    // Google returns HTML if deployment access is not set to "Anyone" or login is required
  }

  if (!res.ok || !parsed || parsed.ok === false) {
    const hint = !parsed
      ? 'Pastikan Web App Apps Script di-deploy dengan akses "Siapa saja / Anyone".'
      : parsed.error || `Status HTTP ${res.status}`
    throw new Error(`Gagal mengirim melalui Google Apps Script: ${hint}`)
  }

  return parsed
}

export async function sendEmail({ to, subject, text, html }) {
  const cfg = await getSmtpConfig()
  if (!cfg.configured) {
    const err = new Error('Layanan email (GMAIL_SCRIPT_URL / SMTP) belum dikonfigurasi di .env.')
    err.code = 'EMAIL_NOT_CONFIGURED'
    throw err
  }

  if (cfg.scriptUrl) {
    return sendViaAppsScript(cfg.scriptUrl, {
      to,
      subject,
      text,
      html,
      fromName: cfg.fromName,
    })
  }

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  })
  return transporter.sendMail({
    from: `"${cfg.fromName}" <${cfg.user}>`,
    to,
    subject,
    text,
    html,
  })
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export async function sendPasswordResetEmail({ to, name, role, code }) {
  const subject = `[PubDesk] Kode Verifikasi Reset Password: ${code}`
  const text = [
    `Halo ${name || 'Pengguna PubDesk'},`,
    '',
    `Kami menerima permintaan pengaturan ulang kata sandi untuk akun PubDesk Anda (${role}).`,
    `Kode Verifikasi OTP Anda: ${code}`,
    '',
    'Kode ini berlaku selama 15 menit. Jangan bagikan kode ini kepada siapa pun.',
    'Jika Anda tidak merasa meminta reset kata sandi, abaikan email ini.',
    '',
    'Salam,',
    'Sekretariat PubDesk Conference System',
  ].join('\n')

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; color: #0f172a;">
      <div style="background: #0f172a; color: #ffffff; padding: 18px 24px;">
        <h2 style="margin: 0; font-size: 18px;">PubDesk • Pemulihan Kata Sandi</h2>
      </div>
      <div style="padding: 24px; background: #ffffff;">
        <p style="margin-top: 0; font-size: 14px;">Halo <strong>${escapeHtml(name || 'Pengguna')}</strong>,</p>
        <p style="font-size: 14px; color: #334155; line-height: 1.6;">
          Kami menerima permintaan untuk mengatur ulang kata sandi akun PubDesk Anda (Role: <strong>${escapeHtml(role)}</strong>). Masukkan kode verifikasi berikut pada halaman pemulihan kata sandi:
        </p>
        <div style="margin: 20px 0; padding: 16px; background: #f8fafc; border: 1px dashed #94a3b8; border-radius: 10px; text-align: center;">
          <div style="font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px;">Kode Verifikasi (OTP)</div>
          <div style="font-size: 30px; font-weight: 800; letter-spacing: 6px; color: #0284c7;">${escapeHtml(code)}</div>
        </div>
        <p style="font-size: 12.5px; color: #64748b; line-height: 1.6;">
          Kode ini hanya berlaku selama <strong>15 menit</strong>. Demi keamanan, jangan bagikan kode ini kepada siapa pun.
        </p>
      </div>
      <div style="background: #f8fafc; padding: 12px 24px; font-size: 11.5px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
        Email ini dikirim secara otomatis oleh sistem PubDesk Conference Management.
      </div>
    </div>
  `

  return sendEmail({ to, subject, text, html })
}

export async function sendReviewerReminderEmail({ to, reviewerName, tasks, customNote = '' }) {
  const paperSummary = tasks.map((t) => `${t.paperId} (Tenggat: ${t.deadline})`).join(', ')
  const subject = `[PubDesk] Pengingat Tugas Review Makalah (${tasks.length} Makalah)`

  const textLines = [
    `Yth. ${reviewerName || 'Reviewer'},`,
    '',
    'Sekretariat / Editor PubDesk mengingatkan Anda untuk menyelesaikan evaluasi makalah berikut:',
    ...tasks.map((t, i) => `${i + 1}. [${t.paperId}] ${t.paperTitle} — Tenggat: ${t.deadline} (Status: ${t.status})`),
  ]
  if (customNote) {
    textLines.push('', `Catatan dari Editor/Admin: "${customNote}"`)
  }
  textLines.push('', 'Silakan masuk ke Portal Reviewer PubDesk untuk mengirimkan hasil evaluasi Anda.', '', 'Terima kasih,', 'Sekretariat PubDesk Conference')

  const taskRowsHtml = tasks
    .map(
      (t) => `
      <tr>
        <td style="padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: #0f172a; white-space: nowrap;">${escapeHtml(t.paperId)}</td>
        <td style="padding: 8px 10px; border-bottom: 1px solid #e2e8f0; color: #334155;">${escapeHtml(t.paperTitle)}</td>
        <td style="padding: 8px 10px; border-bottom: 1px solid #e2e8f0; color: #b45309; font-weight: 600; white-space: nowrap;">${escapeHtml(t.deadline)}</td>
        <td style="padding: 8px 10px; border-bottom: 1px solid #e2e8f0; color: #475569;">${escapeHtml(t.status)}</td>
      </tr>`
    )
    .join('')

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; color: #0f172a;">
      <div style="background: #0f172a; color: #ffffff; padding: 18px 24px;">
        <h2 style="margin: 0; font-size: 18px;">PubDesk • Pengingat Evaluasi Reviewer</h2>
      </div>
      <div style="padding: 24px; background: #ffffff;">
        <p style="margin-top: 0; font-size: 14px;">Yth. <strong>${escapeHtml(reviewerName || 'Reviewer')}</strong>,</p>
        <p style="font-size: 14px; color: #334155; line-height: 1.6;">
          Sekretariat / Editor PubDesk mengingatkan Anda terkait tugas review makalah yang masih menunggu penyelesaian (${escapeHtml(paperSummary)}):
        </p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px;">
          <thead>
            <tr style="background: #f8fafc; text-align: left;">
              <th style="padding: 8px 10px; border-bottom: 2px solid #cbd5e1;">ID</th>
              <th style="padding: 8px 10px; border-bottom: 2px solid #cbd5e1;">Judul Makalah</th>
              <th style="padding: 8px 10px; border-bottom: 2px solid #cbd5e1;">Tenggat</th>
              <th style="padding: 8px 10px; border-bottom: 2px solid #cbd5e1;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${taskRowsHtml}
          </tbody>
        </table>
        ${
          customNote
            ? `<div style="margin: 14px 0; padding: 12px 14px; background: #eff6ff; border-left: 4px solid #0284c7; border-radius: 6px; font-size: 13px; color: #1e3a8a;">
                <strong>Pesan dari Editor / Admin:</strong><br/>${escapeHtml(customNote)}
              </div>`
            : ''
        }
        <p style="font-size: 13px; color: #475569; line-height: 1.6; margin-bottom: 0;">
          Silakan masuk ke <strong>Portal Reviewer PubDesk</strong> untuk melihat naskah dan mengirimkan penilaian Anda.
        </p>
      </div>
      <div style="background: #f8fafc; padding: 12px 24px; font-size: 11.5px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
        Email pengingat otomatis • PubDesk Conference Management System
      </div>
    </div>
  `

  return sendEmail({ to, subject, text: textLines.join('\n'), html })
}
