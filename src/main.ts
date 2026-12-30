import './style.css'
import { apiRequest, apiSafeGet, apiUploadPdf, apiUploadPaymentProof, apiUploadAttendanceProof, resolveApiUrl } from './api'
import { getSavedAuthSession, saveAuthSession, clearSavedAuthSession, appendAuthTokenToUrl } from './authSession'

// ─────────────────────────────────────────
// TYPES & DATA INTERFACES
// ─────────────────────────────────────────
interface Conference {
  id: string
  title: string
  shortName: string
  tagline: string
  location: string
  dates: string
  dateRange: string
  imageUrl?: string
  colorFrom: string
  colorTo: string
  description: string
  topics: string[]
  fees: {
    category: string
    earlyBird: string
    regular: string
    onSite: string
    earlyBirdUsd?: string
    regularUsd?: string
    onSiteUsd?: string
  }[]
  deadlines: { label: string; date: string; status: 'urgent' | 'soon' | 'normal' }[]
  timeline: { label: string; date: string; status: 'done' | 'active' | 'upcoming' }[]
  registrationOpen: boolean
  cfpSummary: string
  cfpRequirements: string[]
  registrationTerms: string[]
  paymentInfo?: string
}

interface User {
  name: string
  email: string
  institution?: string
  password?: string
  role: 'author' | 'reviewer' | 'admin'
}

type PaperStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Revision Required'
  | 'Revised'
  | 'Accepted'
  | 'Rejected'
  | 'Camera Ready'
  | 'Published'

interface ReviewerNote {
  reviewer: string
  note: string
  originalitas?: number
  metodologi?: number
  kejelasan?: number
  rekomendasi?: 'Accept' | 'Minor Revision' | 'Major Revision' | 'Reject'
}

interface DecisionHistoryEntry {
  round: number
  date: string
  status: PaperStatus
  notes?: string
  revisionDeadline?: string
}

interface Submission {
  id: string
  paperId: string
  title: string
  authors: string
  authorEmail?: string
  affiliation: string
  category: string
  conference: string
  status: PaperStatus
  submittedAt: string
  abstract?: string
  keywords?: string
  manuscriptFile?: string
  reviewerNotes?: ReviewerNote[]
  revisionDeadline?: string
  revisionFile?: string
  revisionNotes?: string
  revisionSubmittedAt?: string
  finalFile?: string
  finalSubmittedAt?: string
  presenterPaid?: boolean
  presenterRegStatus?: string
  decisionNotes?: string
  decisionHistory?: DecisionHistoryEntry[]
  publicationInfo?: {
    proceedings: string
    isbn: string
    doi: string
    deadline: string
  }
}

interface AuthorNotification {
  id: string
  userEmail?: string
  title: string
  message: string
  time: string
  read: boolean
}

interface TransactionItem {
  id: string
  invoiceNumber: string
  registrationId: string
  conferenceId: string
  conferenceShortName: string
  userEmail: string
  userName: string
  amount: string
  currency: string
  paymentMethod: string
  senderName: string
  transferDate: string
  notes?: string
  proofFile?: string
  proofUrl?: string
  status: 'Menunggu Pembayaran' | 'Menunggu Verifikasi' | 'Lunas' | 'Ditolak'
  rejectionReason?: string
  verifiedBy?: string
  createdAt: string
  paidAt?: string
  verifiedAt?: string
}

interface SeminarRegistration {
  id: string
  conferenceId: string
  conferenceShortName: string
  userEmail: string
  userName: string
  institution: string
  category: string
  participationType: string
  phone: string
  feeAmount: string
  registeredAt: string
  status: 'Menunggu Pembayaran' | 'Menunggu Verifikasi' | 'Terdaftar' | 'Dibatalkan'
  checkedIn?: boolean
  checkedInAt?: string
  attendanceProofFile?: string
  attendanceProofUrl?: string
  attendanceNotes?: string
  attendanceSubmittedAt?: string
  transaction?: TransactionItem
}

interface ActivityItem {
  id: string
  title: string
  time: string
}

// ─────────────────────────────────────────
// RUNTIME STATE (HYDRATED FROM MYSQL API)
// ─────────────────────────────────────────
const emptyConferencePlaceholder: Conference = {
  id: 'loading',
  title: 'Memuat data konferensi...',
  shortName: 'PubDesk',
  tagline: '',
  location: '-',
  dates: '-',
  dateRange: '-',
  imageUrl: '',
  colorFrom: '#dbeafe',
  colorTo: '#eff6ff',
  description: '',
  topics: [],
  fees: [],
  deadlines: [],
  timeline: [],
  registrationOpen: true,
  cfpSummary: '',
  cfpRequirements: [],
  registrationTerms: [],
}

const registrationsDB: SeminarRegistration[] = []
const authorNotificationsDB: AuthorNotification[] = []
const submissionsDB: Submission[] = []
const activityLogDB: ActivityItem[] = []
const conferences: Conference[] = []

const publicSessionsDB: {
  id: string
  conferenceId: string
  conference: string
  name: string
  time: string
  location: string
  chair?: string
  paperIds?: string[]
  paperTitles?: string[]
  paperCount: number
}[] = []

const publishedPapersDB: {
  paperId: string
  title: string
  authors: string
  affiliation: string
  proceedings: string
  doi: string
  pages: string
  status: string
}[] = []

// ─────────────────────────────────────────
// SVG ICONS
// ─────────────────────────────────────────
const icons = {
  image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <path d="M21 15l-5-5L5 21"/>
  </svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
    <rect x="3" y="4" width="18" height="18" rx="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>`,
  location: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
    <circle cx="12" cy="9" r="2.5"/>
  </svg>`,
  arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M19 12H5M12 5l-7 7 7 7"/>
  </svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M5 12h14M12 5l7 7-7 7"/>
  </svg>`,
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
    <rect x="3" y="3" width="7" height="7" rx="1.5"/>
    <rect x="14" y="3" width="7" height="7" rx="1.5"/>
    <rect x="14" y="14" width="7" height="7" rx="1.5"/>
    <rect x="3" y="14" width="7" height="7" rx="1.5"/>
  </svg>`,
  document: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <polyline points="10 9 9 9 8 9"/>
  </svg>`,
  send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>`,
  bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 01-3.46 0"/>
  </svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>`,
  checkCircle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>`,
  alertCircle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>`,
  cloudUpload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>
    <path d="M12 12v9"/>
    <path d="m16 16-4-4-4 4"/>
  </svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <line x1="3" y1="6" x2="21" y2="6"/>
    <line x1="3" y1="12" x2="21" y2="12"/>
    <line x1="3" y1="18" x2="21" y2="18"/>
  </svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>`,
  eyeOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>`,
}

// ─────────────────────────────────────────
// APP STATE
// ─────────────────────────────────────────
type PageType = 'home' | 'detail' | 'login' | 'register' | 'forgot-password' | 'dashboard'
type AuthorView = 'dashboard' | 'registrations' | 'my-submissions' | 'submit-paper' | 'review-detail' | 'final-paper'

let currentUser: User | null = null
let currentPage: PageType = 'home'
let authorCurrentView: AuthorView = 'my-submissions'
let selectedPaperId: string = 'PD-1042'
let submissionsSearchQuery: string = ''
let submissionsStatusFilter: string = 'all'
let regStatusFilter: string = 'all'
let regCategoryFilter: string = 'all'
let currentConf: Conference = emptyConferencePlaceholder
let activeModal:
  | 'profile'
  | 'about'
  | 'register-seminar'
  | 'pay-registration'
  | 'invoice-receipt'
  | 'attendance-proof'
  | 'notifications'
  | 'loa'
  | 'certificate'
  | 'edit-submission'
  | null = null
let activeCertificateReg: SeminarRegistration | null = null
let activePayRegistration: SeminarRegistration | null = null
let activeReceiptRegistration: SeminarRegistration | null = null
let activeAttendanceReg: SeminarRegistration | null = null
let selectedProofFile: File | null = null
let selectedAttendanceFile: File | null = null
let paymentUploadError: string = ''
let attendanceUploadError: string = ''
let semRegFormError: string = ''
let publicProcSearch: string = ''
let postLoginRedirect: AuthorView | 'register-seminar' | null = null
let authErrorMessage: string = ''
let authSuccessMessage: string = ''
let forgotEmailDraft: string = ''
let forgotStatusMessage: string = ''
let forgotVerificationCode: string = ''
let forgotCodeSent: boolean = false
let profilePassMessage: { type: 'error' | 'success'; text: string } | null = null
let profileInfoMessage: { type: 'error' | 'success'; text: string } | null = null
let editSubError: string = ''
let submitPaperError: string = ''
let revisionError: string = ''
let finalPaperError: string = ''
let selectedManuscriptFile: File | null = null
let selectedRevisionFile: File | null = null
let selectedFinalFile: File | null = null
let coAuthorsDraft: { name: string; affiliation: string }[] = []
let mobileMenuOpen: boolean = false
let detailActiveTab: string = 'overview'
let heroActiveSlideIndex: number = 0
let heroSliderTimer: number | null = null
let heroSliderPaused: boolean = false

const MAIN_VIEW_STATE_KEY = 'pubdesk_main_view_state_v1'

function saveMainViewState() {
  try {
    sessionStorage.setItem(
      MAIN_VIEW_STATE_KEY,
      JSON.stringify({
        currentPage,
        authorCurrentView,
        currentConfId: currentConf?.id,
        detailActiveTab,
        selectedPaperId,
      })
    )
  } catch {
    // ignore storage errors
  }
}

function restoreMainViewState() {
  const savedAuth = getSavedAuthSession('author')
  currentUser = savedAuth?.user?.role === 'author' ? (savedAuth.user as User) : null
  try {
    const raw = sessionStorage.getItem(MAIN_VIEW_STATE_KEY)
    if (!raw) return
    const saved = JSON.parse(raw) as {
      currentPage?: PageType
      authorCurrentView?: AuthorView
      currentConfId?: string
      detailActiveTab?: string
      selectedPaperId?: string
    }
    if (saved.currentConfId && saved.currentConfId !== 'loading') {
      const foundConf = conferences.find((c) => c.id === saved.currentConfId)
      currentConf = foundConf || { ...emptyConferencePlaceholder, id: saved.currentConfId }
    }
    if (saved.detailActiveTab) {
      detailActiveTab = saved.detailActiveTab
    }
    if (saved.selectedPaperId) {
      selectedPaperId = saved.selectedPaperId
    }
    if (saved.authorCurrentView) {
      authorCurrentView = saved.authorCurrentView
    }
    if (saved.currentPage) {
      currentPage = saved.currentPage === 'dashboard' && !currentUser ? 'login' : saved.currentPage
    }
  } catch {
    // ignore invalid JSON
  }
}

function renderCoAuthorBoxHtml(idx: number, item: { name: string; affiliation: string }): string {
  return `
    <div class="coauthor-box" data-idx="${idx}" style="border:1px solid #e2e8f0; background:#f8fafc; border-radius:10px; padding:14px 16px; margin-top:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <span style="font-size:12.5px; font-weight:700; color:#334155;">Penulis Tambahan #${idx + 2}</span>
        <button type="button" class="btn-remove-coauthor author-btn-outline" data-idx="${idx}" style="padding:3px 10px; font-size:11.5px; color:#dc2626; border-color:#fecaca;">Hapus</button>
      </div>
      <div class="author-form-grid-2" style="margin-bottom:0;">
        <div class="author-form-group" style="margin-bottom:0;">
          <label class="author-form-label">Nama penulis tambahan</label>
          <input type="text" class="author-form-control input-coauthor-name" value="${item.name.replace(/"/g, '&quot;')}" placeholder="Masukkan nama penulis tambahan" required />
        </div>
        <div class="author-form-group" style="margin-bottom:0;">
          <label class="author-form-label">Afiliasi / Institusi</label>
          <input type="text" class="author-form-control input-coauthor-affiliation" value="${item.affiliation.replace(/"/g, '&quot;')}" placeholder="Masukkan afiliasi penulis" required />
        </div>
      </div>
    </div>`
}

function getUserSubmissions(): Submission[] {
  if (!currentUser) return submissionsDB
  const email = currentUser.email.toLowerCase()
  return submissionsDB.filter(
    (s) => !s.authorEmail || s.authorEmail.toLowerCase() === email
  )
}

function getUserNotifications(): AuthorNotification[] {
  const email = (currentUser?.email || '').toLowerCase()
  return authorNotificationsDB.filter((n) => !n.userEmail || n.userEmail.toLowerCase() === email)
}

async function hydratePublicFromApi() {
  const data = await apiSafeGet<{
    conferences: Conference[]
    sessions: typeof publicSessionsDB
    published: typeof publishedPapersDB
  }>('/api/public/bootstrap')
  if (!data) return
  if (Array.isArray(data.conferences) && data.conferences.length > 0) {
    conferences.splice(0, conferences.length, ...data.conferences)
    const refreshed = conferences.find((c) => c.id === currentConf.id)
    currentConf = refreshed || conferences[0]
  }
  if (Array.isArray(data.sessions)) {
    publicSessionsDB.splice(0, publicSessionsDB.length, ...data.sessions)
  }
  if (Array.isArray(data.published)) {
    publishedPapersDB.splice(0, publishedPapersDB.length, ...data.published)
  }
  if (currentPage === 'home' || currentPage === 'detail') {
    renderApp()
  }
}

async function hydrateAuthorFromApi(email: string) {
  let data: {
    submissions: Submission[]
    registrations: SeminarRegistration[]
    notifications: AuthorNotification[]
    activities?: ActivityItem[]
  } | null = null
  try {
    data = await apiRequest(`/api/author/bootstrap?email=${encodeURIComponent(email)}`)
  } catch (err) {
    const status = (err as { status?: number })?.status
    if (status === 401 || status === 403) {
      currentUser = null
      clearSavedAuthSession('author')
      if (currentPage === 'dashboard') {
        currentPage = 'login'
        renderApp()
      }
    }
    return
  }
  if (!data) return
  if (Array.isArray(data.submissions)) {
    submissionsDB.splice(0, submissionsDB.length, ...data.submissions)
    if (submissionsDB.length > 0 && !submissionsDB.some((s) => s.paperId === selectedPaperId)) {
      selectedPaperId = submissionsDB[0].paperId
    }
  }
  if (Array.isArray(data.registrations)) {
    registrationsDB.splice(0, registrationsDB.length, ...data.registrations)
  }
  if (Array.isArray(data.notifications)) {
    authorNotificationsDB.splice(0, authorNotificationsDB.length, ...data.notifications)
  }
  if (Array.isArray(data.activities)) {
    activityLogDB.splice(0, activityLogDB.length, ...data.activities)
  }
  renderApp()
}

function validatePdfFile(file: File | null | undefined): string | null {
  if (!file) {
    return 'Harap pilih file dokumen PDF terlebih dahulu.'
  }
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) {
    return 'Format file tidak valid. Hanya dokumen PDF (.pdf) yang diperbolehkan.'
  }
  if (file.size > 10 * 1024 * 1024) {
    return 'Ukuran file melebihi batas maksimal 10 MB.'
  }
  return null
}

function getPaperStatusBadgeClass(status: PaperStatus): string {
  switch (status) {
    case 'Submitted':
      return 'badge-submitted'
    case 'Under Review':
      return 'badge-under-review'
    case 'Revision Required':
      return 'badge-revision'
    case 'Revised':
      return 'badge-revised'
    case 'Accepted':
      return 'badge-accepted'
    case 'Rejected':
      return 'badge-rejected'
    case 'Camera Ready':
      return 'badge-camera-ready'
    case 'Published':
      return 'badge-published'
    default:
      return 'badge-under-review'
  }
}

const appEl = document.querySelector<HTMLDivElement>('#app')!

