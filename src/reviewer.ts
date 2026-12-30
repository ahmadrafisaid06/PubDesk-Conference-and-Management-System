import './style.css'
import './reviewer.css'
import { apiRequest } from './api'
import { hydratePdfPreviewContainers } from './pdfPreview'
import { getSavedAuthSession, clearSavedAuthSession, appendAuthTokenToUrl } from './authSession'

// ─────────────────────────────────────────
// ICONS
// ─────────────────────────────────────────
const revIcons = {
  arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M19 12H5M12 5l-7 7 7 7"/>
  </svg>`,
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <rect x="3" y="3" width="7" height="7" rx="1.5"/>
    <rect x="14" y="3" width="7" height="7" rx="1.5"/>
    <rect x="14" y="14" width="7" height="7" rx="1.5"/>
    <rect x="3" y="14" width="7" height="7" rx="1.5"/>
  </svg>`,
  myReviews: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="1"/>
    <path d="M9 14l2 2 4-4"/>
  </svg>`,
  assigned: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <line x1="10" y1="9" x2="8" y2="9"/>
  </svg>`,
  bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 01-3.46 0"/>
  </svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>`,
  document: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
  </svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>`,
  checkCircle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <rect x="3" y="4" width="18" height="18" rx="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>`,
  cloudDownload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>`,
  cloudUpload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M16 16l-4-4-4 4"/>
    <path d="M12 12v9"/>
    <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/>
    <polyline points="16 16 12 12 8 16"/>
  </svg>`,
  chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
  </svg>`,
  moreVertical: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <circle cx="12" cy="12" r="1"/>
    <circle cx="12" cy="5" r="1"/>
    <circle cx="12" cy="19" r="1"/>
  </svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <line x1="3" y1="6" x2="21" y2="6"/>
    <line x1="3" y1="12" x2="21" y2="12"/>
    <line x1="3" y1="18" x2="21" y2="18"/>
  </svg>`,
}

let revMobileMenuOpen = false

const REVIEWER_VIEW_STATE_KEY = 'pubdesk_reviewer_view_state_v1'

function saveReviewerViewState() {
  try {
    sessionStorage.setItem(
      REVIEWER_VIEW_STATE_KEY,
      JSON.stringify({
        isLoggedIn: state.isLoggedIn,
        currentView: state.currentView,
        selectedPaperId: state.selectedPaperId,
        manuscriptSubtab: state.manuscriptSubtab,
        reviewerUser,
      })
    )
  } catch {
    // ignore storage errors
  }
}

function restoreReviewerViewState() {
  const savedAuth = getSavedAuthSession('reviewer')
  if (savedAuth?.user?.role === 'reviewer') {
    state.isLoggedIn = true
    reviewerUser.name = savedAuth.user.name
    reviewerUser.email = savedAuth.user.email
    if (savedAuth.user.institution) reviewerUser.institution = savedAuth.user.institution
  } else {
    state.isLoggedIn = false
  }
  try {
    const raw = sessionStorage.getItem(REVIEWER_VIEW_STATE_KEY)
    if (!raw) return
    const saved = JSON.parse(raw) as {
      currentView?: ReviewerView
      selectedPaperId?: string
      manuscriptSubtab?: 'abstrak' | 'manuskrip' | 'riwayat'
      reviewerUser?: Partial<typeof reviewerUser>
    }
    if (saved.currentView) state.currentView = saved.currentView
    if (saved.selectedPaperId) state.selectedPaperId = saved.selectedPaperId
    if (saved.manuscriptSubtab) state.manuscriptSubtab = saved.manuscriptSubtab
    if (state.isLoggedIn && saved.reviewerUser?.email && saved.reviewerUser.email === reviewerUser.email) {
      Object.assign(reviewerUser, saved.reviewerUser)
    }
  } catch {
    // ignore invalid JSON
  }
}

// ─────────────────────────────────────────
// REVIEWER DATA & STATE
// ─────────────────────────────────────────
export type ReviewerView =
  | 'dashboard'
  | 'assigned-papers'
  | 'review-paper'
  | 'hasil-review'
  | 'revisi-paper'
  | 'my-reviews'
  | 'final-paper'
  | 'notifications'

interface ReviewerState {
  isLoggedIn: boolean
  currentView: ReviewerView
  selectedPaperId: string
  manuscriptSubtab: 'abstrak' | 'manuskrip' | 'riwayat'
  assignedSearch: string
  assignedFilter: string
  myReviewsSearch: string
  myReviewsFilter: string
  profileModalOpen: boolean
  previewModalOpen: boolean
  previewDocType: 'manuscript' | 'revision' | 'final'
  reviewErrorMsg: string
  // Revision decision
  revisiCatatan: string
}

const state: ReviewerState = {
  isLoggedIn: false,
  currentView: 'dashboard',
  selectedPaperId: 'PD-1042',
  manuscriptSubtab: 'abstrak',
  assignedSearch: '',
  assignedFilter: 'all',
  myReviewsSearch: '',
  myReviewsFilter: 'all',
  profileModalOpen: false,
  previewModalOpen: false,
  previewDocType: 'manuscript',
  reviewErrorMsg: '',
  revisiCatatan: '',
}

let revProfilePassMsg: { type: 'error' | 'success'; text: string } | null = null

const reviewerUser = {
  name: '',
  role: 'Reviewer',
  email: '',
  institution: '',
  expertise: '',
}

interface PaperActivityItem {
  id?: number
  actor: string
  eventType: string
  description: string
  date: string
}

interface AssignedPaperItem {
  assignmentId?: number
  id: string
  title: string
  shortTitle: string
  track: string
  assignedDate: string
  deadline: string
  status: 'Belum direview' | 'In Review' | 'Completed'
  responseStatus?: 'pending' | 'accepted' | 'declined'
  declineReason?: string
  submissionStatus?: string
  submittedDate?: string
  badgeClass: string
  abstract: string
  keywords: string
  fileName: string
  fileUrl?: string
  revisionFile?: string
  revisionUrl?: string
  revisionNotes?: string
  revisionSubmittedAt?: string
  revisionDeadline?: string
  finalFile?: string
  finalUrl?: string
  finalSubmittedAt?: string
  decisionNotes?: string
  fileSize: string
  originalitas?: string
  metodologi?: string
  kejelasan?: string
  komentar?: string
  rekomendasi?: string
  submittedAt?: string
  history?: PaperActivityItem[]
}

const assignedPapers: AssignedPaperItem[] = []

const emptyPaperPlaceholder: AssignedPaperItem = {
  id: '-',
  title: 'Belum ada makalah ditugaskan',
  shortTitle: '-',
  track: '-',
  assignedDate: '-',
  deadline: '-',
  status: 'Belum direview',
  badgeClass: 'rev-badge-gray',
  abstract: 'Belum ada makalah yang ditugaskan kepada Anda.',
  keywords: '-',
  fileName: '-',
  fileSize: '-',
}

function getSelectedPaper(): AssignedPaperItem {
  return assignedPapers.find((p) => p.id === state.selectedPaperId) || assignedPapers[0] || emptyPaperPlaceholder
}

const notificationsList: Array<{
  id: string
  paperId?: string
  icon: string
  title: string
  message?: string
  time: string
  read?: boolean
  actionView: ReviewerView
}> = []