// Helper toast notification
function showToast(message: string) {
  const existing = document.querySelector('.toast-notice')
  if (existing) existing.remove()

  const toast = document.createElement('div')
  toast.className = 'toast-notice'
  toast.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="16" x2="12" y2="12"/>
      <line x1="12" y1="8" x2="12.01" y2="8"/>
    </svg>
    <span>${message}</span>
  `
  document.body.appendChild(toast)
  setTimeout(() => {
    toast.style.transition = 'opacity 0.3s, transform 0.3s'
    toast.style.opacity = '0'
    toast.style.transform = 'translateY(15px)'
    setTimeout(() => toast.remove(), 300)
  }, 3200)
}

// ─────────────────────────────────────────
// RENDER: NAVBAR
// ─────────────────────────────────────────
function renderNavbar(): string {
  const userActions = `
      <div class="navbar-actions">
        <button class="btn btn-outline btn-sm" id="btn-masuk">Masuk</button>
      </div>`

  return `
  <nav class="navbar">
    <div class="navbar-inner">
      <div class="navbar-logo" id="nav-brand" style="cursor:pointer;" title="PubDesk - Beranda">
        <div class="navbar-logo-icon">P</div>
        PubDesk
      </div>
      <button type="button" class="navbar-mobile-toggle" id="btn-mobile-nav-toggle" aria-label="Buka menu navigasi" aria-expanded="${mobileMenuOpen ? 'true' : 'false'}">
        ${icons.menu}
      </button>
      <div class="navbar-menu ${mobileMenuOpen ? 'open' : ''}" id="navbar-menu-collapse">
        <div class="navbar-nav">
          <a href="#" class="${currentPage === 'home' ? 'active' : ''}" id="nav-beranda">Beranda</a>
          <a href="#" id="nav-konferensi">Konferensi</a>
          <a href="#" id="nav-tentang">User Guidelines</a>
        </div>
        ${userActions}
      </div>
    </div>
  </nav>`
}

// ─────────────────────────────────────────
// RENDER: HOMEPAGE (LANDING PAGE)
// ─────────────────────────────────────────
function renderHomepage(): string {
  const confCards = conferences
    .map(
      (c) => `
    <div class="conf-card" data-conf-id="${c.id}" role="button" tabindex="0" aria-label="Lihat detail ${c.shortName}">
      <div class="conf-card-image" style="background: linear-gradient(135deg, ${c.colorFrom || '#dbeafe'} 0%, ${c.colorTo || '#eff6ff'} 100%);">
        ${
          c.imageUrl
            ? `<img src="${resolveApiUrl(c.imageUrl)}" alt="${c.shortName}" class="conf-card-img" loading="lazy" />`
            : icons.image
        }
      </div>
      <div class="conf-card-body">
        <div>
          <div class="conf-card-title">${c.shortName}</div>
          <div class="conf-card-meta">${c.dateRange}</div>
        </div>
        <div>
          <span class="conf-status-chip ${c.registrationOpen ? 'open' : 'closed'}">
            ${c.registrationOpen ? 'Pendaftaran Dibuka' : 'Pendaftaran Ditutup'}
          </span>
        </div>
      </div>
    </div>`
    )
    .join('')

  const uploadedConfs = conferences.filter((c) => Boolean(c.imageUrl))
  const heroSlides = uploadedConfs.length >= 2 ? uploadedConfs : conferences
  const activeHeroIdx = heroSlides.length > 0 ? heroActiveSlideIndex % heroSlides.length : 0

  const heroSliderHtml =
    heroSlides.length > 0
      ? `
      <div class="hero-slides-track">
        ${heroSlides
          .map((c, idx) => {
            const isActive = idx === activeHeroIdx
            if (c.imageUrl) {
              return `
              <div class="hero-slide ${isActive ? 'active' : ''}" data-slide-idx="${idx}" data-conf-id="${c.id}" role="button" tabindex="0" title="Lihat ${c.shortName}">
                <img src="${resolveApiUrl(c.imageUrl)}" alt="${c.shortName}" class="hero-slide-img" />
                <div class="hero-slide-overlay">
                  <div class="hero-slide-badge">${c.shortName}</div>
                  <div class="hero-slide-meta">${c.dateRange}</div>
                </div>
              </div>`
            }
            return `
            <div class="hero-slide hero-slide-thematic ${isActive ? 'active' : ''}" data-slide-idx="${idx}" data-conf-id="${c.id}" role="button" tabindex="0" title="Lihat ${c.shortName}" style="background: linear-gradient(135deg, ${c.colorFrom || '#dbeafe'} 0%, ${c.colorTo || '#eff6ff'} 100%);">
              <div class="hero-thematic-inner">
                <div class="hero-thematic-pill">${c.registrationOpen ? 'Pendaftaran Dibuka' : 'Info Konferensi'}</div>
                <div class="hero-thematic-short">${c.shortName}</div>
                <div class="hero-thematic-title">${c.title}</div>
                <div class="hero-thematic-date">${c.dates} • ${c.location}</div>
              </div>
            </div>`
          })
          .join('')}
      </div>
      ${
        heroSlides.length > 1
          ? `<div class="hero-slider-dots" aria-label="Navigasi slide konferensi">
              ${heroSlides
                .map(
                  (c, idx) =>
                    `<button type="button" class="hero-slider-dot ${idx === activeHeroIdx ? 'active' : ''}" data-slide-target="${idx}" aria-label="Slide ${idx + 1}: ${c.shortName}"></button>`
                )
                .join('')}
            </div>`
          : ''
      }`
      : icons.image

  const timelineSteps =
    conferences[0]?.timeline?.length
      ? conferences[0].timeline.map((step, idx) => ({
          num: idx + 1,
          label: step.label,
          date: step.date,
          isDone: step.status === 'done' || step.status === 'active',
        }))
      : []

  const timelineHTML = timelineSteps
    .map(
      (s) => `
    <div class="timeline-step-clean">
      <div class="timeline-dot-clean ${s.isDone ? 'active' : ''}">
        ${s.num}
      </div>
      <div class="timeline-name-clean">${s.label}</div>
      <div class="timeline-date-clean">${s.date}</div>
    </div>`
    )
    .join('')

  return `
  <div class="page active" id="page-home">
    <!-- HERO SECTION -->
    <section class="home-hero">
      <div class="home-hero-inner">
        <div class="home-hero-content">
          <h1 class="home-hero-title">
            Conference and Management<br />System
          </h1>
          <p class="home-hero-subtitle">
            Satu platform publikasi, konferensi, dan kolaborasi akademik yang lebih efisien.
          </p>
          <button class="btn-hero-explore" id="btn-hero-explore">
            Jelajahi konferensi
          </button>
        </div>
        <div class="home-hero-image-box" id="home-hero-slider">
          ${heroSliderHtml}
        </div>
      </div>
    </section>

    <div class="main-content">
      <div class="main-inner">
        <!-- UPCOMING CONFERENCES -->
        <div class="content-section" id="sec-konferensi">
          <div class="section-header">
            <h2 class="section-title">Konferensi yang akan datang</h2>
            <a href="#" class="section-link" id="link-lihat-semua">
              Lihat semua ${icons.arrowRight}
            </a>
          </div>
          <div class="conference-grid" id="conference-grid">
            ${confCards || '<div style="grid-column:1/-1; color:#64748b; font-size:14px;">Memuat data konferensi dari server...</div>'}
          </div>
        </div>

        <!-- TIMELINE -->
        <div class="content-section">
          <div class="timeline-section-clean">
            <div class="timeline-title-clean">Timeline konferensi</div>
            <div class="timeline-steps-clean">
              ${timelineHTML}
            </div>
          </div>
        </div>

        <!-- JADWAL PRESENTASI -->
        <div class="content-section" id="sec-jadwal-publik">
          <div class="section-header">
            <h2 class="section-title">Jadwal presentasi konferensi</h2>
          </div>
          <div class="public-section-grid">
            ${publicSessionsDB
              .map(
                (ses) => {
                  const titles = Array.isArray(ses.paperTitles) ? ses.paperTitles : []
                  const count = titles.length > 0 ? titles.length : ses.paperCount ?? 0
                  return `
              <div class="public-info-card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                  <span class="tag tag-blue">${ses.conference} • ${ses.id}</span>
                  <span style="font-size:12px; color:#64748b;">${count} Makalah</span>
                </div>
                <h4>${ses.name}</h4>
                <div class="public-info-meta">
                  <div>Waktu: <strong>${ses.time}</strong> • Lokasi: ${ses.location}</div>
                  ${ses.chair ? `<div style="margin-top:4px;">Moderator: <strong>${ses.chair}</strong></div>` : ''}
                  ${
                    titles.length > 0
                      ? `<div style="margin-top:6px; font-size:12px; color:#334155;">${titles.map((t: string) => `<div>• ${t}</div>`).join('')}</div>`
                      : ''
                  }
                </div>
              </div>`
                }
              )
              .join('')}
          </div>
        </div>

        <!-- PUBLIKASI & PROSIDING -->
        <div class="content-section" id="sec-publikasi-publik">
          <div class="section-header" style="flex-wrap:wrap; gap:12px;">
            <h2 class="section-title">Publikasi &amp; Prosiding</h2>
            <input
              type="text"
              id="public-proc-search"
              class="author-search-input"
              placeholder="Cari judul, penulis, prosiding, atau DOI..."
              value="${publicProcSearch}"
              style="max-width:320px; padding:8px 12px; font-size:13px;"
            />
          </div>
          <div class="public-section-grid" id="public-proc-grid">
            ${(() => {
              const q = publicProcSearch.trim().toLowerCase()
              const filteredPubs = publishedPapersDB.filter(
                (pub) =>
                  !q ||
                  pub.title.toLowerCase().includes(q) ||
                  pub.authors.toLowerCase().includes(q) ||
                  pub.proceedings.toLowerCase().includes(q) ||
                  pub.doi.toLowerCase().includes(q)
              )
              if (filteredPubs.length === 0) {
                return `<div style="grid-column:1/-1; color:#64748b; font-size:13.5px; padding:12px 0;">Tidak ada artikel prosiding yang sesuai pencarian.</div>`
              }
              return filteredPubs
                .map(
                  (pub) => `
              <div class="public-info-card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                  <span class="badge-pill badge-published">${pub.status}</span>
                  <span style="font-size:12px; color:#64748b;">${pub.proceedings}</span>
                </div>
                <h4>${pub.title}</h4>
                <div class="public-info-meta">
                  <div>Penulis: <strong>${pub.authors}</strong> (${pub.affiliation})</div>
                  <div>DOI: ${pub.doi} • Halaman: ${pub.pages}</div>
                </div>
              </div>`
                )
                .join('')
            })()}
          </div>
        </div>
      </div>
    </div>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: CONFERENCE DETAIL 
// ─────────────────────────────────────────
function renderDetailPage(conf: Conference): string {
  const deadlinesHTML = conf.deadlines
    .map(
      (d) => `
    <div class="deadline-item">
      <span class="deadline-label">${d.label}</span>
      <span class="deadline-date ${d.status}">${d.date}</span>
    </div>`
    )
    .join('')

  const topicsListHTML = conf.topics.map((t) => `<li>${t}</li>`).join('')
  const topicsGridHTML = conf.topics.map((t) => `<div class="topic-chip">${t}</div>`).join('')

  const formatFeeCell = (idrVal: string, usdVal?: string) => {
    const cleanUsd = (usdVal || '').trim()
    const hasUsd = cleanUsd && cleanUsd !== '-'
    const usdText = hasUsd ? (/usd/i.test(cleanUsd) ? cleanUsd : `${cleanUsd} USD`) : ''
    return `
      <div class="fee-idr">${idrVal}</div>
      ${usdText ? `<div class="fee-usd">${usdText}</div>` : ''}
    `
  }

  const feesRowsHTML = conf.fees
    .map(
      (f) => `
    <tr>
      <td style="font-weight:500;">${f.category}</td>
      <td class="fee-highlight">${formatFeeCell(f.earlyBird, f.earlyBirdUsd)}</td>
      <td>${formatFeeCell(f.regular, f.regularUsd)}</td>
      <td>${formatFeeCell(f.onSite, f.onSiteUsd)}</td>
    </tr>`
    )
    .join('')

  const timelineDetailHTML = conf.timeline
    .map(
      (t) => `
    <div class="detail-timeline-item">
      <div class="detail-timeline-dot ${t.status}"></div>
      <div class="detail-timeline-label">${t.label}</div>
      <div class="detail-timeline-date">${t.date}</div>
      <span class="detail-timeline-badge ${t.status === 'done' ? 'badge-done' : t.status === 'active' ? 'badge-active' : 'badge-upcoming'}">
        ${t.status === 'done' ? 'Selesai' : t.status === 'active' ? 'Berlangsung' : 'Akan datang'}
      </span>
    </div>`
    )
    .join('')

  return `
  <div class="page active" id="page-detail">
    <div class="detail-page">

      <!-- DETAIL HERO -->
      <div class="detail-hero">
        <div class="detail-hero-inner">
          <div class="detail-hero-image" style="background: linear-gradient(135deg, ${conf.colorFrom} 0%, ${conf.colorTo} 100%);">
            ${
              conf.imageUrl
                ? `<img src="${resolveApiUrl(conf.imageUrl)}" alt="${conf.shortName}" class="detail-hero-img" />`
                : icons.image
            }
          </div>
          <div class="detail-hero-content">
            <div>
              <button class="back-btn" id="btn-back">
                ${icons.arrowLeft}
                Kembali ke beranda
              </button>
              <div class="detail-breadcrumb">
                <a href="#" id="breadcrumb-home">Beranda</a>
                <span>›</span>
                <span>Konferensi</span>
                <span>›</span>
                <span>${conf.shortName}</span>
              </div>
            </div>
            <div style="margin-bottom:8px;">
              <span class="conf-status-chip ${conf.registrationOpen ? 'open' : 'closed'}" style="margin-top:0;">
                ${conf.registrationOpen ? 'Pendaftaran Dibuka' : 'Pendaftaran Ditutup'}
              </span>
            </div>
            <h1 class="detail-title">${conf.title}</h1>
            <p class="detail-subtitle">${conf.tagline}</p>
            <div class="detail-meta-row">
              <div class="detail-meta-item">
                ${icons.calendar}
                ${conf.dates}
              </div>
              <div class="detail-meta-item">
                ${icons.location}
                ${conf.location}
              </div>
            </div>
            <div class="detail-actions">
              <button class="btn ${conf.registrationOpen ? 'btn-primary' : 'btn-outline'}" id="btn-daftar-detail">
                ${conf.registrationOpen ? 'Daftar' : 'Pendaftaran Ditutup'}
              </button>
              <button class="btn btn-outline" id="btn-submit-detail">Submit paper</button>
            </div>
            ${
              !conf.registrationOpen
                ? `<div class="reg-closed-banner">
                    <strong>Pendaftaran Ditutup:</strong> Pendaftaran peserta untuk ${conf.shortName} saat ini telah ditutup oleh panitia.
                  </div>`
                : ''
            }
          </div>
        </div>
      </div>

      <!-- DETAIL TABS -->
      <div class="detail-tabs">
        <div class="detail-tabs-inner">
          <button class="detail-tab ${detailActiveTab === 'overview' ? 'active' : ''}" data-tab="overview" id="tab-overview">Overview</button>
          <button class="detail-tab ${detailActiveTab === 'topics' ? 'active' : ''}" data-tab="topics" id="tab-topics">Topics</button>
          <button class="detail-tab ${detailActiveTab === 'cfp' ? 'active' : ''}" data-tab="cfp" id="tab-cfp">Call for Paper &amp; Ketentuan</button>
          <button class="detail-tab ${detailActiveTab === 'fees' ? 'active' : ''}" data-tab="fees" id="tab-fees">Fees</button>
          <button class="detail-tab ${detailActiveTab === 'timeline' ? 'active' : ''}" data-tab="timeline" id="tab-timeline">Timeline</button>
          <button class="detail-tab ${detailActiveTab === 'jadwal' ? 'active' : ''}" data-tab="jadwal" id="tab-jadwal">Jadwal Sesi</button>
        </div>
      </div>

      <!-- DETAIL BODY -->
      <div class="detail-body">
        <div class="detail-body-inner">
          <!-- MAIN COLUMN -->
          <div>
            <!-- OVERVIEW TAB -->
            <div class="tab-panel ${detailActiveTab === 'overview' ? 'active' : ''}" id="panel-overview">
              <div class="detail-card">
                <h3 class="detail-card-title">Tentang konferensi</h3>
                <p class="detail-description">${conf.description}</p>
              </div>
              <div class="detail-card">
                <h3 class="detail-card-title">Topik utama</h3>
                <ul class="topics-list">${topicsListHTML}</ul>
              </div>
            </div>

            <!-- TOPICS TAB -->
            <div class="tab-panel ${detailActiveTab === 'topics' ? 'active' : ''}" id="panel-topics">
              <div class="detail-card">
                <h3 class="detail-card-title">Semua topik penelitian</h3>
                <p class="detail-description" style="margin-bottom:16px;">
                  Konferensi ini menerima submission di berbagai bidang berikut:
                </p>
                <div class="topics-grid">${topicsGridHTML}</div>
              </div>
            </div>

            <!-- FEES TAB -->
            <div class="tab-panel ${detailActiveTab === 'fees' ? 'active' : ''}" id="panel-fees">
              <div class="detail-card">
                <h3 class="detail-card-title">Biaya registrasi</h3>
                <div class="table-responsive-wrap">
                  <table class="fees-table">
                    <thead>
                      <tr>
                        <th>Kategori</th>
                        <th>Early Bird</th>
                        <th>Regular</th>
                        <th>On-Site</th>
                      </tr>
                    </thead>
                    <tbody>${feesRowsHTML}</tbody>
                  </table>
                </div>
                <p class="text-xs text-muted" style="margin-top:12px;">
                  * Harga belum termasuk PPN 11%. Pembayaran dapat dilakukan melalui transfer bank atau kartu kredit.
                </p>
              </div>
            </div>

            <!-- TIMELINE TAB -->
            <div class="tab-panel ${detailActiveTab === 'timeline' ? 'active' : ''}" id="panel-timeline">
              <div class="detail-card">
                <h3 class="detail-card-title">Timeline konferensi</h3>
                <div class="detail-timeline">${timelineDetailHTML}</div>
              </div>
            </div>

            <!-- CFP & KETENTUAN TAB -->
            <div class="tab-panel ${detailActiveTab === 'cfp' ? 'active' : ''}" id="panel-cfp">
              <div class="detail-card">
                <h3 class="detail-card-title">Call for Paper (CFP)</h3>
                <p class="detail-description" style="margin-bottom:14px;">${conf.cfpSummary}</p>
                <h4 style="font-size:13.5px; font-weight:700; color:#1e293b; margin-bottom:8px;">Ketentuan Penulisan &amp; Pengiriman Makalah:</h4>
                <ul class="topics-list">${conf.cfpRequirements.map((r) => `<li>${r}</li>`).join('')}</ul>
              </div>
              <div class="detail-card">
                <h3 class="detail-card-title">Ketentuan Pendaftaran Seminar</h3>
                <ul class="topics-list">${conf.registrationTerms.map((t) => `<li>${t}</li>`).join('')}</ul>
              </div>
            </div>

            <!-- JADWAL SESI TAB -->
            <div class="tab-panel ${detailActiveTab === 'jadwal' ? 'active' : ''}" id="panel-jadwal">
              <div class="detail-card">
                <h3 class="detail-card-title">Jadwal Presentasi &amp; Sesi (${conf.shortName})</h3>
                <div class="table-responsive-wrap">
                  <table class="fees-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nama Sesi</th>
                      <th>Waktu &amp; Lokasi</th>
                      <th>Moderator</th>
                      <th>Makalah Terjadwal</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${
                      publicSessionsDB.filter((s) => s.conferenceId === conf.id).length > 0
                        ? publicSessionsDB
                            .filter((s) => s.conferenceId === conf.id)
                            .map((s) => {
                              const titles = Array.isArray(s.paperTitles) ? s.paperTitles : []
                              const paperDisplay =
                                titles.length > 0
                                  ? titles.map((t: string) => `<div style="font-size:12.5px; color:#334155;">• ${t}</div>`).join('')
                                  : `<span style="color:#64748b;">${s.paperCount ?? 0} makalah</span>`
                              return `
                            <tr>
                              <td style="font-weight:600;">${s.id}</td>
                              <td>${s.name}</td>
                              <td>
                                <div>${s.time}</div>
                                <div style="font-size:12px; color:#64748b;">${s.location}</div>
                              </td>
                              <td>${s.chair || '-'}</td>
                              <td>${paperDisplay}</td>
                            </tr>`
                            })
                            .join('')
                        : `<tr><td colspan="5" style="text-align:center; color:#94a3b8; padding:20px;">Jadwal sesi presentasi untuk konferensi ini belum tersedia.</td></tr>`
                    }
                  </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- SIDEBAR -->
          <aside class="detail-sidebar">
            <div class="sidebar-card">
              <h3 class="sidebar-card-title">Jadwal penting</h3>
              <div class="deadline-list">${deadlinesHTML}</div>
            </div>
            <div class="sidebar-card" style="background:var(--primary-light); border-color:var(--primary-border);">
              <h3 class="sidebar-card-title" style="color:var(--primary);">Ikut berpartisipasi?</h3>
              <p class="text-sm text-muted" style="margin-bottom:12px; line-height:1.6;">
                Kirimkan makalah Anda sebelum batas waktu submission.
              </p>
              <button class="btn btn-primary" style="width:100%; justify-content:center;" id="btn-submit-sidebar">
                Submit paper
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: LOGIN PAGE (TERPADU: AUTHOR, REVIEWER, ADMIN)
// ─────────────────────────────────────────
function renderLoginPage(): string {
  return `
  <div class="auth-page">
    <div class="auth-top-nav">
      <button class="auth-back-btn" id="btn-auth-back-home" title="Kembali ke Beranda">
        ${icons.arrowLeft}
        <span>Kembali ke Beranda</span>
      </button>
    </div>
    <div class="auth-card">
      <div class="auth-header">
        <div class="auth-logo-badge">P</div>
        <h2 class="auth-title">Login PubDesk</h2>
        <p class="auth-subtitle">Masuk sebagai Author, Reviewer, atau Admin dalam satu portal terpadu.</p>
      </div>
      ${authErrorMessage ? `<div class="auth-error-box">${authErrorMessage}</div>` : ''}
      ${authSuccessMessage ? `<div class="author-success-banner">${authSuccessMessage}</div>` : ''}
      <form class="auth-form" id="form-login" novalidate>
        <div class="auth-field">
          <label class="auth-label">Email address</label>
          <input type="email" class="auth-input" id="login-email" placeholder="nama@email.com" autocomplete="email" required />
        </div>
        <div class="auth-field">
          <label class="auth-label">Password</label>
          <div class="auth-password-wrap">
            <input type="password" class="auth-input" id="login-password" placeholder="Masukkan password" autocomplete="current-password" required />
            <button type="button" class="auth-password-toggle" data-toggle-target="login-password" aria-label="Tampilkan atau sembunyikan password" title="Tampilkan / Sembunyikan Password">
              ${icons.eye}
            </button>
          </div>
        </div>
        <div class="auth-row-options">
          <label class="auth-checkbox-label">
            <input type="checkbox" id="login-remember" checked />
            <span>Ingat saya</span>
          </label>
          <span class="auth-link-subtle" id="link-forgot-pass">Lupa password?</span>
        </div>
        <button type="submit" class="auth-btn-primary" id="btn-submit-login">
          Login
        </button>
      </form>
      <div class="auth-footer">
        Belum punya akun? <span id="link-go-to-register">Register</span>
      </div>
      <div class="auth-role-note">
        Pendaftaran akun mandiri khusus untuk <strong>Author / Peserta</strong>. Akun <strong>Reviewer</strong> didaftarkan langsung oleh Administrator.
      </div>
    </div>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: FORGOT / RESET PASSWORD PAGE
// ─────────────────────────────────────────
function renderForgotPasswordPage(): string {
  return `
  <div class="auth-page">
    <div class="auth-top-nav">
      <button class="auth-back-btn" id="btn-back-to-login" title="Kembali ke Login">
        ${icons.arrowLeft}
        <span>Kembali ke Login</span>
      </button>
    </div>
    <div class="auth-card">
      <div class="auth-header">
        <div class="auth-logo-badge">P</div>
        <h2 class="auth-title">Pemulihan Kata Sandi</h2>
        <p class="auth-subtitle">Masukkan email akun Author, Reviewer, atau Admin untuk mengatur ulang kata sandi.</p>
      </div>
      ${authErrorMessage ? `<div class="auth-error-box">${authErrorMessage}</div>` : ''}
      ${
        forgotCodeSent
          ? forgotVerificationCode
            ? `<div class="auth-demo-code-box">
                <div>Kode verifikasi pemulihan untuk <strong>${forgotEmailDraft}</strong> (berlaku 15 menit):</div>
                <div class="auth-demo-code-value">${forgotVerificationCode}</div>
              </div>`
            : `<div class="auth-demo-code-box" style="text-align:left; background:#eff6ff; border-color:#bfdbfe; color:#1e3a8a;">
                <div style="font-weight:700; margin-bottom:4px;">Kode Verifikasi Terkirim ke Email</div>
                <div style="font-size:12.5px; line-height:1.5;">${forgotStatusMessage || `Kode verifikasi 6 digit telah dikirim ke <strong>${forgotEmailDraft}</strong> (berlaku 15 menit). Periksa Kotak Masuk atau folder Spam.`}</div>
              </div>`
          : ''
      }
      <form class="auth-form" id="form-forgot-request" ${forgotCodeSent ? 'style="display:none;"' : ''} novalidate>
        <div class="auth-field">
          <label class="auth-label">Email terdaftar</label>
          <input type="email" class="auth-input" id="forgot-email" value="${forgotEmailDraft}" placeholder="nama@email.com" required />
        </div>
        <button type="submit" class="auth-btn-primary" id="btn-send-reset-code">
          Kirim Kode Verifikasi
        </button>
      </form>

      <form class="auth-form" id="form-forgot-reset" ${forgotCodeSent ? '' : 'style="display:none;"'} novalidate>
        <div class="auth-field">
          <label class="auth-label">Kode Verifikasi (6 digit)</label>
          <input type="text" class="auth-input" id="reset-code" placeholder="Masukkan 6 digit kode" maxlength="6" required />
        </div>
        <div class="auth-field">
          <label class="auth-label">Kata sandi baru</label>
          <div class="auth-password-wrap">
            <input type="password" class="auth-input" id="reset-new-password" placeholder="Minimal 8 karakter" minlength="8" required />
            <button type="button" class="auth-password-toggle" data-toggle-target="reset-new-password" aria-label="Tampilkan atau sembunyikan password">
              ${icons.eye}
            </button>
          </div>
        </div>
        <div class="auth-field">
          <label class="auth-label">Konfirmasi kata sandi baru</label>
          <div class="auth-password-wrap">
            <input type="password" class="auth-input" id="reset-confirm-password" placeholder="Ulangi kata sandi baru" minlength="8" required />
            <button type="button" class="auth-password-toggle" data-toggle-target="reset-confirm-password" aria-label="Tampilkan atau sembunyikan password">
              ${icons.eye}
            </button>
          </div>
        </div>
        <button type="submit" class="auth-btn-primary" id="btn-confirm-reset-password">
          Simpan Kata Sandi Baru
        </button>
        <button type="button" class="author-btn-outline" id="btn-resend-reset-code" style="width:100%; justify-content:center;">
          Gunakan Email Lain
        </button>
      </form>
      <div class="auth-footer">
        Sudah ingat kata sandi? <span id="link-go-to-login">Login</span>
      </div>
    </div>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: REGISTER PAGE (KHUSUS AUTHOR)
// ─────────────────────────────────────────
function renderRegisterPage(): string {
  return `
  <div class="auth-page">
    <div class="auth-top-nav">
      <button class="auth-back-btn" id="btn-auth-back-home" title="Kembali ke Beranda">
        ${icons.arrowLeft}
        <span>Kembali ke Beranda</span>
      </button>
    </div>
    <div class="auth-card">
      <div class="auth-header">
        <div class="auth-logo-badge">P</div>
        <h2 class="auth-title">Register Author</h2>
        <p class="auth-subtitle">Buat akun khusus Author / Peserta untuk mendaftar seminar dan mengirim makalah.</p>
      </div>
      ${authErrorMessage ? `<div class="auth-error-box">${authErrorMessage}</div>` : ''}
      <form class="auth-form" id="form-register" novalidate>
        <div class="auth-field">
          <label class="auth-label">Nama lengkap</label>
          <input type="text" class="auth-input" id="reg-name" placeholder="Masukkan nama lengkap" required />
        </div>
        <div class="auth-field">
          <label class="auth-label">Email address</label>
          <input type="email" class="auth-input" id="reg-email" placeholder="nama@email.com" required />
        </div>
        <div class="auth-field">
          <label class="auth-label">Institusi / Afiliasi</label>
          <input type="text" class="auth-input" id="reg-institution" placeholder="Contoh: Universitas Indonesia" required />
        </div>
        <div class="auth-field">
          <label class="auth-label">Password</label>
          <div class="auth-password-wrap">
            <input type="password" class="auth-input" id="reg-password" placeholder="Minimal 8 karakter" minlength="8" required />
            <button type="button" class="auth-password-toggle" data-toggle-target="reg-password" aria-label="Tampilkan atau sembunyikan password">
              ${icons.eye}
            </button>
          </div>
        </div>
        <div class="auth-field">
          <label class="auth-label">Konfirmasi password</label>
          <div class="auth-password-wrap">
            <input type="password" class="auth-input" id="reg-confirm-password" placeholder="Ulangi password" minlength="8" required />
            <button type="button" class="auth-password-toggle" data-toggle-target="reg-confirm-password" aria-label="Tampilkan atau sembunyikan password">
              ${icons.eye}
            </button>
          </div>
        </div>
        <button type="submit" class="auth-btn-primary" id="btn-submit-register">
          Register Author
        </button>
      </form>
      <div class="auth-footer">
        Sudah punya akun? <span id="link-go-to-login">Login</span>
      </div>
    </div>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: AUTHOR DASHBOARD VIEWS
// ─────────────────────────────────────────
function renderDashboardOverview(userName: string): string {
  const userSubs = getUserSubmissions()
  const submissionItemsHTML = userSubs.length
    ? userSubs
        .map((s) => {
          const badgeClass = getPaperStatusBadgeClass(s.status)

          return `
      <div class="submission-item">
        <div class="submission-info">
          <span class="submission-title">${s.title}</span>
          <span class="submission-meta">${s.paperId} • ${s.conference} • ${s.submittedAt}</span>
        </div>
        <div>
          <span class="badge-pill ${badgeClass}">${s.status}</span>
        </div>
      </div>`
        })
        .join('')
    : '<p class="text-sm text-muted" style="padding:10px 0;">Anda belum memiliki submission makalah.</p>'

  const activityItemsHTML =
    activityLogDB.length > 0
      ? activityLogDB
          .map(
            (a) => `
    <div class="activity-item">
      <div class="activity-dot"></div>
      <div class="activity-content">
        <span class="activity-title">${a.title}</span>
        <span class="activity-time">${a.time}</span>
      </div>
    </div>`
          )
          .join('')
      : '<p class="text-sm text-muted" style="padding:10px 0;">Belum ada riwayat aktivitas terbaru.</p>'

  const totalPaper = userSubs.length
  const underReviewCount = userSubs.filter((s) => s.status === 'Under Review' || s.status === 'Submitted').length
  const acceptedCount = userSubs.filter((s) => ['Accepted', 'Camera Ready', 'Published'].includes(s.status)).length
  const revisionCount = userSubs.filter((s) => s.status === 'Revision Required' || s.status === 'Revised').length

  return `
  <!-- WELCOME GREETING -->
  <div class="dash-welcome">
    <h2>Halo, ${userName}!</h2>
    <p>Pantau status paper dan aktivitas konferensi Anda.</p>
  </div>

  <!-- 4 STATS CARDS -->
  <div class="dash-stats-grid">
    <div class="dash-stat-card">
      <div class="dash-stat-icon-wrap">
        ${icons.document}
      </div>
      <div>
        <div class="dash-stat-number">${totalPaper}</div>
        <div class="dash-stat-label">Total Paper</div>
      </div>
    </div>

    <div class="dash-stat-card">
      <div class="dash-stat-icon-wrap">
        ${icons.clock}
      </div>
      <div>
        <div class="dash-stat-number">${underReviewCount}</div>
        <div class="dash-stat-label">Under Review</div>
      </div>
    </div>

    <div class="dash-stat-card">
      <div class="dash-stat-icon-wrap">
        ${icons.checkCircle}
      </div>
      <div>
        <div class="dash-stat-number">${acceptedCount}</div>
        <div class="dash-stat-label">Diterima</div>
      </div>
    </div>

    <div class="dash-stat-card">
      <div class="dash-stat-icon-wrap">
        ${icons.alertCircle}
      </div>
      <div>
        <div class="dash-stat-number">${revisionCount}</div>
        <div class="dash-stat-label">Perlu Revisi</div>
      </div>
    </div>
  </div>

  <!-- 2 COLUMNS: SUBMISSION STATUS & AKTIVITAS -->
  <div class="dash-grid-2col">
    <div class="dash-box">
      <div class="dash-box-header">
        <h3 class="dash-box-title">Status submission</h3>
        <a href="#" class="dash-box-link" id="link-view-all-submissions">Lihat semua</a>
      </div>
      <div class="submission-list">
        ${submissionItemsHTML}
      </div>
      <div style="margin-top:20px; padding-top:14px; border-top:1px solid #f1f5f9; display:flex; justify-content:flex-end;">
        <button class="btn btn-primary btn-sm" id="btn-quick-submit" style="display:inline-flex; align-items:center; gap:6px;">
          ${icons.send} Submit Paper Baru
        </button>
      </div>
    </div>

    <div class="dash-box">
      <div class="dash-box-header">
        <h3 class="dash-box-title">Aktivitas terbaru</h3>
      </div>
      <div class="activity-list">
        ${activityItemsHTML}
      </div>
    </div>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: REGISTRASI SEMINAR VIEW (AUTHOR)
// ─────────────────────────────────────────
function getRegBadgeClass(status: SeminarRegistration['status']): string {
  if (status === 'Terdaftar') return 'badge-accepted'
  if (status === 'Menunggu Verifikasi') return 'badge-submitted'
  if (status === 'Dibatalkan') return 'badge-rejected'
  return 'badge-revision'
}

function getRegistrationDualFees(
  reg: SeminarRegistration,
  confObj?: Conference
): { idr: string; usd: string; combined: string } {
  const conf = confObj || conferences.find((c) => c.id === reg.conferenceId)
  const feeRow = conf?.fees?.find((f) => f.category.toLowerCase() === String(reg.category || '').toLowerCase())
  const rawAmt = String(reg.feeAmount || '').trim()

  let idr = feeRow?.earlyBird || ''
  let usd = feeRow?.earlyBirdUsd || ''

  if (rawAmt.startsWith('$') || /usd/i.test(rawAmt)) {
    usd = rawAmt
    if (!idr) idr = 'Rp 500.000'
  } else if (rawAmt) {
    idr = rawAmt
    if (!usd) {
      const digits = Number(rawAmt.replace(/[^0-9]/g, ''))
      const est = digits > 0 ? Math.max(5, Math.round(digits / 15000 / 5) * 5) : 35
      usd = `$${est}`
    }
  }

  if (!idr) idr = '-'
  if (!usd) usd = '-'
  const usdFormatted = usd !== '-' && !/usd/i.test(usd) ? `${usd} USD` : usd
  return {
    idr,
    usd: usdFormatted,
    combined: usdFormatted !== '-' ? `${idr} / ${usdFormatted}` : idr,
  }
}

function getConferenceTopicOptions(confObj?: Conference): string[] {
  const list = confObj?.topics?.filter((t) => String(t).trim().length > 0) || []
  if (list.length > 0) return list
  return [
    'Artificial Intelligence',
    'Information Systems',
    'Cyber Security',
    'Digital Innovation',
    'Data Science',
    'Internet of Things',
  ]
}

function renderAuthorRegistrationsView(): string {
  const userEmail = (currentUser?.email || '').toLowerCase()
  const myRegs = registrationsDB.filter((r) => r.userEmail.toLowerCase() === userEmail)
  const availableCategories = Array.from(
    new Set([
      'Mahasiswa',
      'Akademisi',
      'Profesional',
      'Pendengar',
      ...myRegs.map((r) => r.category).filter(Boolean),
    ])
  )

  const filteredRegs = myRegs.filter((r) => {
    if (regCategoryFilter !== 'all' && r.category !== regCategoryFilter) return false
    if (regStatusFilter !== 'all' && r.status !== regStatusFilter) return false
    return true
  })

  const myRegRows = filteredRegs.length
    ? filteredRegs
        .map((r) => {
          const trx = r.transaction
          const dualFees = getRegistrationDualFees(r)
          const rejectedNote =
            trx?.status === 'Ditolak' && trx.rejectionReason
              ? `<div style="font-size:11.5px; color:#b91c1c; margin-top:4px; max-width:220px; line-height:1.35;">Ditolak: "${trx.rejectionReason}"</div>`
              : ''

          let actionHtml = `<span style="font-size:12px; color:#94a3b8;">-</span>`
          if (r.status === 'Menunggu Pembayaran') {
            actionHtml = `
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="btn btn-primary btn-sm btn-author-pay-reg" data-reg-id="${r.id}">
                  ${trx?.status === 'Ditolak' ? 'Unggah Ulang Bukti' : 'Bayar / Upload Bukti'}
                </button>
                <button type="button" class="btn btn-outline btn-sm btn-author-open-receipt" data-reg-id="${r.id}">Tagihan</button>
              </div>`
          } else if (r.status === 'Menunggu Verifikasi') {
            actionHtml = `
              <button type="button" class="btn btn-outline btn-sm btn-author-open-receipt" data-reg-id="${r.id}">Lihat Bukti &amp; Tagihan</button>`
          } else if (r.status === 'Terdaftar') {
            actionHtml = `
              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                <button type="button" class="btn btn-outline btn-sm btn-author-open-receipt" data-reg-id="${r.id}">Kwitansi Lunas</button>
                ${
                  r.checkedIn
                    ? `<button type="button" class="btn btn-primary btn-sm btn-author-open-cert" data-reg-id="${r.id}">Lihat E-Sertifikat</button>
                       ${r.attendanceProofUrl ? `<button type="button" class="btn btn-outline btn-sm btn-author-attendance-proof" data-reg-id="${r.id}">SS Hadir</button>` : ''}`
                    : r.attendanceProofUrl
                      ? `<button type="button" class="btn btn-outline btn-sm btn-author-attendance-proof" data-reg-id="${r.id}">SS Terkirim • Lihat</button>`
                      : `<button type="button" class="btn btn-primary btn-sm btn-author-attendance-proof" data-reg-id="${r.id}">Kirim SS Kehadiran</button>`
                }
              </div>
              ${
                !r.checkedIn && r.attendanceProofUrl
                  ? `<div style="font-size:11px; color:#0284c7; margin-top:4px;">SS dikirim (${r.attendanceSubmittedAt || '-'}) • Menunggu check-in admin</div>`
                  : !r.checkedIn
                    ? `<div style="font-size:11px; color:#64748b; margin-top:4px;">Kirim screenshot hadir untuk verifikasi check-in</div>`
                    : ''
              }`
          }

          return `
      <tr class="author-table-row">
        <td class="author-cell-id">
          <div>${r.id}</div>
          ${trx?.invoiceNumber ? `<div style="font-size:11px; color:#64748b; font-weight:500;">${trx.invoiceNumber}</div>` : ''}
        </td>
        <td class="author-cell-title">${r.conferenceShortName}</td>
        <td>${r.category} (${r.participationType})</td>
        <td>
          <div style="font-weight:600; color:#0f172a;">${dualFees.idr}</div>
          <div style="font-size:11.5px; color:#0f766e; font-weight:600;">${dualFees.usd}</div>
        </td>
        <td class="author-cell-date">${r.registeredAt}</td>
        <td>
          <span class="badge-pill ${getRegBadgeClass(r.status)}">${r.status}</span>
          ${rejectedNote}
        </td>
        <td>${actionHtml}</td>
      </tr>`
        })
        .join('')
    : `<tr><td colspan="7" style="text-align:center; padding:28px; color:#94a3b8;">${myRegs.length === 0 ? 'Anda belum mendaftar pada seminar apa pun.' : 'Tidak ada pendaftaran yang sesuai filter kategori / status.'}</td></tr>`

  const seminarCards = conferences
    .map((conf) => {
      const alreadyReg = myRegs.find((r) => r.conferenceId === conf.id && r.status !== 'Dibatalkan')
      let ctaHtml = ''
      if (alreadyReg) {
        if (alreadyReg.status === 'Menunggu Pembayaran') {
          ctaHtml = `
            <span class="badge-pill badge-revision">Menunggu Pembayaran (${alreadyReg.id})</span>
            <button type="button" class="btn btn-primary btn-sm btn-author-pay-reg" data-reg-id="${alreadyReg.id}">Bayar Sekarang</button>`
        } else if (alreadyReg.status === 'Menunggu Verifikasi') {
          ctaHtml = `<span class="badge-pill badge-submitted">Menunggu Verifikasi (${alreadyReg.id})</span>`
        } else {
          ctaHtml = `<span class="badge-pill badge-accepted">Sudah Terdaftar (${alreadyReg.id})</span>`
        }
      } else if (conf.registrationOpen) {
        ctaHtml = `<button class="btn btn-primary btn-sm btn-open-reg-modal" data-conf-id="${conf.id}">Daftar Sekarang</button>`
      } else {
        ctaHtml = `<button class="btn btn-outline btn-sm" disabled style="opacity:0.6; cursor:not-allowed;">Pendaftaran Ditutup</button>`
      }

      return `
      <div class="public-info-card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="tag tag-blue">${conf.shortName}</span>
          <span class="conf-status-chip ${conf.registrationOpen ? 'open' : 'closed'}" style="margin-top:0;">
            ${conf.registrationOpen ? 'Pendaftaran Dibuka' : 'Pendaftaran Ditutup'}
          </span>
        </div>
        <h4>${conf.title}</h4>
        <div class="public-info-meta" style="margin-bottom:14px;">
          <div>${conf.dates} • ${conf.location}</div>
          <div>Batas submission: ${conf.deadlines[0]?.date || '-'}</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          ${ctaHtml}
        </div>
      </div>`
    })
    .join('')

  return `
  <div class="author-page-container">
    <h3 class="author-card-sec-title" style="margin-bottom:10px;">Status Pendaftaran &amp; Pembayaran Saya</h3>
    <div class="author-filter-toolbar" style="margin-bottom:14px; gap:10px; flex-wrap:wrap;">
      <div class="author-filter-dropdown-wrapper">
        <select id="author-reg-filter-cat" class="author-filter-dropdown" aria-label="Filter kategori pendaftaran">
          <option value="all" ${regCategoryFilter === 'all' ? 'selected' : ''}>Semua Kategori</option>
          ${availableCategories
            .map((cat) => `<option value="${cat}" ${regCategoryFilter === cat ? 'selected' : ''}>Kategori: ${cat}</option>`)
            .join('')}
        </select>
      </div>
      <div class="author-filter-dropdown-wrapper">
        <select id="author-reg-filter-status" class="author-filter-dropdown" aria-label="Filter status pendaftaran">
          <option value="all" ${regStatusFilter === 'all' ? 'selected' : ''}>Semua Status</option>
          <option value="Menunggu Pembayaran" ${regStatusFilter === 'Menunggu Pembayaran' ? 'selected' : ''}>Menunggu Pembayaran</option>
          <option value="Menunggu Verifikasi" ${regStatusFilter === 'Menunggu Verifikasi' ? 'selected' : ''}>Menunggu Verifikasi</option>
          <option value="Terdaftar" ${regStatusFilter === 'Terdaftar' ? 'selected' : ''}>Terdaftar</option>
          <option value="Dibatalkan" ${regStatusFilter === 'Dibatalkan' ? 'selected' : ''}>Dibatalkan</option>
        </select>
      </div>
    </div>
    <div class="author-table-card" style="margin-bottom:28px;">
      <table class="author-submissions-table author-reg-table">
        <thead>
          <tr>
            <th>ID &amp; INVOICE</th>
            <th>SEMINAR</th>
            <th>KATEGORI</th>
            <th>BIAYA</th>
            <th>TANGGAL</th>
            <th>STATUS</th>
            <th>PEMBAYARAN &amp; SERTIFIKAT</th>
          </tr>
        </thead>
        <tbody>
          ${myRegRows}
        </tbody>
      </table>
    </div>

    <h3 class="author-card-sec-title" style="margin-bottom:12px;">Daftar Seminar Tersedia</h3>
    <div class="public-section-grid">
      ${seminarCards}
    </div>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: SUBMIT PAPER VIEW 
// ─────────────────────────────────────────
function renderSubmitPaperView(userName: string): string {
  const userInst = currentUser?.institution || 'Universitas Indonesia'
  const confOptions = conferences
    .map(
      (c) =>
        `<option value="${c.id}" ${c.id === currentConf.id ? 'selected' : ''}>${c.shortName} — ${c.title}</option>`
    )
    .join('')

  const selectedConfObj = conferences.find((c) => c.id === currentConf.id) || conferences[0]
  const deadlineHint = selectedConfObj?.deadlines?.[0]?.date || '-'
  const topicOptionsHtml = getConferenceTopicOptions(selectedConfObj)
    .map((topic) => `<option value="${topic}">${topic}</option>`)
    .join('')

  return `
  <div class="author-page-container">
    <div class="author-form-card">
      <div style="margin-bottom:16px; padding:10px 14px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; font-size:12.5px; color:#1e3a8a; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span><strong>Blind Review &amp; Batas Kirim:</strong> Pastikan file PDF tidak memuat nama/identitas penulis di isi naskah.</span>
        <span id="submit-conf-deadline-hint">Batas submit <strong>${selectedConfObj?.shortName || ''}</strong>: <strong>${deadlineHint}</strong></span>
      </div>
      ${submitPaperError ? `<div class="author-form-error">${submitPaperError}</div>` : ''}
      <form id="author-submit-form" novalidate>
        <div class="author-form-group">
          <label class="author-form-label" for="submit-paper-conf">Seminar / Konferensi Tujuan</label>
          <select class="author-form-control author-select" id="submit-paper-conf" required>
            ${confOptions}
          </select>
        </div>

        <!-- Row 1: Judul paper & Kategori -->
        <div class="author-form-grid-2">
          <div class="author-form-group">
            <label class="author-form-label" for="submit-paper-title">Judul paper</label>
            <input type="text" class="author-form-control" id="submit-paper-title" placeholder="Masukkan judul paper" required />
          </div>
          <div class="author-form-group">
            <label class="author-form-label" for="submit-paper-category">Kategori</label>
            <select class="author-form-control author-select" id="submit-paper-category" required>
              <option value="" disabled selected>Pilih kategori</option>
              ${topicOptionsHtml}
            </select>
          </div>
        </div>

        <!-- Row 2: Abstrak -->
        <div class="author-form-group">
          <label class="author-form-label" for="submit-paper-abstract">Abstrak</label>
          <textarea class="author-form-control author-textarea" id="submit-paper-abstract" rows="4" placeholder="Tuliskan abstrak singkat paper Anda" required></textarea>
        </div>

        <!-- Row 3: Kata kunci -->
        <div class="author-form-group">
          <label class="author-form-label" for="submit-paper-keywords">Kata kunci</label>
          <input type="text" class="author-form-control" id="submit-paper-keywords" placeholder="Contoh: artificial intelligence, healthcare" required />
        </div>

        <!-- Row 4: Nama penulis & Afiliasi -->
        <div class="author-form-grid-2" style="margin-bottom: 10px;">
          <div class="author-form-group" style="margin-bottom: 0;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label class="author-form-label" for="submit-paper-author">Nama penulis</label>
              <button type="button" id="btn-add-coauthor" class="author-btn-outline" style="padding:3px 10px; font-size:12px;">+ Add</button>
            </div>
            <input type="text" class="author-form-control" id="submit-paper-author" value="${userName}" required />
          </div>
          <div class="author-form-group" style="margin-bottom: 0;">
            <label class="author-form-label" for="submit-paper-affiliation">Afiliasi / Institusi</label>
            <input type="text" class="author-form-control" id="submit-paper-affiliation" value="${userInst}" required />
          </div>
        </div>
        <div id="co-authors-container" style="margin-bottom: 20px;">
          ${coAuthorsDraft.map((item, idx) => renderCoAuthorBoxHtml(idx, item)).join('')}
        </div>

        <!-- Row 5: Unggah manuscript -->
        <div class="author-upload-dropzone" id="dropzone-manuscript-box" role="button" tabindex="0" title="Klik untuk mengunggah manuscript">
          <input type="file" id="input-manuscript-file" accept=".pdf,application/pdf" style="display:none;" />
          <div class="author-upload-icon-wrap">
            ${icons.cloudUpload}
          </div>
          <div class="author-upload-maintext">Unggah manuscript (Wajib)</div>
          <div class="author-upload-subtext">Format PDF (.pdf), maksimal 10 MB</div>
          <div class="author-upload-feedback" id="manuscript-file-display" style="${selectedManuscriptFile ? 'display:inline-flex;' : 'display:none;'}">
            ${selectedManuscriptFile ? `File terpilih: ${selectedManuscriptFile.name} (${(selectedManuscriptFile.size / 1024).toFixed(1)} KB)` : ''}
          </div>
        </div>

        <!-- Blind Review Checklist -->
        <label style="display:flex; align-items:flex-start; gap:8px; font-size:12.5px; color:#334155; margin-bottom:16px; cursor:pointer; user-select:none;">
          <input type="checkbox" id="submit-blind-confirm" style="margin-top:3px;" />
          <span>Saya memastikan naskah PDF sudah bersih dari identitas penulis (siap untuk <strong>Blind Review</strong>) dan bukan duplikat dari submission sebelumnya.</span>
        </label>

        <!-- Row 6: Submit Button -->
        <div class="author-form-footer">
          <button type="submit" class="btn-author-dark" id="btn-submit-paper-form">
            Submit Paper
          </button>
        </div>
      </form>
    </div>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: MY SUBMISSIONS VIEW 
// ─────────────────────────────────────────
function renderMySubmissionsView(): string {
  const userSubs = getUserSubmissions()
  const filtered = userSubs.filter((sub) => {
    const q = submissionsSearchQuery.trim().toLowerCase()
    const matchesSearch = !q || sub.paperId.toLowerCase().includes(q) || sub.title.toLowerCase().includes(q)
    const matchesStatus = submissionsStatusFilter === 'all' || sub.status === submissionsStatusFilter
    return matchesSearch && matchesStatus
  })

  const rowsHtml = filtered.length > 0
    ? filtered
      .map((sub) => {
        const badgeClass = getPaperStatusBadgeClass(sub.status)

        // Shorten title if long as shown in screenshot (e.g. "AI untuk Deteksi Dini Pe...")
        const truncatedTitle = sub.title.length > 27 ? sub.title.slice(0, 25) + '...' : sub.title

        return `
          <tr class="author-table-row">
            <td class="author-cell-id">${sub.paperId}</td>
            <td class="author-cell-title" title="${sub.title}">${truncatedTitle}</td>
            <td class="author-cell-date">${sub.submittedAt}</td>
            <td class="author-cell-status">
              <span class="badge-pill ${badgeClass}">${sub.status}</span>
            </td>
            <td class="author-cell-action" style="text-align: right;">
              <button class="author-btn-action-view" data-paper-id="${sub.paperId}">Lihat</button>
            </td>
          </tr>`
      })
      .join('')
    : `<tr><td colspan="5" style="text-align:center; padding:36px; color:#94a3b8;">Tidak ada submission yang sesuai filter.</td></tr>`

  return `
  <div class="author-page-container">
    <!-- Toolbar: Search & Filter -->
    <div class="author-filter-toolbar">
      <div class="author-search-wrapper">
        <input
          type="text"
          class="author-search-input"
          id="submissions-search-input"
          placeholder="Cari judul atau ID paper"
          value="${submissionsSearchQuery}"
        />
      </div>
      <div class="author-filter-dropdown-wrapper">
        <select class="author-filter-dropdown" id="submissions-filter-status">
          <option value="all" ${submissionsStatusFilter === 'all' ? 'selected' : ''}>Semua status</option>
          <option value="Submitted" ${submissionsStatusFilter === 'Submitted' ? 'selected' : ''}>Submitted</option>
          <option value="Under Review" ${submissionsStatusFilter === 'Under Review' ? 'selected' : ''}>Under Review</option>
          <option value="Revision Required" ${submissionsStatusFilter === 'Revision Required' ? 'selected' : ''}>Revision Required</option>
          <option value="Revised" ${submissionsStatusFilter === 'Revised' ? 'selected' : ''}>Revised</option>
          <option value="Accepted" ${submissionsStatusFilter === 'Accepted' ? 'selected' : ''}>Accepted</option>
          <option value="Camera Ready" ${submissionsStatusFilter === 'Camera Ready' ? 'selected' : ''}>Camera Ready</option>
          <option value="Published" ${submissionsStatusFilter === 'Published' ? 'selected' : ''}>Published</option>
          <option value="Rejected" ${submissionsStatusFilter === 'Rejected' ? 'selected' : ''}>Rejected</option>
        </select>
      </div>
    </div>

    <!-- Table Card -->
    <div class="author-table-card">
      <table class="author-submissions-table">
        <thead>
          <tr>
            <th style="width: 15%;">ID PAPER</th>
            <th style="width: 44%;">JUDUL PAPER</th>
            <th style="width: 17%;">TANGGAL</th>
            <th style="width: 14%;">STATUS</th>
            <th style="width: 10%; text-align: right;">AKSI</th>
          </tr>
        </thead>
        <tbody id="submissions-table-body">
          ${rowsHtml}
        </tbody>
      </table>
    </div>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: REVIEW DETAIL VIEW 
// ─────────────────────────────────────────
function renderReviewDetailView(): string {
  const sub = submissionsDB.find((s) => s.paperId === selectedPaperId) || submissionsDB[0]
  if (!sub) {
    return `
    <div class="author-page-container">
      <div style="margin-bottom: 16px;">
        <button class="author-btn-back" id="btn-back-to-submissions">
          ${icons.arrowLeft} Kembali ke My Submissions
        </button>
      </div>
      <div class="author-white-card">
        <p style="color:#64748b; font-size:13.5px;">Memuat detail makalah dari database...</p>
      </div>
    </div>`
  }
  const badgeClass = getPaperStatusBadgeClass(sub.status)

  const notesHtml = sub.reviewerNotes && sub.reviewerNotes.length > 0
    ? sub.reviewerNotes
        .map((n) => {
          const hasScores = n.originalitas !== undefined || n.metodologi !== undefined || n.kejelasan !== undefined
          const avg =
            hasScores
              ? (((n.originalitas || 0) + (n.metodologi || 0) + (n.kejelasan || 0)) / 3).toFixed(1)
              : null
          return `
          <div class="review-score-card">
            <div class="review-score-header">
              <strong style="font-size:13.5px; color:#1e293b;">${n.reviewer}</strong>
              ${n.rekomendasi ? `<span class="tag tag-blue">Rekomendasi: ${n.rekomendasi}</span>` : ''}
            </div>
            ${
              hasScores
                ? `<div class="review-score-grid">
                    <div class="review-score-pill"><span>Originalitas</span><strong>${n.originalitas ?? '-'} / 5</strong></div>
                    <div class="review-score-pill"><span>Metodologi</span><strong>${n.metodologi ?? '-'} / 5</strong></div>
                    <div class="review-score-pill"><span>Kejelasan</span><strong>${n.kejelasan ?? '-'} / 5</strong></div>
                  </div>
                  <div style="font-size:12px; color:#64748b; margin-bottom:6px;">Rata-rata skor: <strong>${avg} / 5</strong></div>`
                : ''
            }
            <p class="author-card-paragraph" style="margin-bottom:0;">${n.note}</p>
          </div>`
        })
        .join('')
    : `<div style="padding:16px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; font-size:13px; color:#64748b;">
        Belum ada hasil penilaian reviewer untuk makalah ini.
      </div>`

  const showRevisionForm = sub.status === 'Revision Required' || sub.status === 'Revised'
  const revisionBlock = showRevisionForm
    ? `
      <div class="author-deadline-banner">
        <span class="author-deadline-title">Batas revisi</span>
        <span class="author-deadline-val">${sub.revisionDeadline || '30 Okt 2026'}</span>
      </div>

      ${
        sub.status === 'Revised'
          ? `<div class="author-success-banner">
              Revisi telah dikirim (<strong>${sub.revisionFile || 'revisi.pdf'}</strong>) pada ${sub.revisionSubmittedAt || 'Hari ini'}. Status saat ini: <strong>Revised</strong>.
            </div>`
          : ''
      }

      ${revisionError ? `<div class="author-form-error">${revisionError}</div>` : ''}

      <div class="author-form-group" style="margin-top:14px; margin-bottom:14px;">
        <label class="author-form-label" for="input-revision-notes">Catatan Revisi / Response to Reviewers (Opsional)</label>
        <textarea class="author-form-control author-textarea" id="input-revision-notes" rows="3" placeholder="Jelaskan perbaikan yang telah dilakukan...">${sub.revisionNotes || ''}</textarea>
      </div>

      <div class="author-upload-dropzone" id="dropzone-revision-box" role="button" tabindex="0" style="padding:20px; margin:12px 0 16px;">
        <input type="file" id="input-revision-file" accept=".pdf,application/pdf" style="display:none;" />
        <div class="author-upload-maintext" style="font-size:13px;">Pilih File Hasil Revisi (PDF, maks 10 MB)</div>
        <div class="author-upload-feedback" id="revision-file-display" style="${selectedRevisionFile ? 'display:inline-flex;' : 'display:none;'}">
          ${selectedRevisionFile ? `File terpilih: ${selectedRevisionFile.name} (${(selectedRevisionFile.size / 1024).toFixed(1)} KB)` : ''}
        </div>
      </div>

      <button class="btn-author-dark" id="btn-upload-revisi" style="width:100%;">
        Kirim Ulang Makalah (Revisi)
      </button>`
    : ''

  return `
  <div class="author-page-container">
    <div style="margin-bottom: 16px;">
      <button class="author-btn-back" id="btn-back-to-submissions">
        ${icons.arrowLeft} Kembali ke My Submissions
      </button>
    </div>

    <div class="author-review-columns">
      <!-- Left Card -->
      <div class="author-white-card">
        <h2 class="author-card-main-title">${sub.title}</h2>
        <div class="author-card-subtitle">${sub.authors} • ${sub.affiliation}</div>
        <div style="margin: 10px 0 24px;">
          <span class="badge-pill ${badgeClass}">${sub.status}</span>
        </div>

        <div class="author-meta-block">
          <h3 class="author-meta-heading">Metadata submission</h3>
          <div class="author-meta-item">
            <span class="author-meta-key">Paper ID</span>
            <span class="author-meta-value">${sub.paperId}</span>
          </div>
          <div class="author-meta-item">
            <span class="author-meta-key">Seminar</span>
            <span class="author-meta-value">${sub.conference}</span>
          </div>
          <div class="author-meta-item">
            <span class="author-meta-key">Track</span>
            <span class="author-meta-value">${sub.category}</span>
          </div>
          <div class="author-meta-item">
            <span class="author-meta-key">Submitted</span>
            <span class="author-meta-value">${sub.submittedAt}</span>
          </div>
        </div>

        <div style="margin-top: 28px; display:flex; gap:10px; flex-wrap:wrap;">
          <button class="author-btn-outline" id="btn-unduh-manuscript" data-paper-id="${sub.paperId}">
            Unduh manuscript
          </button>
          ${
            sub.status === 'Submitted'
              ? `<button type="button" class="author-btn-outline" id="btn-author-edit-paper">Edit Metadata</button>
                 <button type="button" class="author-btn-outline" id="btn-author-withdraw-paper" style="color:#b91c1c; border-color:#fecaca;">Tarik Makalah (Withdraw)</button>`
              : ''
          }
        </div>
      </div>

      <!-- Right Card -->
      <div class="author-white-card">
        <h3 class="author-card-sec-title">Hasil &amp; Catatan Reviewer</h3>
        ${notesHtml}
        ${
          sub.decisionNotes || (sub.decisionHistory && sub.decisionHistory.length > 0)
            ? `<div style="margin-top:14px; padding:12px 14px; background:#f8fafc; border-left:3px solid #334155; border-radius:6px; font-size:13px;">
                <div style="font-weight:700; color:#1e293b; margin-bottom:4px;">Keputusan Panitia (${sub.status})</div>
                ${sub.decisionNotes ? `<div style="color:#475569;">${sub.decisionNotes}</div>` : ''}
                ${
                  sub.decisionHistory && sub.decisionHistory.length > 0
                    ? `<div style="margin-top:8px; padding-top:8px; border-top:1px solid #e2e8f0; display:flex; flex-direction:column; gap:4px;">
                        <div style="font-size:11.5px; font-weight:700; color:#64748b;">Riwayat Keputusan:</div>
                        ${sub.decisionHistory
                          .map(
                            (h) =>
                              `<div style="font-size:12px; color:#475569;">• Putaran #${h.round} (${h.date}): <strong>${h.status}</strong>${h.revisionDeadline ? ` — Batas revisi: ${h.revisionDeadline}` : ''}</div>`
                          )
                          .join('')}
                      </div>`
                    : ''
                }
              </div>`
            : ''
        }
        ${revisionBlock}
      </div>
    </div>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: FINAL PAPER VIEW 
// ─────────────────────────────────────────
function renderFinalPaperView(): string {
  const sub = submissionsDB.find((s) => s.paperId === selectedPaperId) || submissionsDB[0]
  if (!sub) {
    return `
    <div class="author-page-container">
      <div style="margin-bottom: 16px;">
        <button class="author-btn-back" id="btn-back-to-submissions">
          ${icons.arrowLeft} Kembali ke My Submissions
        </button>
      </div>
      <div class="author-white-card">
        <p style="color:#64748b; font-size:13.5px;">Memuat data final paper dari database...</p>
      </div>
    </div>`
  }
  const badgeClass = getPaperStatusBadgeClass(sub.status)
  const isFinalReceived = sub.status === 'Camera Ready' || sub.status === 'Published'
  const matchingReg = registrationsDB.find(
    (r) =>
      r.conferenceShortName.toLowerCase() === sub.conference.toLowerCase() &&
      r.userEmail.toLowerCase() === (currentUser?.email || '').toLowerCase() &&
      r.status !== 'Dibatalkan'
  )
  const hasPaidRegistration = matchingReg ? matchingReg.status === 'Terdaftar' : Boolean(sub.presenterPaid)
  const effectiveRegStatus = matchingReg?.status || sub.presenterRegStatus || ''
  const canUploadFinal = hasPaidRegistration || isFinalReceived

  let paymentGateHtml = ''
  if (!hasPaidRegistration) {
    let gateTitle = 'Registrasi &amp; Pembayaran Seminar Diperlukan'
    let gateDesc = `Sebelum mengunggah <strong>Final Paper (Camera Ready)</strong> untuk <strong>${sub.conference}</strong>, Anda wajib mendaftar seminar dan melunasi biaya registrasi terlebih dahulu.`
    let gateBtnLabel = 'Daftar &amp; Bayar Seminar'
    if (effectiveRegStatus === 'Menunggu Pembayaran') {
      gateTitle = 'Pembayaran Registrasi Belum Diselesaikan'
      gateDesc = `Pendaftaran Anda untuk <strong>${sub.conference}</strong> masih berstatus <strong>Menunggu Pembayaran</strong>. Unggah bukti transfer dan tunggu konfirmasi panitia sebelum mengirim Final Paper.`
      gateBtnLabel = 'Bayar / Upload Bukti'
    } else if (effectiveRegStatus === 'Menunggu Verifikasi') {
      gateTitle = 'Menunggu Verifikasi Pembayaran Panitia'
      gateDesc = `Bukti pembayaran Anda untuk <strong>${sub.conference}</strong> sedang diverifikasi oleh Admin. Unggah Final Paper akan terbuka otomatis setelah status menjadi <strong>Terdaftar (Lunas)</strong>.`
      gateBtnLabel = 'Lihat Status Pembayaran'
    }
    paymentGateHtml = `
      <div style="background:#fffbeb; border:1px solid #fcd34d; color:#92400e; border-radius:10px; padding:14px 16px; margin-bottom:18px;">
        <div style="font-size:13.5px; font-weight:700; margin-bottom:4px;">${gateTitle}</div>
        <p style="font-size:12.5px; line-height:1.55; margin:0 0 10px 0;">${gateDesc}</p>
        <button type="button" class="btn btn-primary btn-sm" id="btn-final-go-pay" data-conf-name="${sub.conference}">${gateBtnLabel}</button>
      </div>`
  }

  return `
  <div class="author-page-container">
    <div style="margin-bottom: 16px;">
      <button class="author-btn-back" id="btn-back-to-submissions">
        ${icons.arrowLeft} Kembali ke My Submissions
      </button>
    </div>

    <div class="author-final-columns">
      <!-- Left Card -->
      <div class="author-white-card">
        <div style="margin-bottom: 12px;">
          <span class="badge-pill ${badgeClass}">${sub.status}</span>
        </div>
        <h2 class="author-card-main-title">${sub.title}</h2>
        <div class="author-card-subtitle" style="margin-bottom: 24px;">${sub.authors}</div>

        ${
          isFinalReceived
            ? `<div class="author-success-banner">
                <strong>File Final Diterima Sistem:</strong> Dokumen Camera Ready (<strong>${sub.finalFile || 'Final_Paper.pdf'}</strong>) telah diterima pada ${sub.finalSubmittedAt || 'Hari ini'}.
              </div>`
            : ''
        }

        ${paymentGateHtml}

        <h3 class="author-card-sec-title" style="margin-bottom: 8px;">Instruksi final paper (Camera Ready)</h3>
        <p class="author-card-paragraph" style="color: #475569; margin-bottom: 16px;">
          Pastikan dokumen mengikuti template konferensi, tidak memiliki komentar aktif, dan memuat biodata singkat seluruh penulis.
        </p>

        ${finalPaperError ? `<div class="author-form-error">${finalPaperError}</div>` : ''}

        <!-- Dropzone final paper -->
        <div class="author-upload-dropzone" id="dropzone-final-paper-box" role="button" tabindex="0" style="padding: 30px 20px; margin-bottom: 20px; ${canUploadFinal ? '' : 'opacity:0.5; pointer-events:none;'}" title="Klik untuk mengunggah final paper">
          <input type="file" id="input-final-paper-file" accept=".pdf,application/pdf" style="display:none;" ${canUploadFinal ? '' : 'disabled'} />
          <div class="author-upload-icon-wrap">
            ${icons.cloudUpload}
          </div>
          <div class="author-upload-maintext">Unggah Camera Ready / Final Paper</div>
          <div class="author-upload-subtext">Format PDF (.pdf), maksimal 10 MB</div>
          <div class="author-upload-feedback" id="final-paper-file-display" style="${selectedFinalFile ? 'display:inline-flex;' : 'display:none;'}">
            ${selectedFinalFile ? `File terpilih: ${selectedFinalFile.name} (${(selectedFinalFile.size / 1024).toFixed(1)} KB)` : ''}
          </div>
        </div>

        <button class="btn-author-dark" id="btn-kirim-final-paper" ${canUploadFinal ? '' : 'disabled style="opacity:0.5; cursor:not-allowed;"'}>
          ${isFinalReceived ? 'Unggah Ulang Final Paper' : 'Kirim final paper'}
        </button>
      </div>

      <!-- Right Card: Informasi publikasi -->
      <div class="author-white-card">
        <h3 class="author-card-sec-title" style="margin-bottom: 22px;">Informasi publikasi</h3>

        <div class="author-pub-group">
          <span class="author-pub-label">Proceedings</span>
          <span class="author-pub-val">${sub.publicationInfo?.proceedings || 'ICTI 2026'}</span>
        </div>

        <div class="author-pub-group">
          <span class="author-pub-label">ISBN</span>
          <span class="author-pub-val">${sub.publicationInfo?.isbn || '978-602-456-789-0'}</span>
        </div>

        <div class="author-pub-group">
          <span class="author-pub-label">DOI</span>
          <span class="author-pub-val">${sub.publicationInfo?.doi || 'Segera tersedia'}</span>
        </div>

        ${
          sub.decisionNotes
            ? `<div style="margin-top:14px; padding:12px 14px; background:#f8fafc; border-left:3px solid #334155; border-radius:6px; font-size:12.5px;">
                <div style="font-weight:700; color:#1e293b; margin-bottom:4px;">Catatan Keputusan Panitia</div>
                <div style="color:#475569;">${sub.decisionNotes}</div>
              </div>`
            : ''
        }

        <div style="margin-top: 20px;">
          <button class="author-btn-outline" id="btn-author-open-loa" style="width:100%;">
            Lihat / Cetak Letter of Acceptance (LoA)
          </button>
        </div>

        <div class="author-pub-group">
          <span class="author-pub-label">Deadline</span>
          <span class="author-pub-val">${sub.publicationInfo?.deadline || '6 Nov 2026'}</span>
        </div>
      </div>
    </div>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: DASHBOARD (AUTHOR / PESERTA)
// ─────────────────────────────────────────
function renderDashboardPage(): string {
  const userName = currentUser ? currentUser.name : 'Rina Ahmad'

  // Header Title & Subtitle matching the active view
  let pageTitle = 'Dashboard'
  let pageSubtitle = 'Selamat datang kembali di PubDesk.'

  if (authorCurrentView === 'registrations') {
    pageTitle = 'Registrasi Seminar'
    pageSubtitle = 'Daftar seminar dan pantau status pendaftaran peserta Anda.'
  } else if (authorCurrentView === 'my-submissions') {
    pageTitle = 'My Submissions'
    pageSubtitle = 'Kelola dan pantau status seluruh paper.'
  } else if (authorCurrentView === 'submit-paper') {
    pageTitle = 'Submit Paper'
    pageSubtitle = 'Lengkapi informasi dan unggah manuscript Anda.'
  } else if (authorCurrentView === 'review-detail') {
    pageTitle = 'Review Detail'
    pageSubtitle = 'Lihat catatan reviewer dan tindak lanjut paper.'
  } else if (authorCurrentView === 'final-paper') {
    pageTitle = 'Final Paper / Publication'
    pageSubtitle = 'Selesaikan dokumen final untuk proses publikasi.'
  }

  // Active states for sidebar
  const isDashActive = authorCurrentView === 'dashboard'
  const isRegActive = authorCurrentView === 'registrations'
  const isSubmissionsActive =
    authorCurrentView === 'my-submissions' ||
    authorCurrentView === 'review-detail' ||
    authorCurrentView === 'final-paper'
  const isSubmitActive = authorCurrentView === 'submit-paper'

  // Render view body
  let bodyContent = ''
  if (authorCurrentView === 'dashboard') {
    bodyContent = renderDashboardOverview(userName)
  } else if (authorCurrentView === 'registrations') {
    bodyContent = renderAuthorRegistrationsView()
  } else if (authorCurrentView === 'submit-paper') {
    bodyContent = renderSubmitPaperView(userName)
  } else if (authorCurrentView === 'my-submissions') {
    bodyContent = renderMySubmissionsView()
  } else if (authorCurrentView === 'review-detail') {
    bodyContent = renderReviewDetailView()
  } else if (authorCurrentView === 'final-paper') {
    bodyContent = renderFinalPaperView()
  }

  return `
  <div class="dashboard-container">
    <div class="mobile-drawer-backdrop ${mobileMenuOpen ? 'open' : ''}" id="dash-mobile-backdrop"></div>
    <!-- SIDEBAR -->
    <aside class="dash-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}" id="dash-sidebar">
      <div class="dash-brand" id="dash-logo-home" title="Kembali ke Beranda">
        <div class="dash-brand-icon">P</div>
        PubDesk
      </div>
      <div class="dash-nav">
        <button class="dash-nav-item ${isDashActive ? 'active' : ''}" id="menu-dash">
          ${icons.dashboard} Dashboard
        </button>
        <button class="dash-nav-item ${isRegActive ? 'active' : ''}" id="menu-registrations">
          ${icons.calendar} Registrasi Seminar
        </button>
        <button class="dash-nav-item ${isSubmissionsActive ? 'active' : ''}" id="menu-submissions">
          ${icons.document} My Submissions
        </button>
        <button class="dash-nav-item ${isSubmitActive ? 'active' : ''}" id="menu-submit-paper">
          ${icons.send} Submit Paper
        </button>
        <button class="dash-nav-item" id="menu-profile">
          ${icons.user} Profil
        </button>
        <button class="dash-nav-item" id="menu-logout">
          ${icons.logout} Logout
        </button>
      </div>

      <!-- USER PROFILE FOOTER -->
      <div class="dash-user-profile">
        <div class="dash-avatar-circle" style="background:#334155; color:#ffffff;">
          ${userName.trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join('') || 'AU'}
        </div>
        <div class="dash-user-info">
          <span class="dash-user-name">${userName}</span>
          <span class="dash-user-role">Author</span>
        </div>
      </div>
    </aside>

    <!-- MAIN SECTION -->
    <main class="dash-main">
      <!-- TOPBAR -->
      <header class="dash-topbar">
        <div class="dash-topbar-left">
          <button type="button" class="mobile-menu-btn" id="btn-dash-mobile-menu" aria-label="Buka menu dashboard">
            ${icons.menu}
          </button>
          <div class="dash-topbar-title">
            <h1>${pageTitle}</h1>
            <p>${pageSubtitle}</p>
          </div>
        </div>
        <div class="dash-topbar-actions">
          <button class="dash-icon-btn" id="dash-bell-btn" title="Notifikasi">
            ${icons.bell}
            ${getUserNotifications().some((n) => !n.read) ? '<span class="dash-icon-badge"></span>' : ''}
          </button>
          <div class="dash-user-avatar-top" title="${userName}">
            ${userName.trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join('') || 'AU'}
          </div>
        </div>
      </header>

      <!-- BODY CONTENT -->
      <div class="dash-body">
        ${bodyContent}
      </div>
    </main>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: MODAL DIALOGS
// ─────────────────────────────────────────
function renderModal(): string {
  if (!activeModal) return ''

  if (activeModal === 'profile') {
    const u = currentUser || { name: '', email: '', institution: '', role: 'author' as const }
    return `
    <div class="modal-overlay" id="modal-container">
      <div class="modal-content" style="max-width:480px;">
        <div class="modal-header">
          <h3 class="modal-title">Profil Pengguna</h3>
          <button class="modal-close" id="modal-btn-close">&times;</button>
        </div>
        <div style="display:flex; align-items:center; gap:16px; margin-bottom:16px; padding:14px 16px; background:#f8fafc; border-radius:12px;">
          <div class="dash-avatar-circle" style="width:50px; height:50px; font-size:18px;">
            ${u.name.charAt(0) || 'A'}
          </div>
          <div>
            <h4 style="font-size:16px; font-weight:700; color:#1e293b;">${u.name}</h4>
            <p style="font-size:12.5px; color:#64748b;">${u.email}</p>
            <span class="tag tag-blue" style="margin-top:4px;">Peserta / Author Terverifikasi • ${getUserSubmissions().length} Paper</span>
          </div>
        </div>
        <div style="margin-bottom:16px;">
          <div style="font-size:13px; font-weight:700; color:#1e293b; margin-bottom:8px;">Edit Profil &amp; Afiliasi</div>
          ${
            profileInfoMessage
              ? `<div class="${profileInfoMessage.type === 'error' ? 'auth-error-box' : 'author-success-banner'}" style="margin-bottom:10px;">${profileInfoMessage.text}</div>`
              : ''
          }
          <form id="form-author-profile" style="display:flex; flex-direction:column; gap:8px;">
            <input type="text" id="author-prof-name" class="author-form-control" value="${u.name}" placeholder="Nama lengkap" required />
            <input type="text" id="author-prof-inst" class="author-form-control" value="${u.institution || ''}" placeholder="Institusi / Afiliasi" required />
            <div style="display:flex; justify-content:flex-end;">
              <button type="submit" class="btn btn-outline btn-sm">Simpan Profil</button>
            </div>
          </form>
        </div>
        <div style="border-top:1px solid #e2e8f0; padding-top:14px;">
          <div style="font-size:13px; font-weight:700; color:#1e293b; margin-bottom:10px;">Ubah Kata Sandi</div>
          ${
            profilePassMessage
              ? `<div class="${profilePassMessage.type === 'error' ? 'auth-error-box' : 'author-success-banner'}" style="margin-bottom:10px;">${profilePassMessage.text}</div>`
              : ''
          }
          <form id="form-author-change-pass" style="display:flex; flex-direction:column; gap:8px;">
            <input type="password" id="author-cur-pass" class="author-form-control" placeholder="Kata sandi saat ini" required />
            <input type="password" id="author-new-pass" class="author-form-control" placeholder="Kata sandi baru (minimal 8 karakter)" minlength="8" required />
            <input type="password" id="author-conf-pass" class="author-form-control" placeholder="Ulangi kata sandi baru" minlength="8" required />
            <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:6px;">
              <button type="button" class="btn btn-secondary btn-sm" id="modal-btn-cancel">Tutup</button>
              <button type="submit" class="btn btn-primary btn-sm">Simpan Password</button>
            </div>
          </form>
        </div>
      </div>
    </div>`
  }

  if (activeModal === 'register-seminar') {
    const u = currentUser
    const conf = currentConf
    const feeOpts = conf.fees
      .map(
        (f) => {
          const usdLabel = f.earlyBirdUsd && f.earlyBirdUsd !== '-' ? ` / ${f.earlyBirdUsd}` : ''
          return `<option value="${f.category}" data-fee-idr="${f.earlyBird}" data-fee-usd="${f.earlyBirdUsd || f.earlyBird}">${f.category} (Early Bird: ${f.earlyBird}${usdLabel})</option>`
        }
      )
      .join('')

    return `
    <div class="modal-overlay" id="modal-container">
      <div class="modal-content" style="max-width:520px;">
        <div class="modal-header">
          <h3 class="modal-title">Formulir Pendaftaran Seminar</h3>
          <button class="modal-close" id="modal-btn-close">&times;</button>
        </div>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; margin-bottom:16px;">
          <div style="font-size:12px; color:#64748b;">Seminar Dipilih</div>
          <div style="font-size:14px; font-weight:700; color:#1e293b;">${conf.shortName} — ${conf.title}</div>
          <div style="font-size:12px; color:#64748b; margin-top:2px;">${conf.dates} • ${conf.location}</div>
        </div>
        ${
          semRegFormError
            ? `<div style="background:#fef2f2; border:1px solid #fecaca; color:#991b1b; border-radius:8px; padding:10px 12px; font-size:12.5px; margin-bottom:12px;">${semRegFormError}</div>`
            : ''
        }
        <form id="form-seminar-registration" novalidate>
          <div class="author-form-group" style="margin-bottom:12px;">
            <label class="author-form-label">Nama Lengkap</label>
            <input type="text" id="sem-reg-name" class="author-form-control" value="${u?.name || ''}" required />
          </div>
          <div class="author-form-grid-2" style="margin-bottom:12px; gap:12px;">
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Email</label>
              <input type="email" id="sem-reg-email" class="author-form-control" value="${u?.email || ''}" required />
            </div>
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Institusi</label>
              <input type="text" id="sem-reg-inst" class="author-form-control" value="${u?.institution || ''}" placeholder="Asal instansi/universitas" required />
            </div>
          </div>
          <div class="author-form-grid-2" style="margin-bottom:12px; gap:12px;">
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Kategori Peserta</label>
              <select id="sem-reg-category" class="author-form-control author-select" required>
                <option value="" disabled selected>-- Pilih Kategori Peserta --</option>
                ${feeOpts}
              </select>
            </div>
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Mata Uang Pembayaran</label>
              <select id="sem-reg-currency" class="author-form-control author-select" required>
                <option value="" disabled selected>-- Pilih Mata Uang --</option>
                <option value="IDR">IDR (Rupiah)</option>
                <option value="USD">USD (Dollar / PayPal)</option>
              </select>
            </div>
          </div>
          <div class="author-form-grid-2" style="margin-bottom:12px; gap:12px;">
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Peran Partisipasi</label>
              <select id="sem-reg-type" class="author-form-control author-select" required>
                <option value="" disabled selected>-- Pilih Peran Partisipasi --</option>
                <option value="Presenter">Presenter (Pemakalah)</option>
                <option value="Non-Presenter / Pendengar">Non-Presenter / Pendengar</option>
              </select>
            </div>
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Nomor Telepon / WhatsApp</label>
              <input type="tel" id="sem-reg-phone" class="author-form-control" placeholder="Contoh: 081234567890" required />
            </div>
          </div>
          <div id="sem-reg-fee-preview" style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; padding:10px 12px; font-size:12.5px; color:#1e3a8a; margin-bottom:14px;">
            Pilih <strong>Kategori Peserta</strong> untuk melihat estimasi biaya pendaftaran (IDR &amp; USD).
          </div>
          <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
            <button type="button" class="btn btn-outline btn-sm" id="modal-btn-cancel">Batal</button>
            <button type="submit" class="btn btn-primary btn-sm">Kirim Pendaftaran</button>
          </div>
        </form>
      </div>
    </div>`
  }

  if (activeModal === 'notifications') {
    const list = getUserNotifications()
    const itemsHtml = list.length
      ? list
          .map(
            (n) => `
        <div style="border:1px solid ${n.read ? '#e2e8f0' : '#bfdbfe'}; background:${n.read ? '#f8fafc' : '#eff6ff'}; border-radius:10px; padding:12px 14px; margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <strong style="font-size:13px; color:#0f172a;">${n.title}</strong>
            <span style="font-size:11px; color:#64748b;">${n.time}</span>
          </div>
          <p style="font-size:12.5px; color:#475569; margin:0;">${n.message}</p>
        </div>`
          )
          .join('')
      : '<p class="text-sm text-muted">Belum ada notifikasi baru.</p>'

    return `
    <div class="modal-overlay" id="modal-container">
      <div class="modal-content" style="max-width:480px;">
        <div class="modal-header">
          <h3 class="modal-title">Notifikasi Author</h3>
          <button class="modal-close" id="modal-btn-close">&times;</button>
        </div>
        <div>${itemsHtml}</div>
        <div style="margin-top:16px; display:flex; justify-content:flex-end;">
          <button class="btn btn-primary btn-sm" id="modal-btn-cancel">Tutup</button>
        </div>
      </div>
    </div>`
  }

  if (activeModal === 'loa') {
    const sub = submissionsDB.find((s) => s.paperId === selectedPaperId) || submissionsDB[0]
    if (!sub) return ''
    const confObj = conferences.find((c) => c.shortName === sub.conference)
    return `
    <div class="modal-overlay" id="modal-container">
      <div class="modal-content" style="max-width:640px;">
        <div class="modal-header">
          <h3 class="modal-title">Letter of Acceptance (LoA)</h3>
          <button class="modal-close" id="modal-btn-close">&times;</button>
        </div>
        <div style="border:1.5px solid #cbd5e1; border-radius:10px; padding:22px; background:#ffffff; color:#0f172a; line-height:1.65;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; border-bottom:2px solid #0f172a; padding-bottom:10px; margin-bottom:14px; gap:12px;">
            <div>
              <div style="font-size:16px; font-weight:800;">${confObj?.title || sub.conference}</div>
              <div style="font-size:12px; color:#475569;">${confObj?.dates || '2026'} • ${confObj?.location || 'PubDesk Conference Portal'}</div>
            </div>
            <div class="loa-meta-right" style="text-align:right; font-size:12px; color:#475569;">
              <div><strong>No:</strong> LoA/${sub.conference.replace(/\s+/g, '')}/${sub.paperId}</div>
              <div><strong>Status:</strong> ${sub.status}</div>
            </div>
          </div>
          <div style="text-align:center; font-size:14.5px; font-weight:700; margin-bottom:12px; text-decoration:underline;">
            LETTER OF ACCEPTANCE
          </div>
          <p style="font-size:13px; margin-bottom:12px;">
            Dengan hormat,<br/>
            Komite Program <strong>${sub.conference}</strong> menyatakan bahwa makalah berikut telah dinyatakan <strong>DITERIMA (${sub.status})</strong> untuk dipresentasikan serta dipublikasikan dalam <strong>${sub.publicationInfo?.proceedings || `Prosiding ${sub.conference}`}</strong>:
          </p>
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 14px; margin-bottom:14px; font-size:12.5px;">
            <div><strong>Paper ID:</strong> ${sub.paperId}</div>
            <div><strong>Judul:</strong> ${sub.title}</div>
            <div><strong>Penulis:</strong> ${sub.authors} (${sub.affiliation})</div>
            <div><strong>Topik / Track:</strong> ${sub.category}</div>
          </div>
          <div style="display:flex; justify-content:flex-end; font-size:12.5px;">
            <div style="text-align:right;">
              <div>Program Chair / Editorial Board</div>
              <div style="font-weight:700; margin-top:12px;">${sub.conference} • PubDesk System</div>
            </div>
          </div>
        </div>
        <div style="margin-top:18px; display:flex; justify-content:flex-end; gap:10px;">
          <button class="btn btn-secondary btn-sm" id="modal-btn-cancel">Tutup</button>
          <button class="btn btn-primary btn-sm" id="btn-author-print-loa">Cetak / Simpan PDF</button>
        </div>
      </div>
    </div>`
  }

  if (activeModal === 'certificate' && activeCertificateReg) {
    const r = activeCertificateReg
    const confObj = conferences.find((c) => c.id === r.conferenceId || c.shortName === r.conferenceShortName)
    const isPresenter = r.participationType.toLowerCase() === 'presenter'
    const acceptedPaper = isPresenter
      ? submissionsDB.find(
          (s) =>
            s.conference === r.conferenceShortName &&
            ['Accepted', 'Camera Ready', 'Published'].includes(s.status)
        )
      : undefined
    return `
    <div class="modal-overlay" id="modal-container">
      <div class="modal-content" style="max-width:680px;">
        <div class="modal-header">
          <h3 class="modal-title">E-Sertifikat (${r.id})</h3>
          <button class="modal-close" id="modal-btn-close">&times;</button>
        </div>
        <div style="border:2px solid #1e293b; border-radius:12px; padding:26px 22px; background:linear-gradient(135deg, #ffffff 0%, #f8fafc 100%); text-align:center; color:#0f172a;">
          <div style="font-size:11px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#64748b;">Sertifikat Partisipasi Resmi</div>
          <div style="font-size:18px; font-weight:800; margin:6px 0 4px;">${confObj?.title || r.conferenceShortName}</div>
          <div style="font-size:12px; color:#475569; margin-bottom:16px;">${confObj?.dates || '2026'} • ${confObj?.location || 'PubDesk Conference'}</div>
          <div style="font-size:12px; color:#64748b;">Diberikan kepada:</div>
          <div style="font-size:22px; font-weight:800; margin:6px 0 4px;">${r.userName}</div>
          <div style="font-size:12.5px; color:#475569; margin-bottom:14px;">${r.institution}</div>
          <div style="display:inline-block; background:#0f172a; color:#ffffff; padding:4px 14px; border-radius:999px; font-size:11.5px; font-weight:700; margin-bottom:14px;">
            ${isPresenter ? 'PRESENTER / PEMAKALAH' : 'PESERTA'} • ${r.category}
          </div>
          ${
            acceptedPaper
              ? `<div style="max-width:480px; margin:0 auto 14px; font-size:12px; color:#334155; background:#ffffff; border:1px solid #e2e8f0; border-radius:8px; padding:10px 12px;">
                  Judul Makalah: <strong>"${acceptedPaper.title}"</strong> (${acceptedPaper.paperId})
                </div>`
              : ''
          }
          <div style="display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:10px; margin-top:18px; padding-top:12px; border-top:1px dashed #cbd5e1; font-size:11.5px; color:#475569; text-align:left;">
            <div>
              <div><strong>No:</strong> CERT/${r.conferenceShortName.replace(/\s+/g, '')}/${r.id}</div>
              <div><strong>Check-In:</strong> ${r.checkedInAt || 'Terverifikasi'}</div>
            </div>
            <div style="text-align:right;">
              <div>Ketua Panitia</div>
              <div style="font-weight:700; color:#0f172a; margin-top:8px;">${r.conferenceShortName} • PubDesk</div>
            </div>
          </div>
        </div>
        <div style="margin-top:16px; display:flex; justify-content:flex-end; gap:10px;">
          <button class="btn btn-secondary btn-sm" id="modal-btn-cancel">Tutup</button>
          <button class="btn btn-primary btn-sm" id="btn-author-print-loa">Cetak / Simpan PDF</button>
        </div>
      </div>
    </div>`
  }

  if (activeModal === 'edit-submission') {
    const sub = submissionsDB.find((s) => s.paperId === selectedPaperId)
    if (!sub) return ''
    return `
    <div class="modal-overlay" id="modal-container">
      <div class="modal-content" style="max-width:560px;">
        <div class="modal-header">
          <h3 class="modal-title">Edit Metadata Makalah (${sub.paperId})</h3>
          <button class="modal-close" id="modal-btn-close">&times;</button>
        </div>
        ${editSubError ? `<div class="auth-error-box">${editSubError}</div>` : ''}
        <form id="form-author-edit-submission" style="display:flex; flex-direction:column; gap:12px;">
          <div class="author-form-group" style="margin-bottom:0;">
            <label class="author-form-label">Judul Paper</label>
            <input type="text" id="edit-sub-title" class="author-form-control" value="${sub.title}" required />
          </div>
          <div class="author-form-grid-2" style="margin-bottom:0; gap:12px;">
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Kategori</label>
              <select id="edit-sub-cat" class="author-form-control author-select" required>
                ${Array.from(
                  new Set([
                    ...getConferenceTopicOptions(
                      conferences.find((c) => c.shortName === sub.conference || c.id === sub.conference)
                    ),
                    sub.category,
                  ].filter(Boolean))
                )
                  .map((cat) => `<option value="${cat}" ${sub.category === cat ? 'selected' : ''}>${cat}</option>`)
                  .join('')}
              </select>
            </div>
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Kata Kunci</label>
              <input type="text" id="edit-sub-keywords" class="author-form-control" value="${sub.keywords || ''}" required />
            </div>
          </div>
          <div class="author-form-grid-2" style="margin-bottom:0; gap:12px;">
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Daftar Penulis</label>
              <input type="text" id="edit-sub-authors" class="author-form-control" value="${sub.authors}" required />
            </div>
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Afiliasi</label>
              <input type="text" id="edit-sub-aff" class="author-form-control" value="${sub.affiliation}" required />
            </div>
          </div>
          <div class="author-form-group" style="margin-bottom:0;">
            <label class="author-form-label">Abstrak</label>
            <textarea id="edit-sub-abstract" class="author-form-control author-textarea" rows="4" required>${sub.abstract}</textarea>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:6px;">
            <button type="button" class="btn btn-secondary btn-sm" id="modal-btn-cancel">Batal</button>
            <button type="submit" class="btn btn-primary btn-sm">Simpan Perubahan</button>
          </div>
        </form>
      </div>
    </div>`
  }

  if (activeModal === 'pay-registration' && activePayRegistration) {
    const reg = activePayRegistration
    const trx = reg.transaction
    const confObj = conferences.find((c) => c.id === reg.conferenceId)
    const dualFees = getRegistrationDualFees(reg, confObj)
    const payInfoText =
      confObj?.paymentInfo ||
      `Bank Mandiri • No. Rek 137-00-1234567-8 a.n. Panitia ${reg.conferenceShortName} / Unit P3M\nPayPal (International) • payments@pubdesk.org`
    const todayStr = new Date().toISOString().slice(0, 10)
    const isPayPalDefault = trx?.paymentMethod === 'PayPal' || reg.feeAmount.trim().startsWith('$')

    return `
    <div class="modal-overlay" id="modal-container">
      <div class="modal-content" style="max-width:560px;">
        <div class="modal-header">
          <h3 class="modal-title">Konfirmasi &amp; Upload Bukti Pembayaran</h3>
          <button class="modal-close" id="modal-btn-close">&times;</button>
        </div>

        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:14px; margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
            <div>
              <div style="font-size:11.5px; color:#64748b;">Tagihan Seminar</div>
              <div style="font-size:14.5px; font-weight:700; color:#0f172a;">${reg.conferenceShortName} • ${trx?.invoiceNumber || reg.id}</div>
              <div style="font-size:12.5px; color:#475569; margin-top:2px;">${reg.category} (${reg.participationType})</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:11.5px; color:#64748b;">Total Biaya</div>
              <div style="font-size:17px; font-weight:800; color:#0284c7;">${dualFees.idr}</div>
              <div style="font-size:13px; font-weight:700; color:#0f766e;">${dualFees.usd}</div>
            </div>
          </div>
          <div style="margin-top:12px; padding-top:10px; border-top:1px dashed #cbd5e1; font-size:12.5px; color:#334155; line-height:1.55; white-space:pre-line;">
            <strong style="display:block; color:#0f172a; margin-bottom:2px;">Rekening / PayPal Tujuan Pembayaran Panitia:</strong>${payInfoText}
          </div>
        </div>

        ${
          trx?.status === 'Ditolak' && trx.rejectionReason
            ? `<div style="background:#fef2f2; border:1px solid #fecaca; color:#991b1b; border-radius:8px; padding:10px 12px; font-size:12.5px; margin-bottom:14px;">
                <strong>Bukti sebelumnya ditolak:</strong> ${trx.rejectionReason}. Silakan unggah ulang bukti transfer yang benar.
              </div>`
            : ''
        }

        ${
          paymentUploadError
            ? `<div style="background:#fef2f2; border:1px solid #fecaca; color:#991b1b; border-radius:8px; padding:10px 12px; font-size:12.5px; margin-bottom:12px;">${paymentUploadError}</div>`
            : ''
        }

        <form id="form-upload-payment-proof">
          <div class="author-form-grid-2" style="margin-bottom:12px; gap:12px;">
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Metode Pembayaran</label>
              <select id="pay-method" class="author-form-control author-select" required>
                <option value="Transfer Bank" ${!isPayPalDefault && (!trx?.paymentMethod || trx?.paymentMethod === 'Transfer Bank') ? 'selected' : ''}>Transfer Bank (IDR)</option>
                <option value="PayPal" ${isPayPalDefault ? 'selected' : ''}>PayPal (International / USD)</option>
                <option value="QRIS" ${trx?.paymentMethod === 'QRIS' ? 'selected' : ''}>QRIS</option>
                <option value="Virtual Account" ${trx?.paymentMethod === 'Virtual Account' ? 'selected' : ''}>Virtual Account</option>
              </select>
            </div>
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Tanggal Transfer</label>
              <input type="date" id="pay-transfer-date" class="author-form-control" value="${todayStr}" required />
            </div>
          </div>

          <div id="pay-paypal-note" style="display:${isPayPalDefault ? 'block' : 'none'}; background:#eff6ff; border:1px solid #bfdbfe; color:#1e40af; border-radius:8px; padding:8px 12px; font-size:12px; margin-bottom:12px;">
            Pembayaran Internasional via <strong>PayPal</strong>: kirim sebesar <strong>${dualFees.usd}</strong> ke akun PayPal panitia yang tertera di atas, lalu unggah screenshot bukti transaksi PayPal Anda.
          </div>

          <div class="author-form-group" style="margin-bottom:12px;">
            <label class="author-form-label">Nama Pengirim / Pemilik Rekening / Email PayPal</label>
            <input type="text" id="pay-sender-name" class="author-form-control" value="${trx?.senderName || reg.userName}" placeholder="Nama sesuai rekening atau email akun PayPal" required />
          </div>

          <div class="author-form-group" style="margin-bottom:12px;">
            <label class="author-form-label">Upload Bukti Transfer (JPG atau PNG • maks. 5 MB)</label>
            <input type="file" id="pay-proof-file" class="author-form-control" accept=".jpg,.jpeg,.png,image/jpeg,image/png" style="padding:8px;" required />
            ${
              selectedProofFile
                ? `<div style="font-size:12px; color:#0284c7; margin-top:4px;">File dipilih: <strong>${selectedProofFile.name}</strong></div>`
                : ''
            }
          </div>

          <div class="author-form-group" style="margin-bottom:14px;">
            <label class="author-form-label">Catatan Tambahan (Opsional)</label>
            <input type="text" id="pay-notes" class="author-form-control" value="${trx?.notes || ''}" placeholder="Misal: Transfer dari Bank BCA a.n. Rina" />
          </div>

          <div style="display:flex; justify-content:flex-end; gap:10px;">
            <button type="button" class="btn btn-outline btn-sm" id="modal-btn-cancel">Bayar Nanti</button>
            <button type="submit" class="btn btn-primary btn-sm" id="btn-submit-payment-proof">Kirim Bukti Pembayaran</button>
          </div>
        </form>
      </div>
    </div>`
  }

  if (activeModal === 'attendance-proof' && activeAttendanceReg) {
    const reg = activeAttendanceReg
    const proofHref = reg.attendanceProofUrl
      ? appendAuthTokenToUrl(`/api/registrations/${encodeURIComponent(reg.id)}/attendance-proof?inline=1`)
      : ''
    const isPdfProof = /\.pdf$/i.test(reg.attendanceProofFile || reg.attendanceProofUrl || '')

    return `
    <div class="modal-overlay" id="modal-container">
      <div class="modal-content" style="max-width:560px;">
        <div class="modal-header">
          <h3 class="modal-title">Konfirmasi Kehadiran Konferensi (Check-In)</h3>
          <button class="modal-close" id="modal-btn-close">&times;</button>
        </div>

        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; margin-bottom:14px;">
          <div style="font-size:12px; color:#64748b;">Seminar &amp; Peserta</div>
          <div style="font-size:14.5px; font-weight:700; color:#0f172a;">${reg.conferenceShortName} • ${reg.id}</div>
          <div style="font-size:12.5px; color:#475569; margin-top:2px;">${reg.userName} (${reg.category} • ${reg.participationType})</div>
          <div style="margin-top:6px;">
            <span class="badge-pill ${reg.checkedIn ? 'badge-accepted' : reg.attendanceProofUrl ? 'badge-submitted' : 'badge-revision'}">
              ${reg.checkedIn ? `Check-In Dikonfirmasi (${reg.checkedInAt || 'Hadir'})` : reg.attendanceProofUrl ? 'SS Kehadiran Terkirim • Menunggu Check-In Admin' : 'Belum Mengirim SS Kehadiran'}
            </span>
          </div>
        </div>

        ${
          proofHref
            ? `<div style="margin-bottom:14px; padding:12px; border:1px solid #e2e8f0; border-radius:10px; background:#ffffff;">
                <div style="font-size:12px; font-weight:700; color:#334155; margin-bottom:8px;">
                  Screenshot / Bukti Kehadiran Terunggah (${reg.attendanceProofFile || 'Lampiran'})
                </div>
                ${
                  isPdfProof
                    ? `<iframe src="${proofHref}" style="width:100%; height:240px; border:1px solid #cbd5e1; border-radius:8px;"></iframe>`
                    : `<img src="${proofHref}" alt="Bukti Kehadiran" style="max-width:100%; max-height:260px; border-radius:8px; border:1px solid #cbd5e1; object-fit:contain; background:#f8fafc;" />`
                }
                ${reg.attendanceNotes ? `<div style="font-size:12px; color:#475569; margin-top:8px;"><strong>Catatan:</strong> ${reg.attendanceNotes}</div>` : ''}
              </div>`
            : ''
        }

        ${
          attendanceUploadError
            ? `<div style="background:#fef2f2; border:1px solid #fecaca; color:#991b1b; border-radius:8px; padding:10px 12px; font-size:12.5px; margin-bottom:12px;">${attendanceUploadError}</div>`
            : ''
        }

        <form id="form-upload-attendance-proof">
          <div class="author-form-group" style="margin-bottom:12px;">
            <label class="author-form-label">${proofHref ? 'Ganti Screenshot / Bukti Kehadiran' : 'Upload Screenshot (SS) Kehadiran Konferensi'} (JPG atau PNG • maks. 5 MB)</label>
            <input type="file" id="attendance-proof-file" class="author-form-control" accept=".jpg,.jpeg,.png,image/jpeg,image/png" style="padding:8px;" required />
            <div style="font-size:11.5px; color:#64748b; margin-top:4px;">Contoh: screenshot sesi Zoom/Meet atau foto kehadiran di ruang konferensi (khusus format JPG/PNG).</div>
          </div>

          <div class="author-form-group" style="margin-bottom:14px;">
            <label class="author-form-label">Catatan Kehadiran (Opsional)</label>
            <input type="text" id="attendance-notes" class="author-form-control" value="${reg.attendanceNotes || ''}" placeholder="Misal: Hadir sesi presentasi paralel Ruang A / Zoom" />
          </div>

          <div style="display:flex; justify-content:flex-end; gap:10px;">
            <button type="button" class="btn btn-outline btn-sm" id="modal-btn-cancel">Tutup</button>
            <button type="submit" class="btn btn-primary btn-sm" id="btn-submit-attendance-proof">${proofHref ? 'Perbarui SS Kehadiran' : 'Kirim SS Kehadiran'}</button>
          </div>
        </form>
      </div>
    </div>`
  }

  if (activeModal === 'invoice-receipt' && activeReceiptRegistration) {
    const reg = activeReceiptRegistration
    const trx = reg.transaction
    const dualFees = getRegistrationDualFees(reg)
    const isPaid = reg.status === 'Terdaftar' || trx?.status === 'Lunas'
    const isVerifying = reg.status === 'Menunggu Verifikasi' || trx?.status === 'Menunggu Verifikasi'
    const proofHref =
      trx?.id && trx.proofUrl
        ? appendAuthTokenToUrl(`/api/transactions/${encodeURIComponent(trx.id)}/proof?inline=1`)
        : ''
    const isPdfProof = /\.pdf$/i.test(trx?.proofFile || trx?.proofUrl || '')

    return `
    <div class="modal-overlay" id="modal-container">
      <div class="modal-content" style="max-width:620px;">
        <div class="modal-header">
          <h3 class="modal-title">${isPaid ? 'Kwitansi Pembayaran Lunas' : 'Detail Tagihan &amp; Bukti Pembayaran'}</h3>
          <button class="modal-close" id="modal-btn-close">&times;</button>
        </div>

        <div style="border:1.5px solid #cbd5e1; border-radius:10px; padding:20px; background:#ffffff; color:#0f172a;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px; border-bottom:1.5px solid #e2e8f0; padding-bottom:12px; margin-bottom:14px;">
            <div>
              <div style="font-size:16px; font-weight:800;">PubDesk Conference Registration</div>
              <div style="font-size:12.5px; color:#64748b;">${reg.conferenceShortName} • ID Reg: ${reg.id}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:12.5px; font-weight:700;">${trx?.invoiceNumber || `INV-${reg.id}`}</div>
              <span class="badge-pill ${getRegBadgeClass(reg.status)}" style="margin-top:4px; display:inline-block;">
                ${isPaid ? 'LUNAS (Terdaftar)' : isVerifying ? 'Menunggu Verifikasi Admin' : reg.status}
              </span>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; font-size:13px; margin-bottom:14px;">
            <div><span style="color:#64748b;">Peserta:</span> <strong>${reg.userName}</strong></div>
            <div><span style="color:#64748b;">Institusi:</span> <strong>${reg.institution}</strong></div>
            <div><span style="color:#64748b;">Kategori:</span> <strong>${reg.category} (${reg.participationType})</strong></div>
            <div><span style="color:#64748b;">Nominal:</span> <strong style="color:#0284c7;">${dualFees.combined}</strong></div>
            ${trx?.senderName ? `<div><span style="color:#64748b;">Pengirim:</span> <strong>${trx.senderName}</strong></div>` : ''}
            ${trx?.paymentMethod ? `<div><span style="color:#64748b;">Metode:</span> <strong>${trx.paymentMethod}</strong></div>` : ''}
            ${trx?.paidAt ? `<div><span style="color:#64748b;">Tgl Bayar:</span> <strong>${trx.paidAt}</strong></div>` : ''}
            ${trx?.verifiedAt ? `<div><span style="color:#64748b;">Diverifikasi:</span> <strong>${trx.verifiedAt} (${trx.verifiedBy || 'Admin'})</strong></div>` : ''}
          </div>

          ${
            proofHref
              ? `<div style="margin-top:12px; padding-top:12px; border-top:1px dashed #cbd5e1;">
                  <div style="font-size:12px; font-weight:700; color:#475569; margin-bottom:8px;">Bukti Pembayaran (${trx?.proofFile || 'Lampiran'}):</div>
                  ${
                    isPdfProof
                      ? `<iframe src="${proofHref}" style="width:100%; height:280px; border:1px solid #e2e8f0; border-radius:8px;"></iframe>`
                      : `<img src="${proofHref}" alt="Bukti Pembayaran" style="max-width:100%; max-height:300px; border-radius:8px; border:1px solid #e2e8f0; object-fit:contain; background:#f8fafc;" />`
                  }
                </div>`
              : ''
          }
        </div>

        <div style="margin-top:16px; display:flex; justify-content:flex-end; gap:10px; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" id="modal-btn-cancel">Tutup</button>
          ${
            reg.status === 'Menunggu Pembayaran'
              ? `<button type="button" class="btn btn-primary btn-sm btn-author-pay-reg" data-reg-id="${reg.id}">Upload Bukti Bayar</button>`
              : `<button type="button" class="btn btn-primary btn-sm" id="btn-print-receipt">Cetak / Simpan PDF</button>`
          }
        </div>
      </div>
    </div>`
  }

  if (activeModal === 'about') {
    const steps = [
      {
        num: '1',
        title: 'Daftar Akun & Masuk (Login)',
        desc: 'Klik tombol <strong>Masuk</strong> di kanan atas. Jika belum memiliki akun, pilih <strong>Register</strong> untuk membuat akun Author. Bila lupa kata sandi, klik <strong>Lupa password?</strong> untuk mendapatkan kode verifikasi ke email terdaftar.',
      },
      {
        num: '2',
        title: 'Cek Info Seminar & Jadwal Penting',
        desc: 'Pilih kartu seminar pada halaman <strong>Beranda</strong> untuk melihat detail topik, batas tanggal (<em>deadlines</em>), syarat penulisan (<em>Call for Paper</em>), serta rincian biaya registrasi dalam Rupiah (IDR) dan Dollar (USD).',
      },
      {
        num: '3',
        title: 'Submit Paper Awal (Belum Wajib Bayar)',
        desc: 'Masuk ke menu <strong>Submit Paper</strong>, pilih seminar tujuan (daftar kategori/topik otomatis menyesuaikan seminar), isi abstrak, kata kunci, dan daftar penulis (gunakan tombol <strong>+ Add</strong> bila lebih dari 1 penulis). Unggah file PDF maks. 10 MB <strong>tanpa mencantumkan identitas penulis di dalam naskah</strong> (Blind Review). Selama berstatus <em>Submitted</em>, Anda masih dapat mengedit metadata atau menarik makalah.',
      },
      {
        num: '4',
        title: 'Pantau Hasil Review & Kirim Revisi',
        desc: 'Buka menu <strong>My Submissions → Lihat</strong> untuk memantau skor serta komentar reviewer secara langsung. Jika keputusan menjadi <strong>Revision Required</strong>, segera unggah file PDF perbaikan beserta catatan revisi sebelum tenggat waktu agar status berubah menjadi <em>Revised</em>.',
      },
      {
        num: '5',
        title: 'Registrasi Seminar & Pembayaran',
        desc: 'Setelah paper dinyatakan <strong>Accepted</strong> (atau jika Anda ingin mendaftar sebagai <em>Non-Presenter / Pendengar</em>), buka menu <strong>Registrasi Seminar</strong> lalu klik <strong>Daftar Sekarang</strong>. Pilih kategori peserta, mata uang (IDR/USD), dan peran partisipasi. Lakukan pembayaran via <strong>Transfer Bank / QRIS / Virtual Account</strong> atau <strong>PayPal (USD)</strong>, lalu unggah bukti bayar sampai panitia memverifikasi status menjadi <strong>Terdaftar (Lunas)</strong> dan Kwitansi Lunas tersedia.',
      },
      {
        num: '6',
        title: 'Unggah Final Paper (Camera Ready) & Unduh LoA',
        desc: 'Setelah status paper <strong>Accepted</strong> dan registrasi seminar Anda berstatus <strong>Terdaftar (Lunas)</strong>, buka detail makalah di <strong>My Submissions</strong> untuk mengunggah file final (<em>Camera Ready PDF</em>) serta mengunduh/mencetak <strong>Letter of Acceptance (LoA)</strong>. Panitia kemudian dapat menjadwalkan presentasi dan menerbitkan makalah Anda ke Prosiding.',
      },
      {
        num: '7',
        title: 'Kirim SS Kehadiran (Check-In) & Ambil E-Sertifikat',
        desc: 'Saat konferensi berlangsung, buka menu <strong>Registrasi Seminar</strong> dan klik <strong>Kirim SS Kehadiran</strong> untuk mengunggah screenshot/foto bukti kehadiran Anda. Setelah panitia melakukan konfirmasi check-in, tombol <strong>Lihat E-Sertifikat</strong> akan aktif secara otomatis.',
      },
    ]

    return `
    <div class="modal-overlay" id="modal-container">
      <div class="modal-content guidelines-modal" style="max-width:680px;">
        <div class="modal-header" style="margin-bottom:14px;">
          <div>
            <h3 class="modal-title" style="margin:0;">User Guidelines (Panduan Author)</h3>
            <div style="font-size:12.5px; color:#64748b; margin-top:2px;">Alur lengkap penggunaan PubDesk dari pendaftaran akun hingga terbit prosiding &amp; sertifikat.</div>
          </div>
          <button class="modal-close" id="modal-btn-close">&times;</button>
        </div>

        <div class="guidelines-scroll-body">
          <div class="guidelines-steps">
            ${steps
              .map(
                (st) => `
              <div class="guidelines-step-card">
                <div class="guidelines-step-badge">${st.num}</div>
                <div class="guidelines-step-content">
                  <div class="guidelines-step-title">${st.title}</div>
                  <div class="guidelines-step-desc">${st.desc}</div>
                </div>
              </div>`
              )
              .join('')}
          </div>

          <div class="guidelines-info-box">
            <div style="font-weight:700; color:#0f172a; font-size:13px; margin-bottom:8px;">Arti Status Makalah yang Perlu Diketahui</div>
            <div class="guidelines-status-grid">
              <div><span class="badge-pill badge-submitted">Submitted</span><span>Makalah masuk sistem dan menunggu penugasan reviewer.</span></div>
              <div><span class="badge-pill badge-under-review">Under Review</span><span>Sedang dinilai oleh reviewer yang ditugaskan.</span></div>
              <div><span class="badge-pill badge-revision">Revision Required</span><span>Perlu perbaikan dari Author sesuai komentar reviewer.</span></div>
              <div><span class="badge-pill badge-accepted">Accepted</span><span>Makalah diterima; lanjutkan pelunasan registrasi &amp; final paper.</span></div>
              <div><span class="badge-pill badge-camera-ready">Camera Ready</span><span>Final paper diterima dan siap dijadwalkan / diterbitkan.</span></div>
              <div><span class="badge-pill badge-published">Published</span><span>Makalah resmi terbit pada halaman Prosiding konferensi.</span></div>
            </div>
          </div>

          <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:10px; padding:12px 14px; font-size:12.5px; color:#92400e; line-height:1.55;">
            <strong>Ringkasan Ketentuan File:</strong>
            Manuskrip, revisi, dan final paper wajib berformat <strong>PDF</strong> (maks. 10 MB), sedangkan bukti pembayaran &amp; screenshot kehadiran wajib berupa <strong>JPG atau PNG</strong> (maks. 5 MB).
          </div>
        </div>

        <div style="margin-top:16px; display:flex; justify-content:flex-end;">
          <button class="btn btn-primary btn-sm" id="modal-btn-cancel">Saya Mengerti</button>
        </div>
      </div>
    </div>`
  }

  return ''
}

// ─────────────────────────────────────────
// NAVIGATION & CONTROLLER
// ─────────────────────────────────────────
function navigateTo(page: PageType, confId?: string) {
  mobileMenuOpen = false
  if (page !== currentPage) {
    authErrorMessage = ''
    if (page !== 'login') authSuccessMessage = ''
    if (page !== 'forgot-password') {
      forgotCodeSent = false
      forgotStatusMessage = ''
      forgotVerificationCode = ''
    }
  }
  currentPage = page
  if (page === 'detail' && confId) {
    const conf = conferences.find((c) => c.id === confId)
    if (conf) {
      if (currentConf.id !== conf.id) detailActiveTab = 'overview'
      currentConf = conf
    }
  }
  activeModal = null
  renderApp()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function stopHeroSliderTimer() {
  if (heroSliderTimer !== null) {
    window.clearInterval(heroSliderTimer)
    heroSliderTimer = null
  }
}

function setActiveHeroSlide(nextIdx: number) {
  const sliderEl = document.getElementById('home-hero-slider')
  if (!sliderEl) return
  const slides = sliderEl.querySelectorAll<HTMLElement>('.hero-slide')
  const dots = sliderEl.querySelectorAll<HTMLElement>('.hero-slider-dot')
  if (slides.length === 0) return
  heroActiveSlideIndex = ((nextIdx % slides.length) + slides.length) % slides.length
  slides.forEach((el, idx) => el.classList.toggle('active', idx === heroActiveSlideIndex))
  dots.forEach((dot, idx) => dot.classList.toggle('active', idx === heroActiveSlideIndex))
}

function startHeroSliderTimer() {
  stopHeroSliderTimer()
  if (currentPage !== 'home') return
  const sliderEl = document.getElementById('home-hero-slider')
  if (!sliderEl) return
  const slideCount = sliderEl.querySelectorAll('.hero-slide').length
  if (slideCount <= 1) return
  heroSliderTimer = window.setInterval(() => {
    if (!heroSliderPaused && currentPage === 'home') {
      setActiveHeroSlide(heroActiveSlideIndex + 1)
    }
  }, 4000)
}

function renderApp() {
  stopHeroSliderTimer()
  saveMainViewState()
  let html = ''

  if (currentPage === 'home') {
    html = renderNavbar() + renderHomepage()
  } else if (currentPage === 'detail') {
    html = renderNavbar() + renderDetailPage(currentConf)
  } else if (currentPage === 'login') {
    html = renderLoginPage()
  } else if (currentPage === 'register') {
    html = renderRegisterPage()
  } else if (currentPage === 'forgot-password') {
    html = renderForgotPasswordPage()
  } else if (currentPage === 'dashboard') {
    html = renderDashboardPage()
  }

  html += renderModal()
  appEl.innerHTML = html
  attachEventListeners()
}

// ─────────────────────────────────────────
// EVENT LISTENERS & LOGIC
// ─────────────────────────────────────────
function attachEventListeners() {
  // Mobile Navigation & Dashboard Drawer toggles (DOM class toggle preserves active form input)
  document.getElementById('btn-mobile-nav-toggle')?.addEventListener('click', () => {
    mobileMenuOpen = !mobileMenuOpen
    document.getElementById('navbar-menu-collapse')?.classList.toggle('open', mobileMenuOpen)
    document.getElementById('btn-mobile-nav-toggle')?.setAttribute('aria-expanded', mobileMenuOpen ? 'true' : 'false')
  })

  const closeDashDrawer = () => {
    mobileMenuOpen = false
    document.getElementById('dash-sidebar')?.classList.remove('mobile-open')
    document.getElementById('dash-mobile-backdrop')?.classList.remove('open')
  }

  document.getElementById('btn-dash-mobile-menu')?.addEventListener('click', () => {
    mobileMenuOpen = !mobileMenuOpen
    document.getElementById('dash-sidebar')?.classList.toggle('mobile-open', mobileMenuOpen)
    document.getElementById('dash-mobile-backdrop')?.classList.toggle('open', mobileMenuOpen)
  })
  document.getElementById('dash-mobile-backdrop')?.addEventListener('click', closeDashDrawer)

  // Brand Logo Click -> Beranda
  document.getElementById('nav-brand')?.addEventListener('click', () => navigateTo('home'))
  document.getElementById('dash-logo-home')?.addEventListener('click', () => navigateTo('home'))

  // Auth Back to Home button
  document.getElementById('btn-auth-back-home')?.addEventListener('click', () => {
    postLoginRedirect = null
    navigateTo('home')
  })

  // Navbar Links
  document.getElementById('nav-beranda')?.addEventListener('click', (e) => {
    e.preventDefault()
    navigateTo('home')
  })
  document.getElementById('nav-konferensi')?.addEventListener('click', (e) => {
    e.preventDefault()
    if (currentPage !== 'home') {
      navigateTo('home')
    } else {
      mobileMenuOpen = false
      document.getElementById('navbar-menu-collapse')?.classList.remove('open')
    }
    setTimeout(() => {
      document.getElementById('conference-grid')?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  })
  document.getElementById('nav-tentang')?.addEventListener('click', (e) => {
    e.preventDefault()
    mobileMenuOpen = false
    activeModal = 'about'
    renderApp()
  })

  // Navbar Auth Action Buttons
  document.getElementById('btn-masuk')?.addEventListener('click', () => {
    mobileMenuOpen = false
    if (currentUser) {
      if (currentUser.role === 'admin') {
        window.location.href = '/admin.html'
        return
      }
      if (currentUser.role === 'reviewer') {
        window.location.href = '/reviewer.html'
        return
      }
      navigateTo('dashboard')
      return
    }
    postLoginRedirect = null
    navigateTo('login')
  })

  // Home: Hero Explore Button
  document.getElementById('btn-hero-explore')?.addEventListener('click', () => {
    document.getElementById('sec-konferensi')?.scrollIntoView({ behavior: 'smooth' })
  })

  // Home: Public Proceedings Search
  document.getElementById('public-proc-search')?.addEventListener('input', (e) => {
    publicProcSearch = (e.target as HTMLInputElement).value
    renderApp()
    const el = document.getElementById('public-proc-search') as HTMLInputElement | null
    el?.focus()
    el?.setSelectionRange(publicProcSearch.length, publicProcSearch.length)
  })

  // Home: Lihat Semua Link
  document.getElementById('link-lihat-semua')?.addEventListener('click', (e) => {
    e.preventDefault()
    document.getElementById('conference-grid')?.scrollIntoView({ behavior: 'smooth' })
  })

  // Home: Conference cards click -> detail page
  document.querySelectorAll<HTMLElement>('.conf-card').forEach((card) => {
    const id = card.dataset.confId
    if (!id) return
    card.addEventListener('click', () => navigateTo('detail', id))
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        navigateTo('detail', id)
      }
    })
  })

  // Home: Hero Slider auto-swap & interactive controls
  const heroSliderEl = document.getElementById('home-hero-slider')
  if (heroSliderEl) {
    heroSliderEl.addEventListener('mouseenter', () => {
      heroSliderPaused = true
    })
    heroSliderEl.addEventListener('mouseleave', () => {
      heroSliderPaused = false
    })
    heroSliderEl.querySelectorAll<HTMLElement>('.hero-slide').forEach((slide) => {
      const confId = slide.dataset.confId
      if (!confId) return
      slide.addEventListener('click', () => navigateTo('detail', confId))
      slide.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          navigateTo('detail', confId)
        }
      })
    })
    heroSliderEl.querySelectorAll<HTMLButtonElement>('.hero-slider-dot').forEach((dot) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation()
        const target = Number(dot.dataset.slideTarget)
        if (!Number.isNaN(target)) {
          setActiveHeroSlide(target)
          startHeroSliderTimer()
        }
      })
    })
    startHeroSliderTimer()
  }

  // Detail: Kembali ke Beranda & Breadcrumb Home
  document.getElementById('btn-back')?.addEventListener('click', () => navigateTo('home'))
  document.getElementById('breadcrumb-home')?.addEventListener('click', (e) => {
    e.preventDefault()
    navigateTo('home')
  })

  // Detail: Action Buttons
  document.getElementById('btn-daftar-detail')?.addEventListener('click', () => {
    if (!currentConf.registrationOpen) {
      showToast(`Pendaftaran untuk ${currentConf.shortName} sudah ditutup.`)
      return
    }
    if (!currentUser) {
      postLoginRedirect = 'register-seminar'
      showToast('Silakan login terlebih dahulu untuk mendaftar.')
      navigateTo('login')
      return
    }
    semRegFormError = ''
    activeModal = 'register-seminar'
    renderApp()
  })

  const openSubmitAction = () => {
    if (!currentUser) {
      postLoginRedirect = 'submit-paper'
      showToast('Silakan login terlebih dahulu untuk melakukan submit paper.')
      navigateTo('login')
      return
    }
    authorCurrentView = 'submit-paper'
    navigateTo('dashboard')
  }

  document.getElementById('btn-submit-detail')?.addEventListener('click', openSubmitAction)
  document.getElementById('btn-submit-sidebar')?.addEventListener('click', openSubmitAction)

  // Detail: Tabs switcher
  document.querySelectorAll<HTMLButtonElement>('.detail-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const tabName = tab.dataset.tab
      if (!tabName) return
      detailActiveTab = tabName
      saveMainViewState()
      document.querySelectorAll('.detail-tab').forEach((t) => t.classList.remove('active'))
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'))
      tab.classList.add('active')
      document.getElementById(`panel-${tabName}`)?.classList.add('active')
    })
  })

  // Password visibility toggle buttons (Login, Register, Forgot Password)
  document.querySelectorAll<HTMLButtonElement>('.auth-password-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.toggleTarget
      if (!targetId) return
      const input = document.getElementById(targetId) as HTMLInputElement | null
      if (!input) return
      const nextShow = input.type === 'password'
      input.type = nextShow ? 'text' : 'password'
      btn.innerHTML = nextShow ? icons.eyeOff : icons.eye
    })
  })

  // Auth: Switch Login <-> Register <-> Forgot Password
  document.getElementById('link-go-to-register')?.addEventListener('click', () => navigateTo('register'))
  document.getElementById('link-go-to-login')?.addEventListener('click', () => navigateTo('login'))
  document.getElementById('btn-back-to-login')?.addEventListener('click', () => navigateTo('login'))
  document.getElementById('link-forgot-pass')?.addEventListener('click', () => {
    forgotEmailDraft = (document.getElementById('login-email') as HTMLInputElement)?.value.trim() || ''
    forgotCodeSent = false
    forgotStatusMessage = ''
    forgotVerificationCode = ''
    navigateTo('forgot-password')
  })

  // Auth: Request password reset code
  document.getElementById('form-forgot-request')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const email = (document.getElementById('forgot-email') as HTMLInputElement)?.value.trim()
    if (!email) {
      authErrorMessage = 'Masukkan alamat email yang terdaftar.'
      renderApp()
      return
    }
    const submitBtn = document.getElementById('btn-send-reset-code') as HTMLButtonElement | null
    if (submitBtn) {
      submitBtn.disabled = true
      submitBtn.textContent = 'Mengirim...'
    }
    try {
      const resp = await apiRequest<{ email: string; emailSent?: boolean; verificationCode?: string; message?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        }
      )
      forgotEmailDraft = resp.email
      forgotVerificationCode = resp.verificationCode || ''
      forgotStatusMessage =
        resp.message ||
        `Kode verifikasi 6 digit untuk ${resp.email} siap digunakan (berlaku 15 menit).`
      forgotCodeSent = true
      authErrorMessage = ''
      renderApp()
    } catch (err) {
      authErrorMessage = err instanceof Error ? err.message : 'Gagal mengirim kode verifikasi.'
      renderApp()
    }
  })

  document.getElementById('btn-resend-reset-code')?.addEventListener('click', () => {
    forgotCodeSent = false
    forgotStatusMessage = ''
    forgotVerificationCode = ''
    authErrorMessage = ''
    renderApp()
  })

  // Auth: Confirm password reset
  document.getElementById('form-forgot-reset')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const code = (document.getElementById('reset-code') as HTMLInputElement)?.value.trim()
    const newPassword = (document.getElementById('reset-new-password') as HTMLInputElement)?.value || ''
    const confirmPassword = (document.getElementById('reset-confirm-password') as HTMLInputElement)?.value || ''

    if (!code || !newPassword || !confirmPassword) {
      authErrorMessage = 'Kode verifikasi dan kata sandi baru wajib diisi.'
      renderApp()
      return
    }
    if (newPassword.length < 8) {
      authErrorMessage = 'Kata sandi baru minimal harus terdiri dari 8 karakter.'
      renderApp()
      return
    }
    if (newPassword !== confirmPassword) {
      authErrorMessage = 'Konfirmasi kata sandi baru tidak cocok.'
      renderApp()
      return
    }

    try {
      await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email: forgotEmailDraft, code, newPassword }),
      })
      forgotCodeSent = false
      forgotStatusMessage = ''
      forgotVerificationCode = ''
      authErrorMessage = ''
      authSuccessMessage = 'Kata sandi berhasil diperbarui. Silakan login menggunakan kata sandi baru.'
      currentPage = 'login'
      renderApp()
    } catch (err) {
      authErrorMessage = err instanceof Error ? err.message : 'Gagal mengatur ulang kata sandi.'
      renderApp()
    }
  })

  // Auth: Submit Unified Login Form (Author / Reviewer / Admin)
  const formLogin = document.getElementById('form-login') as HTMLFormElement | null
  formLogin?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const email = (document.getElementById('login-email') as HTMLInputElement)?.value.trim()
    const password = (document.getElementById('login-password') as HTMLInputElement)?.value
    const remember = (document.getElementById('login-remember') as HTMLInputElement)?.checked ?? true

    if (!email || !password) {
      authErrorMessage = 'Email dan password wajib diisi.'
      renderApp()
      return
    }

    let loggedInUser: User | null = null
    let authToken = ''
    try {
      const resp = await apiRequest<{ user: User; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      loggedInUser = resp.user
      authToken = resp.token
    } catch (err) {
      authErrorMessage = err instanceof Error ? err.message : 'Gagal login. Pastikan server backend aktif.'
      renderApp()
      return
    }

    authErrorMessage = ''
    authSuccessMessage = ''
    saveAuthSession({
      user: loggedInUser,
      token: authToken,
      remember,
    })

    if (loggedInUser.role === 'reviewer') {
      currentUser = null
      window.location.href = '/reviewer.html'
      return
    }
    if (loggedInUser.role === 'admin') {
      currentUser = null
      window.location.href = '/admin.html'
      return
    }

    currentUser = loggedInUser

    await hydrateAuthorFromApi(currentUser.email)
    showToast(`Selamat datang kembali, ${currentUser.name}!`)
    if (postLoginRedirect === 'register-seminar') {
      postLoginRedirect = null
      currentPage = 'detail'
      activeModal = 'register-seminar'
      renderApp()
      return
    }
    if (postLoginRedirect) {
      authorCurrentView = postLoginRedirect
      postLoginRedirect = null
    } else {
      authorCurrentView = 'my-submissions'
    }
    navigateTo('dashboard')
  })

  // Auth: Submit Register Form (Khusus Author)
  const formRegister = document.getElementById('form-register') as HTMLFormElement | null
  formRegister?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const name = (document.getElementById('reg-name') as HTMLInputElement)?.value.trim()
    const email = (document.getElementById('reg-email') as HTMLInputElement)?.value.trim()
    const institution = (document.getElementById('reg-institution') as HTMLInputElement)?.value.trim()
    const password = (document.getElementById('reg-password') as HTMLInputElement)?.value
    const confirmPass = (document.getElementById('reg-confirm-password') as HTMLInputElement)?.value

    if (!name || !email || !institution || !password || !confirmPass) {
      authErrorMessage = 'Semua data registrasi (nama, email, institusi, dan password) wajib dilengkapi.'
      renderApp()
      return
    }

    if (password.length < 8) {
      authErrorMessage = 'Password minimal harus terdiri dari 8 karakter.'
      renderApp()
      return
    }

    if (password !== confirmPass) {
      authErrorMessage = 'Konfirmasi password tidak cocok!'
      renderApp()
      return
    }

    let newUser: User
    let authToken = ''
    try {
      const resp = await apiRequest<{ user: User; token: string }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, institution, password }),
      })
      newUser = resp.user
      authToken = resp.token
    } catch (err) {
      authErrorMessage = err instanceof Error ? err.message : 'Registrasi gagal. Pastikan server backend aktif.'
      renderApp()
      return
    }

    currentUser = newUser
    authErrorMessage = ''
    saveAuthSession({
      user: newUser,
      token: authToken,
      remember: true,
    })
    await hydrateAuthorFromApi(currentUser.email)

    showToast(`Registrasi akun berhasil! Selamat datang, ${name}.`)
    if (postLoginRedirect === 'register-seminar') {
      postLoginRedirect = null
      currentPage = 'detail'
      activeModal = 'register-seminar'
      renderApp()
      return
    }
    if (postLoginRedirect) {
      authorCurrentView = postLoginRedirect
      postLoginRedirect = null
    } else {
      authorCurrentView = 'my-submissions'
    }
    navigateTo('dashboard')
  })

  // Seminar Registration Modal Live Preview & Submit
  const updateSemRegFeePreview = () => {
    const catEl = document.getElementById('sem-reg-category') as HTMLSelectElement | null
    const previewEl = document.getElementById('sem-reg-fee-preview')
    if (!catEl || !previewEl) return
    const selectedOpt = catEl.selectedOptions?.[0]
    const catVal = catEl.value
    if (!catVal || !selectedOpt) {
      previewEl.innerHTML = 'Pilih <strong>Kategori Peserta</strong> untuk melihat estimasi biaya pendaftaran (IDR &amp; USD).'
      return
    }
    const idr = selectedOpt.getAttribute('data-fee-idr') || '-'
    const usd = selectedOpt.getAttribute('data-fee-usd') || '-'
    previewEl.innerHTML = `Estimasi Biaya (${catVal}): <strong>${idr}</strong>${usd && usd !== '-' ? ` / <strong>${usd} USD</strong>` : ''}`
  }
  document.getElementById('sem-reg-category')?.addEventListener('change', updateSemRegFeePreview)
  document.getElementById('sem-reg-currency')?.addEventListener('change', updateSemRegFeePreview)

  document.getElementById('form-seminar-registration')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const name = (document.getElementById('sem-reg-name') as HTMLInputElement)?.value.trim()
    const email = (document.getElementById('sem-reg-email') as HTMLInputElement)?.value.trim()
    const institution = (document.getElementById('sem-reg-inst') as HTMLInputElement)?.value.trim()
    const catEl = document.getElementById('sem-reg-category') as HTMLSelectElement | null
    const currencyEl = document.getElementById('sem-reg-currency') as HTMLSelectElement | null
    const typeEl = document.getElementById('sem-reg-type') as HTMLSelectElement | null
    const currency = currencyEl?.value || ''
    const category = catEl?.value || ''
    const selectedOpt = catEl?.selectedOptions?.[0]
    const participationType = typeEl?.value || ''
    const phone = (document.getElementById('sem-reg-phone') as HTMLInputElement)?.value.trim()

    if (!name || !email || !institution || !phone || !category || !currency || !participationType) {
      semRegFormError = 'Harap lengkapi seluruh data dan pilih Kategori Peserta, Mata Uang, serta Peran Partisipasi.'
      renderApp()
      return
    }
    semRegFormError = ''

    const feeAmount =
      currency === 'USD'
        ? selectedOpt?.getAttribute('data-fee-usd') || selectedOpt?.getAttribute('data-fee-idr') || '$80'
        : selectedOpt?.getAttribute('data-fee-idr') || 'Rp 1.000.000'

    const payload = {
      conferenceId: currentConf.id,
      conferenceShortName: currentConf.shortName,
      userEmail: email,
      userName: name,
      institution,
      category,
      participationType,
      phone,
      feeAmount,
    }

    let createdReg: SeminarRegistration | null = null
    try {
      const resp = await apiRequest<{ registration: SeminarRegistration }>('/api/registrations', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      createdReg = resp.registration
      registrationsDB.unshift(resp.registration)
      activityLogDB.unshift({
        id: `reg_${resp.registration.id}`,
        title: `Pendaftaran seminar ${currentConf.shortName} (${category} • ${resp.registration.status})`,
        time: 'Baru saja',
      })
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mendaftar seminar.')
      return
    }

    authorCurrentView = 'registrations'
    currentPage = 'dashboard'
    if (createdReg && createdReg.status === 'Menunggu Pembayaran') {
      activePayRegistration = createdReg
      selectedProofFile = null
      paymentUploadError = ''
      activeModal = 'pay-registration'
      showToast(`Pendaftaran ${currentConf.shortName} tercatat! Silakan unggah bukti pembayaran.`)
    } else {
      activeModal = null
      showToast(`Pendaftaran ${currentConf.shortName} berhasil!`)
    }
    renderApp()
  })

  // Upload Payment Proof (Author Option A)
  document.getElementById('pay-proof-file')?.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0] || null
    paymentUploadError = ''
    if (file) {
      const okMime = /^image\/(jpeg|jpg|png)$/i.test(file.type || '')
      const okExt = /\.(jpe?g|png)$/i.test(file.name || '')
      if (!okExt || (file.type && !okMime)) {
        paymentUploadError = 'Format file tidak didukung. Bukti pembayaran wajib berformat JPG atau PNG.'
        selectedProofFile = null
        input.value = ''
        renderApp()
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        paymentUploadError = 'Ukuran file bukti pembayaran maksimal 5 MB.'
        selectedProofFile = null
        input.value = ''
        renderApp()
        return
      }
    }
    selectedProofFile = file
  })

  document.getElementById('form-upload-payment-proof')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (!activePayRegistration?.transaction) return
    const senderName = (document.getElementById('pay-sender-name') as HTMLInputElement)?.value.trim()
    const paymentMethod = (document.getElementById('pay-method') as HTMLSelectElement)?.value || 'Transfer Bank'
    const transferDate = (document.getElementById('pay-transfer-date') as HTMLInputElement)?.value || ''
    const notes = (document.getElementById('pay-notes') as HTMLInputElement)?.value.trim() || ''

    if (!senderName) {
      paymentUploadError = 'Nama pengirim wajib diisi.'
      renderApp()
      return
    }
    if (!selectedProofFile) {
      paymentUploadError = 'Harap pilih file bukti transfer terlebih dahulu.'
      renderApp()
      return
    }

    const submitBtn = document.getElementById('btn-submit-payment-proof') as HTMLButtonElement | null
    if (submitBtn) {
      submitBtn.disabled = true
      submitBtn.textContent = 'Mengunggah...'
    }

    try {
      const uploaded = await apiUploadPaymentProof(selectedProofFile)
      const resp = await apiRequest<{ registration: SeminarRegistration }>(
        `/api/transactions/${encodeURIComponent(activePayRegistration.transaction.id)}/pay`,
        {
          method: 'POST',
          body: JSON.stringify({
            senderName,
            paymentMethod,
            transferDate,
            notes,
            proofFile: uploaded.filename,
            proofUrl: uploaded.url,
          }),
        }
      )
      const idx = registrationsDB.findIndex((r) => r.id === resp.registration.id)
      if (idx !== -1) registrationsDB[idx] = resp.registration
      activeModal = null
      activePayRegistration = null
      selectedProofFile = null
      paymentUploadError = ''
      showToast('Bukti pembayaran berhasil dikirim! Menunggu verifikasi panitia.')
      if (currentUser?.email) void hydrateAuthorFromApi(currentUser.email)
      renderApp()
    } catch (err) {
      paymentUploadError = err instanceof Error ? err.message : 'Gagal mengirim bukti pembayaran.'
      renderApp()
    }
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-author-pay-reg').forEach((btn) => {
    btn.addEventListener('click', () => {
      const regId = btn.dataset.regId
      const reg = registrationsDB.find((r) => r.id === regId)
      if (reg) {
        activePayRegistration = reg
        selectedProofFile = null
        paymentUploadError = ''
        activeModal = 'pay-registration'
        renderApp()
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-author-open-receipt').forEach((btn) => {
    btn.addEventListener('click', () => {
      const regId = btn.dataset.regId
      const reg = registrationsDB.find((r) => r.id === regId)
      if (reg) {
        activeReceiptRegistration = reg
        activeModal = 'invoice-receipt'
        renderApp()
      }
    })
  })

  document.getElementById('pay-method')?.addEventListener('change', (e) => {
    const val = (e.target as HTMLSelectElement).value
    const paypalNote = document.getElementById('pay-paypal-note')
    if (paypalNote) paypalNote.style.display = val === 'PayPal' ? 'block' : 'none'
  })

  document.getElementById('author-reg-filter-cat')?.addEventListener('change', (e) => {
    regCategoryFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  document.getElementById('author-reg-filter-status')?.addEventListener('change', (e) => {
    regStatusFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  document.getElementById('btn-print-receipt')?.addEventListener('click', () => {
    window.print()
  })

  // Upload Attendance Proof / SS Kehadiran (Author)
  document.querySelectorAll<HTMLButtonElement>('.btn-author-attendance-proof').forEach((btn) => {
    btn.addEventListener('click', () => {
      const regId = btn.dataset.regId
      const reg = registrationsDB.find((r) => r.id === regId)
      if (reg) {
        activeAttendanceReg = reg
        selectedAttendanceFile = null
        attendanceUploadError = ''
        activeModal = 'attendance-proof'
        renderApp()
      }
    })
  })

  document.getElementById('attendance-proof-file')?.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0] || null
    attendanceUploadError = ''
    if (file) {
      const okMime = /^image\/(jpeg|jpg|png)$/i.test(file.type || '')
      const okExt = /\.(jpe?g|png)$/i.test(file.name || '')
      if (!okExt || (file.type && !okMime)) {
        attendanceUploadError = 'Format file tidak didukung. Screenshot kehadiran wajib berformat JPG atau PNG.'
        selectedAttendanceFile = null
        input.value = ''
        renderApp()
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        attendanceUploadError = 'Ukuran file bukti kehadiran maksimal 5 MB.'
        selectedAttendanceFile = null
        input.value = ''
        renderApp()
        return
      }
    }
    selectedAttendanceFile = file
  })

  document.getElementById('form-upload-attendance-proof')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (!activeAttendanceReg) return
    const notes = (document.getElementById('attendance-notes') as HTMLInputElement)?.value.trim() || ''
    if (!selectedAttendanceFile) {
      attendanceUploadError = 'Harap pilih file screenshot / bukti kehadiran terlebih dahulu.'
      renderApp()
      return
    }

    const submitBtn = document.getElementById('btn-submit-attendance-proof') as HTMLButtonElement | null
    if (submitBtn) {
      submitBtn.disabled = true
      submitBtn.textContent = 'Mengunggah...'
    }

    try {
      const uploaded = await apiUploadAttendanceProof(selectedAttendanceFile)
      const resp = await apiRequest<{ registration: SeminarRegistration }>(
        `/api/registrations/${encodeURIComponent(activeAttendanceReg.id)}/attendance-proof`,
        {
          method: 'POST',
          body: JSON.stringify({
            proofFile: uploaded.filename,
            proofUrl: uploaded.url,
            notes,
          }),
        }
      )
      const idx = registrationsDB.findIndex((r) => r.id === resp.registration.id)
      if (idx !== -1) registrationsDB[idx] = resp.registration
      activeModal = null
      activeAttendanceReg = null
      selectedAttendanceFile = null
      attendanceUploadError = ''
      showToast('Screenshot kehadiran berhasil dikirim! Menunggu konfirmasi check-in dari Admin.')
      if (currentUser?.email) void hydrateAuthorFromApi(currentUser.email)
      renderApp()
    } catch (err) {
      attendanceUploadError = err instanceof Error ? err.message : 'Gagal mengirim bukti kehadiran.'
      renderApp()
    }
  })

  // Dashboard Sidebar Menu
  document.getElementById('menu-dash')?.addEventListener('click', () => {
    mobileMenuOpen = false
    authorCurrentView = 'dashboard'
    activeModal = null
    renderApp()
    if (currentUser?.email) void hydrateAuthorFromApi(currentUser.email)
  })
  document.getElementById('menu-registrations')?.addEventListener('click', () => {
    mobileMenuOpen = false
    authorCurrentView = 'registrations'
    activeModal = null
    renderApp()
  })
  document.querySelectorAll<HTMLButtonElement>('.btn-open-reg-modal').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cid = btn.dataset.confId
      const found = conferences.find((c) => c.id === cid)
      if (found) {
        currentConf = found
        semRegFormError = ''
        activeModal = 'register-seminar'
        renderApp()
      }
    })
  })
  document.getElementById('menu-submissions')?.addEventListener('click', () => {
    mobileMenuOpen = false
    authorCurrentView = 'my-submissions'
    activeModal = null
    renderApp()
  })
  document.getElementById('menu-submit-paper')?.addEventListener('click', () => {
    mobileMenuOpen = false
    authorCurrentView = 'submit-paper'
    activeModal = null
    renderApp()
  })
  document.getElementById('menu-profile')?.addEventListener('click', () => {
    mobileMenuOpen = false
    profilePassMessage = null
    profileInfoMessage = null
    activeModal = 'profile'
    renderApp()
  })
  document.getElementById('menu-logout')?.addEventListener('click', () => {
    mobileMenuOpen = false
    if (confirm('Apakah Anda yakin ingin keluar dari dashboard?')) {
      currentUser = null
      clearSavedAuthSession('author')
      showToast('Anda telah berhasil logout.')
      navigateTo('home')
    }
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-author-open-cert').forEach((btn) => {
    btn.addEventListener('click', () => {
      const regId = btn.dataset.regId
      const reg = registrationsDB.find((r) => r.id === regId)
      if (reg) {
        activeCertificateReg = reg
        activeModal = 'certificate'
        renderApp()
      }
    })
  })

  document.getElementById('form-author-profile')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const name = (document.getElementById('author-prof-name') as HTMLInputElement)?.value.trim()
    const institution = (document.getElementById('author-prof-inst') as HTMLInputElement)?.value.trim()
    if (!name || !institution) {
      profileInfoMessage = { type: 'error', text: 'Nama lengkap dan institusi wajib diisi.' }
      renderApp()
      return
    }
    try {
      const resp = await apiRequest<{ user: User; token: string }>('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, institution }),
      })
      currentUser = resp.user
      const existing = getSavedAuthSession()
      saveAuthSession({
        user: resp.user,
        token: resp.token,
        remember: existing?.remember ?? true,
      })
      profileInfoMessage = { type: 'success', text: 'Profil & afiliasi berhasil diperbarui.' }
      renderApp()
    } catch (err) {
      profileInfoMessage = {
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memperbarui profil.',
      }
      renderApp()
    }
  })

  document.getElementById('form-author-change-pass')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const currentPassword = (document.getElementById('author-cur-pass') as HTMLInputElement)?.value || ''
    const newPassword = (document.getElementById('author-new-pass') as HTMLInputElement)?.value || ''
    const confirmPass = (document.getElementById('author-conf-pass') as HTMLInputElement)?.value || ''
    if (newPassword.length < 8) {
      profilePassMessage = { type: 'error', text: 'Kata sandi baru minimal harus 8 karakter.' }
      renderApp()
      return
    }
    if (newPassword !== confirmPass) {
      profilePassMessage = { type: 'error', text: 'Konfirmasi kata sandi baru tidak cocok.' }
      renderApp()
      return
    }
    try {
      await apiRequest('/api/auth/change-password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      profilePassMessage = { type: 'success', text: 'Kata sandi berhasil diperbarui.' }
      renderApp()
    } catch (err) {
      profilePassMessage = {
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengubah kata sandi.',
      }
      renderApp()
    }
  })

  // Dashboard Actions & Quick Submit
  document.getElementById('link-view-all-submissions')?.addEventListener('click', (e) => {
    e.preventDefault()
    authorCurrentView = 'my-submissions'
    renderApp()
  })
  document.getElementById('btn-quick-submit')?.addEventListener('click', () => {
    authorCurrentView = 'submit-paper'
    renderApp()
  })
  document.getElementById('dash-bell-btn')?.addEventListener('click', () => {
    authorNotificationsDB.forEach((n) => {
      n.read = true
    })
    apiRequest('/api/notifications/read-all', {
      method: 'PATCH',
      body: JSON.stringify({ audience: 'author', userEmail: currentUser?.email || '' }),
    }).catch(() => {})
    activeModal = 'notifications'
    renderApp()
  })

  // Breadcrumb Back button in Review Detail & Final Paper
  document.getElementById('btn-back-to-submissions')?.addEventListener('click', () => {
    authorCurrentView = 'my-submissions'
    renderApp()
  })

  // My Submissions: Search Input
  const searchInput = document.getElementById('submissions-search-input') as HTMLInputElement | null
  searchInput?.addEventListener('input', (e) => {
    submissionsSearchQuery = (e.target as HTMLInputElement).value
    const filtered = getUserSubmissions().filter((sub) => {
      const q = submissionsSearchQuery.trim().toLowerCase()
      const matchesSearch = !q || sub.paperId.toLowerCase().includes(q) || sub.title.toLowerCase().includes(q)
      const matchesStatus = submissionsStatusFilter === 'all' || sub.status === submissionsStatusFilter
      return matchesSearch && matchesStatus
    })

    const tbody = document.getElementById('submissions-table-body')
    if (tbody) {
      if (filtered.length > 0) {
        tbody.innerHTML = filtered
          .map((sub) => {
            const badgeClass = getPaperStatusBadgeClass(sub.status)

            const truncatedTitle = sub.title.length > 27 ? sub.title.slice(0, 25) + '...' : sub.title

            return `
            <tr class="author-table-row">
              <td class="author-cell-id">${sub.paperId}</td>
              <td class="author-cell-title" title="${sub.title}">${truncatedTitle}</td>
              <td class="author-cell-date">${sub.submittedAt}</td>
              <td class="author-cell-status">
                <span class="badge-pill ${badgeClass}">${sub.status}</span>
              </td>
              <td class="author-cell-action" style="text-align: right;">
                <button class="author-btn-action-view" data-paper-id="${sub.paperId}">Lihat</button>
              </td>
            </tr>`
          })
          .join('')
        attachSubmissionsRowListeners()
      } else {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:36px; color:#94a3b8;">Tidak ada submission yang sesuai filter.</td></tr>`
      }
    }
  })

  // My Submissions: Filter Status Select
  const filterSelect = document.getElementById('submissions-filter-status') as HTMLSelectElement | null
  filterSelect?.addEventListener('change', (e) => {
    submissionsStatusFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  // Attach "Lihat" action listeners
  function attachSubmissionsRowListeners() {
    document.querySelectorAll<HTMLButtonElement>('.author-btn-action-view').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.paperId
        if (!pid) return
        selectedPaperId = pid
        const sub = submissionsDB.find((s) => s.paperId === pid)
        if (sub && ['Accepted', 'Camera Ready', 'Published'].includes(sub.status)) {
          authorCurrentView = 'final-paper'
        } else {
          authorCurrentView = 'review-detail'
        }
        renderApp()
      })
    })
  }
  attachSubmissionsRowListeners()

  // Review Detail actions
  document.getElementById('btn-unduh-manuscript')?.addEventListener('click', () => {
    window.open(appendAuthTokenToUrl(`/api/submissions/${encodeURIComponent(selectedPaperId)}/download?type=manuscript`), '_blank')
    showToast(`Mengunduh manuskrip ${selectedPaperId}...`)
  })

  document.getElementById('btn-author-edit-paper')?.addEventListener('click', () => {
    editSubError = ''
    activeModal = 'edit-submission'
    renderApp()
  })

  document.getElementById('form-author-edit-submission')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const sub = submissionsDB.find((s) => s.paperId === selectedPaperId)
    if (!sub) return
    const title = (document.getElementById('edit-sub-title') as HTMLInputElement)?.value.trim()
    const category = (document.getElementById('edit-sub-cat') as HTMLSelectElement)?.value
    const keywords = (document.getElementById('edit-sub-keywords') as HTMLInputElement)?.value.trim()
    const authors = (document.getElementById('edit-sub-authors') as HTMLInputElement)?.value.trim()
    const affiliation = (document.getElementById('edit-sub-aff') as HTMLInputElement)?.value.trim()
    const abstract = (document.getElementById('edit-sub-abstract') as HTMLTextAreaElement)?.value.trim()
    if (!title || !category || !keywords || !authors || !affiliation || !abstract) {
      editSubError = 'Semua kolom metadata wajib diisi.'
      renderApp()
      return
    }
    try {
      const resp = await apiRequest<{ submission: Submission }>(`/api/submissions/${encodeURIComponent(sub.paperId)}`, {
        method: 'PUT',
        body: JSON.stringify({ title, category, keywords, authors, affiliation, abstract }),
      })
      Object.assign(sub, resp.submission)
      activeModal = null
      editSubError = ''
      showToast(`Metadata makalah ${sub.paperId} berhasil diperbarui.`)
      renderApp()
    } catch (err) {
      editSubError = err instanceof Error ? err.message : 'Gagal memperbarui makalah.'
      renderApp()
    }
  })

  document.getElementById('btn-author-withdraw-paper')?.addEventListener('click', async () => {
    const sub = submissionsDB.find((s) => s.paperId === selectedPaperId)
    if (!sub) return
    if (!confirm(`Yakin ingin menarik (withdraw) makalah "${sub.title}" (${sub.paperId})? Tindakan ini tidak dapat dibatalkan.`)) {
      return
    }
    try {
      await apiRequest(`/api/submissions/${encodeURIComponent(sub.paperId)}/withdraw`, { method: 'POST' })
      const idx = submissionsDB.findIndex((s) => s.paperId === sub.paperId)
      if (idx !== -1) submissionsDB.splice(idx, 1)
      activityLogDB.unshift({
        id: 'w_' + Date.now(),
        title: `Makalah ${sub.paperId} ditarik (withdraw) oleh Anda`,
        time: 'Baru saja',
      })
      authorCurrentView = 'my-submissions'
      selectedPaperId = submissionsDB[0]?.paperId || ''
      showToast(`Makalah ${sub.paperId} berhasil ditarik dari pengajuan.`)
      renderApp()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menarik makalah.')
    }
  })

  const dropzoneRevision = document.getElementById('dropzone-revision-box')
  const inputRevisionFile = document.getElementById('input-revision-file') as HTMLInputElement | null
  const displayRevisionFile = document.getElementById('revision-file-display')

  dropzoneRevision?.addEventListener('click', () => {
    inputRevisionFile?.click()
  })
  inputRevisionFile?.addEventListener('change', () => {
    const file = inputRevisionFile.files?.[0]
    const err = validatePdfFile(file)
    if (err) {
      revisionError = err
      selectedRevisionFile = null
      renderApp()
      return
    }
    revisionError = ''
    selectedRevisionFile = file!
    if (displayRevisionFile) {
      displayRevisionFile.style.display = 'inline-flex'
      displayRevisionFile.textContent = `File terpilih: ${file!.name} (${(file!.size / 1024).toFixed(1)} KB)`
    }
  })

  document.getElementById('btn-upload-revisi')?.addEventListener('click', async () => {
    const err = validatePdfFile(selectedRevisionFile)
    if (err) {
      revisionError = err
      renderApp()
      return
    }
    const notes = (document.getElementById('input-revision-notes') as HTMLTextAreaElement)?.value.trim() || ''
    const currentSub = submissionsDB.find((s) => s.paperId === selectedPaperId)
    if (currentSub && selectedRevisionFile) {
      try {
        const uploaded = await apiUploadPdf(selectedRevisionFile)
        const resp = await apiRequest<{ submission: Submission }>(`/api/submissions/${encodeURIComponent(selectedPaperId)}/revision`, {
          method: 'POST',
          body: JSON.stringify({
            revisionFile: uploaded.filename,
            revisionUrl: uploaded.url,
            revisionNotes: notes,
          }),
        })
        Object.assign(currentSub, resp.submission)
      } catch (e) {
        revisionError = e instanceof Error ? e.message : 'Gagal mengunggah revisi.'
        renderApp()
        return
      }
      activityLogDB.unshift({
        id: 'a' + (activityLogDB.length + 1),
        title: `Revisi untuk ${selectedPaperId} dikirim (Status: Revised)`,
        time: 'Baru saja',
      })
      selectedRevisionFile = null
      revisionError = ''
      showToast(`Revisi "${currentSub.revisionFile}" berhasil diunggah! Status berubah menjadi Revised.`)
      renderApp()
    }
  })

  // Final Paper actions
  const dropzoneFinal = document.getElementById('dropzone-final-paper-box')
  const inputFinalFile = document.getElementById('input-final-paper-file') as HTMLInputElement | null
  const displayFinalFile = document.getElementById('final-paper-file-display')

  dropzoneFinal?.addEventListener('click', () => {
    inputFinalFile?.click()
  })

  dropzoneFinal?.addEventListener('dragover', (e) => {
    e.preventDefault()
    dropzoneFinal.classList.add('drag-active')
  })
  dropzoneFinal?.addEventListener('dragleave', () => {
    dropzoneFinal.classList.remove('drag-active')
  })
  dropzoneFinal?.addEventListener('drop', (e) => {
    e.preventDefault()
    dropzoneFinal.classList.remove('drag-active')
    const file = e.dataTransfer?.files?.[0]
    const err = validatePdfFile(file)
    if (err) {
      finalPaperError = err
      selectedFinalFile = null
      renderApp()
      return
    }
    finalPaperError = ''
    selectedFinalFile = file!
    if (displayFinalFile) {
      displayFinalFile.style.display = 'inline-flex'
      displayFinalFile.textContent = `File terpilih: ${file!.name} (${(file!.size / 1024).toFixed(1)} KB)`
    }
  })

  inputFinalFile?.addEventListener('change', () => {
    const file = inputFinalFile.files?.[0]
    const err = validatePdfFile(file)
    if (err) {
      finalPaperError = err
      selectedFinalFile = null
      renderApp()
      return
    }
    finalPaperError = ''
    selectedFinalFile = file!
    if (displayFinalFile) {
      displayFinalFile.style.display = 'inline-flex'
      displayFinalFile.textContent = `File terpilih: ${file!.name} (${(file!.size / 1024).toFixed(1)} KB)`
    }
  })

  document.getElementById('btn-final-go-pay')?.addEventListener('click', (e) => {
    const confName = (e.currentTarget as HTMLElement).getAttribute('data-conf-name') || ''
    const existingReg = registrationsDB.find(
      (r) =>
        r.conferenceShortName.toLowerCase() === confName.toLowerCase() &&
        r.userEmail.toLowerCase() === (currentUser?.email || '').toLowerCase() &&
        r.status !== 'Dibatalkan'
    )
    if (existingReg && existingReg.status === 'Menunggu Pembayaran') {
      activePayRegistration = existingReg
      selectedProofFile = null
      paymentUploadError = ''
      activeModal = 'pay-registration'
      renderApp()
      return
    }
    if (existingReg) {
      authorCurrentView = 'registrations'
      renderApp()
      return
    }
    const conf = conferences.find((c) => c.shortName.toLowerCase() === confName.toLowerCase())
    if (conf) {
      currentConf = conf
      semRegFormError = ''
      activeModal = 'register-seminar'
      renderApp()
      return
    }
    authorCurrentView = 'registrations'
    renderApp()
  })

  document.getElementById('btn-kirim-final-paper')?.addEventListener('click', async () => {
    const sub = submissionsDB.find((s) => s.paperId === selectedPaperId)
    if (!sub) return
    const matchingReg = registrationsDB.find(
      (r) =>
        r.conferenceShortName.toLowerCase() === sub.conference.toLowerCase() &&
        r.userEmail.toLowerCase() === (currentUser?.email || '').toLowerCase() &&
        r.status !== 'Dibatalkan'
    )
    const hasPaid = matchingReg ? matchingReg.status === 'Terdaftar' : Boolean(sub.presenterPaid)
    if (!hasPaid && sub.status !== 'Camera Ready' && sub.status !== 'Published') {
      finalPaperError = `Harap selesaikan pendaftaran & pembayaran seminar ${sub.conference} hingga berstatus Terdaftar (Lunas) sebelum mengunggah Final Paper.`
      renderApp()
      return
    }
    const err = validatePdfFile(selectedFinalFile)
    if (err) {
      finalPaperError = err
      renderApp()
      return
    }
    if (selectedFinalFile) {
      try {
        const uploaded = await apiUploadPdf(selectedFinalFile)
        const resp = await apiRequest<{ submission: Submission }>(`/api/submissions/${encodeURIComponent(selectedPaperId)}/final`, {
          method: 'POST',
          body: JSON.stringify({
            finalFile: uploaded.filename,
            finalUrl: uploaded.url,
          }),
        })
        Object.assign(sub, resp.submission)
      } catch (e) {
        finalPaperError = e instanceof Error ? e.message : 'Gagal mengirim final paper.'
        renderApp()
        return
      }
      activityLogDB.unshift({
        id: 'a' + (activityLogDB.length + 1),
        title: `Final paper ${selectedPaperId} diterima sistem (Camera Ready)`,
        time: 'Baru saja',
      })
      selectedFinalFile = null
      finalPaperError = ''
      showToast('Dokumen Camera Ready berhasil dikirim dan diterima sistem!')
      renderApp()
    }
  })

  document.getElementById('btn-author-open-loa')?.addEventListener('click', () => {
    activeModal = 'loa'
    renderApp()
  })

  document.getElementById('btn-author-print-loa')?.addEventListener('click', () => {
    window.print()
  })

  // Submit Paper View form & file dropzone
  const dropzoneManuscript = document.getElementById('dropzone-manuscript-box')
  const inputManuscriptFile = document.getElementById('input-manuscript-file') as HTMLInputElement | null
  const displayManuscriptFile = document.getElementById('manuscript-file-display')

  dropzoneManuscript?.addEventListener('click', () => {
    inputManuscriptFile?.click()
  })

  dropzoneManuscript?.addEventListener('dragover', (e) => {
    e.preventDefault()
    dropzoneManuscript.classList.add('drag-active')
  })
  dropzoneManuscript?.addEventListener('dragleave', () => {
    dropzoneManuscript.classList.remove('drag-active')
  })
  dropzoneManuscript?.addEventListener('drop', (e) => {
    e.preventDefault()
    dropzoneManuscript.classList.remove('drag-active')
    const file = e.dataTransfer?.files?.[0]
    const err = validatePdfFile(file)
    if (err) {
      submitPaperError = err
      selectedManuscriptFile = null
      renderApp()
      return
    }
    submitPaperError = ''
    selectedManuscriptFile = file!
    if (displayManuscriptFile) {
      displayManuscriptFile.style.display = 'inline-flex'
      displayManuscriptFile.textContent = `File terpilih: ${file!.name} (${(file!.size / 1024).toFixed(1)} KB)`
    }
  })

  inputManuscriptFile?.addEventListener('change', () => {
    const file = inputManuscriptFile.files?.[0]
    const err = validatePdfFile(file)
    if (err) {
      submitPaperError = err
      selectedManuscriptFile = null
      renderApp()
      return
    }
    submitPaperError = ''
    selectedManuscriptFile = file!
    if (displayManuscriptFile) {
      displayManuscriptFile.style.display = 'inline-flex'
      displayManuscriptFile.textContent = `File terpilih: ${file!.name} (${(file!.size / 1024).toFixed(1)} KB)`
    }
  })

  // Co-author dynamic boxes
  const coAuthorsContainer = document.getElementById('co-authors-container')
  const syncCoAuthorsFromDom = () => {
    if (!coAuthorsContainer) return
    const boxes = Array.from(coAuthorsContainer.querySelectorAll<HTMLElement>('.coauthor-box'))
    coAuthorsDraft = boxes.map((box) => ({
      name: (box.querySelector('.input-coauthor-name') as HTMLInputElement)?.value || '',
      affiliation: (box.querySelector('.input-coauthor-affiliation') as HTMLInputElement)?.value || '',
    }))
  }
  const renderCoAuthorsContainer = () => {
    if (!coAuthorsContainer) return
    coAuthorsContainer.innerHTML = coAuthorsDraft.map((item, idx) => renderCoAuthorBoxHtml(idx, item)).join('')
    attachCoAuthorEvents()
  }
  const attachCoAuthorEvents = () => {
    if (!coAuthorsContainer) return
    coAuthorsContainer.querySelectorAll<HTMLInputElement>('.input-coauthor-name, .input-coauthor-affiliation').forEach((inp) => {
      inp.addEventListener('input', syncCoAuthorsFromDom)
    })
    coAuthorsContainer.querySelectorAll<HTMLButtonElement>('.btn-remove-coauthor').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncCoAuthorsFromDom()
        const idx = Number(btn.dataset.idx)
        if (!Number.isNaN(idx)) {
          coAuthorsDraft.splice(idx, 1)
          renderCoAuthorsContainer()
        }
      })
    })
  }
  attachCoAuthorEvents()

  document.getElementById('btn-add-coauthor')?.addEventListener('click', () => {
    syncCoAuthorsFromDom()
    coAuthorsDraft.push({ name: '', affiliation: '' })
    renderCoAuthorsContainer()
  })

  const formAuthorSubmit = document.getElementById('author-submit-form') as HTMLFormElement | null
  document.getElementById('submit-paper-conf')?.addEventListener('change', (e) => {
    const confId = (e.target as HTMLSelectElement).value
    const confObj = conferences.find((c) => c.id === confId)
    if (!confObj) return
    currentConf = confObj
    const catSelect = document.getElementById('submit-paper-category') as HTMLSelectElement | null
    if (catSelect) {
      const prevVal = catSelect.value
      const topics = getConferenceTopicOptions(confObj)
      catSelect.innerHTML =
        `<option value="" disabled ${topics.includes(prevVal) ? '' : 'selected'}>Pilih kategori</option>` +
        topics
          .map((topic) => `<option value="${topic}" ${prevVal === topic ? 'selected' : ''}>${topic}</option>`)
          .join('')
    }
    const deadlineHintEl = document.getElementById('submit-conf-deadline-hint')
    if (deadlineHintEl) {
      deadlineHintEl.innerHTML = `Batas submit <strong>${confObj.shortName}</strong>: <strong>${confObj.deadlines?.[0]?.date || '-'}</strong>`
    }
  })

  formAuthorSubmit?.addEventListener('submit', async (e) => {
    e.preventDefault()
    syncCoAuthorsFromDom()
    const userName = currentUser ? currentUser.name : 'Rina Ahmad'
    const confId = (document.getElementById('submit-paper-conf') as HTMLSelectElement)?.value
    const confObj = conferences.find((c) => c.id === confId) || conferences[0]
    const title = (document.getElementById('submit-paper-title') as HTMLInputElement)?.value.trim()
    const category = (document.getElementById('submit-paper-category') as HTMLSelectElement)?.value
    const abstract = (document.getElementById('submit-paper-abstract') as HTMLTextAreaElement)?.value.trim()
    const keywords = (document.getElementById('submit-paper-keywords') as HTMLInputElement)?.value.trim()
    const author = (document.getElementById('submit-paper-author') as HTMLInputElement)?.value.trim() || userName
    const affiliation = (document.getElementById('submit-paper-affiliation') as HTMLInputElement)?.value.trim()

    const incompleteCoAuthor = coAuthorsDraft.some((c) => {
      const hasName = c.name.trim().length > 0
      const hasAff = c.affiliation.trim().length > 0
      return (hasName && !hasAff) || (!hasName && hasAff)
    })
    if (incompleteCoAuthor) {
      submitPaperError = 'Mohon lengkapi nama dan afiliasi pada setiap box penulis tambahan.'
      renderApp()
      return
    }

    const filledCoAuthors = coAuthorsDraft
      .map((c) => ({ name: c.name.trim(), affiliation: c.affiliation.trim() }))
      .filter((c) => c.name.length > 0 && c.affiliation.length > 0)

    if (!title || !category || !abstract || !keywords || !author || !affiliation) {
      submitPaperError = 'Mohon lengkapi seluruh kolom metadata makalah terlebih dahulu.'
      renderApp()
      return
    }

    const fileErr = validatePdfFile(selectedManuscriptFile)
    if (fileErr) {
      submitPaperError = fileErr
      renderApp()
      return
    }

    const blindChecked = (document.getElementById('submit-blind-confirm') as HTMLInputElement)?.checked
    if (!blindChecked) {
      submitPaperError = 'Harap centang pernyataan kesiapan Blind Review sebelum mengirim makalah.'
      renderApp()
      return
    }

    const allAuthors = [author, ...filledCoAuthors.map((c) => c.name)].join(', ')
    const allAffiliations = [affiliation, ...filledCoAuthors.map((c) => c.affiliation)]
      .filter((v, i, arr) => arr.indexOf(v) === i)
      .join('; ')

    let createdPaperId = ''
    try {
      const uploaded = await apiUploadPdf(selectedManuscriptFile!)
      const resp = await apiRequest<{ submission: Submission }>('/api/submissions', {
        method: 'POST',
        body: JSON.stringify({
          title,
          authors: allAuthors,
          authorEmail: currentUser?.email || '',
          affiliation: allAffiliations,
          category,
          conference: confObj.shortName,
          abstract,
          keywords,
          manuscriptFile: uploaded.filename,
          manuscriptUrl: uploaded.url,
          revisionDeadline: confObj.deadlines[0]?.date || '10 Nov 2026',
          publicationInfo: {
            proceedings: confObj.shortName,
            isbn: '978-602-456-789-0',
            doi: 'Segera tersedia',
            deadline: confObj.deadlines[2]?.date || '20 Nov 2026',
          },
        }),
      })
      createdPaperId = resp.submission.paperId
      submissionsDB.unshift(resp.submission)
    } catch (err) {
      submitPaperError = err instanceof Error ? err.message : 'Gagal mengirim makalah.'
      renderApp()
      return
    }

    activityLogDB.unshift({
      id: 'a' + (activityLogDB.length + 1),
      title: `Paper ${createdPaperId} "${title.slice(0, 26)}..." dikirim (Submitted)`,
      time: 'Baru saja',
    })

    submitPaperError = ''
    selectedManuscriptFile = null
    coAuthorsDraft = []
    showToast(`Paper ${createdPaperId} berhasil disubmit dengan status Submitted!`)
    authorCurrentView = 'my-submissions'
    renderApp()
  })

  // Modals: Close Handlers
  document.getElementById('modal-btn-close')?.addEventListener('click', () => {
    activeModal = null
    renderApp()
  })
  document.getElementById('modal-btn-cancel')?.addEventListener('click', () => {
    activeModal = null
    renderApp()
  })
  document.getElementById('modal-container')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      activeModal = null
      renderApp()
    }
  })
}

// ─────────────────────────────────────────
// INITIALIZE
// ─────────────────────────────────────────
restoreMainViewState()
const urlParams = new URLSearchParams(window.location.search)
if (urlParams.get('page') === 'login') {
  currentPage = 'login'
}
renderApp()
hydratePublicFromApi()
const restoredUser = currentUser as User | null
if (restoredUser?.email && restoredUser.role === 'author') {
  hydrateAuthorFromApi(restoredUser.email)
}