function getReviewerInitials(name: string): string {
  const parts = name
    .replace(/\b(Dr|Prof|Ir|H|Hj)\.?\s+/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'RV'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

// ─────────────────────────────────────────
// HELPER TOAST
// ─────────────────────────────────────────
function showToast(message: string) {
  const existing = document.querySelector('.rev-toast')
  if (existing) existing.remove()

  const toast = document.createElement('div')
  toast.className = 'rev-toast'
  toast.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2">
      <circle cx="12" cy="12" r="10"/>
      <path d="M12 16v-4M12 8h.01"/>
    </svg>
    <span>${message}</span>
  `
  document.body.appendChild(toast)
  setTimeout(() => {
    toast.style.transition = 'opacity 0.25s, transform 0.25s'
    toast.style.opacity = '0'
    toast.style.transform = 'translateY(10px)'
    setTimeout(() => toast.remove(), 250)
  }, 2800)
}

// ─────────────────────────────────────────
// RENDERERS FOR EACH SCREEN
// ─────────────────────────────────────────

// SCREEN 1: Dashboard Reviewer
function renderDashboardView(): string {
  const totalAssigned = assignedPapers.length
  const pendingCount = assignedPapers.filter((p) => p.status !== 'Completed').length
  const completedCount = assignedPapers.filter((p) => p.status === 'Completed').length

  return `
  <!-- 4 STATS CARDS -->
  <div class="rev-stats-grid">
    <div class="rev-stat-card">
      <div class="rev-stat-icon-wrap">${revIcons.document}</div>
      <div class="rev-stat-number">${totalAssigned}</div>
      <div class="rev-stat-label">Paper ditugaskan</div>
    </div>
    <div class="rev-stat-card">
      <div class="rev-stat-icon-wrap">${revIcons.clock}</div>
      <div class="rev-stat-number">${pendingCount}</div>
      <div class="rev-stat-label">Belum selesai</div>
    </div>
    <div class="rev-stat-card">
      <div class="rev-stat-icon-wrap">${revIcons.checkCircle}</div>
      <div class="rev-stat-number">${completedCount}</div>
      <div class="rev-stat-label">Completed</div>
    </div>
    <div class="rev-stat-card">
      <div class="rev-stat-icon-wrap">${revIcons.calendar}</div>
      <div class="rev-stat-number">${assignedPapers.find((p) => p.status !== 'Completed')?.deadline || '-'}</div>
      <div class="rev-stat-label">Tenggat terdekat</div>
    </div>
  </div>

  <!-- 2 COLUMNS: REVIEW TERBARU & PENGINGAT -->
  <div class="rev-2col-grid">
    <!-- LEFT: REVIEW TERBARU -->
    <div class="rev-card">
      <div class="rev-card-header">
        <h3 class="rev-card-title">Review terbaru</h3>
      </div>
      <div class="rev-list">
        ${assignedPapers
          .slice(0, 3)
          .map(
            (p) => `
          <div class="rev-item-row" data-open-view="${p.status === 'Completed' ? 'hasil-review' : 'review-paper'}" data-paper-id="${p.id}">
            <div class="rev-item-info">
              <span class="rev-item-id">${p.id}</span>
              <span class="rev-item-title">${p.shortTitle}</span>
            </div>
            <div>
              <span class="rev-badge ${p.badgeClass}">${p.status}</span>
            </div>
          </div>`
          )
          .join('')}
      </div>
    </div>

    <!-- RIGHT: PENGINGAT -->
    <div class="rev-card">
      <div class="rev-card-header">
        <h3 class="rev-card-title">Pengingat</h3>
      </div>
      <div class="rev-reminder-list">
        ${(() => {
          const adminReminders = notificationsList
            .filter((n) => n.title.toLowerCase().includes('pengingat') || !n.read)
            .slice(0, 4)
          const reminderRows = adminReminders.map(
            (n) => `
          <div class="rev-reminder-item" data-open-view="${n.actionView || 'review-paper'}" data-paper-id="${n.paperId || ''}" style="cursor:pointer;">
            <div class="rev-reminder-left" style="min-width:0;">
              <span class="rev-reminder-icon urgent">${revIcons.bell}</span>
              <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${n.title}">${n.title}</span>
            </div>
            <span class="rev-reminder-time" style="flex-shrink:0;">${n.read ? n.time : 'Baru'}</span>
          </div>`
          )
          const deadlineRows = assignedPapers
            .filter((p) => p.status !== 'Completed')
            .slice(0, 3)
            .map(
              (p) => `
          <div class="rev-reminder-item" data-open-view="review-paper" data-paper-id="${p.id}" style="cursor:pointer;">
            <div class="rev-reminder-left">
              <span class="rev-reminder-icon ${p.status === 'Belum direview' ? 'urgent' : ''}">${revIcons.clock}</span>
              <span>${p.id} — Tenggat Review</span>
            </div>
            <span class="rev-reminder-time">${p.deadline}</span>
          </div>`
            )
          const combined = [...reminderRows, ...deadlineRows].join('')
          return (
            combined ||
            `<div style="padding:18px 6px; font-size:13px; color:#94a3b8;">Tidak ada pengingat review yang tertunda.</div>`
          )
        })()}
      </div>
    </div>
  </div>
  `
}

// SCREEN 2: Assigned Papers
function renderAssignedPapersView(): string {
  const filtered = assignedPapers.filter((p) => {
    const matchSearch =
      p.id.toLowerCase().includes(state.assignedSearch.toLowerCase()) ||
      p.title.toLowerCase().includes(state.assignedSearch.toLowerCase())
    const matchFilter =
      state.assignedFilter === 'all' ||
      (state.assignedFilter === 'pending' && p.status === 'Belum direview') ||
      (state.assignedFilter === 'in_progress' && p.status === 'In Review') ||
      (state.assignedFilter === 'done' && p.status === 'Completed')
    return matchSearch && matchFilter
  })

  const rows = filtered
    .map(
      (p) => {
        const respBadge =
          p.responseStatus === 'declined'
            ? `<span class="rev-badge rev-badge-red" style="margin-left:6px;">Ditolak / COI</span>`
            : p.responseStatus === 'pending'
              ? `<span class="rev-badge rev-badge-yellow" style="margin-left:6px;">Perlu Konfirmasi</span>`
              : ''
        return `
    <tr style="cursor:pointer;" data-paper-id="${p.id}" class="assigned-row">
      <td class="rev-table-id">${p.id}</td>
      <td class="rev-table-title" title="${p.title}">${p.shortTitle}</td>
      <td class="rev-table-date">${p.assignedDate}</td>
      <td class="rev-table-date">${p.deadline}</td>
      <td>
        <span class="rev-badge ${p.badgeClass}">${p.status}</span>${respBadge}
      </td>
    </tr>
  `
      }
    )
    .join('')

  return `
  <div class="rev-filter-bar">
    <div class="rev-search-box">
      <input type="text" class="rev-search-input" id="assigned-search" placeholder="Cari paper..." value="${state.assignedSearch}" />
    </div>
    <select class="rev-filter-select" id="assigned-filter">
      <option value="all" ${state.assignedFilter === 'all' ? 'selected' : ''}>Semua status</option>
      <option value="pending" ${state.assignedFilter === 'pending' ? 'selected' : ''}>Belum direview</option>
      <option value="in_progress" ${state.assignedFilter === 'in_progress' ? 'selected' : ''}>In Review</option>
      <option value="done" ${state.assignedFilter === 'done' ? 'selected' : ''}>Completed</option>
    </select>
  </div>

  <div class="rev-table-wrap">
    <table class="rev-table">
      <thead>
        <tr>
          <th>ID PAPER</th>
          <th>JUDUL PAPER</th>
          <th>DITUGASKAN</th>
          <th>DEADLINE</th>
          <th>STATUS</th>
        </tr>
      </thead>
      <tbody>
        ${rows || `<tr><td colspan="5" style="text-align:center; padding:32px; color:#94a3b8;">Tidak ada paper yang cocok dengan pencarian.</td></tr>`}
      </tbody>
    </table>
  </div>
  `
}

// Helper for Manuscript Details Card (Dynamic per selectedPaperId)
function renderManuscriptCard(): string {
  const paper = getSelectedPaper()
  let subtabContent = ''
  if (state.manuscriptSubtab === 'abstrak') {
    subtabContent = `
      <p class="rev-manuscript-text">${paper.abstract}</p>
      <div style="font-size:12.5px; color:#64748b;"><strong>Kata kunci:</strong> ${paper.keywords}</div>
    `
  } else if (state.manuscriptSubtab === 'manuskrip') {
    subtabContent = `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 14px; font-size:13px; color:#475569;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
            <span style="font-weight:600; color:#0f172a;">File Manuskrip Awal: 📄 ${paper.fileName}</span>
            <span style="font-size:11.5px; color:#64748b;">Dikirim: ${paper.submittedDate || '-'}</span>
          </div>
          ${
            paper.id !== '-'
              ? `<div class="rev-pdf-viewer-wrap" style="margin-top:10px; border:1px solid #e2e8f0; border-radius:8px; overflow:hidden;">
                  <div
                    class="pdf-canvas-viewer pdf-canvas-viewer-inline"
                    data-pdf-url="/api/submissions/${encodeURIComponent(paper.id)}/download?type=manuscript&inline=1"
                    aria-label="Pratinjau PDF Manuskrip ${paper.id}"
                  ></div>
                </div>`
              : ''
          }
        </div>
        ${
          paper.revisionFile
            ? `<div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; padding:12px 14px; font-size:13px; color:#1e3a8a; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                <div>
                  <div style="font-weight:600;">File Revisi Terbaru: 📄 ${paper.revisionFile}</div>
                  <div style="font-size:12px; color:#3b82f6; margin-top:2px;">Diunggah pada ${paper.revisionSubmittedAt || 'Baru dikirim'}</div>
                </div>
                <button type="button" class="rev-btn-outline" id="btn-preview-revisi-inline" style="padding:6px 12px; font-size:12px;">
                  Pratinjau Revisi PDF
                </button>
              </div>`
            : ''
        }
      </div>
    `
  } else {
    const historyItems: PaperActivityItem[] =
      paper.history && paper.history.length > 0
        ? paper.history
        : [
            ...(paper.submittedDate
              ? [
                  {
                    actor: 'Author',
                    eventType: 'submitted',
                    description: `Manuskrip "${paper.fileName}" dikirim ke sistem.`,
                    date: paper.submittedDate,
                  },
                ]
              : []),
            {
              actor: 'Admin',
              eventType: 'assigned',
              description: `Manuskrip (${paper.id}) ditugaskan ke ${reviewerUser.name || 'Reviewer'} (Deadline: ${paper.deadline}).`,
              date: paper.assignedDate,
            },
            ...(paper.submittedAt
              ? [
                  {
                    actor: reviewerUser.name || 'Reviewer',
                    eventType: 'review_submitted',
                    description: `Penilaian final review dikirim (${paper.rekomendasi || '-'}).`,
                    date: paper.submittedAt,
                  },
                ]
              : []),
            ...(paper.revisionFile
              ? [
                  {
                    actor: 'Author',
                    eventType: 'revision_uploaded',
                    description: `File revisi "${paper.revisionFile}" diunggah oleh Author.`,
                    date: paper.revisionSubmittedAt || 'Baru diunggah',
                  },
                ]
              : []),
          ]

    subtabContent = `
      <div class="rev-history-timeline">
        ${historyItems
          .map(
            (h) => `
          <div class="rev-history-item">
            <div class="rev-history-dot ${h.eventType}"></div>
            <div class="rev-history-body">
              <div class="rev-history-top">
                <span class="rev-history-actor">${h.actor}</span>
                <span class="rev-history-date">${h.date}</span>
              </div>
              <div class="rev-history-desc">${h.description}</div>
            </div>
          </div>`
          )
          .join('')}
      </div>
    `
  }

  return `
  <div class="rev-manuscript-card">
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <div class="rev-deadline-pill">Deadline ${paper.deadline}</div>
      <span style="font-size:12px; font-weight:600; color:#64748b;">${paper.id}</span>
    </div>
    <div>
      <h2 class="rev-paper-heading">${paper.title}</h2>
      <div class="rev-paper-track" style="margin-top:6px;">Anonim • Track ${paper.track}</div>
    </div>

    <!-- TABS -->
    <div class="rev-manuscript-tabs">
      <button class="rev-subtab ${state.manuscriptSubtab === 'abstrak' ? 'active' : ''}" data-subtab="abstrak">Abstrak</button>
      <button class="rev-subtab ${state.manuscriptSubtab === 'manuskrip' ? 'active' : ''}" data-subtab="manuskrip">Manuskrip</button>
      <button class="rev-subtab ${state.manuscriptSubtab === 'riwayat' ? 'active' : ''}" data-subtab="riwayat">Riwayat</button>
    </div>

    <!-- TAB CONTENT -->
    ${subtabContent}

    <!-- DOWNLOAD & PREVIEW BUTTONS -->
    <div style="display:flex; gap:10px; flex-wrap:wrap;">
      <button class="rev-btn-outline" id="btn-preview-manuscript">
        Baca / Pratinjau Manuskrip
      </button>
      <button class="rev-btn-outline" id="btn-download-manuscript" data-file="${paper.fileName}">
        Unduh manuskrip
      </button>
    </div>
  </div>
  `
}

// SCREEN 3: Review Paper (Form Review)
function renderReviewPaperView(): string {
  const paper = getSelectedPaper()
  const orig = paper.originalitas || ''
  const metod = paper.metodologi || ''
  const kej = paper.kejelasan || ''
  const komen = paper.komentar || ''
  const rekom = paper.rekomendasi || ''
  const isPendingConfirm = paper.responseStatus === 'pending' && paper.id !== '-'
  const isDeclined = paper.responseStatus === 'declined' && paper.id !== '-'

  const confirmBannerHtml = isPendingConfirm
    ? `<div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:10px; padding:14px; margin-bottom:6px; font-size:12.5px; color:#1e3a8a;">
        <div style="font-weight:700; margin-bottom:4px;">Konfirmasi Kesediaan &amp; Conflict of Interest (COI)</div>
        <div style="color:#1e40af; line-height:1.5; margin-bottom:10px;">
          Pastikan tidak ada benturan kepentingan dengan topik/penulis naskah ini sebelum memulai evaluasi.
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="rev-btn-primary" id="btn-accept-assignment" style="padding:7px 14px; font-size:12.5px;">
            Terima Penugasan
          </button>
          <button type="button" class="rev-btn-outline" id="btn-toggle-decline-box" style="padding:7px 14px; font-size:12.5px; color:#b91c1c; border-color:#fecaca;">
            Tolak / Ada COI
          </button>
        </div>
        <div id="decline-assignment-box" style="display:none; margin-top:12px; padding-top:10px; border-top:1px dashed #93c5fd;">
          <div class="rev-form-group" style="margin-bottom:8px;">
            <label class="rev-form-label">Alasan Penolakan / COI</label>
            <select id="decline-reason-select" class="rev-form-select">
              <option value="Conflict of Interest (COI) dengan penulis atau afiliasi">Conflict of Interest (COI) dengan penulis atau afiliasi</option>
              <option value="Topik makalah di luar bidang kepakaran">Topik makalah di luar bidang kepakaran</option>
              <option value="Beban review / jadwal tidak mencukupi">Beban review / jadwal tidak mencukupi</option>
            </select>
          </div>
          <textarea id="decline-reason-note" class="rev-form-textarea" style="min-height:64px; margin-bottom:8px;" placeholder="Tambahkan keterangan tambahan (opsional)..."></textarea>
          <button type="button" class="rev-btn-primary" id="btn-confirm-decline-assignment" style="background:#dc2626; padding:7px 14px; font-size:12.5px;">
            Konfirmasi Penolakan Tugas
          </button>
        </div>
      </div>`
    : isDeclined
      ? `<div style="background:#fef2f2; border:1px solid #fecaca; border-radius:10px; padding:12px 14px; font-size:12.5px; color:#991b1b;">
          <strong>Penugasan Ditolak (${paper.id}):</strong> ${paper.declineReason || 'Conflict of Interest / Tidak bersedia'}. Admin dapat menugaskan reviewer lain.
        </div>`
      : ''

  return `
  <div class="rev-split-layout">
    <!-- LEFT: MANUSCRIPT CARD -->
    ${renderManuscriptCard()}

    <!-- RIGHT: FORM REVIEW -->
    <div class="rev-form-card">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h3 class="rev-card-title">Form review (${paper.id})</h3>
        <span class="rev-badge ${paper.badgeClass}">${paper.status}</span>
      </div>
      ${confirmBannerHtml}
      ${
        state.reviewErrorMsg
          ? `<div style="background:#fef2f2; border:1px solid #fecaca; color:#b91c1c; font-size:12.5px; padding:10px 12px; border-radius:8px;">${state.reviewErrorMsg}</div>`
          : ''
      }
      <form id="form-review-submit" style="display:flex; flex-direction:column; gap:14px; ${isDeclined ? 'opacity:0.55; pointer-events:none;' : ''}">
        <div class="rev-form-group">
          <label class="rev-form-label">Originalitas</label>
          <select class="rev-form-select" id="input-orig">
            <option value="" disabled ${!orig ? 'selected' : ''}>Pilih skor 1-5</option>
            <option value="5" ${orig === '5' ? 'selected' : ''}>5 - Sangat Baik / Orisinal</option>
            <option value="4" ${orig === '4' ? 'selected' : ''}>4 - Baik</option>
            <option value="3" ${orig === '3' ? 'selected' : ''}>3 - Cukup</option>
            <option value="2" ${orig === '2' ? 'selected' : ''}>2 - Kurang</option>
            <option value="1" ${orig === '1' ? 'selected' : ''}>1 - Sangat Kurang</option>
          </select>
        </div>

        <div class="rev-form-group">
          <label class="rev-form-label">Metodologi</label>
          <select class="rev-form-select" id="input-metod">
            <option value="" disabled ${!metod ? 'selected' : ''}>Pilih skor 1-5</option>
            <option value="5" ${metod === '5' ? 'selected' : ''}>5 - Sangat Kuat &amp; Valid</option>
            <option value="4" ${metod === '4' ? 'selected' : ''}>4 - Memadai &amp; Jelas</option>
            <option value="3" ${metod === '3' ? 'selected' : ''}>3 - Cukup namun perlu detail</option>
            <option value="2" ${metod === '2' ? 'selected' : ''}>2 - Kurang valid</option>
            <option value="1" ${metod === '1' ? 'selected' : ''}>1 - Sangat Lemah</option>
          </select>
        </div>

        <div class="rev-form-group">
          <label class="rev-form-label">Kejelasan tulisan</label>
          <select class="rev-form-select" id="input-kejelasan">
            <option value="" disabled ${!kej ? 'selected' : ''}>Pilih skor 1-5</option>
            <option value="5" ${kej === '5' ? 'selected' : ''}>5 - Sangat Mudah Dipahami</option>
            <option value="4" ${kej === '4' ? 'selected' : ''}>4 - Baik dan Terstruktur</option>
            <option value="3" ${kej === '3' ? 'selected' : ''}>3 - Cukup, ada beberapa typo</option>
            <option value="2" ${kej === '2' ? 'selected' : ''}>2 - Sulit diikuti</option>
            <option value="1" ${kej === '1' ? 'selected' : ''}>1 - Sangat Membingungkan</option>
          </select>
        </div>

        <div class="rev-form-group">
          <label class="rev-form-label">Komentar untuk author</label>
          <textarea class="rev-form-textarea" id="input-komentar" placeholder="Tuliskan catatan konstruktif">${komen}</textarea>
        </div>

        <div class="rev-form-group">
          <label class="rev-form-label">Rekomendasi</label>
          <select class="rev-form-select" id="input-rekom">
            <option value="" disabled ${!rekom ? 'selected' : ''}>Pilih rekomendasi</option>
            <option value="Accept" ${rekom === 'Accept' ? 'selected' : ''}>Accept</option>
            <option value="Minor Revision" ${rekom === 'Minor Revision' ? 'selected' : ''}>Minor Revision</option>
            <option value="Major Revision" ${rekom === 'Major Revision' ? 'selected' : ''}>Major Revision</option>
            <option value="Reject" ${rekom === 'Reject' ? 'selected' : ''}>Reject</option>
          </select>
        </div>

        <div style="display:flex; gap:10px; margin-top:6px; flex-wrap:wrap;">
          <button type="button" class="rev-btn-outline" id="btn-save-draft-review" style="flex:1;">
            Simpan Draft (In Review)
          </button>
          <button type="submit" class="rev-btn-primary" style="flex:1;">
            Kirim Hasil Review
          </button>
        </div>
      </form>
    </div>
  </div>
  `
}

// SCREEN 4: Hasil Review
function renderHasilReviewView(): string {
  const paper = getSelectedPaper()
  return `
  <div class="rev-split-layout">
    <!-- LEFT: MANUSCRIPT CARD -->
    ${renderManuscriptCard()}

    <!-- RIGHT: HASIL REVIEW RESULT -->
    <div class="rev-hasil-card">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h3 class="rev-card-title">Hasil review (${paper.id})</h3>
        <span class="rev-badge ${paper.badgeClass}">${paper.status}</span>
      </div>

      <div class="rev-recom-box">
        <span class="rev-recom-subtitle">REKOMENDASI</span>
        <span class="rev-recom-title">${paper.rekomendasi || 'Belum ditentukan'}</span>
      </div>

      <div class="rev-scores-list">
        <div class="rev-score-row">
          <span>Originalitas</span>
          <span class="rev-score-val">${paper.originalitas || '-'} / 5</span>
        </div>
        <div class="rev-score-row">
          <span>Metodologi</span>
          <span class="rev-score-val">${paper.metodologi || '-'} / 5</span>
        </div>
        <div class="rev-score-row">
          <span>Kejelasan</span>
          <span class="rev-score-val">${paper.kejelasan || '-'} / 5</span>
        </div>
      </div>

      <div style="font-size:13px; color:#334155; line-height:1.6;">
        <strong>Komentar:</strong> ${paper.komentar || '-'}
      </div>

      <div class="rev-time-subtle">
        ${paper.status === 'Completed' ? `Dikirim ${paper.submittedAt || 'Hari ini'}` : 'Status saat ini: In Review (Draft)'}
      </div>

      <div>
        <button class="rev-btn-outline" id="btn-edit-review" style="width:100%; justify-content:center;">
          Edit review
        </button>
      </div>
    </div>
  </div>
  `
}

// SCREEN 5: Revisi Paper (Dinamis dari database & upload revisi Author)
function renderRevisiPaperView(): string {
  const paper = getSelectedPaper()
  const hasRevision = Boolean(paper.revisionFile || paper.revisionUrl || paper.submissionStatus === 'Revised')
  const papersWithRevision = assignedPapers.filter(
    (p) => Boolean(p.revisionFile || p.revisionUrl || p.submissionStatus === 'Revised')
  )

  const switcherHtml =
    assignedPapers.length > 0
      ? `<div class="rev-paper-switcher-bar">
          <div style="display:flex; flex-direction:column; gap:2px;">
            <span style="font-size:11.5px; font-weight:700; color:#64748b; text-transform:uppercase;">Pilih Makalah</span>
            <span style="font-size:12.5px; color:#475569;">Menampilkan status revisi terbaru dari Author (${papersWithRevision.length} makalah ada revisi)</span>
          </div>
          <select class="rev-filter-select" id="revisi-select-paper" style="min-width:260px; width:auto;">
            ${assignedPapers
              .map((p) => {
                const revTag =
                  p.revisionFile || p.revisionUrl || p.submissionStatus === 'Revised' ? ' [Revisi Masuk]' : ''
                return `<option value="${p.id}" ${p.id === paper.id ? 'selected' : ''}>${p.id} — ${p.shortTitle}${revTag}</option>`
              })
              .join('')}
          </select>
        </div>`
      : ''

  if (!hasRevision) {
    const jumpButtons = papersWithRevision
      .map(
        (p) =>
          `<button type="button" class="rev-btn-outline btn-jump-revision-paper" data-paper-id="${p.id}" style="font-size:12.5px; padding:7px 14px;">
            Lihat Revisi ${p.id} (${p.shortTitle})
          </button>`
      )
      .join('')

    return `
    <div class="rev-revisi-container">
      ${switcherHtml}
      <div class="rev-card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
          <h3 class="rev-card-title">Status Revisi Paper (${paper.id})</h3>
          <span class="rev-badge rev-badge-gray">${paper.submissionStatus || paper.status}</span>
        </div>
        <p style="font-size:13.5px; color:#64748b; line-height:1.65; margin-bottom:12px;">
          <strong>${paper.title}</strong><br/>
          Author belum mengunggah file revisi terbaru untuk makalah <strong>${paper.id}</strong>.${
            paper.revisionDeadline ? ` Batas waktu revisi: <strong>${paper.revisionDeadline}</strong>.` : ''
          }
        </p>
        ${
          paper.decisionNotes
            ? `<div style="padding:12px 14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; font-size:13px; color:#334155; margin-bottom:12px;">
                <strong>Catatan Permintaan Revisi Panitia:</strong><br/>${paper.decisionNotes}
              </div>`
            : ''
        }
        ${
          jumpButtons
            ? `<div style="margin-top:14px; padding-top:14px; border-top:1px solid #f1f5f9;">
                <div style="font-size:12.5px; font-weight:600; color:#0f172a; margin-bottom:8px;">Makalah lain yang sudah mengunggah revisi:</div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">${jumpButtons}</div>
              </div>`
            : ''
        }
      </div>
    </div>`
  }

  return `
  <div class="rev-revisi-container">
    ${switcherHtml}

    <!-- TOP CARD: REVISI PAPER TERSEDIA -->
    <div class="rev-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:8px;">
        <h3 class="rev-card-title">Revisi paper tersedia (${paper.id})</h3>
        <span class="rev-badge ${paper.submissionStatus === 'Revision Required' ? 'rev-badge-yellow' : 'rev-badge-green'}">
          Status Makalah: ${paper.submissionStatus || 'Revised'}
        </span>
      </div>
      <p style="font-size:13.5px; color:#64748b; line-height:1.6;">
        <strong>${paper.title}</strong><br/>
        Author telah mengunggah versi revisi untuk paper ${paper.id}. Silakan unduh naskah revisi, periksa tanggapan author, lalu berikan evaluasi lanjutan.
      </p>

      <div class="rev-attach-grid">
        <div class="rev-pdf-card">
          <div class="rev-pdf-card-head">
            <div style="min-width:0;">
              <div style="font-size:13px; font-weight:700; color:#0f172a; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                📄 ${paper.revisionFile || `revisi_${paper.id}.pdf`}
              </div>
              <div style="font-size:11.5px; color:#64748b;">Diunggah: ${paper.revisionSubmittedAt || 'Baru dikirim'}</div>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="rev-btn-outline" id="btn-preview-revisi" style="padding:6px 10px; font-size:12px;">
                Layar Penuh
              </button>
              <button type="button" class="rev-btn-outline" id="download-manuscript-revisi" data-file="${paper.revisionFile || `revisi_${paper.id}.pdf`}" style="padding:6px 10px; font-size:12px;">
                Unduh
              </button>
            </div>
          </div>
          <div class="rev-pdf-viewer-wrap">
            <div
              class="pdf-canvas-viewer pdf-canvas-viewer-inline"
              data-pdf-url="/api/submissions/${encodeURIComponent(paper.id)}/download?type=revision&inline=1"
              aria-label="Pratinjau Revisi PDF ${paper.id}"
            ></div>
          </div>
        </div>

        <div class="rev-response-card">
          <div>
            <div style="font-size:12px; font-weight:700; color:#0f172a; text-transform:uppercase; letter-spacing:0.04em; margin-bottom:8px;">
              Catatan Revisi / Response to Reviewers dari Author
            </div>
            <div style="font-size:13px; color:#334155; line-height:1.65; white-space:pre-line; background:#ffffff; border:1px solid #e2e8f0; border-radius:8px; padding:12px 14px;">
              ${paper.revisionNotes ? paper.revisionNotes : '<span style="color:#94a3b8;">Author tidak menyertakan catatan teks tambahan.</span>'}
            </div>
          </div>
          <div style="margin-top:12px; padding-top:10px; border-top:1px dashed #cbd5e1; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; font-size:12px; color:#64748b;">
            <span>Manuskrip Awal: <strong>${paper.fileName}</strong></span>
            <button type="button" class="rev-btn-link" id="btn-preview-initial-from-revisi" style="padding:2px 6px; font-size:12px;">
              Pratinjau Manuskrip Awal
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- BOTTOM CARD: EVALUASI REVISI -->
    <div class="rev-card">
      <h3 class="rev-card-title" style="margin-bottom:16px;">Evaluasi revisi</h3>
      <div class="rev-form-group">
        <label class="rev-form-label">Catatan evaluasi / keputusan reviewer</label>
        <textarea class="rev-form-textarea" id="input-catatan-revisi" placeholder="Tuliskan hasil evaluasi revisi (mis. seluruh masukan sudah diperbaiki atau masih perlu perbaikan pada metodologi)">${state.revisiCatatan}</textarea>
      </div>

      <div style="display:flex; align-items:center; gap:12px; margin-top:20px; flex-wrap:wrap;">
        <button class="rev-btn-primary" id="btn-terima-revisi">
          Terima revisi
        </button>
        <button class="rev-btn-outline" id="btn-minta-revisi-lanjutan">
          Minta revisi lanjutan
        </button>
      </div>
    </div>
  </div>
  `
}

// SCREEN 6: My Reviews (Dinamis dari assignedPapers + riwayat)
function renderMyReviewsView(): string {
  const dynamicItems = assignedPapers
    .filter((p) => p.status === 'Completed' || p.status === 'In Review')
    .map((p) => ({
      id: p.id,
      title: p.title,
      shortTitle: p.shortTitle,
      reviewDate: p.submittedAt || 'Draft (In Review)',
      rekomendasi:
        p.rekomendasi === 'Accept'
          ? 'Diterima'
          : p.rekomendasi === 'Reject'
          ? 'Ditolak'
          : p.rekomendasi
          ? 'Revisi'
          : 'In Review',
      badgeClass:
        p.rekomendasi === 'Accept'
          ? 'rev-badge-green'
          : p.rekomendasi === 'Reject'
          ? 'rev-badge-red'
          : 'rev-badge-yellow',
      targetView: (p.status === 'Completed' ? 'hasil-review' : 'review-paper') as ReviewerView,
    }))

  const combined = [...dynamicItems]

  const filtered = combined.filter((r) => {
    const matchSearch =
      r.id.toLowerCase().includes(state.myReviewsSearch.toLowerCase()) ||
      r.title.toLowerCase().includes(state.myReviewsSearch.toLowerCase())
    const matchFilter =
      state.myReviewsFilter === 'all' ||
      (state.myReviewsFilter === 'accepted' && r.rekomendasi === 'Diterima') ||
      (state.myReviewsFilter === 'revision' && (r.rekomendasi === 'Revisi' || r.rekomendasi === 'In Review')) ||
      (state.myReviewsFilter === 'rejected' && r.rekomendasi === 'Ditolak')
    return matchSearch && matchFilter
  })

  const rows = filtered
    .map(
      (r) => `
    <tr>
      <td class="rev-table-id">${r.id}</td>
      <td class="rev-table-title" title="${r.title}">${r.shortTitle}</td>
      <td class="rev-table-date">${r.reviewDate}</td>
      <td>
        <span class="rev-badge ${r.badgeClass}">${r.rekomendasi}</span>
      </td>
      <td>
        <button class="rev-btn-link" data-open-view="${r.targetView}" data-paper-id="${r.id}">Lihat</button>
      </td>
    </tr>
  `
    )
    .join('')

  return `
  <div class="rev-filter-bar">
    <div class="rev-search-box">
      <input type="text" class="rev-search-input" id="myreviews-search" placeholder="Cari paper..." value="${state.myReviewsSearch}" />
    </div>
    <select class="rev-filter-select" id="myreviews-filter">
      <option value="all" ${state.myReviewsFilter === 'all' ? 'selected' : ''}>Semua rekomendasi</option>
      <option value="accepted" ${state.myReviewsFilter === 'accepted' ? 'selected' : ''}>Diterima</option>
      <option value="revision" ${state.myReviewsFilter === 'revision' ? 'selected' : ''}>Revisi / In Review</option>
      <option value="rejected" ${state.myReviewsFilter === 'rejected' ? 'selected' : ''}>Ditolak</option>
    </select>
  </div>

  <div class="rev-table-wrap">
    <table class="rev-table">
      <thead>
        <tr>
          <th>ID PAPER</th>
          <th>JUDUL PAPER</th>
          <th>TANGGAL REVIEW</th>
          <th>REKOMENDASI</th>
          <th>AKSI</th>
        </tr>
      </thead>
      <tbody>
        ${rows || `<tr><td colspan="5" style="text-align:center; padding:32px; color:#94a3b8;">Tidak ada riwayat review yang sesuai.</td></tr>`}
      </tbody>
    </table>
  </div>
  `
}

// SCREEN 7: Final Paper (Dinamis per selectedPaperId)
function renderFinalPaperView(): string {
  const paper = getSelectedPaper()
  const orig = parseFloat(paper.originalitas || '4')
  const metod = parseFloat(paper.metodologi || '4')
  const kej = parseFloat(paper.kejelasan || '4')
  const avg = ((orig + metod + kej) / 3).toFixed(1)
  const hasFinalFile = Boolean(paper.finalFile || paper.finalUrl)
  const revisionAcceptedInHistory = Boolean(
    paper.history?.some((h) => h.eventType === 'revision_accepted') ||
      ['Accepted', 'Camera Ready', 'Published'].includes(paper.submissionStatus || '')
  )

  return `
  <div class="rev-split-layout">
    <!-- LEFT CARD -->
    <div class="rev-card" style="display:flex; flex-direction:column; gap:16px;">
      <div class="rev-green-pill">${paper.submissionStatus || (hasFinalFile ? 'Camera Ready' : 'Dalam Proses')}</div>
      <div>
        <h2 class="rev-paper-heading">${paper.title}</h2>
        <div class="rev-paper-track" style="margin-top:6px;">Paper ID ${paper.id} • ${paper.track}</div>
      </div>

      <div style="margin-top:8px;">
        <h4 style="font-size:14px; font-weight:700; color:#0f172a; margin-bottom:12px;">Final camera-ready paper</h4>
        ${
          hasFinalFile
            ? `<div class="rev-pdf-card" style="margin-bottom:14px;">
                <div class="rev-pdf-card-head">
                  <div>
                    <div style="font-size:13px; font-weight:700; color:#0f172a;">📄 ${paper.finalFile || `final_${paper.id}.pdf`}</div>
                    <div style="font-size:11.5px; color:#64748b;">Diunggah: ${paper.finalSubmittedAt || 'Diterima sistem'}</div>
                  </div>
                  <button type="button" class="rev-btn-outline" id="btn-preview-final-pdf" style="padding:6px 12px; font-size:12px;">
                    Layar Penuh
                  </button>
                </div>
                <div class="rev-pdf-viewer-wrap">
                  <div
                    class="pdf-canvas-viewer pdf-canvas-viewer-inline"
                    data-pdf-url="/api/submissions/${encodeURIComponent(paper.id)}/download?type=final&inline=1"
                    aria-label="Pratinjau Final Paper PDF ${paper.id}"
                  ></div>
                </div>
              </div>
              <div>
                <button class="rev-btn-outline" id="btn-download-final-btn" data-file="${paper.finalFile || `final_${paper.id}.pdf`}">
                  Unduh final paper
                </button>
              </div>`
            : `<div style="padding:16px; background:#f8fafc; border:1px dashed #cbd5e1; border-radius:10px; font-size:13px; color:#64748b;">
                Author belum mengunggah dokumen Camera Ready / Final Paper untuk makalah ini.
              </div>`
        }
      </div>
    </div>

    <!-- RIGHT CARD: RINGKASAN KEPUTUSAN -->
    <div class="rev-card" style="display:flex; flex-direction:column; gap:18px;">
      <h3 class="rev-card-title">Ringkasan keputusan</h3>

      <div class="rev-scores-list" style="border-top:none; padding-top:0;">
        <div class="rev-score-row">
          <span>Originalitas</span>
          <span class="rev-score-val">${paper.originalitas ? orig.toFixed(1) : '-'}</span>
        </div>
        <div class="rev-score-row">
          <span>Metodologi</span>
          <span class="rev-score-val">${paper.metodologi ? metod.toFixed(1) : '-'}</span>
        </div>
        <div class="rev-score-row">
          <span>Kejelasan</span>
          <span class="rev-score-val">${paper.kejelasan ? kej.toFixed(1) : '-'}</span>
        </div>
        <div class="rev-score-row" style="margin-top:6px; padding-top:8px; border-top:1px dashed #e2e8f0;">
          <span style="font-weight:600; color:#0f172a;">Rata-rata</span>
          <span class="rev-score-val highlight">${paper.originalitas ? `${avg} / 5` : '-'}</span>
        </div>
      </div>

      <div class="rev-checklist">
        <div class="rev-check-item">
          <span class="rev-check-icon">${revIcons.checkCircle}</span>
          <span>Review: ${paper.status === 'Completed' ? 'Selesai' : paper.status}</span>
        </div>
        <div class="rev-check-item">
          <span class="rev-check-icon">${revIcons.checkCircle}</span>
          <span>Revisi: ${revisionAcceptedInHistory ? 'Disetujui' : paper.revisionFile ? 'Menunggu Evaluasi' : 'Belum / Tidak Ada'}</span>
        </div>
        <div class="rev-check-item">
          <span class="rev-check-icon">${revIcons.checkCircle}</span>
          <span>Final paper: ${hasFinalFile ? 'Diterima' : 'Menunggu Upload Author'}</span>
        </div>
      </div>
    </div>
  </div>
  `
}

// SCREEN 8: Notifikasi
function renderNotificationsView(): string {
  const notifItems = notificationsList.length
    ? notificationsList
        .map(
          (n) => `
    <div class="rev-notif-item" data-notif-view="${n.actionView}" data-paper-id="${n.paperId || ''}" style="cursor:pointer;">
      <div class="rev-notif-left">
        <div class="rev-notif-icon-circle">
          ${n.icon}
        </div>
        <div class="rev-notif-content">
          <span class="rev-notif-title">${n.title}</span>
          ${n.message ? `<span style="font-size:12px; color:#475569;">${n.message}</span>` : ''}
          <span class="rev-notif-time">${n.time}</span>
        </div>
      </div>
      <button class="rev-notif-more-btn" title="Opsi" onclick="event.stopPropagation();">
        ${revIcons.moreVertical}
      </button>
    </div>
  `
        )
        .join('')
    : `<div style="padding:28px; text-align:center; color:#94a3b8; font-size:13px;">Belum ada notifikasi review terbaru.</div>`

  return `
  <div class="rev-notif-card">
    <h3 class="rev-card-title">Notifikasi terbaru</h3>
    <div class="rev-notif-list">
      ${notifItems}
    </div>
  </div>
  `
}

// Profile Modal
function renderProfileModal(): string {
  if (!state.profileModalOpen) return ''
  const completedTotal = assignedPapers.filter((p) => p.status === 'Completed').length
  const initials =
    reviewerUser.name
      .split(' ')
      .filter(Boolean)
      .slice(-2)
      .map((s) => s[0])
      .join('')
      .toUpperCase() || 'RV'

  return `
  <div class="rev-modal-backdrop" id="profile-modal-backdrop">
    <div class="rev-modal">
      <div class="rev-modal-header">
        <h3 class="rev-modal-title">Profil Reviewer</h3>
        <button class="rev-modal-close" id="profile-modal-close">&times;</button>
      </div>

      <div style="display:flex; align-items:center; gap:16px; margin-bottom:20px; padding:16px; background:#f8fafc; border-radius:12px; border:1px solid #e2e8f0;">
        <div class="rev-avatar-circle" style="width:52px; height:52px; font-size:18px;">
          ${initials}
        </div>
        <div>
          <h4 style="font-size:16px; font-weight:700; color:#0f172a;">${reviewerUser.name}</h4>
          <p style="font-size:12.5px; color:#64748b;">${reviewerUser.email}</p>
          <span class="rev-badge rev-badge-green" style="margin-top:6px;">Reviewer Aktif Terverifikasi</span>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:12px; font-size:13px;">
        <div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #f1f5f9;">
          <span style="color:#64748b;">Institusi:</span>
          <span style="font-weight:600; color:#0f172a; text-align:right;">${reviewerUser.institution}</span>
        </div>
        <div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #f1f5f9;">
          <span style="color:#64748b;">Bidang Kepakaran:</span>
          <span style="font-weight:500; color:#0f172a; text-align:right;">${reviewerUser.expertise}</span>
        </div>
        <div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #f1f5f9;">
          <span style="color:#64748b;">Total Penugasan:</span>
          <span style="font-weight:700; color:#0284c7;">${assignedPapers.length} Paper</span>
        </div>
        <div style="display:flex; justify-content:space-between; padding:8px 0;">
          <span style="color:#64748b;">Review Terselesaikan:</span>
          <span style="font-weight:700; color:#166534;">${completedTotal} Paper Selesai</span>
        </div>
      </div>

      <div style="margin-top:18px; padding-top:14px; border-top:1px solid #e2e8f0;">
        <div style="font-size:13px; font-weight:700; color:#0f172a; margin-bottom:8px;">Ubah Kata Sandi</div>
        ${
          revProfilePassMsg
            ? `<div style="margin-bottom:8px; padding:8px 10px; border-radius:8px; font-size:12px; ${
                revProfilePassMsg.type === 'error'
                  ? 'background:#fef2f2; border:1px solid #fecaca; color:#b91c1c;'
                  : 'background:#f0fdf4; border:1px solid #bbf7d0; color:#166534;'
              }">${revProfilePassMsg.text}</div>`
            : ''
        }
        <form id="form-rev-change-password" style="display:flex; flex-direction:column; gap:8px;">
          <input type="password" id="rev-cur-pass" class="rev-form-input" placeholder="Kata sandi saat ini" required />
          <input type="password" id="rev-new-pass" class="rev-form-input" placeholder="Kata sandi baru (minimal 8 karakter)" minlength="8" required />
          <input type="password" id="rev-conf-pass" class="rev-form-input" placeholder="Ulangi kata sandi baru" minlength="8" required />
          <div style="margin-top:6px; display:flex; justify-content:flex-end; gap:8px;">
            <button type="button" class="rev-btn-outline" id="profile-modal-btn-close">Tutup</button>
            <button type="submit" class="rev-btn-primary">Simpan Password</button>
          </div>
        </form>
      </div>
    </div>
  </div>
  `
}

function renderPreviewModal(): string {
  if (!state.previewModalOpen) return ''
  const paper = getSelectedPaper()
  const activeType =
    state.previewDocType === 'revision' && !(paper.revisionFile || paper.revisionUrl)
      ? 'manuscript'
      : state.previewDocType === 'final' && !(paper.finalFile || paper.finalUrl)
      ? 'manuscript'
      : state.previewDocType

  const activeFileName =
    activeType === 'revision'
      ? `Blind_Revision_${paper.id}.pdf`
      : activeType === 'final'
      ? `Camera_Ready_${paper.id}.pdf`
      : `Blind_Manuscript_${paper.id}.pdf`

  const pdfInlineUrl = `/api/submissions/${encodeURIComponent(paper.id)}/download?type=${activeType}&inline=1`
  const pdfDownloadUrl = appendAuthTokenToUrl(`/api/submissions/${encodeURIComponent(paper.id)}/download?type=${activeType}`)

  return `
  <div class="rev-modal-backdrop" id="preview-modal-backdrop">
    <div class="rev-modal rev-modal-pdf">
      <div class="rev-modal-header">
        <div>
          <h3 class="rev-modal-title">Pratinjau Dokumen PDF (${paper.id})</h3>
          <div style="font-size:12px; color:#64748b; margin-top:2px;">Blind Review Mode • ${activeFileName}</div>
        </div>
        <button class="rev-modal-close" id="preview-modal-close">&times;</button>
      </div>

      <div class="rev-preview-doc-tabs">
        <button type="button" class="rev-preview-doc-tab ${activeType === 'manuscript' ? 'active' : ''}" data-preview-type="manuscript">
          Manuskrip Awal
        </button>
        ${
          paper.revisionFile || paper.revisionUrl
            ? `<button type="button" class="rev-preview-doc-tab ${activeType === 'revision' ? 'active' : ''}" data-preview-type="revision">
                File Revisi Author
              </button>`
            : ''
        }
        ${
          paper.finalFile || paper.finalUrl
            ? `<button type="button" class="rev-preview-doc-tab ${activeType === 'final' ? 'active' : ''}" data-preview-type="final">
                Final Paper
              </button>`
            : ''
        }
      </div>

      <div class="rev-pdf-viewer-wrap" style="border:1px solid #e2e8f0; border-radius:10px; overflow:hidden;">
        <div
          class="pdf-canvas-viewer pdf-canvas-viewer-modal"
          data-pdf-url="${pdfInlineUrl}"
          aria-label="Pratinjau PDF ${paper.id}"
        ></div>
      </div>

      <div style="margin-top:14px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
        <div style="font-size:12px; color:#64748b;">
          <strong>Judul:</strong> ${paper.title}
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a href="${pdfDownloadUrl}" target="_blank" rel="noopener" class="rev-btn-outline" style="text-decoration:none; padding:8px 14px; font-size:12.5px;">
            Unduh PDF
          </a>
          <button class="rev-btn-primary" id="preview-modal-btn-close">Tutup Pratinjau</button>
        </div>
      </div>
    </div>
  </div>`
}

// ─────────────────────────────────────────
// HEADER TITLES & SUBTITLES PER VIEW
// ─────────────────────────────────────────
function getHeaderInfo(): { title: string; subtitle: string } {
  switch (state.currentView) {
    case 'dashboard':
      return {
        title: 'Dashboard Reviewer',
        subtitle: 'Ringkasan tugas dan progres review Anda.',
      }
    case 'assigned-papers':
      return {
        title: 'Assigned Papers',
        subtitle: 'Daftar paper yang ditugaskan untuk Anda review.',
      }
    case 'review-paper':
      return {
        title: 'Review Paper',
        subtitle: 'Baca manuskrip dan isi formulir penilaian.',
      }
    case 'hasil-review':
      return {
        title: 'Hasil Review',
        subtitle: 'Ringkasan skor dan rekomendasi review.',
      }
    case 'revisi-paper':
      return {
        title: 'Revisi Paper',
        subtitle: 'Periksa perubahan yang dikirimkan author.',
      }
    case 'my-reviews':
      return {
        title: 'My Reviews',
        subtitle: 'Riwayat review yang telah Anda kirimkan.',
      }
    case 'final-paper':
      return {
        title: 'Final Paper',
        subtitle: 'Paper telah diterima untuk publikasi.',
      }
    case 'notifications':
      return {
        title: 'Notifikasi',
        subtitle: 'Pembaruan terbaru terkait penugasan review.',
      }
  }
}

async function hydrateReviewerFromApi(email: string) {
  let data: {
    reviewer?: { name: string; email: string; institution: string; expertise: string }
    assignedPapers: AssignedPaperItem[]
    notifications: Array<{ id: string; paperId?: string; title: string; message?: string; time: string; actionView: string }>
  } | null = null
  try {
    data = await apiRequest(`/api/reviewer/bootstrap?email=${encodeURIComponent(email)}`)
  } catch (err) {
    const status = (err as { status?: number })?.status
    if (status === 401 || status === 403) {
      clearSavedAuthSession('reviewer')
      window.location.replace('/?page=login')
    }
    return
  }
  if (!data) return
  if (data.reviewer) {
    reviewerUser.name = data.reviewer.name
    reviewerUser.email = data.reviewer.email
    reviewerUser.institution = data.reviewer.institution
    reviewerUser.expertise = data.reviewer.expertise
  }
  if (Array.isArray(data.assignedPapers)) {
    assignedPapers.splice(0, assignedPapers.length, ...data.assignedPapers)
    if (assignedPapers.length > 0 && !assignedPapers.some((p) => p.id === state.selectedPaperId)) {
      state.selectedPaperId = assignedPapers[0].id
    }
  }
  if (Array.isArray(data.notifications)) {
    const mapped = data.notifications.map((n) => ({
      id: n.id,
      paperId: n.paperId || undefined,
      icon: revIcons.document,
      title: n.title,
      message: n.message || undefined,
      time: n.time,
      read: Boolean((n as { read?: boolean }).read),
      actionView: (n.actionView || 'assigned-papers') as ReviewerView,
    }))
    notificationsList.splice(0, notificationsList.length, ...mapped)
  }
  renderReviewerApp()
}

// ─────────────────────────────────────────
// MAIN APP COMPONENT
// ─────────────────────────────────────────
export function renderReviewerApp(containerSelector = '#reviewer-app') {
  saveReviewerViewState()
  const container = document.querySelector<HTMLDivElement>(containerSelector)
  if (!container) return

  // Jika belum login sebagai reviewer, arahkan ke halaman login terpadu
  if (!state.isLoggedIn) {
    revMobileMenuOpen = false
    window.location.replace('/?page=login')
    return
  }

  const headerInfo = getHeaderInfo()

  // Determine which sidebar item is active
  const isDashboardActive = state.currentView === 'dashboard'
  const isMyReviewsActive = state.currentView === 'my-reviews' || state.currentView === 'hasil-review' || state.currentView === 'final-paper'
  const isAssignedActive = state.currentView === 'assigned-papers' || state.currentView === 'review-paper' || state.currentView === 'revisi-paper'
  const isNotifActive = state.currentView === 'notifications'

  // Render view body
  let viewHTML = ''
  if (state.currentView === 'dashboard') viewHTML = renderDashboardView()
  else if (state.currentView === 'assigned-papers') viewHTML = renderAssignedPapersView()
  else if (state.currentView === 'review-paper') viewHTML = renderReviewPaperView()
  else if (state.currentView === 'hasil-review') viewHTML = renderHasilReviewView()
  else if (state.currentView === 'revisi-paper') viewHTML = renderRevisiPaperView()
  else if (state.currentView === 'my-reviews') viewHTML = renderMyReviewsView()
  else if (state.currentView === 'final-paper') viewHTML = renderFinalPaperView()
  else if (state.currentView === 'notifications') viewHTML = renderNotificationsView()

  container.innerHTML = `
  <div class="rev-layout">
    <div class="rev-mobile-backdrop ${revMobileMenuOpen ? 'open' : ''}" id="rev-mobile-backdrop"></div>
    <!-- SIDEBAR -->
    <aside class="rev-sidebar ${revMobileMenuOpen ? 'mobile-open' : ''}" id="rev-sidebar">
      <div class="rev-brand" id="rev-brand-logo" title="PubDesk Reviewer Portal">
        <div class="rev-brand-logo">P</div>
        PubDesk
      </div>

      <nav class="rev-nav">
        <button class="rev-nav-item ${isDashboardActive ? 'active' : ''}" id="nav-rev-dashboard">
          ${revIcons.dashboard} Dashboard
        </button>
        <button class="rev-nav-item ${isMyReviewsActive ? 'active' : ''}" id="nav-rev-my-reviews">
          ${revIcons.myReviews} My Reviews
        </button>
        <button class="rev-nav-item ${isAssignedActive ? 'active' : ''}" id="nav-rev-assigned">
          ${revIcons.assigned} Assigned Papers
        </button>
        <button class="rev-nav-item ${isNotifActive ? 'active' : ''}" id="nav-rev-notifications">
          ${revIcons.bell} Notifikasi
          ${
            notificationsList.some((n) => !n.read)
              ? `<span style="margin-left:auto; background:#ef4444; color:#ffffff; font-size:10.5px; font-weight:700; padding:1px 7px; border-radius:999px;">${notificationsList.filter((n) => !n.read).length}</span>`
              : ''
          }
        </button>
        <button class="rev-nav-item" id="nav-rev-profile">
          ${revIcons.user} Profil
        </button>
        <button class="rev-nav-item" id="nav-rev-logout">
          ${revIcons.logout} Logout
        </button>
      </nav>

      <!-- SIDEBAR FOOTER: USER CARD -->
      <div class="rev-sidebar-footer" id="rev-user-card" title="Klik untuk membuka profil">
        <div class="rev-avatar-circle">
          ${getReviewerInitials(reviewerUser.name)}
        </div>
        <div class="rev-user-meta">
          <span class="rev-user-name">${reviewerUser.name}</span>
          <span class="rev-user-role">${reviewerUser.role}</span>
        </div>
      </div>
    </aside>

    <!-- MAIN BODY -->
    <main class="rev-main">
      <!-- TOP BAR -->
      <header class="rev-topbar">
        <div class="rev-topbar-left">
          <button type="button" class="rev-mobile-menu-btn" id="btn-rev-mobile-menu" aria-label="Buka menu reviewer">
            ${revIcons.menu}
          </button>
          <div class="rev-topbar-title">
            <h1>${headerInfo.title}</h1>
            <p>${headerInfo.subtitle}</p>
          </div>
        </div>
        <div class="rev-topbar-actions">
          <button class="rev-icon-btn" id="rev-btn-bell" title="Notifikasi Review">
            ${revIcons.bell}
            ${notificationsList.some((n) => !n.read) ? '<span class="rev-badge-dot"></span>' : ''}
          </button>
          <div class="rev-top-avatar" id="rev-btn-avatar" title="${reviewerUser.name}">
            ${getReviewerInitials(reviewerUser.name)}
          </div>
        </div>
      </header>

      <!-- QUICK SCREEN SWITCHER (allows testing & inspecting all 8 screenshot views in 1 click) -->
      <div class="rev-quick-views">
        <span style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; padding:0 8px; letter-spacing:0.05em;">Screens:</span>
        <button class="rev-quick-pill ${state.currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">1. Dashboard Reviewer</button>
        <button class="rev-quick-pill ${state.currentView === 'assigned-papers' ? 'active' : ''}" data-view="assigned-papers">2. Assigned Papers</button>
        <button class="rev-quick-pill ${state.currentView === 'review-paper' ? 'active' : ''}" data-view="review-paper">3. Review Paper</button>
        <button class="rev-quick-pill ${state.currentView === 'hasil-review' ? 'active' : ''}" data-view="hasil-review">4. Hasil Review</button>
        <button class="rev-quick-pill ${state.currentView === 'revisi-paper' ? 'active' : ''}" data-view="revisi-paper">5. Revisi Paper</button>
        <button class="rev-quick-pill ${state.currentView === 'my-reviews' ? 'active' : ''}" data-view="my-reviews">6. My Reviews</button>
        <button class="rev-quick-pill ${state.currentView === 'final-paper' ? 'active' : ''}" data-view="final-paper">7. Final Paper</button>
        <button class="rev-quick-pill ${state.currentView === 'notifications' ? 'active' : ''}" data-view="notifications">8. Notifikasi</button>
      </div>

      <!-- CONTENT BODY -->
      <div class="rev-content-body">
        ${viewHTML}
      </div>
    </main>
  </div>

  ${renderProfileModal()}
  ${renderPreviewModal()}
  `

  attachReviewerListeners()
  hydratePdfPreviewContainers()
}

// ─────────────────────────────────────────
// EVENT LISTENERS FOR REVIEWER PORTAL
// ─────────────────────────────────────────
function attachReviewerListeners() {
  const closeRevDrawer = () => {
    revMobileMenuOpen = false
    document.getElementById('rev-sidebar')?.classList.remove('mobile-open')
    document.getElementById('rev-mobile-backdrop')?.classList.remove('open')
  }

  document.getElementById('btn-rev-mobile-menu')?.addEventListener('click', () => {
    revMobileMenuOpen = !revMobileMenuOpen
    document.getElementById('rev-sidebar')?.classList.toggle('mobile-open', revMobileMenuOpen)
    document.getElementById('rev-mobile-backdrop')?.classList.toggle('open', revMobileMenuOpen)
  })

  document.getElementById('rev-mobile-backdrop')?.addEventListener('click', closeRevDrawer)

  // Brand Logo -> Dashboard
  document.getElementById('rev-brand-logo')?.addEventListener('click', () => {
    revMobileMenuOpen = false
    state.currentView = 'dashboard'
    renderReviewerApp()
  })

  // Sidebar navigation
  document.getElementById('nav-rev-dashboard')?.addEventListener('click', () => {
    revMobileMenuOpen = false
    state.currentView = 'dashboard'
    renderReviewerApp()
    if (reviewerUser.email) void hydrateReviewerFromApi(reviewerUser.email)
  })

  document.getElementById('nav-rev-my-reviews')?.addEventListener('click', () => {
    revMobileMenuOpen = false
    state.currentView = 'my-reviews'
    renderReviewerApp()
  })

  document.getElementById('nav-rev-assigned')?.addEventListener('click', () => {
    revMobileMenuOpen = false
    state.currentView = 'assigned-papers'
    renderReviewerApp()
    if (reviewerUser.email) void hydrateReviewerFromApi(reviewerUser.email)
  })

  const openReviewerNotifications = () => {
    revMobileMenuOpen = false
    state.currentView = 'notifications'
    notificationsList.forEach((n) => {
      n.read = true
    })
    renderReviewerApp()
    if (reviewerUser.email) {
      apiRequest('/api/notifications/read-all', {
        method: 'PATCH',
        body: JSON.stringify({ audience: 'reviewer', userEmail: reviewerUser.email }),
      })
        .then(() => hydrateReviewerFromApi(reviewerUser.email))
        .catch(() => {})
    }
  }

  document.getElementById('nav-rev-notifications')?.addEventListener('click', openReviewerNotifications)

  document.getElementById('nav-rev-profile')?.addEventListener('click', () => {
    revMobileMenuOpen = false
    revProfilePassMsg = null
    state.profileModalOpen = true
    renderReviewerApp()
  })

  document.getElementById('rev-user-card')?.addEventListener('click', () => {
    revMobileMenuOpen = false
    revProfilePassMsg = null
    state.profileModalOpen = true
    renderReviewerApp()
  })

  document.getElementById('rev-btn-avatar')?.addEventListener('click', () => {
    revProfilePassMsg = null
    state.profileModalOpen = true
    renderReviewerApp()
  })

  document.getElementById('rev-btn-bell')?.addEventListener('click', openReviewerNotifications)

  document.getElementById('nav-rev-logout')?.addEventListener('click', () => {
    revMobileMenuOpen = false
    if (confirm('Apakah Anda ingin keluar dari Portal Reviewer?')) {
      state.isLoggedIn = false
      clearSavedAuthSession('reviewer')
      window.location.href = '/'
    }
  })

  document.getElementById('form-rev-change-password')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const currentPassword = (document.getElementById('rev-cur-pass') as HTMLInputElement)?.value || ''
    const newPassword = (document.getElementById('rev-new-pass') as HTMLInputElement)?.value || ''
    const confirmPass = (document.getElementById('rev-conf-pass') as HTMLInputElement)?.value || ''
    if (newPassword.length < 8) {
      revProfilePassMsg = { type: 'error', text: 'Kata sandi baru minimal harus 8 karakter.' }
      renderReviewerApp()
      return
    }
    if (newPassword !== confirmPass) {
      revProfilePassMsg = { type: 'error', text: 'Konfirmasi kata sandi baru tidak cocok.' }
      renderReviewerApp()
      return
    }
    try {
      await apiRequest('/api/auth/change-password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      revProfilePassMsg = { type: 'success', text: 'Kata sandi berhasil diperbarui.' }
      renderReviewerApp()
    } catch (err) {
      revProfilePassMsg = {
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengubah kata sandi.',
      }
      renderReviewerApp()
    }
  })

  // Quick View Selector pills
  document.querySelectorAll<HTMLButtonElement>('.rev-quick-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const view = pill.dataset.view as ReviewerView
      if (view) {
        state.currentView = view
        renderReviewerApp()
        if (reviewerUser.email && ['revisi-paper', 'final-paper', 'assigned-papers', 'notifications', 'review-paper'].includes(view)) {
          hydrateReviewerFromApi(reviewerUser.email)
        }
      }
    })
  })

  // Dynamic view triggers (e.g. data-open-view attributes)
  document.querySelectorAll<HTMLElement>('[data-open-view]').forEach((el) => {
    el.addEventListener('click', () => {
      const targetView = el.dataset.openView as ReviewerView
      const pid = el.dataset.paperId
      if (pid) state.selectedPaperId = pid
      if (targetView) {
        state.reviewErrorMsg = ''
        state.currentView = targetView
        renderReviewerApp()
      }
    })
  })

  // Assigned Papers table row click
  document.querySelectorAll<HTMLElement>('.assigned-row').forEach((row) => {
    row.addEventListener('click', () => {
      const paperId = row.dataset.paperId
      if (!paperId) return
      state.selectedPaperId = paperId
      state.reviewErrorMsg = ''
      const paper = getSelectedPaper()
      state.currentView = paper.status === 'Completed' ? 'hasil-review' : 'review-paper'
      renderReviewerApp()
    })
  })

  // Notification item click
  document.querySelectorAll<HTMLElement>('[data-notif-view]').forEach((item) => {
    item.addEventListener('click', () => {
      const targetView = item.dataset.notifView as ReviewerView
      const paperId = item.dataset.paperId
      if (paperId) state.selectedPaperId = paperId
      if (targetView) {
        state.currentView = targetView
        renderReviewerApp()
        if (reviewerUser.email) {
          hydrateReviewerFromApi(reviewerUser.email)
        }
      }
    })
  })

  // Revisi Paper: paper selector & quick jump buttons
  document.getElementById('revisi-select-paper')?.addEventListener('change', (e) => {
    const pid = (e.target as HTMLSelectElement).value
    if (pid) {
      state.selectedPaperId = pid
      state.revisiCatatan = ''
      renderReviewerApp()
    }
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-jump-revision-paper').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.paperId
      if (pid) {
        state.selectedPaperId = pid
        state.revisiCatatan = ''
        renderReviewerApp()
      }
    })
  })

  // Search & Filter Assigned Papers
  const assignedSearchInput = document.getElementById('assigned-search') as HTMLInputElement | null
  assignedSearchInput?.addEventListener('input', (e) => {
    state.assignedSearch = (e.target as HTMLInputElement).value
    renderReviewerApp()
  })

  const assignedFilterSelect = document.getElementById('assigned-filter') as HTMLSelectElement | null
  assignedFilterSelect?.addEventListener('change', (e) => {
    state.assignedFilter = (e.target as HTMLSelectElement).value
    renderReviewerApp()
  })

  // Search & Filter My Reviews
  const myReviewsSearchInput = document.getElementById('myreviews-search') as HTMLInputElement | null
  myReviewsSearchInput?.addEventListener('input', (e) => {
    state.myReviewsSearch = (e.target as HTMLInputElement).value
    renderReviewerApp()
  })

  const myReviewsFilterSelect = document.getElementById('myreviews-filter') as HTMLSelectElement | null
  myReviewsFilterSelect?.addEventListener('change', (e) => {
    state.myReviewsFilter = (e.target as HTMLSelectElement).value
    renderReviewerApp()
  })

  // Manuscript subtabs switcher
  document.querySelectorAll<HTMLButtonElement>('.rev-subtab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const sub = tab.dataset.subtab as 'abstrak' | 'manuskrip' | 'riwayat'
      if (sub) {
        state.manuscriptSubtab = sub
        renderReviewerApp()
      }
    })
  })

  // Manuscript preview & downloads
  document.getElementById('btn-preview-manuscript')?.addEventListener('click', () => {
    state.previewDocType = 'manuscript'
    state.previewModalOpen = true
    renderReviewerApp()
  })

  document.getElementById('btn-preview-revisi-inline')?.addEventListener('click', () => {
    state.previewDocType = 'revision'
    state.previewModalOpen = true
    renderReviewerApp()
  })

  document.getElementById('btn-preview-revisi')?.addEventListener('click', () => {
    state.previewDocType = 'revision'
    state.previewModalOpen = true
    renderReviewerApp()
  })

  document.getElementById('btn-preview-initial-from-revisi')?.addEventListener('click', () => {
    state.previewDocType = 'manuscript'
    state.previewModalOpen = true
    renderReviewerApp()
  })

  document.getElementById('btn-preview-final-pdf')?.addEventListener('click', () => {
    state.previewDocType = 'final'
    state.previewModalOpen = true
    renderReviewerApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.rev-preview-doc-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.previewType as 'manuscript' | 'revision' | 'final'
      if (t) {
        state.previewDocType = t
        renderReviewerApp()
      }
    })
  })

  document.getElementById('btn-download-manuscript')?.addEventListener('click', (e) => {
    const file = (e.currentTarget as HTMLElement).dataset.file || 'manuscript.pdf'
    const paper = getSelectedPaper()
    window.open(appendAuthTokenToUrl(`/api/submissions/${encodeURIComponent(paper.id)}/download?type=manuscript`), '_blank')
    showToast(`Mengunduh manuskrip: ${file}`)
  })

  document.getElementById('download-manuscript-revisi')?.addEventListener('click', () => {
    const paper = getSelectedPaper()
    if (!paper.revisionFile && !paper.revisionUrl) {
      showToast('File revisi belum tersedia untuk diunduh.')
      return
    }
    window.open(appendAuthTokenToUrl(`/api/submissions/${encodeURIComponent(paper.id)}/download?type=revision`), '_blank')
    showToast(`Mengunduh file revisi: ${paper.revisionFile || `revisi_${paper.id}.pdf`}`)
  })

  document.getElementById('btn-download-final-btn')?.addEventListener('click', () => {
    const paper = getSelectedPaper()
    if (!paper.finalFile && !paper.finalUrl) {
      showToast('File final paper belum diunggah oleh author.')
      return
    }
    window.open(appendAuthTokenToUrl(`/api/submissions/${encodeURIComponent(paper.id)}/download?type=final`), '_blank')
    showToast(`Mengunduh final paper: ${paper.finalFile || `final_${paper.id}.pdf`}`)
  })

  // Assignment Accept / Decline (COI)
  document.getElementById('btn-accept-assignment')?.addEventListener('click', async () => {
    const paper = getSelectedPaper()
    if (!paper.assignmentId) return
    try {
      await apiRequest(`/api/assignments/${paper.assignmentId}/respond`, {
        method: 'POST',
        body: JSON.stringify({ decision: 'accepted' }),
      })
      paper.responseStatus = 'accepted'
      showToast(`Penugasan review ${paper.id} diterima.`)
      renderReviewerApp()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengonfirmasi penugasan.')
    }
  })

  document.getElementById('btn-toggle-decline-box')?.addEventListener('click', () => {
    const box = document.getElementById('decline-assignment-box')
    if (box) {
      box.style.display = box.style.display === 'none' ? '' : 'none'
    }
  })

  document.getElementById('btn-confirm-decline-assignment')?.addEventListener('click', async () => {
    const paper = getSelectedPaper()
    if (!paper.assignmentId) return
    const selReason = (document.getElementById('decline-reason-select') as HTMLSelectElement)?.value || ''
    const note = (document.getElementById('decline-reason-note') as HTMLTextAreaElement)?.value.trim() || ''
    const reason = note ? `${selReason} — ${note}` : selReason
    try {
      await apiRequest(`/api/assignments/${paper.assignmentId}/respond`, {
        method: 'POST',
        body: JSON.stringify({ decision: 'declined', reason }),
      })
      paper.responseStatus = 'declined'
      paper.declineReason = reason
      showToast(`Penugasan ${paper.id} ditolak & dilaporkan ke Admin.`)
      renderReviewerApp()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengirim penolakan tugas.')
    }
  })

  const saveReviewAction = async (isFinal: boolean) => {
    const orig = (document.getElementById('input-orig') as HTMLSelectElement)?.value || ''
    const metod = (document.getElementById('input-metod') as HTMLSelectElement)?.value || ''
    const kej = (document.getElementById('input-kejelasan') as HTMLSelectElement)?.value || ''
    const komen = (document.getElementById('input-komentar') as HTMLTextAreaElement)?.value.trim() || ''
    const rekom = (document.getElementById('input-rekom') as HTMLSelectElement)?.value || ''

    if (isFinal && (!orig || !metod || !kej || !komen || !rekom)) {
      state.reviewErrorMsg =
        'Harap lengkapi seluruh skor penilaian, komentar, dan rekomendasi sebelum mengirim hasil review.'
      renderReviewerApp()
      return
    }

    const paper = getSelectedPaper()
    if (orig) paper.originalitas = orig
    if (metod) paper.metodologi = metod
    if (kej) paper.kejelasan = kej
    paper.komentar = komen
    if (rekom) paper.rekomendasi = rekom

    if (isFinal) {
      paper.status = 'Completed'
      paper.badgeClass = 'rev-badge-green'
      paper.submittedAt = 'Hari ini'
      state.reviewErrorMsg = ''
      showToast(`Hasil review ${paper.id} berhasil dikirim (Status: Completed)!`)
      state.currentView = 'hasil-review'
    } else {
      paper.status = 'In Review'
      paper.badgeClass = 'rev-badge-yellow'
      state.reviewErrorMsg = ''
      showToast(`Draft penilaian ${paper.id} disimpan (Status tetap In Review).`)
    }
    try {
      await apiRequest(`/api/reviews/${encodeURIComponent(paper.id)}`, {
        method: 'POST',
        body: JSON.stringify({
          reviewerName: reviewerUser.name,
          originalitas: orig,
          metodologi: metod,
          kejelasan: kej,
          komentar: komen,
          rekomendasi: rekom,
          isFinal,
        }),
      })
      if (reviewerUser.email) await hydrateReviewerFromApi(reviewerUser.email)
    } catch {
      renderReviewerApp()
    }
  }

  document.getElementById('btn-save-draft-review')?.addEventListener('click', () => {
    saveReviewAction(false)
  })

  // Review Paper Form Submission (Final Submit -> Completed)
  const formReview = document.getElementById('form-review-submit') as HTMLFormElement | null
  formReview?.addEventListener('submit', (e) => {
    e.preventDefault()
    saveReviewAction(true)
  })

  // Edit Review button
  document.getElementById('btn-edit-review')?.addEventListener('click', () => {
    state.currentView = 'review-paper'
    renderReviewerApp()
  })

  // Revisi Paper: Terima revisi
  document.getElementById('btn-terima-revisi')?.addEventListener('click', async () => {
    const notes = (document.getElementById('input-catatan-revisi') as HTMLTextAreaElement)?.value.trim() || ''
    const paper = getSelectedPaper()
    state.revisiCatatan = notes
    try {
      await apiRequest(`/api/reviews/${encodeURIComponent(paper.id)}/revision-evaluation`, {
        method: 'POST',
        body: JSON.stringify({
          reviewerName: reviewerUser.name,
          decision: 'accept',
          notes,
        }),
      })
      state.revisiCatatan = ''
      showToast(`Evaluasi revisi ${paper.id} diterima & tercatat di riwayat!`)
      state.currentView = 'final-paper'
      if (reviewerUser.email) await hydrateReviewerFromApi(reviewerUser.email)
      else renderReviewerApp()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan evaluasi revisi.')
    }
  })

  // Revisi Paper: Minta revisi lanjutan
  document.getElementById('btn-minta-revisi-lanjutan')?.addEventListener('click', async () => {
    const notes = (document.getElementById('input-catatan-revisi') as HTMLTextAreaElement)?.value.trim() || ''
    const paper = getSelectedPaper()
    state.revisiCatatan = notes
    try {
      await apiRequest(`/api/reviews/${encodeURIComponent(paper.id)}/revision-evaluation`, {
        method: 'POST',
        body: JSON.stringify({
          reviewerName: reviewerUser.name,
          decision: 'request_more',
          notes,
        }),
      })
      state.revisiCatatan = ''
      showToast(`Permintaan revisi lanjutan untuk ${paper.id} telah dikirim ke Author & tercatat di riwayat.`)
      state.currentView = 'assigned-papers'
      if (reviewerUser.email) await hydrateReviewerFromApi(reviewerUser.email)
      else renderReviewerApp()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengirim permintaan revisi lanjutan.')
    }
  })

  // Profile Modal Closes
  document.getElementById('profile-modal-close')?.addEventListener('click', () => {
    state.profileModalOpen = false
    renderReviewerApp()
  })

  document.getElementById('profile-modal-btn-close')?.addEventListener('click', () => {
    state.profileModalOpen = false
    renderReviewerApp()
  })

  document.getElementById('profile-modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      state.profileModalOpen = false
      renderReviewerApp()
    }
  })

  document.getElementById('preview-modal-close')?.addEventListener('click', () => {
    state.previewModalOpen = false
    renderReviewerApp()
  })

  document.getElementById('preview-modal-btn-close')?.addEventListener('click', () => {
    state.previewModalOpen = false
    renderReviewerApp()
  })

  document.getElementById('preview-modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      state.previewModalOpen = false
      renderReviewerApp()
    }
  })
}

// Auto-run if container is present on page load
if (document.querySelector('#reviewer-app')) {
  restoreReviewerViewState()
  renderReviewerApp('#reviewer-app')
  if (state.isLoggedIn && reviewerUser.email) {
    hydrateReviewerFromApi(reviewerUser.email)
  }
}
