import './admin.css'
import { apiRequest, apiUploadImage, resolveApiUrl } from './api'
import { hydratePdfPreviewContainers } from './pdfPreview'
import { getSavedAuthSession, clearSavedAuthSession, saveAuthSession, appendAuthTokenToUrl } from './authSession'

// ─────────────────────────────────────────
// ICONS (Clean SVG icons matching screenshots)
// ─────────────────────────────────────────
const icons = {
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <rect x="3" y="3" width="7" height="7" rx="1.5"/>
    <rect x="14" y="3" width="7" height="7" rx="1.5"/>
    <rect x="14" y="14" width="7" height="7" rx="1.5"/>
    <rect x="3" y="14" width="7" height="7" rx="1.5"/>
  </svg>`,
  seminars: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M4 19.5A2.5 2.5 0 016.5 17H20"/>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>
  </svg>`,
  submissions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <line x1="10" y1="9" x2="8" y2="9"/>
  </svg>`,
  reviewers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 00-3-3.87"/>
    <path d="M16 3.13a4 4 0 010 7.75"/>
  </svg>`,
  monitoring: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>`,
  decisions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <polyline points="9 12 11 14 15 10"/>
  </svg>`,
  sessions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <rect x="3" y="4" width="18" height="18" rx="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/>
  </svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>`,
  bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 01-3.46 0"/>
  </svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>`,
  fileDoc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
  </svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>`,
  checkShield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <polyline points="9 12 11 14 15 10"/>
  </svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="width:13px;height:13px;">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="width:13px;height:13px;">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
  </svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <line x1="3" y1="6" x2="21" y2="6"/>
    <line x1="3" y1="12" x2="21" y2="12"/>
    <line x1="3" y1="18" x2="21" y2="18"/>
  </svg>`,
}

// ─────────────────────────────────────────
// DATA TYPES
// ─────────────────────────────────────────
type AdminTab =
  | 'dashboard'
  | 'seminars'
  | 'submissions'
  | 'reviewers'
  | 'monitoring'
  | 'decisions'
  | 'sessions'
  | 'settings'

type PaperStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Revision Required'
  | 'Revised'
  | 'Accepted'
  | 'Rejected'
  | 'Camera Ready'
  | 'Published'

interface SeminarFeeItem {
  category: string
  earlyBird: string
  regular: string
  onSite: string
  earlyBirdUsd?: string
  regularUsd?: string
  onSiteUsd?: string
}

interface SeminarTimelineStep {
  label: string
  date: string
  status: 'done' | 'active' | 'upcoming'
}

interface SeminarItem {
  id: string
  shortName: string
  title: string
  tagline: string
  location: string
  dates: string
  dateRange: string
  deadline: string
  announcementDate: string
  cameraReadyDate: string
  conferenceStartDate: string
  description: string
  topics: string[]
  cfpSummary: string
  cfpRequirements: string[]
  registrationTerms: string[]
  fees: SeminarFeeItem[]
  timeline: SeminarTimelineStep[]
  registrationOpen: boolean
  imageUrl?: string
  paymentInfo?: string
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

interface ParticipantRegItem {
  id: string
  seminarId: string
  seminarName: string
  name: string
  email: string
  institution: string
  category: string
  participationType?: string
  feeAmount?: string
  status: 'Menunggu Pembayaran' | 'Menunggu Verifikasi' | 'Terdaftar' | 'Dibatalkan'
  checkedIn?: boolean
  checkedInAt?: string
  attendanceProofFile?: string
  attendanceProofUrl?: string
  attendanceNotes?: string
  attendanceSubmittedAt?: string
  transaction?: TransactionItem
}

interface DecisionHistoryEntry {
  round: number
  date: string
  status: PaperStatus
  notes?: string
  revisionDeadline?: string
}

interface SubmissionItem {
  id: string
  title: string
  author: string
  authorEmail: string
  affiliation: string
  conference: string
  category: string
  abstract: string
  manuscriptFile: string
  revisionFile?: string
  revisionNotes?: string
  revisionSubmittedAt?: string
  revisionDeadline?: string
  finalFile?: string
  finalReturnedReason?: string
  presenterPaid?: boolean
  presenterRegStatus?: string
  status: PaperStatus
  date: string
  decisionNotes?: string
  decisionHistory?: DecisionHistoryEntry[]
  publicationInfo: {
    proceedings: string
    volume: string
    isbn: string
    doi: string
    pages: string
  }
}

interface ReviewerItem {
  id: string
  name: string
  email: string
  institution: string
  expertise: string
  paperCount: number
  status: 'Aktif' | 'Nonaktif'
}

interface SessionItem {
  id: string
  conferenceId: string
  conference: string
  name: string
  time: string
  location: string
  chair: string
  paperIds: string[]
  paperCount: number
}

interface MonitoringItem {
  id?: number
  paperId: string
  reviewer: string
  assignedDate: string
  deadline: string
  status: 'Selesai' | 'Dalam proses' | 'Terlambat'
  responseStatus?: 'pending' | 'accepted' | 'declined'
  declineReason?: string
  scoreOrig?: number
  scoreMetod?: number
  scoreKej?: number
  recommendation?: 'Accept' | 'Minor Revision' | 'Major Revision' | 'Reject'
  comment?: string
}

interface ActivityItem {
  id: string
  text: string
  time: string
  isGreen: boolean
}

interface ManagedUserItem {
  id: number
  name: string
  email: string
  institution: string
  role: 'author' | 'reviewer' | 'admin'
  status: 'Aktif' | 'Nonaktif'
  expertise?: string
  createdAt?: string
}

// ─────────────────────────────────────────
// STATE MANAGEMENT
// ─────────────────────────────────────────
interface AdminState {
  isLoggedIn: boolean
  currentTab: AdminTab
  seminarsSubTab: 'daftar' | 'peserta' | 'transaksi'
  usersSearch: string
  usersRoleFilter: string
  pesertaSeminarFilter: string
  pesertaCategoryFilter: string
  pesertaStatusFilter: string
  trxSeminarFilter: string
  trxStatusFilter: string
  submissionsSearch: string
  submissionsStatusFilter: string
  reviewerSearch: string
  monitoringReviewerFilter: string
  monitoringStatusFilter: string
  decisionSearch: string
  decisionFilter: string
  decisionConferenceFilter: string
  selectedPublishIds: string[]
  modal:
    | 'tambahReviewer'
    | 'tambahAkun'
    | 'editAkun'
    | 'eksporData'
    | 'detailPaper'
    | 'editSubmission'
    | 'editReviewer'
    | 'assignToReviewer'
    | 'decisionModal'
    | 'loaModal'
    | 'tambahSeminar'
    | 'editSeminar'
    | 'tambahSesi'
    | 'editSesi'
    | 'publicationModal'
    | 'returnFinalModal'
    | 'previewPaper'
    | 'kirimPengingat'
    | 'certificateModal'
    | 'attendanceModal'
    | 'transactionModal'
    | null
  activePaperDetail: SubmissionItem | null
  activeCertificateParticipant: ParticipantRegItem | null
  activeAttendanceParticipant: ParticipantRegItem | null
  activeTransaction: TransactionItem | null
  editingSubmission: SubmissionItem | null
  editingReviewer: ReviewerItem | null
  editingUser: ManagedUserItem | null
  editingSeminar: SeminarItem | null
  editingSession: SessionItem | null
  sessionsSubTab: 'sessions' | 'proceedings'
  decisionPreviewDoc: 'manuscript' | 'revision' | 'final' | null
  previewDocType: 'manuscript' | 'revision' | 'final'
  previewBackModal: 'detailPaper' | 'decisionModal' | 'publicationModal'
}

const adminProfile = {
  name: 'Admin PubDesk',
  email: 'admin@pubdesk.org',
}

let adminMobileMenuOpen = false
let semImageDraftFile: File | null = null
let semImageDraftPreview = ''
let semImageDraftError = ''
let reminderTargetDraft: { reviewerName: string; status: string; paperId: string } = {
  reviewerName: 'all',
  status: 'all',
  paperId: '',
}

const ADMIN_VIEW_STATE_KEY = 'pubdesk_admin_view_state_v1'

function saveAdminViewState(): void {
  try {
    sessionStorage.setItem(
      ADMIN_VIEW_STATE_KEY,
      JSON.stringify({
        isLoggedIn: state.isLoggedIn,
        currentTab: state.currentTab,
        seminarsSubTab: state.seminarsSubTab,
        sessionsSubTab: state.sessionsSubTab,
        adminProfile,
      })
    )
  } catch {
    // ignore storage errors
  }
}

function restoreAdminViewState(): void {
  const savedAuth = getSavedAuthSession('admin')
  if (savedAuth?.user?.role === 'admin') {
    state.isLoggedIn = true
    adminProfile.name = savedAuth.user.name
    adminProfile.email = savedAuth.user.email
  } else {
    state.isLoggedIn = false
  }
  try {
    const raw = sessionStorage.getItem(ADMIN_VIEW_STATE_KEY)
    if (!raw) return
    const saved = JSON.parse(raw) as {
      currentTab?: AdminTab
      seminarsSubTab?: 'daftar' | 'peserta' | 'transaksi'
      sessionsSubTab?: 'sessions' | 'proceedings'
      adminProfile?: { name?: string; email?: string }
    }
    if (saved.currentTab) state.currentTab = saved.currentTab
    if (saved.seminarsSubTab) state.seminarsSubTab = saved.seminarsSubTab
    if (saved.sessionsSubTab) state.sessionsSubTab = saved.sessionsSubTab
    if (state.isLoggedIn && saved.adminProfile?.name) adminProfile.name = saved.adminProfile.name
    if (state.isLoggedIn && saved.adminProfile?.email) adminProfile.email = saved.adminProfile.email
  } catch {
    // ignore invalid JSON
  }
}

const state: AdminState = {
  isLoggedIn: false,
  currentTab: 'dashboard',
  seminarsSubTab: 'daftar',
  usersSearch: '',
  usersRoleFilter: 'all',
  pesertaSeminarFilter: 'all',
  pesertaCategoryFilter: 'all',
  pesertaStatusFilter: 'all',
  trxSeminarFilter: 'all',
  trxStatusFilter: 'all',
  submissionsSearch: '',
  submissionsStatusFilter: 'all',
  reviewerSearch: '',
  monitoringReviewerFilter: 'all',
  monitoringStatusFilter: 'all',
  decisionSearch: '',
  decisionFilter: 'all',
  decisionConferenceFilter: 'all',
  selectedPublishIds: [],
  modal: null,
  activePaperDetail: null,
  activeCertificateParticipant: null,
  activeAttendanceParticipant: null,
  activeTransaction: null,
  editingSubmission: null,
  editingReviewer: null,
  editingUser: null,
  editingSeminar: null,
  editingSession: null,
  sessionsSubTab: 'sessions',
  decisionPreviewDoc: null,
  previewDocType: 'manuscript',
  previewBackModal: 'detailPaper',
}

const seminarsData: SeminarItem[] = []
const participantsData: ParticipantRegItem[] = []
const transactionsData: TransactionItem[] = []
const sessionsData: SessionItem[] = []
const submissionsData: SubmissionItem[] = []
const reviewersData: ReviewerItem[] = []
const monitoringData: MonitoringItem[] = []
const activitiesData: ActivityItem[] = []
const usersData: ManagedUserItem[] = []

function getStatusPillClass(status: PaperStatus): string {
  switch (status) {
    case 'Submitted':
      return 'submitted'
    case 'Under Review':
      return 'under-review'
    case 'Revision Required':
      return 'revision-required'
    case 'Revised':
      return 'revised'
    case 'Accepted':
      return 'accepted'
    case 'Rejected':
      return 'rejected'
    case 'Camera Ready':
      return 'camera-ready'
    case 'Published':
      return 'published'
    default:
      return 'under-review'
  }
}

function getPaperAvgScore(paperId: string): string {
  const revs = monitoringData.filter((m) => m.paperId === paperId && m.scoreOrig !== undefined)
  if (revs.length === 0) return '-'
  const sum = revs.reduce(
    (acc, r) => acc + ((r.scoreOrig || 0) + (r.scoreMetod || 0) + (r.scoreKej || 0)) / 3,
    0
  )
  return (sum / revs.length).toFixed(1) + ' / 5'
}

function getReviewProgress(paperId: string) {
  const revs = monitoringData.filter((m) => m.paperId === paperId)
  const done = revs.filter((m) => m.status === 'Selesai').length
  const total = revs.length
  const isReady = total > 0 && done === total
  let label = 'Belum ada reviewer'
  if (total > 0) {
    label = isReady ? `${done}/${total} Selesai (Siap)` : `${done}/${total} Selesai (Proses)`
  }
  return { total, done, isReady, label }
}

function isPaperEligibleForSession(s: SubmissionItem): boolean {
  const hasFinalFile = Boolean(s.finalFile && s.finalFile.trim())
  const isFinalStatus = s.status === 'Camera Ready' || s.status === 'Published'
  return hasFinalFile && isFinalStatus
}

function getPresenterPaymentInfo(s: SubmissionItem): { paid: boolean; label: string } {
  const matching = participantsData.find(
    (p) =>
      p.email.toLowerCase() === String(s.authorEmail || '').toLowerCase() &&
      p.seminarName.toLowerCase() === String(s.conference || '').toLowerCase() &&
      p.status !== 'Dibatalkan'
  )
  if (matching) {
    return {
      paid: matching.status === 'Terdaftar',
      label: matching.status === 'Terdaftar' ? 'Pembayaran Lunas' : `Registrasi: ${matching.status}`,
    }
  }
  if (s.presenterPaid) return { paid: true, label: 'Pembayaran Lunas' }
  if (s.presenterRegStatus) return { paid: false, label: `Registrasi: ${s.presenterRegStatus}` }
  return { paid: false, label: 'Belum Daftar / Bayar' }
}

const ID_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const ID_MONTHS_FULL = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]
const MONTH_NAME_TO_NUM: Record<string, number> = {
  jan: 1, januari: 1, january: 1,
  feb: 2, februari: 2, february: 2,
  mar: 3, maret: 3, march: 3,
  apr: 4, april: 4,
  mei: 5, may: 5,
  jun: 6, juni: 6, june: 6,
  jul: 7, juli: 7, july: 7,
  agu: 8, ags: 8, agustus: 8, aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  okt: 10, oktober: 10, oct: 10, october: 10,
  nov: 11, november: 11,
  des: 12, desember: 12, dec: 12, december: 12,
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function parseIndonesianDateToIso(str?: string, fallbackIso = '2026-11-05'): string {
  const raw = String(str || '').trim()
  if (!raw) return fallbackIso
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw
  const dmy = raw.match(/(\d{1,2})\s+([a-zA-Z]+)(?:\s+(\d{4}))?/)
  if (dmy) {
    const day = Number(dmy[1])
    const monthNum = MONTH_NAME_TO_NUM[dmy[2].toLowerCase()]
    const year = Number(dmy[3] || 2026)
    if (monthNum && day >= 1 && day <= 31) {
      return `${year}-${pad2(monthNum)}-${pad2(day)}`
    }
  }
  const parsed = new Date(raw)
  if (!Number.isNaN(parsed.getTime())) {
    return `${parsed.getFullYear()}-${pad2(parsed.getMonth() + 1)}-${pad2(parsed.getDate())}`
  }
  return fallbackIso
}

function formatIsoToIndonesianDate(iso?: string, fallback = ''): string {
  const raw = String(iso || '').trim()
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return raw || fallback
  const year = Number(m[1])
  const monthIdx = Number(m[2]) - 1
  const day = Number(m[3])
  return `${day} ${ID_MONTHS_SHORT[monthIdx] || 'Nov'} ${year}`
}

function parseDateRangeToIsoPair(
  str?: string,
  fallbackStart = '2026-11-12',
  fallbackEnd = '2026-11-14'
): { start: string; end: string } {
  const raw = String(str || '').trim()
  if (!raw) return { start: fallbackStart, end: fallbackEnd }
  const sameMonth = raw.match(/^(\d{1,2})\s*[–-]\s*(\d{1,2})\s+([a-zA-Z]+)(?:\s+(\d{4}))?/)
  if (sameMonth) {
    const d1 = Number(sameMonth[1])
    const d2 = Number(sameMonth[2])
    const mNum = MONTH_NAME_TO_NUM[sameMonth[3].toLowerCase()]
    const year = Number(sameMonth[4] || 2026)
    if (mNum) {
      return {
        start: `${year}-${pad2(mNum)}-${pad2(d1)}`,
        end: `${year}-${pad2(mNum)}-${pad2(d2)}`,
      }
    }
  }
  const twoParts = raw.split(/[–-]/).map((s) => s.trim())
  if (twoParts.length === 2) {
    const yearMatch = raw.match(/(\d{4})/)
    const fallbackYr = yearMatch ? yearMatch[1] : '2026'
    const s1 = /\d{4}/.test(twoParts[0]) ? twoParts[0] : `${twoParts[0]} ${fallbackYr}`
    const s2 = /\d{4}/.test(twoParts[1]) ? twoParts[1] : `${twoParts[1]} ${fallbackYr}`
    return {
      start: parseIndonesianDateToIso(s1, fallbackStart),
      end: parseIndonesianDateToIso(s2, fallbackEnd),
    }
  }
  const single = parseIndonesianDateToIso(raw, fallbackStart)
  return { start: single, end: single }
}

function formatDateRangeFromIsoPair(startIso: string, endIso: string): { dates: string; shortRange: string } {
  const m1 = startIso.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const m2 = (endIso || startIso).match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m1 || !m2) {
    const fallback = formatIsoToIndonesianDate(startIso, 'TBA')
    return { dates: fallback, shortRange: fallback }
  }
  const y1 = Number(m1[1]), mon1 = Number(m1[2]) - 1, d1 = Number(m1[3])
  const y2 = Number(m2[1]), mon2 = Number(m2[2]) - 1, d2 = Number(m2[3])
  if (startIso === endIso || !endIso) {
    return {
      dates: `${d1} ${ID_MONTHS_FULL[mon1]} ${y1}`,
      shortRange: `${d1} ${ID_MONTHS_SHORT[mon1]}`,
    }
  }
  if (y1 === y2 && mon1 === mon2) {
    return {
      dates: `${d1}–${d2} ${ID_MONTHS_FULL[mon1]} ${y1}`,
      shortRange: `${d1}–${d2} ${ID_MONTHS_SHORT[mon1]}`,
    }
  }
  if (y1 === y2) {
    return {
      dates: `${d1} ${ID_MONTHS_SHORT[mon1]} – ${d2} ${ID_MONTHS_SHORT[mon2]} ${y1}`,
      shortRange: `${d1} ${ID_MONTHS_SHORT[mon1]} – ${d2} ${ID_MONTHS_SHORT[mon2]}`,
    }
  }
  return {
    dates: `${d1} ${ID_MONTHS_SHORT[mon1]} ${y1} – ${d2} ${ID_MONTHS_SHORT[mon2]} ${y2}`,
    shortRange: `${d1} ${ID_MONTHS_SHORT[mon1]} – ${d2} ${ID_MONTHS_SHORT[mon2]}`,
  }
}

function parseSessionTimeToDatetimeLocal(str?: string, fallback = '2026-11-14T09:00'): string {
  const raw = String(str || '').trim()
  if (!raw) return fallback
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(raw)) return raw.slice(0, 16)
  const datePart = parseIndonesianDateToIso(raw, fallback.slice(0, 10))
  const timeMatch = raw.match(/(\d{1,2})[:.](\d{2})/)
  const timePart = timeMatch ? `${pad2(Number(timeMatch[1]))}:${timeMatch[2]}` : fallback.slice(11, 16)
  return `${datePart}T${timePart}`
}

function formatDatetimeLocalToSessionTime(dt?: string): string {
  const raw = String(dt || '').trim()
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/)
  if (!m) return raw || '14 Nov • 09:00'
  const monthIdx = Number(m[2]) - 1
  const day = Number(m[3])
  return `${day} ${ID_MONTHS_SHORT[monthIdx] || 'Nov'} • ${m[4]}:${m[5]}`
}

// ─────────────────────────────────────────
// TOAST NOTIFICATION HELPER
// ─────────────────────────────────────────
function showAdminToast(message: string) {
  const existing = document.querySelector('.adm-toast')
  if (existing) existing.remove()

  const toast = document.createElement('div')
  toast.className = 'adm-toast'
  toast.innerHTML = `
    <span style="color:#10b981; font-size:16px;">✓</span>
    <span>${message}</span>
  `
  document.body.appendChild(toast)

  setTimeout(() => {
    toast.style.opacity = '0'
    toast.style.transition = 'opacity 0.3s ease'
    setTimeout(() => toast.remove(), 300)
  }, 3200)
}

// ─────────────────────────────────────────
// RENDER: SIDEBAR & HEADER
// ─────────────────────────────────────────
function renderSidebar(): string {
  const tabs: { id: AdminTab; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: icons.dashboard },
    { id: 'seminars', label: 'Data Seminar', icon: icons.seminars },
    { id: 'submissions', label: 'Manage Submissions', icon: icons.submissions },
    { id: 'reviewers', label: 'Manage Reviewer', icon: icons.reviewers },
    { id: 'monitoring', label: 'Review Monitoring', icon: icons.monitoring },
    { id: 'decisions', label: 'Decision', icon: icons.decisions },
    { id: 'sessions', label: 'Sessions & Publication', icon: icons.sessions },
    { id: 'settings', label: 'Pengaturan', icon: icons.settings },
  ]

  const navLinks = tabs
    .map(
      (t) => `
      <button class="sidebar-item ${state.currentTab === t.id ? 'active' : ''}" data-tab="${t.id}">
        ${t.icon}
        <span>${t.label}</span>
      </button>
    `
    )
    .join('')

  return `
    <aside class="admin-sidebar ${adminMobileMenuOpen ? 'mobile-open' : ''}" id="admin-sidebar">
      <a href="#dashboard" class="sidebar-brand">
        <div class="sidebar-logo-icon">P</div>
        <div class="sidebar-brand-title">PubDesk</div>
      </a>

      <div class="sidebar-nav">
        ${navLinks}
        <button class="sidebar-item" id="btn-sidebar-logout" style="margin-top:8px;">
          ${icons.logout}
          <span>Logout</span>
        </button>
      </div>

      <div class="sidebar-profile">
        <div class="sidebar-profile-avatar">AD</div>
        <div class="sidebar-profile-info">
          <div class="sidebar-profile-name">${adminProfile.name}</div>
          <div class="sidebar-profile-role">Administrator</div>
        </div>
      </div>
    </aside>
  `
}

function renderHeader(): string {
  let title = 'Dashboard Admin'
  let subtitle = 'Ringkasan aktivitas konferensi PubDesk.'

  if (state.currentTab === 'seminars') {
    title = 'Mengelola Data Seminar'
    subtitle = 'Tambah, ubah informasi seminar, ketentuan pendaftaran, dan data peserta terdaftar.'
  } else if (state.currentTab === 'submissions') {
    title = 'Manage Submissions'
    subtitle = 'Kelola makalah masuk, periksa berkas, dan tugaskan reviewer.'
  } else if (state.currentTab === 'reviewers') {
    title = 'Manage Reviewer'
    subtitle = 'Kelola data reviewer, status aktif, dan penugasan makalah.'
  } else if (state.currentTab === 'monitoring') {
    title = 'Review Monitoring'
    subtitle = 'Pantau progres dan tenggat proses review.'
  } else if (state.currentTab === 'decisions') {
    title = 'Decision / Keputusan Makalah'
    subtitle = 'Evaluasi nilai & rekomendasi reviewer untuk menentukan keputusan akhir makalah.'
  } else if (state.currentTab === 'sessions') {
    title = 'Sessions & Publication'
    subtitle = 'Atur jadwal sesi presentasi serta kelola publikasi prosiding.'
  } else if (state.currentTab === 'settings') {
    title = 'Pengaturan & Kelola Akun'
    subtitle = 'Kelola seluruh akun pengguna terdaftar (Author, Reviewer, Admin) serta profil administrator.'
  }

  return `
    <header class="admin-header">
      <div class="header-left-group">
        <button type="button" class="adm-mobile-menu-btn" id="btn-admin-mobile-menu" aria-label="Buka menu admin">
          ${icons.menu}
        </button>
        <div class="header-title-box">
          <h1>${title}</h1>
          <p>${subtitle}</p>
        </div>
      </div>
      <div class="header-actions">
        <button class="header-icon-btn" title="Notifikasi" id="btn-admin-bell">
          ${icons.bell}
          <span style="position:absolute; top:7px; right:8px; width:6px; height:6px; background:#ef4444; border-radius:50%;"></span>
        </button>
        <button class="header-avatar-btn" title="Profil Admin">AD</button>
      </div>
    </header>
  `
}

// ─────────────────────────────────────────
// SCREEN 1: DASHBOARD ADMIN
// ─────────────────────────────────────────
function renderDashboardScreen(): string {
  const totalPeserta = participantsData.filter((p) => p.status !== 'Dibatalkan').length
  const totalSubmission = submissionsData.length
  const activeReviewers = reviewersData.filter((r) => r.status === 'Aktif').length
  const underReviewCount = submissionsData.filter((s) => s.status === 'Under Review').length

  const submittedCount = submissionsData.filter((s) => s.status === 'Submitted').length
  const revisionCount = submissionsData.filter((s) => s.status === 'Revision Required' || s.status === 'Revised').length
  const acceptedOrPubCount = submissionsData.filter((s) => ['Accepted', 'Camera Ready', 'Published'].includes(s.status)).length

  const circumference = 238.76
  const ratio = totalSubmission > 0 ? acceptedOrPubCount / totalSubmission : 0
  const dashOffset = (circumference * (1 - ratio)).toFixed(2)

  const activitiesHtml = activitiesData
    .slice(0, 5)
    .map(
      (a) => `
      <div class="activity-item">
        <div class="activity-left">
          <span class="activity-dot ${a.isGreen ? 'green' : 'slate'}"></span>
          <span>${a.text}</span>
        </div>
        <div class="activity-time">${a.time}</div>
      </div>
    `
    )
    .join('')

  return `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-icon-wrap">${icons.user}</div>
        <div class="kpi-value">${totalPeserta}</div>
        <div class="kpi-label">Total Peserta</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon-wrap">${icons.fileDoc}</div>
        <div class="kpi-value">${totalSubmission}</div>
        <div class="kpi-label">Total Submission</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon-wrap">${icons.reviewers}</div>
        <div class="kpi-value">${activeReviewers}</div>
        <div class="kpi-label">Reviewer Aktif</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon-wrap">${icons.clock}</div>
        <div class="kpi-value">${underReviewCount}</div>
        <div class="kpi-label">Dalam Review</div>
      </div>
    </div>

    <div class="dashboard-lower-grid">
      <div class="dash-panel">
        <div class="dash-panel-title">Status paper (${totalSubmission} total)</div>
        <div class="chart-content-box">
          <div class="chart-donut-wrapper">
            <svg viewBox="0 0 100 100" width="140" height="140">
              <circle cx="50" cy="50" r="38" fill="none" stroke="#e2e8f0" stroke-width="14" />
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#335263"
                stroke-width="14"
                stroke-dasharray="${circumference}"
                stroke-dashoffset="${dashOffset}"
                transform="rotate(-90 50 50)"
              />
            </svg>
          </div>

          <div class="chart-breakdown-list">
            <div class="breakdown-row">
              <span class="breakdown-label">Submitted</span>
              <span class="breakdown-val">${submittedCount}</span>
            </div>
            <div class="breakdown-row">
              <span class="breakdown-label">Under Review</span>
              <span class="breakdown-val">${underReviewCount}</span>
            </div>
            <div class="breakdown-row">
              <span class="breakdown-label">Revision / Revised</span>
              <span class="breakdown-val">${revisionCount}</span>
            </div>
            <div class="breakdown-row">
              <span class="breakdown-label">Accepted / Published</span>
              <span class="breakdown-val">${acceptedOrPubCount}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="dash-panel">
        <div class="dash-panel-title">Aktivitas terbaru</div>
        <div class="activity-list">
          ${activitiesHtml}
        </div>
      </div>
    </div>
  `
}

// ─────────────────────────────────────────
// SCREEN 2: DATA SEMINAR & PESERTA
// ─────────────────────────────────────────
function renderSeminarsScreen(): string {
  let content = ''

  if (state.seminarsSubTab === 'daftar') {
    const rows = seminarsData
      .map(
        (sem) => `
      <tr>
        <td class="table-id-cell">
          <div style="display:flex; align-items:center; gap:10px;">
            ${
              sem.imageUrl
                ? `<img src="${resolveApiUrl(sem.imageUrl)}" alt="${sem.shortName}" style="width:44px; height:30px; object-fit:cover; border-radius:6px; border:1px solid #e2e8f0; flex-shrink:0;" />`
                : `<div style="width:44px; height:30px; border-radius:6px; background:#f1f5f9; border:1px dashed #cbd5e1; display:flex; align-items:center; justify-content:center; color:#94a3b8; font-size:10px; flex-shrink:0;">No Img</div>`
            }
            <span>${sem.shortName}</span>
          </div>
        </td>
        <td class="table-title-cell">
          ${sem.title}
          <div style="font-size:12px; color:#64748b; font-weight:400;">${sem.location} • ${sem.dates}</div>
        </td>
        <td>${sem.deadline}</td>
        <td>
          <span class="status-pill ${sem.registrationOpen ? 'aktif' : 'rejected'}">
            ${sem.registrationOpen ? 'Dibuka' : 'Ditutup'}
          </span>
        </td>
        <td>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="btn-action-edit btn-sem-toggle" data-id="${sem.id}">${sem.registrationOpen ? 'Tutup' : 'Buka'}</button>
            <button class="btn-action-edit btn-sem-edit" data-id="${sem.id}">${icons.edit} <span>Edit</span></button>
            <button class="btn-action-delete btn-sem-delete" data-id="${sem.id}">${icons.trash} <span>Hapus</span></button>
          </div>
        </td>
      </tr>`
      )
      .join('')

    content = `
      <div class="table-card">
        <table class="adm-table">
          <thead>
            <tr>
              <th>KODE</th>
              <th>NAMA SEMINAR &amp; LOKASI</th>
              <th>DEADLINE</th>
              <th>PENDAFTARAN</th>
              <th>AKSI</th>
            </tr>
          </thead>
          <tbody>
            ${rows || `<tr><td colspan="5" style="text-align:center; padding:32px; color:#94a3b8;">Belum ada data seminar.</td></tr>`}
          </tbody>
        </table>
      </div>
    `
  } else if (state.seminarsSubTab === 'peserta') {
    const pesertaCategories = Array.from(
      new Set(['Mahasiswa', 'Akademisi', 'Profesional', 'Pendengar', ...participantsData.map((p) => p.category).filter(Boolean)])
    )
    const filtered = participantsData.filter((p) => {
      if (state.pesertaSeminarFilter !== 'all' && p.seminarId !== state.pesertaSeminarFilter) return false
      if (state.pesertaCategoryFilter !== 'all' && p.category !== state.pesertaCategoryFilter) return false
      if (state.pesertaStatusFilter !== 'all' && p.status !== state.pesertaStatusFilter) return false
      return true
    })
    const rows = filtered
      .map(
        (p) => `
      <tr>
        <td class="table-id-cell">
          <div>${p.id}</div>
          ${p.transaction?.invoiceNumber ? `<div style="font-size:11px; color:#64748b; font-weight:500;">${p.transaction.invoiceNumber}</div>` : ''}
        </td>
        <td class="table-title-cell">
          ${p.name}
          <div style="font-size:12px; color:#64748b; font-weight:400;">${p.email}</div>
        </td>
        <td>${p.institution}</td>
        <td>${p.seminarName}</td>
        <td>${p.category}</td>
        <td>
          <select class="filter-select sel-peserta-status" data-id="${p.id}" style="height:32px; min-width:155px; font-size:12px; padding:4px 8px;">
            <option value="Menunggu Pembayaran" ${p.status === 'Menunggu Pembayaran' ? 'selected' : ''}>Menunggu Pembayaran</option>
            <option value="Menunggu Verifikasi" ${p.status === 'Menunggu Verifikasi' ? 'selected' : ''}>Menunggu Verifikasi</option>
            <option value="Terdaftar" ${p.status === 'Terdaftar' ? 'selected' : ''}>Terdaftar</option>
            <option value="Dibatalkan" ${p.status === 'Dibatalkan' ? 'selected' : ''}>Dibatalkan</option>
          </select>
        </td>
        <td>
          <div style="display:flex; flex-direction:column; gap:5px; align-items:flex-start;">
            ${
              p.status === 'Terdaftar'
                ? `<div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                    <button type="button" class="btn-action-edit btn-peserta-checkin" data-id="${p.id}" style="${
                      p.checkedIn ? 'background:#dcfce7; color:#15803d; border-color:#86efac;' : ''
                    }">
                      ${p.checkedIn ? 'Hadir ✓' : 'Check-In'}
                    </button>
                    ${
                      p.attendanceProofUrl
                        ? `<button type="button" class="btn-action-edit btn-peserta-attendance" data-id="${p.id}" style="background:#eff6ff; color:#1d4ed8; border-color:#bfdbfe;">
                            Lihat SS Hadir
                          </button>`
                        : ''
                    }
                  </div>`
                : `<span style="font-size:12px; color:#94a3b8;">-</span>`
            }
            ${
              p.status === 'Terdaftar' && p.attendanceProofUrl && !p.checkedIn
                ? `<span style="font-size:11px; color:#0284c7; font-weight:600;">SS terkirim (${p.attendanceSubmittedAt || 'Baru'})</span>`
                : p.status === 'Terdaftar' && !p.attendanceProofUrl && !p.checkedIn
                  ? `<span style="font-size:11px; color:#94a3b8;">Belum kirim SS hadir</span>`
                  : ''
            }
            ${p.checkedIn && p.checkedInAt ? `<span style="font-size:11px; color:#64748b;">Check-in: ${p.checkedInAt}</span>` : ''}
          </div>
        </td>
        <td>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${
              p.status === 'Terdaftar' && p.checkedIn
                ? `<button type="button" class="btn-action-edit btn-peserta-cert" data-id="${p.id}">Sertifikat</button>`
                : ''
            }
            <button class="btn-action-delete btn-peserta-delete" data-id="${p.id}">${icons.trash} <span>Hapus</span></button>
          </div>
        </td>
      </tr>`
      )
      .join('')

    content = `
      <div class="controls-bar" style="margin-bottom:14px;">
        <div class="controls-left" style="display:flex; gap:10px; flex-wrap:wrap;">
          <select class="filter-select" id="select-peserta-seminar">
            <option value="all" ${state.pesertaSeminarFilter === 'all' ? 'selected' : ''}>Semua Seminar</option>
            ${seminarsData.map((s) => `<option value="${s.id}" ${state.pesertaSeminarFilter === s.id ? 'selected' : ''}>${s.shortName}</option>`).join('')}
          </select>
          <select class="filter-select" id="select-peserta-category">
            <option value="all" ${state.pesertaCategoryFilter === 'all' ? 'selected' : ''}>Semua Kategori</option>
            ${pesertaCategories.map((c) => `<option value="${c}" ${state.pesertaCategoryFilter === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
          <select class="filter-select" id="select-peserta-status">
            <option value="all" ${state.pesertaStatusFilter === 'all' ? 'selected' : ''}>Semua Status Pendaftaran</option>
            <option value="Menunggu Pembayaran" ${state.pesertaStatusFilter === 'Menunggu Pembayaran' ? 'selected' : ''}>Menunggu Pembayaran</option>
            <option value="Menunggu Verifikasi" ${state.pesertaStatusFilter === 'Menunggu Verifikasi' ? 'selected' : ''}>Menunggu Verifikasi</option>
            <option value="Terdaftar" ${state.pesertaStatusFilter === 'Terdaftar' ? 'selected' : ''}>Terdaftar</option>
            <option value="Dibatalkan" ${state.pesertaStatusFilter === 'Dibatalkan' ? 'selected' : ''}>Dibatalkan</option>
          </select>
        </div>
      </div>
      <div class="table-card">
        <table class="adm-table">
          <thead>
            <tr>
              <th>ID &amp; INVOICE</th>
              <th>PESERTA</th>
              <th>INSTITUSI</th>
              <th>SEMINAR</th>
              <th>KATEGORI</th>
              <th>STATUS</th>
              <th>KEHADIRAN</th>
              <th>AKSI</th>
            </tr>
          </thead>
          <tbody>
            ${rows || `<tr><td colspan="8" style="text-align:center; padding:32px; color:#94a3b8;">Belum ada peserta terdaftar.</td></tr>`}
          </tbody>
        </table>
      </div>
    `
  } else {
    const filteredTrx = transactionsData.filter((t) => {
      if (state.trxSeminarFilter !== 'all' && t.conferenceId !== state.trxSeminarFilter) return false
      if (state.trxStatusFilter !== 'all' && t.status !== state.trxStatusFilter) return false
      return true
    })

    const getTrxPillClass = (s: TransactionItem['status']) => {
      if (s === 'Lunas') return 'accepted'
      if (s === 'Menunggu Verifikasi') return 'submitted'
      if (s === 'Ditolak') return 'rejected'
      return 'revision-required'
    }

    const trxRows = filteredTrx
      .map(
        (t) => `
      <tr>
        <td class="table-id-cell">
          <div>${t.invoiceNumber}</div>
          <div style="font-size:11px; color:#64748b; font-weight:500;">${t.id} • ${t.registrationId}</div>
        </td>
        <td class="table-title-cell">
          ${t.userName}
          <div style="font-size:12px; color:#64748b; font-weight:400;">${t.userEmail}</div>
        </td>
        <td>${t.conferenceShortName}</td>
        <td style="font-weight:700; color:#0f172a;">${t.amount}</td>
        <td>
          <div style="font-size:12.5px; color:#1e293b;">${t.paymentMethod}</div>
          <div style="font-size:11.5px; color:#64748b;">${t.senderName ? `Pengirim: ${t.senderName}` : 'Belum transfer'}</div>
        </td>
        <td>
          <span class="status-pill ${getTrxPillClass(t.status)}">${t.status}</span>
          ${t.verifiedAt ? `<div style="font-size:11px; color:#64748b; margin-top:3px;">${t.verifiedAt}</div>` : ''}
        </td>
        <td>
          <button type="button" class="btn-action-edit btn-trx-inspect" data-id="${t.id}">
            ${t.status === 'Menunggu Verifikasi' ? 'Verifikasi Bukti' : 'Detail / Bukti'}
          </button>
        </td>
      </tr>`
      )
      .join('')

    content = `
      <div class="controls-bar" style="margin-bottom:14px;">
        <div class="controls-left" style="display:flex; gap:10px; flex-wrap:wrap;">
          <select class="filter-select" id="select-trx-seminar">
            <option value="all" ${state.trxSeminarFilter === 'all' ? 'selected' : ''}>Semua Seminar</option>
            ${seminarsData.map((s) => `<option value="${s.id}" ${state.trxSeminarFilter === s.id ? 'selected' : ''}>${s.shortName}</option>`).join('')}
          </select>
          <select class="filter-select" id="select-trx-status">
            <option value="all" ${state.trxStatusFilter === 'all' ? 'selected' : ''}>Semua Status Pembayaran</option>
            <option value="Menunggu Verifikasi" ${state.trxStatusFilter === 'Menunggu Verifikasi' ? 'selected' : ''}>Menunggu Verifikasi</option>
            <option value="Menunggu Pembayaran" ${state.trxStatusFilter === 'Menunggu Pembayaran' ? 'selected' : ''}>Menunggu Pembayaran</option>
            <option value="Lunas" ${state.trxStatusFilter === 'Lunas' ? 'selected' : ''}>Lunas</option>
            <option value="Ditolak" ${state.trxStatusFilter === 'Ditolak' ? 'selected' : ''}>Ditolak</option>
          </select>
        </div>
      </div>
      <div class="table-card">
        <table class="adm-table">
          <thead>
            <tr>
              <th>INVOICE</th>
              <th>PESERTA</th>
              <th>SEMINAR</th>
              <th>NOMINAL</th>
              <th>METODE &amp; PENGIRIM</th>
              <th>STATUS</th>
              <th>AKSI</th>
            </tr>
          </thead>
          <tbody>
            ${trxRows || `<tr><td colspan="7" style="text-align:center; padding:32px; color:#94a3b8;">Belum ada transaksi pembayaran seminar.</td></tr>`}
          </tbody>
        </table>
      </div>
    `
  }

  const pendingTrxCount = transactionsData.filter((t) => t.status === 'Menunggu Verifikasi').length

  return `
    <div class="sessions-tabs-bar">
      <div class="sessions-tabs-left">
        <button class="sessions-tab-item ${state.seminarsSubTab === 'daftar' ? 'active' : ''}" data-sem-tab="daftar">Daftar Seminar</button>
        <button class="sessions-tab-item ${state.seminarsSubTab === 'peserta' ? 'active' : ''}" data-sem-tab="peserta">Peserta Terdaftar (${participantsData.length})</button>
        <button class="sessions-tab-item ${state.seminarsSubTab === 'transaksi' ? 'active' : ''}" data-sem-tab="transaksi">
          Transaksi &amp; Pembayaran (${transactionsData.length})${pendingTrxCount > 0 ? ` <span class="badge-pill badge-revision" style="margin-left:6px; font-size:11px; padding:2px 7px; background:#fef3c7; color:#b45309; border-radius:999px;">${pendingTrxCount} baru</span>` : ''}
        </button>
      </div>
      ${state.seminarsSubTab === 'daftar' ? `<button class="btn-dark" id="btn-add-seminar" style="height:38px; padding:0 18px;">Tambah Seminar</button>` : ''}
    </div>
    ${content}
  `
}

// ─────────────────────────────────────────
// SCREEN 3: MANAGE SUBMISSIONS
// ─────────────────────────────────────────
function renderSubmissionsScreen(): string {
  const filtered = submissionsData.filter((sub) => {
    const q = state.submissionsSearch.toLowerCase()
    const matchesSearch =
      sub.id.toLowerCase().includes(q) ||
      sub.title.toLowerCase().includes(q) ||
      sub.author.toLowerCase().includes(q)

    const matchesStatus =
      state.submissionsStatusFilter === 'all' ||
      sub.status.toLowerCase() === state.submissionsStatusFilter.toLowerCase()

    return matchesSearch && matchesStatus
  })

  const rowsHtml = filtered
    .map((sub) => {
      const badgeClass = getStatusPillClass(sub.status)
      const assignedRevs = monitoringData.filter((m) => m.paperId === sub.id).map((m) => m.reviewer)

      return `
      <tr>
        <td class="table-id-cell">${sub.id}</td>
        <td class="table-title-cell">
          ${sub.title}
          <div style="font-size:11.5px; color:#64748b; font-weight:400; margin-top:2px;">
            Reviewer: ${assignedRevs.length ? assignedRevs.join(', ') : 'Belum ditugaskan'}
          </div>
        </td>
        <td>
          ${sub.author}
          <div style="font-size:11.5px; color:#64748b;">${sub.affiliation}</div>
        </td>
        <td>
          <span class="status-pill ${badgeClass}">${sub.status}</span>
        </td>
        <td>${sub.date}</td>
        <td>
          <div style="display: flex; align-items: center; gap: 6px; flex-wrap:wrap;">
            <button class="btn-action-edit btn-sub-detail" data-id="${sub.id}" title="Detail & Tugaskan Reviewer">
              Detail / Tugaskan
            </button>
            <button class="btn-action-edit btn-sub-edit" data-id="${sub.id}" title="Edit paper">
              ${icons.edit} <span>Edit</span>
            </button>
            <button class="btn-action-delete btn-sub-delete" data-id="${sub.id}" title="Hapus paper">
              ${icons.trash} <span>Hapus</span>
            </button>
          </div>
        </td>
      </tr>
    `
    })
    .join('')

  return `
    <div class="controls-bar">
      <div class="controls-left">
        <div class="search-input-wrap">
          <input type="text" class="search-input" id="input-submissions-search" placeholder="Cari judul atau ID paper" value="${state.submissionsSearch}" />
        </div>
        <select class="filter-select" id="select-submissions-status">
          <option value="all" ${state.submissionsStatusFilter === 'all' ? 'selected' : ''}>Semua status</option>
          <option value="Submitted" ${state.submissionsStatusFilter === 'Submitted' ? 'selected' : ''}>Submitted</option>
          <option value="Under Review" ${state.submissionsStatusFilter === 'Under Review' ? 'selected' : ''}>Under Review</option>
          <option value="Revision Required" ${state.submissionsStatusFilter === 'Revision Required' ? 'selected' : ''}>Revision Required</option>
          <option value="Revised" ${state.submissionsStatusFilter === 'Revised' ? 'selected' : ''}>Revised</option>
          <option value="Accepted" ${state.submissionsStatusFilter === 'Accepted' ? 'selected' : ''}>Accepted</option>
          <option value="Camera Ready" ${state.submissionsStatusFilter === 'Camera Ready' ? 'selected' : ''}>Camera Ready</option>
          <option value="Published" ${state.submissionsStatusFilter === 'Published' ? 'selected' : ''}>Published</option>
          <option value="Rejected" ${state.submissionsStatusFilter === 'Rejected' ? 'selected' : ''}>Rejected</option>
        </select>
      </div>

      <button class="btn-outline" id="btn-export-submissions">Ekspor data</button>
    </div>

    <div class="table-card">
      <table class="adm-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>JUDUL</th>
            <th>AUTHOR</th>
            <th>STATUS</th>
            <th>TANGGAL</th>
            <th>AKSI</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml || `<tr><td colspan="6" style="text-align:center; padding:32px; color:#94a3b8;">Tidak ada data paper yang sesuai.</td></tr>`}
        </tbody>
      </table>
    </div>
  `
}

// ─────────────────────────────────────────
// SCREEN 4: MANAGE REVIEWER
// ─────────────────────────────────────────
function renderReviewersScreen(): string {
  const filtered = reviewersData.filter((rev) => {
    const q = state.reviewerSearch.toLowerCase()
    return (
      rev.name.toLowerCase().includes(q) ||
      rev.email.toLowerCase().includes(q) ||
      rev.institution.toLowerCase().includes(q) ||
      rev.expertise.toLowerCase().includes(q) ||
      rev.id.toLowerCase().includes(q)
    )
  })

  const rowsHtml = filtered
    .map((rev) => {
      const badgeClass = rev.status === 'Aktif' ? 'aktif' : 'nonaktif'
      return `
      <tr>
        <td class="table-id-cell">${rev.id}</td>
        <td class="table-title-cell">
          ${rev.name}
          <div style="font-size:11.5px; color:#64748b; font-weight:400;">${rev.email}</div>
        </td>
        <td>${rev.institution}</td>
        <td>${rev.expertise}</td>
        <td>${rev.paperCount}</td>
        <td>
          <span class="status-pill ${badgeClass}">${rev.status}</span>
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 6px; flex-wrap:wrap;">
            <button class="btn-action-edit btn-rev-assign" data-id="${rev.id}" title="Tugaskan makalah">Tugaskan</button>
            <button class="btn-action-edit btn-rev-toggle" data-id="${rev.id}">${rev.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}</button>
            <button class="btn-action-edit btn-rev-edit" data-id="${rev.id}" title="Edit reviewer">
              ${icons.edit} <span>Edit</span>
            </button>
            <button class="btn-action-delete btn-rev-delete" data-id="${rev.id}" title="Hapus reviewer">
              ${icons.trash} <span>Hapus</span>
            </button>
          </div>
        </td>
      </tr>
    `
    })
    .join('')

  return `
    <div class="controls-bar">
      <div class="controls-left">
        <div class="search-input-wrap" style="max-width: 600px;">
          <input type="text" class="search-input" id="input-reviewer-search" placeholder="Cari reviewer (nama, email, institusi, keahlian)" value="${state.reviewerSearch}" />
        </div>
      </div>

      <button class="btn-dark" id="btn-add-reviewer">Tambah reviewer</button>
    </div>

    <div class="table-card">
      <table class="adm-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>NAMA REVIEWER</th>
            <th>INSTITUSI</th>
            <th>BIDANG KEAHLIAN</th>
            <th>PAPER</th>
            <th>STATUS</th>
            <th>AKSI</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml || `<tr><td colspan="7" style="text-align:center; padding:32px; color:#94a3b8;">Tidak ada reviewer ditemukan.</td></tr>`}
        </tbody>
      </table>
    </div>
  `
}

// ─────────────────────────────────────────
// SCREEN 5: REVIEW MONITORING
// ─────────────────────────────────────────
function renderMonitoringScreen(): string {
  const filtered = monitoringData.filter((item) => {
    const matchesRev =
      state.monitoringReviewerFilter === 'all' ||
      item.reviewer.toLowerCase().includes(state.monitoringReviewerFilter.toLowerCase())

    const matchesStatus =
      state.monitoringStatusFilter === 'all' ||
      item.status.toLowerCase() === state.monitoringStatusFilter.toLowerCase()

    return matchesRev && matchesStatus
  })

  const rowsHtml = filtered
    .map((item) => {
      let badgeClass = 'dalam-proses'
      if (item.status === 'Selesai') badgeClass = 'selesai'
      else if (item.status === 'Terlambat') badgeClass = 'terlambat'

      const respHtml =
        item.responseStatus === 'declined'
          ? `<div style="margin-top:4px; font-size:11.5px; color:#b91c1c; font-weight:600;">Ditolak Reviewer: ${item.declineReason || 'COI'}</div>`
          : item.responseStatus === 'pending'
            ? `<div style="margin-top:4px; font-size:11.5px; color:#b45309;">Menunggu konfirmasi kesediaan</div>`
            : `<div style="margin-top:4px; font-size:11.5px; color:#15803d;">Tugas diterima</div>`

      return `
      <tr>
        <td class="table-id-cell">${item.paperId}</td>
        <td class="table-title-cell">
          ${item.reviewer}
          ${respHtml}
        </td>
        <td>${item.assignedDate}</td>
        <td>${item.deadline}</td>
        <td>
          <span class="status-pill ${badgeClass}">${item.status}</span>
        </td>
        <td>
          ${
            item.status !== 'Selesai'
              ? `<button type="button" class="btn-action-edit btn-row-remind" data-paper-id="${item.paperId}" data-reviewer="${item.reviewer}">
                  Ingatkan
                </button>`
              : `<span style="font-size:12px; color:#94a3b8;">Sudah selesai</span>`
          }
        </td>
      </tr>
    `
    })
    .join('')

  return `
    <div class="controls-bar">
      <div class="controls-left">
        <select class="filter-select" id="select-monitoring-reviewer">
          <option value="all" ${state.monitoringReviewerFilter === 'all' ? 'selected' : ''}>Semua reviewer</option>
          ${reviewersData.map((r) => `<option value="${r.name}" ${state.monitoringReviewerFilter === r.name ? 'selected' : ''}>${r.name}</option>`).join('')}
        </select>

        <select class="filter-select" id="select-monitoring-status">
          <option value="all" ${state.monitoringStatusFilter === 'all' ? 'selected' : ''}>Semua status</option>
          <option value="Selesai" ${state.monitoringStatusFilter === 'Selesai' ? 'selected' : ''}>Selesai</option>
          <option value="Dalam proses" ${state.monitoringStatusFilter === 'Dalam proses' ? 'selected' : ''}>Dalam proses</option>
          <option value="Terlambat" ${state.monitoringStatusFilter === 'Terlambat' ? 'selected' : ''}>Terlambat</option>
        </select>
      </div>

      <button class="btn-outline" id="btn-send-reminder">Kirim pengingat</button>
    </div>

    <div class="table-card">
      <table class="adm-table">
        <thead>
          <tr>
            <th>PAPER</th>
            <th>REVIEWER</th>
            <th>DITUGASKAN</th>
            <th>DEADLINE</th>
            <th>STATUS</th>
            <th>AKSI</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml || `<tr><td colspan="6" style="text-align:center; padding:32px; color:#94a3b8;">Tidak ada data monitoring review yang sesuai.</td></tr>`}
        </tbody>
      </table>
    </div>
  `
}

// ─────────────────────────────────────────
// SCREEN 6: DECISION (PENGAMBILAN KEPUTUSAN)
// ─────────────────────────────────────────
function renderDecisionsScreen(): string {
  const readyCount = submissionsData.filter((sub) => {
    const prog = getReviewProgress(sub.id)
    return prog.isReady && (sub.status === 'Under Review' || sub.status === 'Revised')
  }).length
  const revisionCount = submissionsData.filter((s) => s.status === 'Revision Required').length
  const acceptedCount = submissionsData.filter((s) => ['Accepted', 'Camera Ready', 'Published'].includes(s.status)).length
  const rejectedCount = submissionsData.filter((s) => s.status === 'Rejected').length

  const filtered = submissionsData.filter((sub) => {
    const q = state.decisionSearch.toLowerCase()
    const matchSearch =
      sub.id.toLowerCase().includes(q) ||
      sub.title.toLowerCase().includes(q) ||
      sub.author.toLowerCase().includes(q)
    const matchStatus = state.decisionFilter === 'all' || sub.status === state.decisionFilter
    const matchConf = state.decisionConferenceFilter === 'all' || sub.conference === state.decisionConferenceFilter
    return matchSearch && matchStatus && matchConf
  })

  const rowsHtml = filtered
    .map((sub) => {
      const revs = monitoringData.filter((m) => m.paperId === sub.id && m.recommendation)
      const recs = revs.length ? revs.map((r) => r.recommendation).join(', ') : 'Belum ada rekomendasi'
      const avg = getPaperAvgScore(sub.id)
      const prog = getReviewProgress(sub.id)
      const badgeClass = getStatusPillClass(sub.status)
      const canIssueLoA = ['Accepted', 'Camera Ready', 'Published'].includes(sub.status)

      const progPillStyle =
        prog.total === 0
          ? 'background:#f1f5f9; color:#64748b;'
          : prog.isReady
          ? 'background:#e6f9ed; color:#15803d;'
          : 'background:#fef3c7; color:#b45309;'

      return `
      <tr>
        <td class="table-id-cell">${sub.id}</td>
        <td class="table-title-cell">
          ${sub.title}
          <div style="font-size:11.5px; color:#64748b; font-weight:400;">${sub.author} • ${sub.conference}</div>
        </td>
        <td>
          <span style="display:inline-block; font-size:11.5px; font-weight:600; padding:3px 10px; border-radius:999px; ${progPillStyle}">
            ${prog.label}
          </span>
        </td>
        <td>
          <div><strong>${avg}</strong></div>
          <div style="font-size:12px; color:#475569;">${recs}</div>
        </td>
        <td>
          <span class="status-pill ${badgeClass}">${sub.status}</span>
          ${sub.status === 'Revision Required' && sub.revisionDeadline ? `<div style="font-size:11px; color:#b45309; margin-top:3px;">Batas: ${sub.revisionDeadline}</div>` : ''}
        </td>
        <td>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="btn-dark btn-open-decision" data-id="${sub.id}" style="height:32px; padding:0 12px; font-size:12.5px;">
              Putuskan
            </button>
            ${
              canIssueLoA
                ? `<button class="btn-action-edit btn-open-loa" data-id="${sub.id}" style="height:32px;">LoA</button>`
                : ''
            }
          </div>
        </td>
      </tr>`
    })
    .join('')

  return `
    <div class="kpi-grid" style="margin-bottom:20px;">
      <div class="kpi-card">
        <div class="kpi-icon-wrap">${icons.clock}</div>
        <div class="kpi-value">${readyCount}</div>
        <div class="kpi-label">Siap Diputuskan</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon-wrap">${icons.fileDoc}</div>
        <div class="kpi-value">${revisionCount}</div>
        <div class="kpi-label">Menunggu Revisi</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon-wrap">${icons.decisions}</div>
        <div class="kpi-value">${acceptedCount}</div>
        <div class="kpi-label">Accepted / Siap Terbit</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon-wrap">${icons.monitoring}</div>
        <div class="kpi-value">${rejectedCount}</div>
        <div class="kpi-label">Rejected</div>
      </div>
    </div>

    <div class="controls-bar">
      <div class="controls-left" style="flex-wrap:wrap; gap:10px;">
        <div class="search-input-wrap">
          <input type="text" class="search-input" id="input-decision-search" placeholder="Cari judul, ID paper, atau author" value="${state.decisionSearch}" />
        </div>
        <select class="filter-select" id="select-decision-conf">
          <option value="all" ${state.decisionConferenceFilter === 'all' ? 'selected' : ''}>Semua seminar</option>
          ${seminarsData.map((s) => `<option value="${s.shortName}" ${state.decisionConferenceFilter === s.shortName ? 'selected' : ''}>${s.shortName}</option>`).join('')}
        </select>
        <select class="filter-select" id="select-decision-filter">
          <option value="all" ${state.decisionFilter === 'all' ? 'selected' : ''}>Semua status</option>
          <option value="Submitted" ${state.decisionFilter === 'Submitted' ? 'selected' : ''}>Submitted</option>
          <option value="Under Review" ${state.decisionFilter === 'Under Review' ? 'selected' : ''}>Under Review</option>
          <option value="Revision Required" ${state.decisionFilter === 'Revision Required' ? 'selected' : ''}>Revision Required</option>
          <option value="Revised" ${state.decisionFilter === 'Revised' ? 'selected' : ''}>Revised</option>
          <option value="Accepted" ${state.decisionFilter === 'Accepted' ? 'selected' : ''}>Accepted</option>
          <option value="Camera Ready" ${state.decisionFilter === 'Camera Ready' ? 'selected' : ''}>Camera Ready</option>
          <option value="Published" ${state.decisionFilter === 'Published' ? 'selected' : ''}>Published</option>
          <option value="Rejected" ${state.decisionFilter === 'Rejected' ? 'selected' : ''}>Rejected</option>
        </select>
      </div>
    </div>

    <div class="table-card">
      <table class="adm-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>MAKALAH &amp; AUTHOR</th>
            <th>KESIAPAN REVIEW</th>
            <th>NILAI &amp; REKOMENDASI</th>
            <th>STATUS</th>
            <th>AKSI</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml || `<tr><td colspan="6" style="text-align:center; padding:32px; color:#94a3b8;">Tidak ada makalah sesuai filter.</td></tr>`}
        </tbody>
      </table>
    </div>
  `
}

// ─────────────────────────────────────────
// SCREEN 7: SESSIONS & PUBLICATION
// ─────────────────────────────────────────
function renderSessionsScreen(): string {
  let subContent = ''

  if (state.sessionsSubTab === 'sessions') {
    const rowsHtml = sessionsData
      .map((ses) => {
        const assignedPapers = ses.paperIds
          .map((pid) => submissionsData.find((sub) => sub.id === pid))
          .filter((sub): sub is SubmissionItem => Boolean(sub))
        const papersHtml =
          assignedPapers.length > 0
            ? `<div style="display:flex; flex-direction:column; gap:4px; margin-top:4px;">
                ${assignedPapers
                  .map(
                    (p) =>
                      `<div style="font-size:12px; color:#334155; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:3px 8px;"><strong>${p.id}</strong> — ${p.title}</div>`
                  )
                  .join('')}
              </div>`
            : `<div style="font-size:12px; color:#94a3b8; margin-top:2px;">Belum ada makalah dijadwalkan</div>`

        return `
      <tr>
        <td class="table-id-cell">${ses.id}</td>
        <td class="table-title-cell">
          ${ses.name}
          <div style="font-size:11.5px; color:#64748b; font-weight:400;">${ses.conference}</div>
        </td>
        <td>
          <div style="font-weight:500; color:#0f172a;">${ses.time}</div>
          <div style="font-size:12px; color:#64748b;">${ses.location}</div>
        </td>
        <td>${ses.chair || '<span style="color:#94a3b8;">Belum ditentukan</span>'}</td>
        <td>
          <span style="font-size:12px; font-weight:600; color:#0284c7;">${assignedPapers.length} makalah</span>
          ${papersHtml}
        </td>
        <td>
          <div style="display:flex; gap:6px;">
            <button class="btn-action-edit btn-ses-edit" data-id="${ses.id}">${icons.edit} <span>Edit</span></button>
            <button class="btn-action-delete btn-ses-delete" data-id="${ses.id}">${icons.trash} <span>Hapus</span></button>
          </div>
        </td>
      </tr>
    `
      })
      .join('')

    const totalAccepted = submissionsData.filter((s) => ['Accepted', 'Camera Ready', 'Published'].includes(s.status)).length
    const readyCount = submissionsData.filter((s) => ['Camera Ready', 'Published'].includes(s.status)).length
    const pct = totalAccepted > 0 ? Math.round((readyCount / totalAccepted) * 100) : 0

    subContent = `
      <div style="font-size:13px; color:#64748b; margin-bottom:14px;">
        Atur slot jadwal presentasi, ruangan, moderator/chair, dan penempatan makalah (Accepted / Camera Ready / Published) yang tampil ke portal Pengunjung &amp; Peserta.
      </div>
      <div class="table-card" style="margin-bottom: 20px;">
        <table class="adm-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>NAMA SESI &amp; SEMINAR</th>
              <th>WAKTU &amp; LOKASI</th>
              <th>MODERATOR / CHAIR</th>
              <th>MAKALAH TERJADWAL</th>
              <th>AKSI</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || `<tr><td colspan="6" style="text-align:center; padding:32px; color:#94a3b8;">Tidak ada sesi presentasi.</td></tr>`}
          </tbody>
        </table>
      </div>

      <div class="table-card" style="padding: 22px 26px; display: flex; align-items: center; justify-content: space-between;">
        <div>
          <h4 style="font-size: 15px; font-weight: 700; color: #1e293b; margin: 0 0 5px 0;">Status proceedings</h4>
          <p style="font-size: 13px; color: #64748b; margin: 0;">${readyCount} dari ${totalAccepted} final paper siap / telah dipublikasikan.</p>
        </div>
        <div>
          <span style="background: #e6f9ed; color: #15803d; font-size: 12.5px; font-weight: 600; padding: 5px 14px; border-radius: 999px;">${pct}% siap</span>
        </div>
      </div>
    `
  } else if (state.sessionsSubTab === 'proceedings') {
    const pubPool = submissionsData.filter((s) => ['Accepted', 'Camera Ready', 'Published'].includes(s.status))
    const pubRows = pubPool
      .map((sub) => {
        const badgeClass = getStatusPillClass(sub.status)
        const payInfo = getPresenterPaymentInfo(sub)
        const isChecked = state.selectedPublishIds.includes(sub.id)
        const canSelect = sub.status === 'Camera Ready' && payInfo.paid
        return `
        <tr>
          <td style="width:40px;">
            <input type="checkbox" class="chk-pub-paper" data-id="${sub.id}" ${isChecked ? 'checked' : ''} ${canSelect ? '' : 'disabled'} title="${!payInfo.paid ? 'Presenter belum melunasi pembayaran seminar' : ''}" />
          </td>
          <td class="table-id-cell">${sub.id}</td>
          <td class="table-title-cell">
            ${sub.title}
            <div style="font-size:11.5px; color:#64748b; font-weight:400;">${sub.author} • ${sub.affiliation}</div>
            <div style="margin-top:4px;">
              <span style="display:inline-block; font-size:11px; font-weight:600; padding:2px 8px; border-radius:999px; background:${payInfo.paid ? '#dcfce7' : '#fef3c7'}; color:${payInfo.paid ? '#15803d' : '#b45309'};">
                ${payInfo.paid ? '✓ ' : '⚠ '}${payInfo.label}
              </span>
            </div>
          </td>
          <td>${sub.finalFile || '<span style="color:#94a3b8;">Belum diunggah</span>'}</td>
          <td style="font-size:12px; color:#475569;">
            <div>${sub.publicationInfo.proceedings} (${sub.publicationInfo.volume})</div>
            <div>DOI: ${sub.publicationInfo.doi} • Hal: ${sub.publicationInfo.pages}</div>
          </td>
          <td><span class="status-pill ${badgeClass}">${sub.status}</span></td>
          <td>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button class="btn-action-edit btn-pub-inspect" data-id="${sub.id}">Periksa &amp; Metadata</button>
              ${
                sub.status === 'Camera Ready'
                  ? `<button class="btn-dark btn-pub-publish" data-id="${sub.id}" ${payInfo.paid ? '' : 'disabled'} style="height:28px; padding:0 10px; font-size:12px; ${payInfo.paid ? '' : 'opacity:0.5; cursor:not-allowed;'}" title="${payInfo.paid ? 'Terbitkan ke Prosiding' : 'Menunggu pelunasan registrasi presenter'}">Publish</button>
                     <button class="btn-action-delete btn-pub-return" data-id="${sub.id}">Kembalikan</button>`
                  : sub.status === 'Accepted'
                  ? `<button class="btn-action-delete btn-pub-return" data-id="${sub.id}">Kembalikan</button>`
                  : ''
              }
            </div>
          </td>
        </tr>`
      })
      .join('')

    subContent = `
      <div class="controls-bar" style="margin-bottom:14px;">
        <div style="font-size:13px; color:#64748b;">
          Periksa file final &amp; metadata, pilih makalah berstatus Camera Ready, lalu klik Publish untuk menerbitkan ke halaman Prosiding.
        </div>
        <button class="btn-dark" id="btn-publish-selected" style="height:36px; padding:0 16px; font-size:13px;">
          Publish Terpilih (${state.selectedPublishIds.length})
        </button>
      </div>
      <div class="table-card">
        <table class="adm-table">
          <thead>
            <tr>
              <th></th>
              <th>ID</th>
              <th>MAKALAH &amp; AUTHOR</th>
              <th>FILE FINAL</th>
              <th>INFO PUBLIKASI</th>
              <th>STATUS</th>
              <th>AKSI</th>
            </tr>
          </thead>
          <tbody>
            ${pubRows || `<tr><td colspan="7" style="text-align:center; padding:32px; color:#94a3b8;">Belum ada makalah siap publikasi.</td></tr>`}
          </tbody>
        </table>
      </div>
    `
  }

  return `
    <div class="sessions-tabs-bar">
      <div class="sessions-tabs-left">
        <button class="sessions-tab-item ${state.sessionsSubTab === 'sessions' ? 'active' : ''}" data-session-tab="sessions">Jadwal Sesi Presentasi</button>
        <button class="sessions-tab-item ${state.sessionsSubTab === 'proceedings' ? 'active' : ''}" data-session-tab="proceedings">Proceedings / Publikasi</button>
      </div>
      ${state.sessionsSubTab === 'sessions' ? `<button class="btn-dark" id="btn-add-session" style="height: 38px; padding: 0 18px;">Tambah sesi</button>` : ''}
    </div>

    ${subContent}
  `
}

// ─────────────────────────────────────────
// SCREEN 8: SETTINGS & KELOLA SEMUA AKUN
// ─────────────────────────────────────────
function renderSettingsScreen(): string {
  const totalUsers = usersData.length
  const authorCount = usersData.filter((u) => u.role === 'author').length
  const reviewerCount = usersData.filter((u) => u.role === 'reviewer').length
  const adminCount = usersData.filter((u) => u.role === 'admin').length

  const q = state.usersSearch.trim().toLowerCase()
  const filteredUsers = usersData.filter((u) => {
    const matchSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.institution.toLowerCase().includes(q)
    const matchRole = state.usersRoleFilter === 'all' || u.role === state.usersRoleFilter
    return matchSearch && matchRole
  })

  const getRolePill = (role: ManagedUserItem['role']) => {
    if (role === 'admin') {
      return '<span class="status-pill" style="background:#0f172a; color:#ffffff;">Admin</span>'
    }
    if (role === 'reviewer') {
      return '<span class="status-pill submitted">Reviewer</span>'
    }
    return '<span class="status-pill accepted">Author</span>'
  }

  const rowsHtml = filteredUsers
    .map((u) => {
      const isCurrentAdmin = u.email.toLowerCase() === adminProfile.email.toLowerCase()
      return `
      <tr>
        <td class="table-id-cell">#${u.id}</td>
        <td class="table-title-cell">
          ${u.name} ${isCurrentAdmin ? '<span style="font-size:11px; color:#0284c7; font-weight:600;">(Akun Anda)</span>' : ''}
          <div style="font-size:12px; color:#64748b; font-weight:400;">${u.email}</div>
        </td>
        <td>
          ${u.institution}
          ${u.role === 'reviewer' && u.expertise ? `<div style="font-size:11.5px; color:#64748b;">Bidang: ${u.expertise}</div>` : ''}
        </td>
        <td>${getRolePill(u.role)}</td>
        <td>
          <span class="status-pill ${u.status === 'Aktif' ? 'aktif' : 'nonaktif'}">${u.status}</span>
        </td>
        <td>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="btn-action-edit btn-user-edit" data-id="${u.id}">
              ${icons.edit} <span>Edit / Reset Sandi</span>
            </button>
            ${
              isCurrentAdmin
                ? ''
                : `<button class="btn-action-delete btn-user-delete" data-id="${u.id}">
                    ${icons.trash} <span>Hapus</span>
                  </button>`
            }
          </div>
        </td>
      </tr>`
    })
    .join('')

  return `
      <div class="kpi-grid" style="margin-bottom:20px;">
        <div class="kpi-card">
          <div class="kpi-icon-wrap">${icons.reviewers}</div>
          <div class="kpi-value">${totalUsers}</div>
          <div class="kpi-label">Total Akun Terdaftar</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon-wrap">${icons.submissions}</div>
          <div class="kpi-value">${authorCount}</div>
          <div class="kpi-label">Akun Author</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon-wrap">${icons.monitoring}</div>
          <div class="kpi-value">${reviewerCount}</div>
          <div class="kpi-label">Akun Reviewer</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon-wrap">${icons.settings}</div>
          <div class="kpi-value">${adminCount}</div>
          <div class="kpi-label">Akun Admin</div>
        </div>
      </div>

      <div class="controls-bar">
        <div class="controls-left">
          <div class="search-input-wrap">
            <input type="text" class="search-input" id="input-users-search" placeholder="Cari nama, email, atau institusi akun" value="${state.usersSearch}" />
          </div>
          <select class="filter-select" id="select-users-role">
            <option value="all" ${state.usersRoleFilter === 'all' ? 'selected' : ''}>Semua Role</option>
            <option value="author" ${state.usersRoleFilter === 'author' ? 'selected' : ''}>Author</option>
            <option value="reviewer" ${state.usersRoleFilter === 'reviewer' ? 'selected' : ''}>Reviewer</option>
            <option value="admin" ${state.usersRoleFilter === 'admin' ? 'selected' : ''}>Admin</option>
          </select>
        </div>
        <button class="btn-dark" id="btn-add-user" style="height:40px; padding:0 18px;">+ Tambah Akun</button>
      </div>

      <div class="table-card">
        <table class="adm-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>NAMA &amp; EMAIL</th>
              <th>INSTITUSI</th>
              <th>ROLE</th>
              <th>STATUS</th>
              <th>AKSI</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || `<tr><td colspan="6" style="text-align:center; padding:32px; color:#94a3b8;">Tidak ada akun yang sesuai filter.</td></tr>`}
          </tbody>
        </table>
      </div>
  `
}

type AdminDocType = 'manuscript' | 'revision' | 'final'

let decisionFormDraft: { paperId: string; status: PaperStatus; notes: string; deadline: string } | null = null

function getAdminAvailableDocs(sub: SubmissionItem): Array<{ type: AdminDocType; label: string; filename: string }> {
  const docs: Array<{ type: AdminDocType; label: string; filename: string }> = [
    { type: 'manuscript', label: 'Manuskrip Awal', filename: sub.manuscriptFile },
  ]
  if (sub.revisionFile) {
    docs.push({ type: 'revision', label: 'File Revisi Author', filename: sub.revisionFile })
  }
  if (sub.finalFile) {
    docs.push({ type: 'final', label: 'Final Paper', filename: sub.finalFile })
  }
  return docs
}

function getAdminDocDownloadUrl(paperId: string, docType: AdminDocType, inline = false): string {
  const baseUrl = `/api/submissions/${encodeURIComponent(paperId)}/download?type=${docType}${inline ? '&inline=1' : ''}`
  return inline ? baseUrl : appendAuthTokenToUrl(baseUrl)
}

function renderAdminPdfBox(sub: SubmissionItem, requestedDoc: AdminDocType, mode: 'inline' | 'modal'): string {
  const docs = getAdminAvailableDocs(sub)
  const activeDoc = docs.find((d) => d.type === requestedDoc) || docs[0]
  const inlineUrl = getAdminDocDownloadUrl(sub.id, activeDoc.type, true)
  const tabClass = mode === 'inline' ? 'btn-dec-switch-doc' : 'btn-preview-switch-doc'
  const viewerClass = mode === 'modal' ? 'pdf-canvas-viewer pdf-canvas-viewer-modal' : 'pdf-canvas-viewer pdf-canvas-viewer-inline'

  return `
    <div class="adm-pdf-box">
      <div class="adm-pdf-box-head">
        <div class="adm-pdf-tabs">
          ${docs
            .map(
              (d) =>
                `<button type="button" class="adm-pdf-tab ${tabClass} ${d.type === activeDoc.type ? 'active' : ''}" data-doc="${d.type}">${d.label}</button>`
            )
            .join('')}
        </div>
        <div class="adm-pdf-meta">
          <span class="adm-pdf-filename" title="${activeDoc.filename}">${activeDoc.filename}</span>
          <div class="adm-pdf-actions">
            ${
              mode === 'inline'
                ? `<button type="button" class="btn-action-edit btn-adm-open-preview" data-doc="${activeDoc.type}" data-back="decisionModal">Perbesar</button>
                   <button type="button" class="btn-action-edit" id="btn-dec-hide-preview">Sembunyikan</button>`
                : `<button type="button" class="btn-action-edit btn-adm-open-newtab" data-doc="${activeDoc.type}">Tab Baru</button>`
            }
            <button type="button" class="btn-action-edit btn-adm-download-doc" data-doc="${activeDoc.type}">Unduh</button>
          </div>
        </div>
      </div>
      <div class="adm-pdf-frame-wrap">
        <div class="${viewerClass}" data-pdf-url="${inlineUrl}" aria-label="Pratinjau ${activeDoc.label} (${sub.id})"></div>
      </div>
    </div>
  `
}

// ─────────────────────────────────────────
// MODALS
// ─────────────────────────────────────────
function renderModals(): string {
  if (!state.modal) return ''

  if (state.modal === 'detailPaper' && state.activePaperDetail) {
    const sub = state.activePaperDetail
    const assigned = monitoringData.filter((m) => m.paperId === sub.id)
    const activeRevOpts = reviewersData
      .filter((r) => r.status === 'Aktif')
      .map((r) => `<option value="${r.id}">${r.name} — ${r.expertise} (${r.institution})</option>`)
      .join('')

    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal adm-modal-lg">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Detail Makalah &amp; Penugasan Reviewer (${sub.id})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <div class="adm-detail-box">
            <div style="display:flex; justify-content:space-between; align-items:start; gap:10px; margin-bottom:8px;">
              <div>
                <strong style="font-size:15px; color:#0f172a;">${sub.title}</strong>
                <div style="color:#64748b; font-size:12.5px;">${sub.conference} • Track ${sub.category}</div>
              </div>
              <span class="status-pill ${getStatusPillClass(sub.status)}">${sub.status}</span>
            </div>
            <div><strong>Author:</strong> ${sub.author} (${sub.authorEmail}) — ${sub.affiliation}</div>
            <div style="margin-top:6px;"><strong>Abstrak:</strong> ${sub.abstract}</div>
            <div style="margin-top:10px; display:flex; flex-direction:column; gap:6px;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span><strong>File Makalah:</strong> ${sub.manuscriptFile}</span>
                <button type="button" class="btn-action-edit btn-adm-open-preview" data-doc="manuscript" data-back="detailPaper">Pratinjau File</button>
                <button type="button" class="btn-action-edit btn-adm-download-doc" data-doc="manuscript">Unduh File</button>
              </div>
              ${
                sub.revisionFile
                  ? `<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                      <span><strong>File Revisi:</strong> ${sub.revisionFile}</span>
                      <button type="button" class="btn-action-edit btn-adm-open-preview" data-doc="revision" data-back="detailPaper">Pratinjau Revisi</button>
                      <button type="button" class="btn-action-edit btn-adm-download-doc" data-doc="revision">Unduh Revisi</button>
                    </div>`
                  : ''
              }
              ${
                sub.finalFile
                  ? `<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                      <span><strong>Final Paper:</strong> ${sub.finalFile}</span>
                      <button type="button" class="btn-action-edit btn-adm-open-preview" data-doc="final" data-back="detailPaper">Pratinjau Final</button>
                      <button type="button" class="btn-action-edit btn-adm-download-doc" data-doc="final">Unduh Final</button>
                    </div>`
                  : ''
              }
            </div>
          </div>

          <h4 style="font-size:13.5px; font-weight:700; margin:0 0 8px 0;">Reviewer Ditugaskan</h4>
          <div style="margin-bottom:14px;">
            ${
              assigned.length
                ? assigned
                    .map(
                      (a) =>
                        `<div style="padding:8px 10px; border:1px solid #e2e8f0; border-radius:8px; margin-bottom:6px; display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:13px;">
                          <span style="min-width:0;"><strong>${a.reviewer}</strong> • Deadline ${a.deadline}</span>
                          <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
                            <span class="status-pill ${a.status === 'Selesai' ? 'selesai' : 'dalam-proses'}">${a.status}</span>
                            <button type="button" class="btn-unassign-reviewer" data-assign-id="${a.id ?? ''}" data-paper-id="${a.paperId}" data-reviewer="${a.reviewer.replace(/"/g, '&quot;')}" title="Hapus penugasan reviewer" aria-label="Hapus penugasan ${a.reviewer.replace(/"/g, '&quot;')}" style="width:24px; height:24px; border-radius:6px; border:1px solid #fecaca; background:#fef2f2; color:#dc2626; font-size:15px; font-weight:700; line-height:1; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; padding:0;">&times;</button>
                          </div>
                        </div>`
                    )
                    .join('')
                : '<p style="font-size:12.5px; color:#64748b; margin:0;">Belum ada reviewer ditugaskan.</p>'
            }
          </div>

          <form id="form-assign-reviewer-paper">
            <div class="adm-form-grid-15-1" style="align-items:end;">
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">Pilih Reviewer</label>
                <select id="assign-rev-select" class="form-control" required>${activeRevOpts}</select>
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">Deadline Review</label>
                <input type="date" id="assign-rev-deadline" class="form-control" value="2026-11-05" required />
              </div>
            </div>
            <div class="adm-modal-footer">
              <button type="button" class="btn-outline" id="btn-cancel-modal">Tutup</button>
              <button type="submit" class="btn-dark">Simpan Penugasan</button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  if (state.modal === 'assignToReviewer' && state.editingReviewer) {
    const rev = state.editingReviewer
    const paperOpts = submissionsData
      .map((s) => `<option value="${s.id}">${s.id} — ${s.title}</option>`)
      .join('')
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Tugaskan Makalah ke ${rev.name}</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <form id="form-assign-to-rev">
            <div class="form-group">
              <label class="form-label">Pilih Makalah</label>
              <select id="rev-assign-paper" class="form-control" required>${paperOpts}</select>
            </div>
            <div class="form-group">
              <label class="form-label">Deadline Review</label>
              <input type="date" id="rev-assign-deadline" class="form-control" value="2026-11-05" required />
            </div>
            <div class="adm-modal-footer">
              <button type="button" class="btn-outline" id="btn-cancel-modal">Batal</button>
              <button type="submit" class="btn-dark">Simpan Penugasan</button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  if (state.modal === 'decisionModal' && state.activePaperDetail) {
    const sub = state.activePaperDetail
    const revs = monitoringData.filter((m) => m.paperId === sub.id)
    const prog = getReviewProgress(sub.id)
    const activeDraft = decisionFormDraft && decisionFormDraft.paperId === sub.id ? decisionFormDraft : null
    const currentDecisionStatus = activeDraft ? activeDraft.status : sub.status
    const currentDecisionNotes = activeDraft ? activeDraft.notes : sub.decisionNotes || ''
    const currentDecisionDeadline = activeDraft ? activeDraft.deadline : sub.revisionDeadline || '14 Nov 2026'
    const canIssueLoA = ['Accepted', 'Camera Ready', 'Published'].includes(sub.status)
    const showDeadline = currentDecisionStatus === 'Revision Required'

    const warningHtml = !prog.isReady
      ? `<div style="margin-bottom:14px; padding:10px 14px; background:#fffbeb; border:1px solid #fcd34d; color:#92400e; border-radius:8px; font-size:12.5px;">
          <strong>Perhatian Kesiapan Review:</strong> ${
            prog.total === 0
              ? 'Makalah ini belum memiliki reviewer yang ditugaskan. Disarankan menugaskan reviewer di menu Manage Submissions terlebih dahulu.'
              : `Baru ${prog.done} dari ${prog.total} reviewer menyelesaikan penilaian. Anda tetap dapat menyimpan keputusan jika ingin memutuskan lebih awal.`
          }
        </div>`
      : ''

    const revisionPanelHtml =
      sub.revisionFile || sub.revisionNotes || sub.status === 'Revised'
        ? `<div style="margin-bottom:14px; padding:12px 14px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; font-size:12.5px; color:#1e3a8a;">
            <div style="font-weight:700; margin-bottom:4px;">Revisi Terbaru dari Author (${sub.revisionSubmittedAt || 'Baru dikirim'})</div>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <div>File Revisi: <strong>${sub.revisionFile || 'Revisi_Terbaru.pdf'}</strong></div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="btn-action-edit btn-dec-toggle-preview" data-doc="revision">
                  ${state.decisionPreviewDoc === 'revision' ? 'Tutup Pratinjau Revisi' : 'Pratinjau File Revisi'}
                </button>
                <button type="button" class="btn-action-edit btn-adm-download-doc" data-doc="revision">Unduh Revisi</button>
              </div>
            </div>
            ${sub.revisionNotes ? `<div style="margin-top:4px; color:#1e40af;">Catatan Author: "${sub.revisionNotes}"</div>` : ''}
          </div>`
        : ''

    const inlinePreviewHtml = state.decisionPreviewDoc
      ? renderAdminPdfBox(sub, state.decisionPreviewDoc, 'inline')
      : ''

    const historyHtml =
      sub.decisionHistory && sub.decisionHistory.length > 0
        ? `<div style="margin-bottom:14px; padding:12px 14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px;">
            <div style="font-size:12.5px; font-weight:700; color:#1e293b; margin-bottom:8px;">Riwayat Keputusan Editorial</div>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${sub.decisionHistory
                .map(
                  (h) => `
                <div style="font-size:12px; color:#334155; border-left:2px solid #94a3b8; padding-left:10px;">
                  <div><strong>Putaran #${h.round}</strong> • ${h.date} • <strong>${h.status}</strong>${h.revisionDeadline ? ` (Batas revisi: ${h.revisionDeadline})` : ''}</div>
                  ${h.notes ? `<div style="color:#64748b; margin-top:2px;">"${h.notes}"</div>` : ''}
                </div>`
                )
                .join('')}
            </div>
          </div>`
        : ''

    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal ${state.decisionPreviewDoc ? 'adm-modal-xl' : 'adm-modal-lg'}" style="max-height:90vh; overflow-y:auto;">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Decision Makalah (${sub.id})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <div class="adm-detail-box">
            <strong>${sub.title}</strong>
            <div style="color:#64748b;">${sub.conference} • Author: ${sub.author} • Nilai Rata-rata: <strong>${getPaperAvgScore(sub.id)}</strong></div>
            <div style="margin-top:8px; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn-action-edit btn-dec-toggle-preview" data-doc="manuscript">
                ${state.decisionPreviewDoc === 'manuscript' ? 'Tutup Pratinjau Manuskrip' : 'Pratinjau Manuskrip Awal'}
              </button>
              ${
                sub.revisionFile
                  ? `<button type="button" class="btn-action-edit btn-dec-toggle-preview" data-doc="revision">
                      ${state.decisionPreviewDoc === 'revision' ? 'Tutup Pratinjau Revisi' : 'Pratinjau Revisi'}
                    </button>`
                  : ''
              }
              ${
                sub.finalFile
                  ? `<button type="button" class="btn-action-edit btn-dec-toggle-preview" data-doc="final">
                      ${state.decisionPreviewDoc === 'final' ? 'Tutup Pratinjau Final' : 'Pratinjau Final'}
                    </button>`
                  : ''
              }
            </div>
          </div>
          ${warningHtml}
          ${revisionPanelHtml}
          ${inlinePreviewHtml}
          <div style="margin-bottom:14px;">
            ${
              revs.length
                ? revs
                    .map(
                      (r) => `
                  <div class="adm-review-item">
                    <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                      <strong>${r.reviewer}</strong>
                      <span class="status-pill ${r.status === 'Selesai' ? 'selesai' : 'dalam-proses'}">${r.status}</span>
                    </div>
                    <div style="color:#475569;">Skor: Orig ${r.scoreOrig ?? '-'} | Metod ${r.scoreMetod ?? '-'} | Kejelasan ${r.scoreKej ?? '-'} • Rekomendasi: <strong>${r.recommendation || '-'}</strong></div>
                    <div style="color:#334155; margin-top:4px;">"${r.comment || 'Belum ada komentar'}"</div>
                  </div>`
                    )
                    .join('')
                : '<p style="font-size:13px; color:#64748b;">Belum ada data review.</p>'
            }
          </div>
          ${historyHtml}
          <form id="form-save-decision">
            <div class="form-group">
              <label class="form-label">Keputusan Akhir</label>
              <select id="decision-select" class="form-control" required>
                <option value="Accepted" ${currentDecisionStatus === 'Accepted' ? 'selected' : ''}>Accepted</option>
                <option value="Revision Required" ${currentDecisionStatus === 'Revision Required' ? 'selected' : ''}>Revision Required</option>
                <option value="Rejected" ${currentDecisionStatus === 'Rejected' ? 'selected' : ''}>Rejected</option>
                <option value="Camera Ready" ${currentDecisionStatus === 'Camera Ready' ? 'selected' : ''}>Camera Ready</option>
              </select>
            </div>
            <div class="form-group" id="decision-deadline-wrap" style="${showDeadline ? '' : 'display:none;'}">
              <label class="form-label">Batas Waktu Revisi</label>
              <input type="date" id="decision-deadline" class="form-control" value="${parseIndonesianDateToIso(currentDecisionDeadline, '2026-11-14')}" />
            </div>
            <div class="form-group">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:8px; flex-wrap:wrap;">
                <label class="form-label" style="margin-bottom:0;">Catatan Keputusan &amp; Notifikasi untuk Peserta</label>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn-action-edit btn-dec-template" data-tpl="accept">Template Accept</button>
                  <button type="button" class="btn-action-edit btn-dec-template" data-tpl="revision">Template Revisi</button>
                  <button type="button" class="btn-action-edit btn-dec-template" data-tpl="reject">Template Reject</button>
                </div>
              </div>
              <textarea id="decision-notes" class="form-control" style="height:84px; padding-top:8px;" placeholder="Tuliskan catatan keputusan untuk author...">${currentDecisionNotes}</textarea>
            </div>
            <div class="adm-modal-footer">
              ${canIssueLoA ? `<button type="button" class="btn-outline btn-open-loa" data-id="${sub.id}">Lihat LoA</button>` : ''}
              <button type="button" class="btn-outline" id="btn-cancel-modal">Batal</button>
              <button type="submit" class="btn-dark">Simpan Keputusan &amp; Kirim Notifikasi</button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  if (state.modal === 'loaModal' && state.activePaperDetail) {
    const sub = state.activePaperDetail
    const confObj = seminarsData.find((c) => c.shortName === sub.conference)
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal adm-modal-lg">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Letter of Acceptance (LoA)</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <div style="border:1.5px solid #cbd5e1; border-radius:10px; padding:24px; background:#ffffff; color:#0f172a; line-height:1.65;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px; border-bottom:2px solid #0f172a; padding-bottom:12px; margin-bottom:16px;">
              <div>
                <div style="font-size:17px; font-weight:800;">${confObj?.title || sub.conference}</div>
                <div style="font-size:12.5px; color:#475569;">${confObj?.dates || '2026'} • ${confObj?.location || 'PubDesk Conference Portal'}</div>
              </div>
              <div style="text-align:right; font-size:12px; color:#475569;">
                <div><strong>No:</strong> LoA/${sub.conference.replace(/\s+/g, '')}/${sub.id}</div>
                <div><strong>Tanggal:</strong> 10 Des 2026</div>
              </div>
            </div>
            <div style="text-align:center; font-size:15px; font-weight:700; letter-spacing:0.5px; margin-bottom:14px; text-decoration:underline;">
              LETTER OF ACCEPTANCE
            </div>
            <p style="font-size:13.5px; margin-bottom:12px;">
              Dengan hormat,<br/>
              Komite Program <strong>${sub.conference}</strong> menyatakan bahwa makalah berikut telah lolos proses peer-review dan dinyatakan <strong>DITERIMA (${sub.status})</strong> untuk dipresentasikan serta dipublikasikan dalam <strong>${sub.publicationInfo.proceedings}</strong>:
            </p>
            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px; margin-bottom:14px; font-size:13px;">
              <div><strong>Paper ID:</strong> ${sub.id}</div>
              <div><strong>Judul:</strong> ${sub.title}</div>
              <div><strong>Penulis:</strong> ${sub.author} (${sub.affiliation})</div>
              <div><strong>Topik / Track:</strong> ${sub.category}</div>
            </div>
            <p style="font-size:12.5px; color:#475569; margin-bottom:16px;">
              Mohon memastikan naskah final (Camera Ready) dan registrasi presenter telah diselesaikan sebelum jadwal pelaksanaan konferensi.
            </p>
            <div style="display:flex; justify-content:flex-end; font-size:13px;">
              <div style="text-align:right;">
                <div>Hormat kami,</div>
                <div style="font-weight:700; margin-top:18px;">Program Chair / Editorial Board</div>
                <div style="font-size:12px; color:#64748b;">${sub.conference} • PubDesk System</div>
              </div>
            </div>
          </div>
          <div class="adm-modal-footer" style="margin-top:16px;">
            <button type="button" class="btn-outline" id="btn-cancel-modal">Tutup</button>
            <button type="button" class="btn-dark" id="btn-print-loa">Cetak / Simpan PDF</button>
          </div>
        </div>
      </div>
    `
  }

  if ((state.modal === 'tambahSeminar' || state.modal === 'editSeminar')) {
    const sem = state.editingSeminar
    const defaultFees: SeminarFeeItem[] =
      sem?.fees && sem.fees.length > 0
        ? sem.fees
        : [
            { category: 'Mahasiswa', earlyBird: 'Rp 500.000', regular: 'Rp 750.000', onSite: 'Rp 900.000', earlyBirdUsd: '$35', regularUsd: '$50', onSiteUsd: '$60' },
            { category: 'Akademisi', earlyBird: 'Rp 1.200.000', regular: 'Rp 1.500.000', onSite: 'Rp 1.800.000', earlyBirdUsd: '$80', regularUsd: '$100', onSiteUsd: '$120' },
            { category: 'Profesional', earlyBird: 'Rp 1.800.000', regular: 'Rp 2.200.000', onSite: 'Rp 2.500.000', earlyBirdUsd: '$120', regularUsd: '$145', onSiteUsd: '$165' },
            { category: 'Pendengar', earlyBird: 'Rp 300.000', regular: 'Rp 400.000', onSite: 'Rp 500.000', earlyBirdUsd: '$20', regularUsd: '$25', onSiteUsd: '$35' },
          ]
    const defaultTimeline: SeminarTimelineStep[] = sem?.timeline || [
      { label: 'Call for Paper', date: '15 Sep 2026', status: 'done' },
      { label: 'Batas Submit', date: sem?.deadline || '20 Okt 2026', status: 'active' },
      { label: 'Review', date: sem?.announcementDate || '1 Nov 2026', status: 'upcoming' },
      { label: 'Konferensi', date: sem?.conferenceStartDate || '12 Nov 2026', status: 'upcoming' },
    ]
    const semDatePair = parseDateRangeToIsoPair(sem?.dates, '2026-11-12', '2026-11-14')

    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal adm-modal-lg">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">${sem ? `Edit Seminar (${sem.shortName})` : 'Tambah Seminar Baru'}</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <form id="form-save-seminar">
            <div style="font-size:12px; font-weight:700; color:#0284c7; text-transform:uppercase; letter-spacing:0.04em; margin-bottom:10px;">1. Informasi Umum</div>
            <div class="adm-form-grid-1-2">
              <div class="form-group">
                <label class="form-label">Singkatan</label>
                <input type="text" id="sem-short" class="form-control" value="${sem?.shortName || ''}" placeholder="ICTI 2027" required />
              </div>
              <div class="form-group">
                <label class="form-label">Judul Seminar</label>
                <input type="text" id="sem-title" class="form-control" value="${sem?.title || ''}" required />
              </div>
            </div>
            <div class="adm-form-grid-13-1">
              <div class="form-group">
                <label class="form-label">Tagline / Subjudul</label>
                <input type="text" id="sem-tagline" class="form-control" value="${sem?.tagline || ''}" placeholder="Beyond Ideas, shaping tomorrow." />
              </div>
              <div class="form-group">
                <label class="form-label">Ringkasan Kartu Homepage (Opsional)</label>
                <input type="text" id="sem-daterange" class="form-control" value="${sem?.dateRange || ''}" placeholder="Otomatis dari lokasi &amp; tanggal" />
              </div>
            </div>
            <div class="adm-form-grid-4">
              <div class="form-group">
                <label class="form-label">Tanggal Mulai</label>
                <input type="date" id="sem-date-start" class="form-control" value="${semDatePair.start}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Tanggal Selesai</label>
                <input type="date" id="sem-date-end" class="form-control" value="${semDatePair.end}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Lokasi</label>
                <input type="text" id="sem-location" class="form-control" value="${sem?.location || ''}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Status Pendaftaran</label>
                <select id="sem-open" class="form-control">
                  <option value="true" ${sem?.registrationOpen !== false ? 'selected' : ''}>Dibuka</option>
                  <option value="false" ${sem?.registrationOpen === false ? 'selected' : ''}>Ditutup</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Deskripsi Konferensi</label>
              <textarea id="sem-desc" class="form-control" style="height:66px; padding-top:8px;" required>${sem?.description || ''}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Gambar Konferensi (Homepage &amp; Hero Showcase)</label>
              <div class="adm-sem-pic-box">
                <div class="adm-sem-pic-preview" id="sem-image-preview-wrap">
                  ${
                    semImageDraftPreview
                      ? `<img src="${resolveApiUrl(semImageDraftPreview)}" alt="Preview Gambar Seminar" />`
                      : `<div class="adm-sem-pic-placeholder">Belum ada gambar</div>`
                  }
                </div>
                <div class="adm-sem-pic-actions">
                  <input type="file" id="sem-image-input" accept="image/png,image/jpeg,image/webp,image/gif" style="display:none;" />
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn-outline" id="btn-sem-pick-image" style="height:34px; padding:0 14px; font-size:12.5px;">
                      ${semImageDraftPreview ? 'Ganti Picture' : '+ Add Picture'}
                    </button>
                    <button type="button" class="btn-action-delete" id="btn-sem-remove-image" style="height:34px; padding:0 12px; font-size:12.5px; ${semImageDraftPreview ? '' : 'display:none;'}">
                      Hapus Gambar
                    </button>
                  </div>
                  <div class="adm-sem-pic-hint" id="sem-image-hint">
                    Format JPG, PNG, WEBP, atau GIF (maks. 5 MB). Gambar akan otomatis tampil di kartu konferensi &amp; slideshow hero homepage.
                  </div>
                  <div class="adm-sem-pic-err" id="sem-image-error" style="${semImageDraftError ? '' : 'display:none;'}">${semImageDraftError}</div>
                </div>
              </div>
            </div>

            <div style="font-size:12px; font-weight:700; color:#0284c7; text-transform:uppercase; letter-spacing:0.04em; margin:16px 0 10px; padding-top:12px; border-top:1px solid #e2e8f0;">2. Jadwal Penting (Deadlines) &amp; Timeline</div>
            <div class="adm-form-grid-4">
              <div class="form-group">
                <label class="form-label">Batas Submission</label>
                <input type="date" id="sem-deadline" class="form-control" value="${parseIndonesianDateToIso(sem?.deadline, '2026-10-20')}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Pengumuman</label>
                <input type="date" id="sem-ann-date" class="form-control" value="${parseIndonesianDateToIso(sem?.announcementDate, '2026-11-01')}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Camera Ready</label>
                <input type="date" id="sem-cam-date" class="form-control" value="${parseIndonesianDateToIso(sem?.cameraReadyDate, '2026-11-06')}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Hari Konferensi</label>
                <input type="date" id="sem-conf-date" class="form-control" value="${parseIndonesianDateToIso(sem?.conferenceStartDate, '2026-11-12')}" required />
              </div>
            </div>
            <div class="adm-form-grid-2">
              ${defaultTimeline
                .map(
                  (t, i) => `
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; background:#f8fafc; padding:8px; border-radius:8px; border:1px solid #e2e8f0;">
                  <div>
                    <label style="font-size:11px; font-weight:600; color:#475569; display:block; margin-bottom:4px;">${t.label}</label>
                    <input type="date" id="sem-tl-date-${i}" class="form-control" style="height:34px; font-size:12.5px;" value="${parseIndonesianDateToIso(t.date, '2026-10-20')}" required />
                  </div>
                  <div>
                    <label style="font-size:11px; font-weight:600; color:#475569; display:block; margin-bottom:4px;">Status Tahap</label>
                    <select id="sem-tl-status-${i}" class="form-control" style="height:34px; font-size:12.5px; padding:0 8px;">
                      <option value="done" ${t.status === 'done' ? 'selected' : ''}>Selesai</option>
                      <option value="active" ${t.status === 'active' ? 'selected' : ''}>Berlangsung</option>
                      <option value="upcoming" ${t.status === 'upcoming' ? 'selected' : ''}>Akan datang</option>
                    </select>
                  </div>
                </div>`
                )
                .join('')}
            </div>

            <div style="font-size:12px; font-weight:700; color:#0284c7; text-transform:uppercase; letter-spacing:0.04em; margin:16px 0 10px; padding-top:12px; border-top:1px solid #e2e8f0;">3. Topik, Call for Paper &amp; Ketentuan</div>
            <div class="form-group">
              <label class="form-label">Topik Utama (pisahkan dengan koma)</label>
              <input type="text" id="sem-topics" class="form-control" value="${sem ? sem.topics.join(', ') : 'Artificial Intelligence, Information Systems, Cyber Security'}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Ringkasan Call for Paper (CFP)</label>
              <textarea id="sem-cfp" class="form-control" style="height:64px; padding-top:8px;">${sem?.cfpSummary || ''}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Ketentuan Penulisan &amp; Pengiriman Makalah (per baris)</label>
              <textarea id="sem-cfp-reqs" class="form-control" style="height:66px; padding-top:8px;">${sem ? sem.cfpRequirements.join('\n') : 'Format dokumen wajib PDF maksimal 10 MB.'}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Ketentuan Pendaftaran Seminar (per baris)</label>
              <textarea id="sem-terms" class="form-control" style="height:66px; padding-top:8px;">${sem ? sem.registrationTerms.join('\n') : 'Wajib menyertakan identitas aktif saat registrasi.'}</textarea>
            </div>

            <div style="font-size:12px; font-weight:700; color:#0284c7; text-transform:uppercase; letter-spacing:0.04em; margin:16px 0 10px; padding-top:12px; border-top:1px solid #e2e8f0;">4. Biaya Registrasi (Fees — Rupiah &amp; Dollar)</div>
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${defaultFees
                .map(
                  (f, idx) => `
                <div class="adm-fee-card" data-fee-cat="${f.category}">
                  <div class="adm-fee-card-title">${f.category}</div>
                  <div class="adm-fee-cols">
                    <div class="adm-fee-col">
                      <span class="adm-fee-col-label">Early Bird</span>
                      <div class="adm-fee-pair">
                        <input type="text" id="sem-fee-eb-${idx}" class="form-control adm-fee-input" value="${f.earlyBird}" placeholder="Rp 500.000" required />
                        <input type="text" id="sem-fee-eb-usd-${idx}" class="form-control adm-fee-input" value="${f.earlyBirdUsd || ''}" placeholder="$35" required />
                      </div>
                    </div>
                    <div class="adm-fee-col">
                      <span class="adm-fee-col-label">Regular</span>
                      <div class="adm-fee-pair">
                        <input type="text" id="sem-fee-reg-${idx}" class="form-control adm-fee-input" value="${f.regular}" placeholder="Rp 750.000" required />
                        <input type="text" id="sem-fee-reg-usd-${idx}" class="form-control adm-fee-input" value="${f.regularUsd || ''}" placeholder="$50" required />
                      </div>
                    </div>
                    <div class="adm-fee-col">
                      <span class="adm-fee-col-label">On-Site</span>
                      <div class="adm-fee-pair">
                        <input type="text" id="sem-fee-onsite-${idx}" class="form-control adm-fee-input" value="${f.onSite}" placeholder="Rp 900.000" required />
                        <input type="text" id="sem-fee-onsite-usd-${idx}" class="form-control adm-fee-input" value="${f.onSiteUsd || ''}" placeholder="$60" required />
                      </div>
                    </div>
                  </div>
                </div>`
                )
                .join('')}
            </div>

            <div style="font-size:12px; font-weight:700; color:#0284c7; text-transform:uppercase; letter-spacing:0.04em; margin:16px 0 10px; padding-top:12px; border-top:1px solid #e2e8f0;">5. Rekening, PayPal &amp; Instruksi Pembayaran Panitia</div>
            <div class="form-group">
              <label class="form-label">Rekening Bank / PayPal / QRIS Tujuan Pembayaran (tampil saat Author membayar)</label>
              <textarea id="sem-payment-info" class="form-control" style="height:74px; padding-top:8px;" placeholder="Bank Mandiri • No. Rek 137-00-1234567-8 a.n. Panitia Seminar / Unit P3M&#10;PayPal (International) • payments@pubdesk.org">${sem?.paymentInfo || 'Bank Mandiri • No. Rek 137-00-1234567-8 a.n. Panitia PubDesk / Unit P3M\nPayPal (International) • payments@pubdesk.org'}</textarea>
            </div>

            <div class="adm-modal-footer">
              <button type="button" class="btn-outline" id="btn-cancel-modal">Batal</button>
              <button type="submit" class="btn-dark">Simpan Seminar</button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  if (state.modal === 'transactionModal' && state.activeTransaction) {
    const trx = state.activeTransaction
    const proofHref =
      trx.id && trx.proofUrl
        ? appendAuthTokenToUrl(`/api/transactions/${encodeURIComponent(trx.id)}/proof?inline=1`)
        : ''
    const isPdfProof = /\.pdf$/i.test(trx.proofFile || trx.proofUrl || '')
    const canVerify = trx.status === 'Menunggu Verifikasi' || trx.status === 'Menunggu Pembayaran'

    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal adm-modal-lg">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Verifikasi Transaksi (${trx.invoiceNumber})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>

          <div class="adm-detail-box" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:10px; font-size:13px;">
            <div><strong>Peserta:</strong> ${trx.userName}</div>
            <div><strong>Email:</strong> ${trx.userEmail}</div>
            <div><strong>Seminar:</strong> ${trx.conferenceShortName}</div>
            <div><strong>Nominal:</strong> <span style="font-weight:800; color:#0284c7;">${trx.amount}</span></div>
            <div><strong>Metode:</strong> ${trx.paymentMethod || '-'}</div>
            <div><strong>Nama Pengirim:</strong> ${trx.senderName || '-'}</div>
            <div><strong>Tgl Transfer:</strong> ${trx.transferDate || '-'}</div>
            <div><strong>Status:</strong> <strong>${trx.status}</strong></div>
            ${trx.notes ? `<div style="grid-column:1 / -1;"><strong>Catatan Peserta:</strong> ${trx.notes}</div>` : ''}
            ${trx.rejectionReason ? `<div style="grid-column:1 / -1; color:#b91c1c;"><strong>Alasan Penolakan Sebelumnya:</strong> ${trx.rejectionReason}</div>` : ''}
            ${trx.verifiedBy ? `<div style="grid-column:1 / -1; color:#047857;"><strong>Diverifikasi oleh:</strong> ${trx.verifiedBy} (${trx.verifiedAt})</div>` : ''}
          </div>

          <div style="margin-top:14px;">
            <div style="font-size:12.5px; font-weight:700; color:#334155; margin-bottom:8px;">
              Bukti Pembayaran ${trx.proofFile ? `(${trx.proofFile})` : ''}
            </div>
            ${
              proofHref
                ? isPdfProof
                  ? `<iframe src="${proofHref}" style="width:100%; height:320px; border:1px solid #cbd5e1; border-radius:8px;"></iframe>`
                  : `<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px; text-align:center;">
                      <img src="${proofHref}" alt="Bukti Transfer" style="max-width:100%; max-height:340px; object-fit:contain; border-radius:6px;" />
                    </div>`
                : `<div style="background:#f8fafc; border:1px dashed #cbd5e1; border-radius:8px; padding:24px; text-align:center; color:#64748b; font-size:13px;">
                    Peserta belum mengunggah file bukti transfer.
                  </div>`
            }
          </div>

          ${
            canVerify
              ? `<div class="form-group" style="margin-top:14px; margin-bottom:0;">
                  <label class="form-label">Alasan Penolakan (wajib diisi jika menolak bukti)</label>
                  <textarea id="trx-reject-reason" class="form-control" style="height:60px; padding-top:8px;" placeholder="Contoh: Nominal transfer belum sesuai atau bukti tidak terbaca."></textarea>
                </div>`
              : ''
          }

          <div class="adm-modal-footer" style="margin-top:16px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
            <button type="button" class="btn-outline" id="btn-cancel-modal">Tutup</button>
            ${
              canVerify
                ? `<div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn-action-delete" id="btn-trx-reject" style="height:38px; padding:0 16px;">Tolak Bukti</button>
                    <button type="button" class="btn-dark" id="btn-trx-approve" style="background:#059669;">Terima &amp; Lunaskan (Terdaftar)</button>
                  </div>`
                : ''
            }
          </div>
        </div>
      </div>
    `
  }

  if (state.modal === 'publicationModal' && state.activePaperDetail) {
    const sub = state.activePaperDetail
    const payInfo = getPresenterPaymentInfo(sub)
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal adm-modal-lg">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Periksa File Final &amp; Metadata (${sub.id})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          ${
            !payInfo.paid
              ? `<div style="background:#fffbeb; border:1px solid #fcd34d; color:#92400e; border-radius:8px; padding:10px 12px; font-size:12.5px; margin-bottom:12px;">
                  <strong>Perhatian Pembayaran Presenter:</strong> Status saat ini <strong>${payInfo.label}</strong>. Metadata tetap dapat disimpan, namun publikasi hanya diizinkan setelah presenter berstatus <strong>Terdaftar (Lunas)</strong>.
                </div>`
              : ''
          }
          <div class="adm-detail-box">
            <div><strong>Judul:</strong> ${sub.title}</div>
            <div><strong>Author:</strong> ${sub.author} (${sub.affiliation})</div>
            <div style="margin-top:6px; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span><strong>File Final:</strong> ${sub.finalFile || 'Belum diunggah'}</span>
              ${
                sub.finalFile
                  ? `<button type="button" class="btn-action-edit btn-adm-open-preview" data-doc="final" data-back="publicationModal">Pratinjau Final Paper</button>
                     <button type="button" class="btn-action-edit btn-adm-download-doc" data-doc="final">Unduh</button>`
                  : ''
              }
            </div>
          </div>
          <form id="form-save-pub-meta">
            <div class="adm-form-grid-2">
              <div class="form-group">
                <label class="form-label">Prosiding</label>
                <input type="text" id="pub-proc" class="form-control" value="${sub.publicationInfo.proceedings}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Volume</label>
                <input type="text" id="pub-vol" class="form-control" value="${sub.publicationInfo.volume}" required />
              </div>
              <div class="form-group">
                <label class="form-label">ISBN</label>
                <input type="text" id="pub-isbn" class="form-control" value="${sub.publicationInfo.isbn}" required />
              </div>
              <div class="form-group">
                <label class="form-label">DOI</label>
                <input type="text" id="pub-doi" class="form-control" value="${sub.publicationInfo.doi}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Halaman</label>
                <input type="text" id="pub-pages" class="form-control" value="${sub.publicationInfo.pages}" required />
              </div>
            </div>
            <div class="adm-modal-footer">
              <button type="button" class="btn-outline" id="btn-cancel-modal">Batal</button>
              <button type="submit" class="btn-dark">Simpan Metadata</button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  if (state.modal === 'previewPaper' && state.activePaperDetail) {
    const sub = state.activePaperDetail
    const docs = getAdminAvailableDocs(sub)
    const activeDoc = docs.find((d) => d.type === state.previewDocType) || docs[0]
    const backLabel =
      state.previewBackModal === 'decisionModal'
        ? 'Kembali ke Decision'
        : state.previewBackModal === 'publicationModal'
          ? 'Kembali ke Publikasi'
          : 'Kembali ke Detail'
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal adm-modal-xl">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Pratinjau Dokumen Makalah (${sub.id})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <div class="adm-detail-box" style="margin-bottom:12px;">
            <div style="font-size:11px; color:#64748b; text-transform:uppercase; margin-bottom:4px;">${activeDoc.label} • ${sub.conference} • ${sub.category}</div>
            <h4 style="font-size:15px; font-weight:700; color:#0f172a; margin:0 0 4px 0;">${sub.title}</h4>
            <div style="color:#475569;"><strong>Author:</strong> ${sub.author} (${sub.affiliation})</div>
          </div>
          ${renderAdminPdfBox(sub, activeDoc.type, 'modal')}
          <div class="adm-modal-footer">
            <button type="button" class="btn-outline" id="btn-back-detail-paper">${backLabel}</button>
            <button type="button" class="btn-outline btn-adm-download-doc" data-doc="${activeDoc.type}">Unduh File</button>
            <button type="button" class="btn-dark" id="btn-cancel-modal">Tutup Pratinjau</button>
          </div>
        </div>
      </div>
    `
  }

  if (state.modal === 'returnFinalModal' && state.activePaperDetail) {
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Kembalikan Makalah (${state.activePaperDetail.id})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <form id="form-return-final">
            <div class="form-group">
              <label class="form-label">Alasan Pengembalian File Final</label>
              <textarea id="return-reason" class="form-control" style="height:90px; padding-top:8px;" placeholder="Contoh: Template belum sesuai ketentuan prosiding." required></textarea>
            </div>
            <div class="adm-modal-footer">
              <button type="button" class="btn-outline" id="btn-cancel-modal">Batal</button>
              <button type="submit" class="btn-dark">Kembalikan ke Author</button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  if (state.modal === 'tambahReviewer') {
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Tambah Reviewer Baru</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <form id="form-tambah-reviewer">
            <div class="form-group">
              <label class="form-label">Nama Lengkap &amp; Gelar</label>
              <input type="text" id="add-rev-name" class="form-control" placeholder="Contoh: Prof. Hendra Wijaya, Ph.D." required />
            </div>
            <div class="form-group">
              <label class="form-label">Email Institusi</label>
              <input type="email" id="add-rev-email" class="form-control" placeholder="hendra@univ.ac.id" required />
            </div>
            <div class="form-group">
              <label class="form-label">Institusi</label>
              <input type="text" id="add-rev-inst" class="form-control" placeholder="Contoh: Institut Teknologi Bandung" required />
            </div>
            <div class="form-group">
              <label class="form-label">Bidang Keahlian</label>
              <input type="text" id="add-rev-expertise" class="form-control" placeholder="Contoh: Cloud Computing, IoT" required />
            </div>
            <div class="adm-modal-footer">
              <button type="button" class="btn-outline" id="btn-cancel-modal">Batal</button>
              <button type="submit" class="btn-dark">Simpan Reviewer</button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  if (state.modal === 'editSubmission' && state.editingSubmission) {
    const sub = state.editingSubmission
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Edit Submisi Paper (${sub.id})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <form id="form-edit-submission">
            <div class="form-group">
              <label class="form-label">Judul Paper</label>
              <input type="text" id="edit-sub-title" class="form-control" value="${sub.title}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Author</label>
              <input type="text" id="edit-sub-author" class="form-control" value="${sub.author}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Status</label>
              <select id="edit-sub-status" class="form-control" style="cursor:pointer;">
                <option value="Submitted" ${sub.status === 'Submitted' ? 'selected' : ''}>Submitted</option>
                <option value="Under Review" ${sub.status === 'Under Review' ? 'selected' : ''}>Under Review</option>
                <option value="Revision Required" ${sub.status === 'Revision Required' ? 'selected' : ''}>Revision Required</option>
                <option value="Revised" ${sub.status === 'Revised' ? 'selected' : ''}>Revised</option>
                <option value="Accepted" ${sub.status === 'Accepted' ? 'selected' : ''}>Accepted</option>
                <option value="Camera Ready" ${sub.status === 'Camera Ready' ? 'selected' : ''}>Camera Ready</option>
                <option value="Published" ${sub.status === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Rejected" ${sub.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Tanggal Submisi</label>
              <input type="date" id="edit-sub-date" class="form-control" value="${parseIndonesianDateToIso(sub.date, '2026-10-20')}" required />
            </div>
            <div class="adm-modal-footer">
              <button type="button" class="btn-outline" id="btn-cancel-modal">Batal</button>
              <button type="submit" class="btn-dark">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  if (state.modal === 'editReviewer' && state.editingReviewer) {
    const rev = state.editingReviewer
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Edit Data Reviewer (${rev.id})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <form id="form-edit-reviewer">
            <div class="form-group">
              <label class="form-label">Nama Reviewer</label>
              <input type="text" id="edit-rev-name" class="form-control" value="${rev.name}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" id="edit-rev-email" class="form-control" value="${rev.email}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Institusi</label>
              <input type="text" id="edit-rev-inst" class="form-control" value="${rev.institution}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Bidang Keahlian</label>
              <input type="text" id="edit-rev-expertise" class="form-control" value="${rev.expertise}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Jumlah Paper</label>
              <input type="number" id="edit-rev-count" class="form-control" value="${rev.paperCount}" min="0" required />
            </div>
            <div class="form-group">
              <label class="form-label">Status</label>
              <select id="edit-rev-status" class="form-control" style="cursor:pointer;">
                <option value="Aktif" ${rev.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
                <option value="Nonaktif" ${rev.status === 'Nonaktif' ? 'selected' : ''}>Nonaktif</option>
              </select>
            </div>
            <div class="adm-modal-footer">
              <button type="button" class="btn-outline" id="btn-cancel-modal">Batal</button>
              <button type="submit" class="btn-dark">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  if (state.modal === 'tambahSesi' || (state.modal === 'editSesi' && state.editingSession)) {
    const ses = state.editingSession
    const eligiblePapers = submissionsData.filter(isPaperEligibleForSession)
    const waitingFinalPapers = submissionsData.filter(
      (s) => s.status === 'Accepted' || (!isPaperEligibleForSession(s) && ['Camera Ready', 'Published'].includes(s.status))
    )
    const selectedIds = (ses?.paperIds || []).filter((pid) => eligiblePapers.some((ep) => ep.id === pid))
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal" style="max-width: 560px; max-height: 90vh; overflow-y: auto;">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">${ses ? `Edit Sesi (${ses.id})` : 'Tambah Sesi Presentasi Baru'}</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <form id="form-tambah-sesi">
            <div class="form-group">
              <label class="form-label">Seminar</label>
              <select id="add-session-conf" class="form-control">
                ${seminarsData.map((s) => `<option value="${s.id}" ${ses?.conferenceId === s.id ? 'selected' : ''}>${s.shortName}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Nama Sesi</label>
              <input type="text" id="add-session-name" class="form-control" value="${ses?.name || ''}" placeholder="Contoh: Machine Learning & Big Data" required />
            </div>
            <div class="adm-form-grid-2">
              <div class="form-group">
                <label class="form-label">Tanggal &amp; Waktu Sesi</label>
                <input type="datetime-local" id="add-session-time" class="form-control" value="${parseSessionTimeToDatetimeLocal(ses?.time, '2026-11-14T09:00')}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Lokasi / Ruangan</label>
                <input type="text" id="add-session-location" class="form-control" value="${ses?.location || ''}" placeholder="Contoh: Ruang B" required />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Moderator / Session Chair</label>
              <input type="text" id="add-session-chair" list="chair-suggestions" class="form-control" value="${ses?.chair || ''}" placeholder="Contoh: Dr. Budi Santoso" required />
              <datalist id="chair-suggestions">
                ${reviewersData
                  .filter((r) => r.status === 'Aktif')
                  .map((r) => `<option value="${r.name}">${r.expertise}</option>`)
                  .join('')}
              </datalist>
            </div>
            <div class="form-group">
              <label class="form-label">Makalah Terjadwal (Wajib Sudah Mengirim Final Paper)</label>
              <div style="border:1px solid #e2e8f0; border-radius:8px; padding:10px; max-height:190px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; background:#f8fafc;">
                ${
                  eligiblePapers.length > 0
                    ? eligiblePapers
                        .map(
                          (p) => `
                  <label style="display:flex; align-items:flex-start; gap:8px; font-size:12.5px; color:#1e293b; cursor:pointer;">
                    <input type="checkbox" class="chk-session-paper" value="${p.id}" ${selectedIds.includes(p.id) ? 'checked' : ''} style="margin-top:2px;" />
                    <span>
                      <strong>${p.id}</strong> — ${p.title}
                      <span style="color:#64748b;">(${p.conference} • ${p.status})</span>
                    </span>
                  </label>
                `
                        )
                        .join('')
                    : `<div style="font-size:12.5px; color:#94a3b8;">Belum ada makalah yang sudah mengirimkan Final Paper (Camera Ready / Published).</div>`
                }
                ${
                  waitingFinalPapers.length > 0
                    ? `<div style="margin-top:4px; padding-top:8px; border-top:1px dashed #cbd5e1; display:flex; flex-direction:column; gap:6px;">
                        <div style="font-size:11px; font-weight:700; color:#b45309;">Belum Dapat Dijadwalkan (Menunggu Final Paper Author):</div>
                        ${waitingFinalPapers
                          .map(
                            (p) => `
                          <label style="display:flex; align-items:flex-start; gap:8px; font-size:12px; color:#94a3b8; cursor:not-allowed;" title="Final paper belum dikirim oleh author">
                            <input type="checkbox" disabled style="margin-top:2px; cursor:not-allowed;" />
                            <span>
                              <strong>${p.id}</strong> — ${p.title}
                              <span>(${p.conference} • ${p.status} — Belum upload Final Paper)</span>
                            </span>
                          </label>`
                          )
                          .join('')}
                      </div>`
                    : ''
                }
              </div>
            </div>
            <div class="adm-modal-footer">
              <button type="button" class="btn-outline" id="btn-cancel-modal">Batal</button>
              <button type="submit" class="btn-dark">Simpan Sesi</button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  if (state.modal === 'tambahAkun' || (state.modal === 'editAkun' && state.editingUser)) {
    const isEdit = state.modal === 'editAkun' && state.editingUser
    const u = isEdit ? state.editingUser! : null
    const currentRole = u?.role || 'author'
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">${isEdit ? `Kelola Akun #${u!.id}` : 'Tambah Akun Pengguna Baru'}</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <form id="form-manage-account">
            <div class="form-group">
              <label class="form-label">Nama Lengkap</label>
              <input type="text" id="akun-name" class="form-control" value="${u?.name || ''}" placeholder="Masukkan nama lengkap" required />
            </div>
            <div class="adm-form-grid-2">
              <div class="form-group">
                <label class="form-label">Email Login</label>
                <input type="email" id="akun-email" class="form-control" value="${u?.email || ''}" placeholder="nama@email.com" required />
              </div>
              <div class="form-group">
                <label class="form-label">Role Akses</label>
                <select id="akun-role" class="form-control">
                  <option value="author" ${currentRole === 'author' ? 'selected' : ''}>Author / Peserta</option>
                  <option value="reviewer" ${currentRole === 'reviewer' ? 'selected' : ''}>Reviewer</option>
                  <option value="admin" ${currentRole === 'admin' ? 'selected' : ''}>Administrator</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Institusi / Afiliasi</label>
              <input type="text" id="akun-institution" class="form-control" value="${u?.institution || ''}" placeholder="Contoh: Universitas Indonesia" required />
            </div>
            <div id="akun-reviewer-fields" style="${currentRole === 'reviewer' ? '' : 'display:none;'}">
              <div class="adm-form-grid-2">
                <div class="form-group">
                  <label class="form-label">Bidang Kepakaran Reviewer</label>
                  <input type="text" id="akun-expertise" class="form-control" value="${u?.expertise || 'Umum'}" placeholder="Contoh: AI & Data Science" />
                </div>
                <div class="form-group">
                  <label class="form-label">Status Reviewer</label>
                  <select id="akun-status" class="form-control">
                    <option value="Aktif" ${(u?.status || 'Aktif') === 'Aktif' ? 'selected' : ''}>Aktif</option>
                    <option value="Nonaktif" ${u?.status === 'Nonaktif' ? 'selected' : ''}>Nonaktif</option>
                  </select>
                </div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">${isEdit ? 'Reset Kata Sandi Baru (Opsional)' : 'Kata Sandi Awal (Min. 8 karakter)'}</label>
              <input type="password" id="akun-password" class="form-control" minlength="8" ${isEdit ? '' : 'required'} placeholder="${isEdit ? 'Biarkan kosong jika tidak ingin mereset kata sandi' : 'Minimal 8 karakter'}" />
            </div>
            <div class="adm-modal-footer">
              <button type="button" class="btn-outline" id="btn-cancel-modal">Batal</button>
              <button type="submit" class="btn-dark">${isEdit ? 'Simpan Perubahan Akun' : 'Buat Akun'}</button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  if (state.modal === 'kirimPengingat') {
    const pendingTargets = monitoringData.filter((m) => {
      if (m.status === 'Selesai') return false
      if (reminderTargetDraft.paperId && m.paperId !== reminderTargetDraft.paperId) return false
      if (
        reminderTargetDraft.reviewerName &&
        reminderTargetDraft.reviewerName !== 'all' &&
        m.reviewer !== reminderTargetDraft.reviewerName
      ) {
        return false
      }
      if (
        reminderTargetDraft.status &&
        reminderTargetDraft.status !== 'all' &&
        m.status !== reminderTargetDraft.status
      ) {
        return false
      }
      return true
    })

    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Kirim Pengingat ke Reviewer</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <div class="adm-detail-box" style="margin-bottom:14px;">
            <div style="font-weight:700; color:#0f172a; margin-bottom:6px;">
              Target Pengingat (${pendingTargets.length} tugas review belum selesai)
            </div>
            ${
              pendingTargets.length > 0
                ? `<div style="max-height:140px; overflow-y:auto; display:flex; flex-direction:column; gap:4px; font-size:12.5px; color:#334155;">
                    ${pendingTargets
                      .map(
                        (t) =>
                          `<div>• <strong>${t.reviewer}</strong> — Paper <strong>${t.paperId}</strong> (Tenggat: ${t.deadline} • ${t.status})</div>`
                      )
                      .join('')}
                  </div>`
                : `<div style="color:#b45309; font-size:12.5px;">Tidak ada tugas review aktif yang belum selesai untuk filter yang dipilih.</div>`
            }
          </div>
          <form id="form-send-reminder">
            <div class="form-group">
              <label class="form-label">Pesan / Catatan Pengingat untuk Reviewer (Opsional)</label>
              <textarea id="reminder-note-input" class="form-control" style="height:88px; padding-top:8px;" placeholder="Contoh: Mohon segera menyelesaikan penilaian makalah sebelum batas tenggat waktu."></textarea>
            </div>
            <div class="adm-modal-footer">
              <button type="button" class="btn-outline" id="btn-cancel-modal">Batal</button>
              <button type="submit" class="btn-dark" ${pendingTargets.length === 0 ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''}>
                Kirim ke Portal &amp; Email Reviewer
              </button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  if (state.modal === 'attendanceModal' && state.activeAttendanceParticipant) {
    const p = state.activeAttendanceParticipant
    const proofHref = p.attendanceProofUrl
      ? appendAuthTokenToUrl(`/api/registrations/${encodeURIComponent(p.id)}/attendance-proof?inline=1`)
      : ''
    const isPdfProof = /\.pdf$/i.test(p.attendanceProofFile || p.attendanceProofUrl || '')

    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal adm-modal-lg">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Bukti Kehadiran Peserta (${p.id})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>

          <div class="adm-detail-box" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:10px; font-size:13px;">
            <div><strong>Nama Peserta:</strong> ${p.name}</div>
            <div><strong>Email:</strong> ${p.email}</div>
            <div><strong>Institusi:</strong> ${p.institution}</div>
            <div><strong>Seminar:</strong> ${p.seminarName}</div>
            <div><strong>Kategori:</strong> ${p.category} (${p.participationType || 'Presenter'})</div>
            <div><strong>Waktu Kirim SS:</strong> ${p.attendanceSubmittedAt || '-'}</div>
            <div><strong>Status Check-In:</strong> <strong>${p.checkedIn ? `Hadir ✓ (${p.checkedInAt})` : 'Belum Check-In'}</strong></div>
            ${p.attendanceNotes ? `<div style="grid-column:1 / -1;"><strong>Catatan Peserta:</strong> ${p.attendanceNotes}</div>` : ''}
          </div>

          <div style="margin-top:14px;">
            <div style="font-size:12.5px; font-weight:700; color:#334155; margin-bottom:8px;">
              Screenshot / Bukti Kehadiran ${p.attendanceProofFile ? `(${p.attendanceProofFile})` : ''}
            </div>
            ${
              proofHref
                ? isPdfProof
                  ? `<iframe src="${proofHref}" style="width:100%; height:340px; border:1px solid #cbd5e1; border-radius:8px;"></iframe>`
                  : `<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px; text-align:center;">
                      <img src="${proofHref}" alt="Bukti Kehadiran" style="max-width:100%; max-height:360px; object-fit:contain; border-radius:6px;" />
                    </div>`
                : `<div style="background:#f8fafc; border:1px dashed #cbd5e1; border-radius:8px; padding:24px; text-align:center; color:#64748b; font-size:13px;">
                    Peserta belum mengunggah bukti kehadiran.
                  </div>`
            }
          </div>

          <div class="adm-modal-footer" style="margin-top:16px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
            <button type="button" class="btn-outline" id="btn-cancel-modal">Tutup</button>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${
                proofHref
                  ? `<a href="${proofHref}" target="_blank" class="btn-outline" style="display:inline-flex; align-items:center; text-decoration:none; height:38px; padding:0 14px;">Buka di Tab Baru</a>`
                  : ''
              }
              <button type="button" class="btn-dark" id="btn-attendance-toggle-checkin" data-id="${p.id}" style="background:${p.checkedIn ? '#dc2626' : '#059669'};">
                ${p.checkedIn ? 'Batalkan Check-In' : 'Konfirmasi Hadir (Check-In)'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `
  }

  if (state.modal === 'certificateModal' && state.activeCertificateParticipant) {
    const p = state.activeCertificateParticipant
    const confObj = seminarsData.find((c) => c.id === p.seminarId || c.shortName === p.seminarName)
    const isPresenter = (p.participationType || '').toLowerCase() === 'presenter'
    const acceptedPaper = isPresenter
      ? submissionsData.find(
          (s) =>
            s.authorEmail.toLowerCase() === p.email.toLowerCase() &&
            s.conference === p.seminarName &&
            ['Accepted', 'Camera Ready', 'Published'].includes(s.status)
        )
      : undefined
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal adm-modal-lg">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">E-Sertifikat Resmi (${p.id})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <div style="border:2px solid #1e293b; border-radius:12px; padding:28px 24px; background:linear-gradient(135deg, #ffffff 0%, #f8fafc 100%); text-align:center; color:#0f172a;">
            <div style="font-size:11.5px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#64748b;">Sertifikat Partisipasi Konferensi</div>
            <div style="font-size:20px; font-weight:800; margin:6px 0 4px;">${confObj?.title || p.seminarName}</div>
            <div style="font-size:12.5px; color:#475569; margin-bottom:18px;">${confObj?.dates || '2026'} • ${confObj?.location || 'PubDesk Portal'}</div>
            <div style="font-size:12.5px; color:#64748b;">Dengan bangga diberikan kepada:</div>
            <div style="font-size:24px; font-weight:800; color:#0f172a; margin:8px 0 4px;">${p.name}</div>
            <div style="font-size:13px; color:#475569; margin-bottom:16px;">${p.institution}</div>
            <div style="display:inline-block; background:#0f172a; color:#ffffff; padding:5px 16px; border-radius:999px; font-size:12px; font-weight:700; margin-bottom:14px;">
              Sebagai ${isPresenter ? 'PRESENTER / PEMAKALAH' : 'PESERTA'} (${p.category})
            </div>
            ${
              acceptedPaper
                ? `<div style="max-width:520px; margin:0 auto 14px; font-size:12.5px; color:#334155; background:#ffffff; border:1px solid #e2e8f0; border-radius:8px; padding:10px 14px;">
                    Judul Makalah: <strong>"${acceptedPaper.title}"</strong> (${acceptedPaper.id})
                  </div>`
                : ''
            }
            <div style="display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:12px; margin-top:20px; padding-top:14px; border-top:1px dashed #cbd5e1; font-size:12px; color:#475569; text-align:left;">
              <div>
                <div><strong>No. Sertifikat:</strong> CERT/${p.seminarName.replace(/\s+/g, '')}/${p.id}</div>
                <div><strong>Waktu Check-In:</strong> ${p.checkedInAt || 'Terverifikasi'}</div>
              </div>
              <div style="text-align:right;">
                <div>Ketua Panitia ${p.seminarName}</div>
                <div style="font-weight:700; color:#0f172a; margin-top:10px;">Sekretariat Resmi PubDesk</div>
              </div>
            </div>
          </div>
          <div class="adm-modal-footer">
            <button type="button" class="btn-outline" id="btn-cancel-modal">Tutup</button>
            <button type="button" class="btn-dark" id="btn-print-loa">Cetak / Simpan PDF</button>
          </div>
        </div>
      </div>
    `
  }

  if (state.modal === 'eksporData') {
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Ekspor Data Paper Submissions</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <p style="font-size: 13.5px; color:#475569; margin-bottom: 20px;">
            Pilih format dokumen untuk mengekspor rekapitulasi data ${submissionsData.length} submissions:
          </p>
          <div style="display:flex; flex-direction:column; gap:10px; margin-bottom: 24px;">
            <label style="display:flex; align-items:center; gap:8px; font-size:13.5px; cursor:pointer;">
              <input type="radio" name="export-fmt" value="csv" checked /> CSV Spreadsheet (.csv)
            </label>
            <label style="display:flex; align-items:center; gap:8px; font-size:13.5px; cursor:pointer;">
              <input type="radio" name="export-fmt" value="pdf" /> Laporan PDF Formal (.pdf)
            </label>
          </div>
          <div class="adm-modal-footer">
            <button type="button" class="btn-outline" id="btn-cancel-modal">Batal</button>
            <button type="button" class="btn-dark" id="btn-confirm-export">Unduh File</button>
          </div>
        </div>
      </div>
    `
  }

  return ''
}

// ─────────────────────────────────────────
// MAIN APP COMPONENT
// ─────────────────────────────────────────
function renderApp(): void {
  saveAdminViewState()
  const root = document.getElementById('admin-app')
  if (!root) return

  if (!state.isLoggedIn) {
    adminMobileMenuOpen = false
    window.location.replace('/?page=login')
    return
  }

  let contentHtml = ''
  if (state.currentTab === 'dashboard') contentHtml = renderDashboardScreen()
  else if (state.currentTab === 'seminars') contentHtml = renderSeminarsScreen()
  else if (state.currentTab === 'submissions') contentHtml = renderSubmissionsScreen()
  else if (state.currentTab === 'reviewers') contentHtml = renderReviewersScreen()
  else if (state.currentTab === 'monitoring') contentHtml = renderMonitoringScreen()
  else if (state.currentTab === 'decisions') contentHtml = renderDecisionsScreen()
  else if (state.currentTab === 'sessions') contentHtml = renderSessionsScreen()
  else if (state.currentTab === 'settings') contentHtml = renderSettingsScreen()

  root.innerHTML = `
    <div class="admin-layout">
      <div class="adm-mobile-backdrop ${adminMobileMenuOpen ? 'open' : ''}" id="adm-mobile-backdrop"></div>
      ${renderSidebar()}
      <main class="admin-main">
        ${renderHeader()}
        <div class="admin-content">
          ${contentHtml}
        </div>
      </main>
    </div>
    ${renderModals()}
  `

  attachDashboardEvents()
  hydratePdfPreviewContainers(root)
}

// ─────────────────────────────────────────
// EVENT LISTENERS
// ─────────────────────────────────────────
async function hydrateAdminFromApi() {
  let data: {
    conferences: Array<{
      id: string
      shortName: string
      title: string
      tagline: string
      location: string
      dates: string
      dateRange: string
      imageUrl?: string
      description: string
      submissionDeadline: string
      registrationOpen: boolean
      cfpSummary: string
      topics: string[]
      fees: SeminarFeeItem[]
      deadlines: { label: string; date: string; status: string }[]
      timeline: SeminarTimelineStep[]
      cfpRequirements: string[]
      registrationTerms: string[]
      paymentInfo?: string
    }>
    registrations: ParticipantRegItem[]
    transactions?: TransactionItem[]
    submissions: SubmissionItem[]
    reviewers: ReviewerItem[]
    monitoring: MonitoringItem[]
    sessions: SessionItem[]
    activities: ActivityItem[]
    users?: ManagedUserItem[]
  } | null = null
  try {
    data = await apiRequest('/api/admin/bootstrap')
  } catch (err) {
    const status = (err as { status?: number })?.status
    if (status === 401 || status === 403) {
      clearSavedAuthSession('admin')
      window.location.replace('/?page=login')
    }
    return
  }
  if (!data) return

  if (Array.isArray(data.conferences)) {
    const mappedConfs: SeminarItem[] = data.conferences.map((c) => ({
      id: c.id,
      shortName: c.shortName,
      title: c.title,
      tagline: c.tagline || '',
      location: c.location,
      dates: c.dates,
      dateRange: c.dateRange || `${c.location.split(' ')[0]} • ${c.dates}`,
      imageUrl: c.imageUrl || '',
      deadline: c.submissionDeadline || c.deadlines?.[0]?.date || '-',
      announcementDate: c.deadlines?.[1]?.date || '1 Nov 2026',
      cameraReadyDate: c.deadlines?.[2]?.date || '6 Nov 2026',
      conferenceStartDate: c.deadlines?.[3]?.date || c.dates,
      description: c.description,
      topics: c.topics || [],
      cfpSummary: c.cfpSummary || '',
      cfpRequirements: c.cfpRequirements || [],
      registrationTerms: c.registrationTerms || [],
      fees: c.fees || [],
      timeline: c.timeline || [],
      registrationOpen: Boolean(c.registrationOpen),
      paymentInfo: c.paymentInfo || '',
    }))
    seminarsData.splice(0, seminarsData.length, ...mappedConfs)
  }
  if (Array.isArray(data.registrations)) {
    participantsData.splice(0, participantsData.length, ...data.registrations)
  }
  if (Array.isArray(data.transactions)) {
    transactionsData.splice(0, transactionsData.length, ...data.transactions)
  }
  if (Array.isArray(data.submissions)) {
    submissionsData.splice(0, submissionsData.length, ...data.submissions)
  }
  if (Array.isArray(data.reviewers)) {
    reviewersData.splice(0, reviewersData.length, ...data.reviewers)
  }
  if (Array.isArray(data.monitoring)) {
    monitoringData.splice(0, monitoringData.length, ...data.monitoring)
  }
  if (Array.isArray(data.sessions)) {
    sessionsData.splice(0, sessionsData.length, ...data.sessions)
  }
  if (Array.isArray(data.activities)) {
    activitiesData.splice(0, activitiesData.length, ...data.activities)
  }
  if (Array.isArray(data.users)) {
    usersData.splice(0, usersData.length, ...data.users)
  }
  renderApp()
}

function closeModals() {
  state.modal = null
  state.activePaperDetail = null
  state.activeCertificateParticipant = null
  state.activeAttendanceParticipant = null
  state.activeTransaction = null
  state.editingSubmission = null
  state.editingReviewer = null
  state.editingUser = null
  state.editingSeminar = null
  state.editingSession = null
  state.decisionPreviewDoc = null
  state.previewDocType = 'manuscript'
  state.previewBackModal = 'detailPaper'
  decisionFormDraft = null
  semImageDraftFile = null
  semImageDraftPreview = ''
  semImageDraftError = ''
  reminderTargetDraft = { reviewerName: 'all', status: 'all', paperId: '' }
  renderApp()
}

function assignReviewerToPaper(paperId: string, reviewerId: string, deadline: string) {
  const rev = reviewersData.find((r) => r.id === reviewerId)
  const sub = submissionsData.find((s) => s.id === paperId)
  if (!rev || !sub) return

  if (monitoringData.some((m) => m.paperId === paperId && m.reviewer === rev.name)) {
    showAdminToast(`${rev.name} sudah ditugaskan pada makalah ${paperId}.`)
    return
  }

  const item: MonitoringItem = {
    paperId: sub.id,
    reviewer: rev.name,
    assignedDate: 'Hari ini',
    deadline: deadline || '5 Nov',
    status: 'Dalam proses',
  }
  monitoringData.unshift(item)
  rev.paperCount += 1
  if (sub.status === 'Submitted' || sub.status === 'Revised') {
    sub.status = 'Under Review'
  }
  activitiesData.unshift({
    id: String(Date.now()),
    text: `Reviewer ${rev.name} ditugaskan ke ${sub.id}`,
    time: 'Baru saja',
    isGreen: true,
  })
  apiRequest<{ ok: boolean; assignment?: MonitoringItem }>('/api/assignments', {
    method: 'POST',
    body: JSON.stringify({ paperId: sub.id, reviewerId: rev.id, deadline: deadline || '5 Nov' }),
  })
    .then((res) => {
      if (res?.assignment?.id) item.id = res.assignment.id
    })
    .catch(() => {})
  showAdminToast(`Penugasan ${rev.name} untuk ${sub.id} disimpan (Status: Under Review).`)
}

function attachDashboardEvents(): void {
  const closeAdminDrawer = () => {
    adminMobileMenuOpen = false
    document.getElementById('admin-sidebar')?.classList.remove('mobile-open')
    document.getElementById('adm-mobile-backdrop')?.classList.remove('open')
  }

  document.getElementById('btn-admin-mobile-menu')?.addEventListener('click', () => {
    adminMobileMenuOpen = !adminMobileMenuOpen
    document.getElementById('admin-sidebar')?.classList.toggle('mobile-open', adminMobileMenuOpen)
    document.getElementById('adm-mobile-backdrop')?.classList.toggle('open', adminMobileMenuOpen)
  })

  document.getElementById('adm-mobile-backdrop')?.addEventListener('click', closeAdminDrawer)

  document.querySelectorAll<HTMLButtonElement>('.sidebar-item[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab') as AdminTab
      if (tab) {
        adminMobileMenuOpen = false
        state.currentTab = tab
        renderApp()
        if (tab === 'settings' || tab === 'reviewers') void hydrateAdminFromApi()
      }
    })
  })

  document.getElementById('btn-sidebar-logout')?.addEventListener('click', () => {
    adminMobileMenuOpen = false
    state.isLoggedIn = false
    clearSavedAuthSession('admin')
    window.location.href = '/'
  })

  // SEMINARS
  document.querySelectorAll<HTMLButtonElement>('[data-sem-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-sem-tab') as 'daftar' | 'peserta' | 'transaksi'
      if (t) {
        state.seminarsSubTab = t
        renderApp()
      }
    })
  })

  document.getElementById('btn-add-seminar')?.addEventListener('click', () => {
    state.editingSeminar = null
    semImageDraftFile = null
    semImageDraftPreview = ''
    semImageDraftError = ''
    state.modal = 'tambahSeminar'
    renderApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-sem-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const sem = seminarsData.find((s) => s.id === id)
      if (sem) {
        sem.registrationOpen = !sem.registrationOpen
        apiRequest(`/api/conferences/${encodeURIComponent(sem.id)}`, {
          method: 'PUT',
          body: JSON.stringify({ registrationOpen: sem.registrationOpen }),
        }).catch(() => {})
        renderApp()
        showAdminToast(`Pendaftaran ${sem.shortName} kini ${sem.registrationOpen ? 'DIBUKA' : 'DITUTUP'}.`)
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-sem-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const sem = seminarsData.find((s) => s.id === id)
      if (sem) {
        state.editingSeminar = { ...sem }
        semImageDraftFile = null
        semImageDraftPreview = sem.imageUrl || ''
        semImageDraftError = ''
        state.modal = 'editSeminar'
        renderApp()
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-sem-delete').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const idx = seminarsData.findIndex((s) => s.id === id)
      if (idx !== -1 && confirm(`Hapus seminar "${seminarsData[idx].shortName}"?`)) {
        const deletedId = seminarsData[idx].id
        seminarsData.splice(idx, 1)
        apiRequest(`/api/conferences/${encodeURIComponent(deletedId)}`, { method: 'DELETE' }).catch(() => {})
        renderApp()
        showAdminToast('Data seminar berhasil dihapus.')
      }
    })
  })

  const updateSemImagePreviewDom = (previewSrc: string, errMsg = '') => {
    const wrap = document.getElementById('sem-image-preview-wrap')
    const pickBtn = document.getElementById('btn-sem-pick-image')
    const removeBtn = document.getElementById('btn-sem-remove-image') as HTMLButtonElement | null
    const errEl = document.getElementById('sem-image-error')
    if (wrap) {
      wrap.innerHTML = previewSrc
        ? `<img src="${previewSrc}" alt="Preview Gambar Seminar" />`
        : `<div class="adm-sem-pic-placeholder">Belum ada gambar</div>`
    }
    if (pickBtn) pickBtn.textContent = previewSrc ? 'Ganti Picture' : '+ Add Picture'
    if (removeBtn) removeBtn.style.display = previewSrc ? '' : 'none'
    if (errEl) {
      errEl.textContent = errMsg
      errEl.style.display = errMsg ? 'block' : 'none'
    }
  }

  document.getElementById('btn-sem-pick-image')?.addEventListener('click', () => {
    ;(document.getElementById('sem-image-input') as HTMLInputElement | null)?.click()
  })

  document.getElementById('sem-image-input')?.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    const isValidType =
      /^image\/(jpeg|jpg|png|webp|gif)$/i.test(file.type || '') ||
      /\.(jpe?g|png|webp|gif)$/i.test(file.name || '')
    if (!isValidType) {
      semImageDraftError = 'Format gambar tidak valid. Pilih file JPG, PNG, WEBP, atau GIF.'
      updateSemImagePreviewDom(semImageDraftPreview, semImageDraftError)
      input.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      semImageDraftError = 'Ukuran gambar melebihi batas maksimal 5 MB.'
      updateSemImagePreviewDom(semImageDraftPreview, semImageDraftError)
      input.value = ''
      return
    }
    semImageDraftError = ''
    semImageDraftFile = file
    semImageDraftPreview = URL.createObjectURL(file)
    updateSemImagePreviewDom(semImageDraftPreview, '')
  })

  document.getElementById('btn-sem-remove-image')?.addEventListener('click', () => {
    semImageDraftFile = null
    semImageDraftPreview = ''
    semImageDraftError = ''
    const input = document.getElementById('sem-image-input') as HTMLInputElement | null
    if (input) input.value = ''
    updateSemImagePreviewDom('', '')
  })

  document.getElementById('form-save-seminar')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const shortName = (document.getElementById('sem-short') as HTMLInputElement)?.value.trim()
    const title = (document.getElementById('sem-title') as HTMLInputElement)?.value.trim()
    const tagline = (document.getElementById('sem-tagline') as HTMLInputElement)?.value.trim() || 'Advancing research and innovation.'
    const startIso = (document.getElementById('sem-date-start') as HTMLInputElement)?.value.trim()
    const endIso = (document.getElementById('sem-date-end') as HTMLInputElement)?.value.trim() || startIso
    const location = (document.getElementById('sem-location') as HTMLInputElement)?.value.trim()
    const formattedRange = formatDateRangeFromIsoPair(startIso, endIso)
    const dates = formattedRange.dates
    const dateRange =
      (document.getElementById('sem-daterange') as HTMLInputElement)?.value.trim() ||
      `${location.split(' ')[0]} • ${formattedRange.shortRange}`
    const deadline = formatIsoToIndonesianDate((document.getElementById('sem-deadline') as HTMLInputElement)?.value.trim(), '20 Okt 2026')
    const announcementDate = formatIsoToIndonesianDate((document.getElementById('sem-ann-date') as HTMLInputElement)?.value.trim(), '1 Nov 2026')
    const cameraReadyDate = formatIsoToIndonesianDate((document.getElementById('sem-cam-date') as HTMLInputElement)?.value.trim(), '6 Nov 2026')
    const conferenceStartDate = formatIsoToIndonesianDate((document.getElementById('sem-conf-date') as HTMLInputElement)?.value.trim(), '12 Nov 2026')
    const regOpen = (document.getElementById('sem-open') as HTMLSelectElement)?.value === 'true'
    const desc = (document.getElementById('sem-desc') as HTMLTextAreaElement)?.value.trim()
    const topics = (document.getElementById('sem-topics') as HTMLInputElement)?.value.split(',').map((t) => t.trim()).filter(Boolean)
    const cfpSummary = (document.getElementById('sem-cfp') as HTMLTextAreaElement)?.value.trim()
    const cfpRequirements = (document.getElementById('sem-cfp-reqs') as HTMLTextAreaElement)?.value.split('\n').map((t) => t.trim()).filter(Boolean)
    const terms = (document.getElementById('sem-terms') as HTMLTextAreaElement)?.value.split('\n').map((t) => t.trim()).filter(Boolean)
    const paymentInfo = (document.getElementById('sem-payment-info') as HTMLTextAreaElement)?.value.trim() || ''

    const feeCards = Array.from(document.querySelectorAll<HTMLElement>('.adm-fee-card'))
    const fees: SeminarFeeItem[] = feeCards.map((card, idx) => ({
      category: card.dataset.feeCat || `Kategori ${idx + 1}`,
      earlyBird: (document.getElementById(`sem-fee-eb-${idx}`) as HTMLInputElement)?.value.trim() || '-',
      earlyBirdUsd: (document.getElementById(`sem-fee-eb-usd-${idx}`) as HTMLInputElement)?.value.trim() || '-',
      regular: (document.getElementById(`sem-fee-reg-${idx}`) as HTMLInputElement)?.value.trim() || '-',
      regularUsd: (document.getElementById(`sem-fee-reg-usd-${idx}`) as HTMLInputElement)?.value.trim() || '-',
      onSite: (document.getElementById(`sem-fee-onsite-${idx}`) as HTMLInputElement)?.value.trim() || '-',
      onSiteUsd: (document.getElementById(`sem-fee-onsite-usd-${idx}`) as HTMLInputElement)?.value.trim() || '-',
    }))

    const tlLabels = ['Call for Paper', 'Batas Submit', 'Review', 'Konferensi']
    const timeline: SeminarTimelineStep[] = tlLabels.map((lbl, idx) => ({
      label: lbl,
      date: formatIsoToIndonesianDate((document.getElementById(`sem-tl-date-${idx}`) as HTMLInputElement)?.value.trim(), '-'),
      status: ((document.getElementById(`sem-tl-status-${idx}`) as HTMLSelectElement)?.value || 'upcoming') as SeminarTimelineStep['status'],
    }))

    let finalImageUrl = semImageDraftPreview
    if (semImageDraftFile) {
      try {
        const uploaded = await apiUploadImage(semImageDraftFile)
        finalImageUrl = uploaded.url
      } catch (err) {
        semImageDraftError = err instanceof Error ? err.message : 'Gagal mengunggah gambar seminar.'
        updateSemImagePreviewDom(semImageDraftPreview, semImageDraftError)
        return
      }
    }

    if (state.editingSeminar) {
      const target = seminarsData.find((s) => s.id === state.editingSeminar!.id)
      if (target) {
        target.shortName = shortName
        target.title = title
        target.tagline = tagline
        target.dates = dates
        target.dateRange = dateRange
        target.location = location
        target.imageUrl = finalImageUrl
        target.deadline = deadline
        target.announcementDate = announcementDate
        target.cameraReadyDate = cameraReadyDate
        target.conferenceStartDate = conferenceStartDate
        target.registrationOpen = regOpen
        target.description = desc
        if (topics.length) target.topics = topics
        target.cfpSummary = cfpSummary
        target.cfpRequirements = cfpRequirements
        target.registrationTerms = terms
        target.fees = fees
        target.timeline = timeline
        target.paymentInfo = paymentInfo
        try {
          await apiRequest(`/api/conferences/${encodeURIComponent(target.id)}`, {
            method: 'PUT',
            body: JSON.stringify({
              shortName,
              title,
              tagline,
              dates,
              dateRange,
              location,
              imageUrl: finalImageUrl,
              submissionDeadline: deadline,
              deadlines: [
                { label: 'Batas submission', date: deadline, status: 'urgent' },
                { label: 'Pengumuman', date: announcementDate, status: 'soon' },
                { label: 'Camera ready', date: cameraReadyDate, status: 'normal' },
                { label: 'Konferensi', date: conferenceStartDate, status: 'normal' },
              ],
              registrationOpen: regOpen,
              description: desc,
              topics: target.topics,
              cfpSummary,
              cfpRequirements,
              registrationTerms: terms,
              fees,
              timeline,
              paymentInfo,
            }),
          })
        } catch (err) {
          showAdminToast(err instanceof Error ? err.message : 'Gagal menyimpan seminar ke server.')
          return
        }
      }
      showAdminToast(`Seminar ${shortName} berhasil diperbarui!`)
    } else {
      const newSem: SeminarItem = {
        id: shortName.toLowerCase().replace(/[^a-z0-9]/g, '') + Date.now().toString().slice(-3),
        shortName,
        title,
        tagline,
        dates,
        dateRange,
        location,
        imageUrl: finalImageUrl,
        deadline,
        announcementDate,
        cameraReadyDate,
        conferenceStartDate,
        description: desc,
        topics: topics.length ? topics : ['Technology & Innovation'],
        cfpSummary,
        cfpRequirements,
        registrationTerms: terms,
        fees,
        timeline,
        registrationOpen: regOpen,
        paymentInfo,
      }
      seminarsData.push(newSem)
      try {
        await apiRequest('/api/conferences', {
          method: 'POST',
          body: JSON.stringify({
            ...newSem,
            submissionDeadline: deadline,
            deadlines: [
              { label: 'Batas submission', date: deadline, status: 'urgent' },
              { label: 'Pengumuman', date: announcementDate, status: 'soon' },
              { label: 'Camera ready', date: cameraReadyDate, status: 'normal' },
              { label: 'Konferensi', date: conferenceStartDate, status: 'normal' },
            ],
          }),
        })
      } catch (err) {
        showAdminToast(err instanceof Error ? err.message : 'Gagal menyimpan seminar ke server.')
        return
      }
      showAdminToast(`Seminar ${shortName} berhasil ditambahkan!`)
    }
    closeModals()
  })

  document.getElementById('select-peserta-seminar')?.addEventListener('change', (e) => {
    state.pesertaSeminarFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  document.getElementById('select-peserta-category')?.addEventListener('change', (e) => {
    state.pesertaCategoryFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  document.getElementById('select-peserta-status')?.addEventListener('change', (e) => {
    state.pesertaStatusFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  document.querySelectorAll<HTMLSelectElement>('.sel-peserta-status').forEach((sel) => {
    sel.addEventListener('change', () => {
      const id = sel.getAttribute('data-id')
      const p = participantsData.find((x) => x.id === id)
      if (p) {
        p.status = sel.value as ParticipantRegItem['status']
        apiRequest(`/api/registrations/${encodeURIComponent(p.id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: p.status }),
        }).catch(() => {})
        showAdminToast(`Status peserta ${p.name} diperbarui menjadi ${p.status}.`)
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-peserta-checkin').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id')
      if (!id) return
      const p = participantsData.find((x) => x.id === id)
      if (!p) return
      try {
        const resp = await apiRequest<{ registration: ParticipantRegItem }>(
          `/api/registrations/${encodeURIComponent(id)}/checkin`,
          {
            method: 'PATCH',
            body: JSON.stringify({ checkedIn: !p.checkedIn }),
          }
        )
        Object.assign(p, resp.registration)
        renderApp()
        showAdminToast(
          p.checkedIn
            ? `${p.name} ditandai Hadir (E-Sertifikat kini tersedia).`
            : `Check-in ${p.name} dibatalkan.`
        )
      } catch (err) {
        showAdminToast(err instanceof Error ? err.message : 'Gagal memperbarui status kehadiran.')
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-peserta-attendance').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const p = participantsData.find((x) => x.id === id)
      if (p) {
        state.activeAttendanceParticipant = p
        state.modal = 'attendanceModal'
        renderApp()
      }
    })
  })

  document.getElementById('btn-attendance-toggle-checkin')?.addEventListener('click', async () => {
    const p = state.activeAttendanceParticipant
    if (!p) return
    try {
      const resp = await apiRequest<{ registration: ParticipantRegItem }>(
        `/api/registrations/${encodeURIComponent(p.id)}/checkin`,
        {
          method: 'PATCH',
          body: JSON.stringify({ checkedIn: !p.checkedIn }),
        }
      )
      Object.assign(p, resp.registration)
      closeModals()
      showAdminToast(
        p.checkedIn
          ? `${p.name} dikonfirmasi Hadir (E-Sertifikat kini aktif untuk peserta).`
          : `Check-in ${p.name} dibatalkan.`
      )
    } catch (err) {
      showAdminToast(err instanceof Error ? err.message : 'Gagal memperbarui status kehadiran.')
    }
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-peserta-cert').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const p = participantsData.find((x) => x.id === id)
      if (p) {
        state.activeCertificateParticipant = p
        state.modal = 'certificateModal'
        renderApp()
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-peserta-delete').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id')
      const idx = participantsData.findIndex((x) => x.id === id)
      if (idx !== -1 && confirm(`Hapus data peserta "${participantsData[idx].name}"?`)) {
        try {
          await apiRequest(`/api/registrations/${encodeURIComponent(id!)}`, { method: 'DELETE' })
          await hydrateAdminFromApi()
          showAdminToast('Data peserta dan transaksinya berhasil dihapus.')
        } catch (err) {
          showAdminToast(err instanceof Error ? err.message : 'Gagal menghapus data peserta.')
        }
      }
    })
  })

  // TRANSACTIONS (OPTION A)
  document.getElementById('select-trx-seminar')?.addEventListener('change', (e) => {
    state.trxSeminarFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  document.getElementById('select-trx-status')?.addEventListener('change', (e) => {
    state.trxStatusFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-trx-inspect').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const trx = transactionsData.find((x) => x.id === id)
      if (trx) {
        state.activeTransaction = trx
        state.modal = 'transactionModal'
        renderApp()
      }
    })
  })

  document.getElementById('btn-trx-approve')?.addEventListener('click', async () => {
    if (!state.activeTransaction) return
    const trxId = state.activeTransaction.id
    try {
      await apiRequest(`/api/transactions/${encodeURIComponent(trxId)}/verify`, {
        method: 'POST',
        body: JSON.stringify({ decision: 'approve' }),
      })
      closeModals()
      await hydrateAdminFromApi()
      showAdminToast('Pembayaran diverifikasi Lunas! Status peserta menjadi Terdaftar.')
    } catch (err) {
      showAdminToast(err instanceof Error ? err.message : 'Gagal memverifikasi pembayaran.')
    }
  })

  document.getElementById('btn-trx-reject')?.addEventListener('click', async () => {
    if (!state.activeTransaction) return
    const reason = (document.getElementById('trx-reject-reason') as HTMLTextAreaElement)?.value.trim() || ''
    if (!reason) {
      showAdminToast('Harap isi alasan penolakan bukti pembayaran terlebih dahulu.')
      return
    }
    const trxId = state.activeTransaction.id
    try {
      await apiRequest(`/api/transactions/${encodeURIComponent(trxId)}/verify`, {
        method: 'POST',
        body: JSON.stringify({ decision: 'reject', reason }),
      })
      closeModals()
      await hydrateAdminFromApi()
      showAdminToast('Bukti pembayaran ditolak dan notifikasi dikirim ke Author.')
    } catch (err) {
      showAdminToast(err instanceof Error ? err.message : 'Gagal menolak bukti pembayaran.')
    }
  })

  // SUBMISSIONS
  const subSearchInput = document.getElementById('input-submissions-search') as HTMLInputElement | null
  subSearchInput?.addEventListener('input', (e) => {
    state.submissionsSearch = (e.target as HTMLInputElement).value
    renderApp()
    const reInput = document.getElementById('input-submissions-search') as HTMLInputElement | null
    if (reInput) {
      reInput.focus()
      reInput.setSelectionRange(reInput.value.length, reInput.value.length)
    }
  })

  document.getElementById('select-submissions-status')?.addEventListener('change', (e) => {
    state.submissionsStatusFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  document.getElementById('btn-export-submissions')?.addEventListener('click', () => {
    state.modal = 'eksporData'
    renderApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-sub-detail').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const item = submissionsData.find((s) => s.id === id)
      if (item) {
        state.activePaperDetail = item
        state.modal = 'detailPaper'
        renderApp()
      }
    })
  })

  const saveDecisionDraftFromDom = () => {
    const sub = state.activePaperDetail
    if (!sub) return
    const sel = document.getElementById('decision-select') as HTMLSelectElement | null
    const notesEl = document.getElementById('decision-notes') as HTMLTextAreaElement | null
    const deadlineEl = document.getElementById('decision-deadline') as HTMLInputElement | null
    if (!sel && !notesEl) return
    decisionFormDraft = {
      paperId: sub.id,
      status: (sel?.value as PaperStatus) || sub.status,
      notes: notesEl ? notesEl.value : sub.decisionNotes || '',
      deadline: deadlineEl ? formatIsoToIndonesianDate(deadlineEl.value, '14 Nov 2026') : sub.revisionDeadline || '14 Nov 2026',
    }
  }

  document.querySelectorAll<HTMLButtonElement>('.btn-adm-open-preview').forEach((btn) => {
    btn.addEventListener('click', () => {
      saveDecisionDraftFromDom()
      const docType = (btn.getAttribute('data-doc') as AdminDocType) || 'manuscript'
      const back = (btn.getAttribute('data-back') as 'detailPaper' | 'decisionModal' | 'publicationModal') || 'detailPaper'
      state.previewDocType = docType
      state.previewBackModal = back
      state.modal = 'previewPaper'
      renderApp()
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-preview-switch-doc').forEach((btn) => {
    btn.addEventListener('click', () => {
      const docType = (btn.getAttribute('data-doc') as AdminDocType) || 'manuscript'
      state.previewDocType = docType
      renderApp()
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-adm-open-newtab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sub = state.activePaperDetail
      if (!sub) return
      const docType = (btn.getAttribute('data-doc') as AdminDocType) || 'manuscript'
      window.open(appendAuthTokenToUrl(getAdminDocDownloadUrl(sub.id, docType, true)), '_blank')
    })
  })

  document.getElementById('btn-back-detail-paper')?.addEventListener('click', () => {
    state.modal = state.previewBackModal || 'detailPaper'
    renderApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-adm-download-doc').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sub = state.activePaperDetail
      if (!sub) return
      const docType = (btn.getAttribute('data-doc') as AdminDocType) || 'manuscript'
      const doc = getAdminAvailableDocs(sub).find((d) => d.type === docType)
      window.open(getAdminDocDownloadUrl(sub.id, docType, false), '_blank')
      showAdminToast(`Mengunduh file ${doc?.filename || sub.manuscriptFile}...`)
    })
  })

  document.getElementById('form-assign-reviewer-paper')?.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!state.activePaperDetail) return
    const revId = (document.getElementById('assign-rev-select') as HTMLSelectElement)?.value
    const deadlineRaw = (document.getElementById('assign-rev-deadline') as HTMLInputElement)?.value.trim()
    const deadline = formatIsoToIndonesianDate(deadlineRaw, '5 Nov 2026')
    assignReviewerToPaper(state.activePaperDetail.id, revId, deadline)
    renderApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-unassign-reviewer').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const assignId = btn.getAttribute('data-assign-id') || '0'
      const paperId = btn.getAttribute('data-paper-id') || ''
      const reviewerName = btn.getAttribute('data-reviewer') || ''
      if (!paperId || !reviewerName) return
      if (!confirm(`Hapus penugasan reviewer "${reviewerName}" dari makalah ${paperId}?`)) return
      try {
        await apiRequest(
          `/api/assignments/${encodeURIComponent(assignId || '0')}?paperId=${encodeURIComponent(paperId)}&reviewerName=${encodeURIComponent(reviewerName)}`,
          { method: 'DELETE' }
        )
        await hydrateAdminFromApi()
        if (state.activePaperDetail?.id === paperId) {
          state.activePaperDetail = submissionsData.find((s) => s.id === paperId) || state.activePaperDetail
        }
        renderApp()
        showAdminToast(`Penugasan ${reviewerName} pada ${paperId} berhasil dihapus.`)
      } catch (err) {
        showAdminToast(err instanceof Error ? err.message : 'Gagal menghapus penugasan reviewer.')
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-sub-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const item = submissionsData.find((s) => s.id === id)
      if (item) {
        state.editingSubmission = { ...item }
        state.modal = 'editSubmission'
        renderApp()
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-sub-delete').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const index = submissionsData.findIndex((s) => s.id === id)
      if (index !== -1 && confirm(`Apakah Anda yakin ingin menghapus paper "${submissionsData[index].title}" (${id})?`)) {
        submissionsData.splice(index, 1)
        if (id) apiRequest(`/api/submissions/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {})
        renderApp()
        showAdminToast(`Paper ${id} berhasil dihapus.`)
      }
    })
  })

  document.getElementById('form-edit-submission')?.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!state.editingSubmission) return
    const id = state.editingSubmission.id
    const item = submissionsData.find((s) => s.id === id)
    if (item) {
      item.title = (document.getElementById('edit-sub-title') as HTMLInputElement)?.value.trim()
      item.author = (document.getElementById('edit-sub-author') as HTMLInputElement)?.value.trim()
      item.status = (document.getElementById('edit-sub-status') as HTMLSelectElement)?.value as PaperStatus
      item.date = formatIsoToIndonesianDate((document.getElementById('edit-sub-date') as HTMLInputElement)?.value.trim(), item.date)
      apiRequest(`/api/submissions/${encodeURIComponent(item.id)}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: item.title,
          author: item.author,
          status: item.status,
        }),
      }).catch(() => {})
    }
    showAdminToast(`Data paper ${id} berhasil diperbarui!`)
    closeModals()
  })

  // REVIEWERS
  const revSearchInput = document.getElementById('input-reviewer-search') as HTMLInputElement | null
  revSearchInput?.addEventListener('input', (e) => {
    state.reviewerSearch = (e.target as HTMLInputElement).value
    renderApp()
    const reInput = document.getElementById('input-reviewer-search') as HTMLInputElement | null
    if (reInput) {
      reInput.focus()
      reInput.setSelectionRange(reInput.value.length, reInput.value.length)
    }
  })

  document.getElementById('btn-add-reviewer')?.addEventListener('click', () => {
    state.modal = 'tambahReviewer'
    renderApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-rev-assign').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const rev = reviewersData.find((r) => r.id === id)
      if (rev) {
        state.editingReviewer = { ...rev }
        state.modal = 'assignToReviewer'
        renderApp()
      }
    })
  })

  document.getElementById('form-assign-to-rev')?.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!state.editingReviewer) return
    const paperId = (document.getElementById('rev-assign-paper') as HTMLSelectElement)?.value
    const deadlineRaw = (document.getElementById('rev-assign-deadline') as HTMLInputElement)?.value.trim()
    const deadline = formatIsoToIndonesianDate(deadlineRaw, '5 Nov 2026')
    assignReviewerToPaper(paperId, state.editingReviewer.id, deadline)
    closeModals()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-rev-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const rev = reviewersData.find((r) => r.id === id)
      if (rev) {
        rev.status = rev.status === 'Aktif' ? 'Nonaktif' : 'Aktif'
        apiRequest(`/api/reviewers/${encodeURIComponent(rev.id)}/toggle`, { method: 'PATCH' }).catch(() => {})
        renderApp()
        showAdminToast(`Reviewer ${rev.name} kini berstatus ${rev.status}.`)
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-rev-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const item = reviewersData.find((r) => r.id === id)
      if (item) {
        state.editingReviewer = { ...item }
        state.modal = 'editReviewer'
        renderApp()
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-rev-delete').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const index = reviewersData.findIndex((r) => r.id === id)
      if (index !== -1 && confirm(`Apakah Anda yakin ingin menghapus reviewer "${reviewersData[index].name}" (${id})?`)) {
        const name = reviewersData[index].name
        reviewersData.splice(index, 1)
        renderApp()
        showAdminToast(`Reviewer ${name} berhasil dihapus.`)
      }
    })
  })

  document.getElementById('form-tambah-reviewer')?.addEventListener('submit', (e) => {
    e.preventDefault()
    const name = (document.getElementById('add-rev-name') as HTMLInputElement)?.value.trim()
    const email = (document.getElementById('add-rev-email') as HTMLInputElement)?.value.trim()
    const inst = (document.getElementById('add-rev-inst') as HTMLInputElement)?.value.trim()
    const expertise = (document.getElementById('add-rev-expertise') as HTMLInputElement)?.value.trim()

    if (name && email && inst) {
      const tempRev: ReviewerItem = {
        id: 'RV-0' + (reviewersData.length + 32),
        name,
        email,
        institution: inst,
        expertise: expertise || 'Computer Science',
        paperCount: 0,
        status: 'Aktif',
      }
      reviewersData.push(tempRev)
      apiRequest<{ reviewer: ReviewerItem }>('/api/reviewers', {
        method: 'POST',
        body: JSON.stringify({ name, email, institution: inst, expertise: expertise || 'Computer Science' }),
      })
        .then((res) => {
          if (res?.reviewer) Object.assign(tempRev, res.reviewer)
        })
        .catch(() => {})
      showAdminToast(`Reviewer ${name} berhasil ditambahkan!`)
      closeModals()
    }
  })

  document.getElementById('form-edit-reviewer')?.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!state.editingReviewer) return
    const item = reviewersData.find((r) => r.id === state.editingReviewer!.id)
    if (item) {
      item.name = (document.getElementById('edit-rev-name') as HTMLInputElement)?.value.trim()
      item.email = (document.getElementById('edit-rev-email') as HTMLInputElement)?.value.trim()
      item.institution = (document.getElementById('edit-rev-inst') as HTMLInputElement)?.value.trim()
      item.expertise = (document.getElementById('edit-rev-expertise') as HTMLInputElement)?.value.trim()
      item.paperCount = parseInt((document.getElementById('edit-rev-count') as HTMLInputElement)?.value || '0', 10)
      item.status = (document.getElementById('edit-rev-status') as HTMLSelectElement)?.value as ReviewerItem['status']
      apiRequest(`/api/reviewers/${encodeURIComponent(item.id)}`, {
        method: 'PUT',
        body: JSON.stringify(item),
      }).catch(() => {})
    }
    showAdminToast(`Data reviewer berhasil diperbarui!`)
    closeModals()
  })

  // MONITORING
  document.getElementById('select-monitoring-reviewer')?.addEventListener('change', (e) => {
    state.monitoringReviewerFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })
  document.getElementById('select-monitoring-status')?.addEventListener('change', (e) => {
    state.monitoringStatusFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })
  document.getElementById('btn-send-reminder')?.addEventListener('click', () => {
    reminderTargetDraft = {
      reviewerName: state.monitoringReviewerFilter,
      status: state.monitoringStatusFilter,
      paperId: '',
    }
    state.modal = 'kirimPengingat'
    renderApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-row-remind').forEach((btn) => {
    btn.addEventListener('click', () => {
      const paperId = btn.getAttribute('data-paper-id') || ''
      const reviewerName = btn.getAttribute('data-reviewer') || 'all'
      reminderTargetDraft = {
        reviewerName,
        status: 'all',
        paperId,
      }
      state.modal = 'kirimPengingat'
      renderApp()
    })
  })

  document.getElementById('form-send-reminder')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const note = (document.getElementById('reminder-note-input') as HTMLTextAreaElement)?.value.trim() || ''
    try {
      const resp = await apiRequest<{
        sentCount: number
        recipients: string[]
        emailStatus?: {
          configured: boolean
          sentCount: number
          emailedRecipients: string[]
          emailErrors: Array<{ reviewer: string; email: string; error: string }>
          skippedNoEmail: string[]
        }
      }>('/api/monitoring/remind', {
        method: 'POST',
        body: JSON.stringify({
          reviewerName: reminderTargetDraft.reviewerName,
          status: reminderTargetDraft.status,
          paperId: reminderTargetDraft.paperId,
          note,
        }),
      })
      closeModals()
      const es = resp.emailStatus
      if (es && es.sentCount > 0) {
        showAdminToast(
          `Pengingat terkirim ke dashboard & email ${es.emailedRecipients.join(', ')} (${resp.sentCount} tugas review).`
        )
      } else {
        showAdminToast(
          `Pengingat terkirim ke notifikasi & dashboard ${resp.recipients.join(', ')} (${resp.sentCount} tugas review).`
        )
      }
      void hydrateAdminFromApi()
    } catch (err) {
      showAdminToast(err instanceof Error ? err.message : 'Gagal mengirim pengingat ke reviewer.')
    }
  })

  // DECISIONS
  const decSearch = document.getElementById('input-decision-search') as HTMLInputElement | null
  decSearch?.addEventListener('input', (e) => {
    state.decisionSearch = (e.target as HTMLInputElement).value
    renderApp()
    const reInput = document.getElementById('input-decision-search') as HTMLInputElement | null
    if (reInput) {
      reInput.focus()
      reInput.setSelectionRange(reInput.value.length, reInput.value.length)
    }
  })

  document.getElementById('select-decision-conf')?.addEventListener('change', (e) => {
    state.decisionConferenceFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  document.getElementById('select-decision-filter')?.addEventListener('change', (e) => {
    state.decisionFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-open-decision').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const item = submissionsData.find((s) => s.id === id)
      if (item) {
        decisionFormDraft = null
        state.activePaperDetail = item
        state.decisionPreviewDoc = item.revisionFile ? 'revision' : 'manuscript'
        state.modal = 'decisionModal'
        renderApp()
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-dec-toggle-preview').forEach((btn) => {
    btn.addEventListener('click', () => {
      saveDecisionDraftFromDom()
      const docType = (btn.getAttribute('data-doc') as AdminDocType) || 'manuscript'
      state.decisionPreviewDoc = state.decisionPreviewDoc === docType ? null : docType
      renderApp()
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-dec-switch-doc').forEach((btn) => {
    btn.addEventListener('click', () => {
      saveDecisionDraftFromDom()
      const docType = (btn.getAttribute('data-doc') as AdminDocType) || 'manuscript'
      state.decisionPreviewDoc = docType
      renderApp()
    })
  })

  document.getElementById('btn-dec-hide-preview')?.addEventListener('click', () => {
    saveDecisionDraftFromDom()
    state.decisionPreviewDoc = null
    renderApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-open-loa').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const item = submissionsData.find((s) => s.id === id)
      if (item) {
        state.activePaperDetail = item
        state.modal = 'loaModal'
        renderApp()
      }
    })
  })

  document.getElementById('btn-print-loa')?.addEventListener('click', () => {
    window.print()
  })

  document.getElementById('decision-select')?.addEventListener('change', (e) => {
    const val = (e.target as HTMLSelectElement).value
    const wrap = document.getElementById('decision-deadline-wrap')
    if (wrap) {
      wrap.style.display = val === 'Revision Required' ? '' : 'none'
    }
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-dec-template').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tpl = btn.getAttribute('data-tpl')
      const textarea = document.getElementById('decision-notes') as HTMLTextAreaElement | null
      const sel = document.getElementById('decision-select') as HTMLSelectElement | null
      const wrap = document.getElementById('decision-deadline-wrap')
      if (!textarea) return
      if (tpl === 'accept') {
        if (sel) sel.value = 'Accepted'
        if (wrap) wrap.style.display = 'none'
        textarea.value = 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).'
      } else if (tpl === 'revision') {
        if (sel) sel.value = 'Revision Required'
        if (wrap) wrap.style.display = ''
        textarea.value = 'Makalah Anda memerlukan revisi sesuai komentar reviewer. Harap unggah naskah perbaikan beserta catatan revisi sebelum batas waktu yang ditentukan.'
      } else if (tpl === 'reject') {
        if (sel) sel.value = 'Rejected'
        if (wrap) wrap.style.display = 'none'
        textarea.value = 'Terima kasih telah mengirimkan makalah. Berdasarkan evaluasi reviewer, makalah belum dapat diterima pada konferensi kali ini.'
      }
    })
  })

  document.getElementById('form-save-decision')?.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!state.activePaperDetail) return
    const status = (document.getElementById('decision-select') as HTMLSelectElement)?.value as PaperStatus
    const notes = (document.getElementById('decision-notes') as HTMLTextAreaElement)?.value.trim()
    const deadlineRaw = (document.getElementById('decision-deadline') as HTMLInputElement)?.value.trim()
    const deadlineVal = formatIsoToIndonesianDate(deadlineRaw, '')
    const item = submissionsData.find((s) => s.id === state.activePaperDetail!.id)
    if (item) {
      item.status = status
      item.decisionNotes = notes
      if (status === 'Revision Required' && deadlineVal) {
        item.revisionDeadline = deadlineVal
      }
      if (!item.decisionHistory) item.decisionHistory = []
      const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
      item.decisionHistory.push({
        round: item.decisionHistory.length + 1,
        date: dateStr,
        status,
        notes: notes || undefined,
        revisionDeadline: status === 'Revision Required' && deadlineVal ? deadlineVal : undefined,
      })

      activitiesData.unshift({
        id: String(Date.now()),
        text: `Keputusan ${status} dikirim ke ${item.author} (${item.id})`,
        time: 'Baru saja',
        isGreen: true,
      })
      apiRequest(`/api/submissions/${encodeURIComponent(item.id)}/decision`, {
        method: 'POST',
        body: JSON.stringify({
          status,
          notes,
          revisionDeadline: status === 'Revision Required' ? deadlineVal : undefined,
        }),
      }).catch(() => {})
      showAdminToast(`Keputusan "${status}" untuk ${item.id} disimpan & notifikasi dikirim ke ${item.author}!`)
    }
    closeModals()
  })

  // SESSIONS & PUBLICATION
  document.querySelectorAll<HTMLButtonElement>('.sessions-tab-item').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const tab = tabBtn.getAttribute('data-session-tab') as 'sessions' | 'proceedings'
      if (tab) {
        state.sessionsSubTab = tab
        renderApp()
      }
    })
  })

  document.getElementById('btn-add-session')?.addEventListener('click', () => {
    state.editingSession = null
    state.modal = 'tambahSesi'
    renderApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-ses-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const ses = sessionsData.find((s) => s.id === id)
      if (ses) {
        state.editingSession = { ...ses }
        state.modal = 'editSesi'
        renderApp()
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-ses-delete').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const idx = sessionsData.findIndex((s) => s.id === id)
      if (idx !== -1 && confirm(`Hapus sesi "${sessionsData[idx].name}"?`)) {
        sessionsData.splice(idx, 1)
        if (id) apiRequest(`/api/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {})
        renderApp()
        showAdminToast('Sesi presentasi berhasil dihapus.')
      }
    })
  })

  document.getElementById('form-tambah-sesi')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const confId = (document.getElementById('add-session-conf') as HTMLSelectElement)?.value || 'icti2026'
    const confObj = seminarsData.find((c) => c.id === confId) || seminarsData[0]
    const name = (document.getElementById('add-session-name') as HTMLInputElement)?.value.trim()
    const timeRaw = (document.getElementById('add-session-time') as HTMLInputElement)?.value.trim()
    const time = formatDatetimeLocalToSessionTime(timeRaw)
    const location = (document.getElementById('add-session-location') as HTMLInputElement)?.value.trim()
    const chair = (document.getElementById('add-session-chair') as HTMLInputElement)?.value.trim()
    const checkedPaperIds = Array.from(document.querySelectorAll<HTMLInputElement>('.chk-session-paper:checked')).map((el) => el.value)

    const ineligibleId = checkedPaperIds.find((pid) => {
      const sub = submissionsData.find((s) => s.id === pid)
      return !sub || !isPaperEligibleForSession(sub)
    })
    if (ineligibleId) {
      showAdminToast(`Makalah ${ineligibleId} belum mengirimkan Final Paper dan tidak dapat dijadwalkan.`)
      return
    }

    if (state.editingSession) {
      const target = sessionsData.find((s) => s.id === state.editingSession!.id)
      if (target) {
        try {
          const res = await apiRequest<{ session: SessionItem }>(`/api/sessions/${encodeURIComponent(target.id)}`, {
            method: 'PUT',
            body: JSON.stringify({
              conferenceId: confObj.id,
              conference: confObj.shortName,
              name,
              time,
              location,
              chair,
              paperIds: checkedPaperIds,
            }),
          })
          if (res?.session) Object.assign(target, res.session)
        } catch (err) {
          showAdminToast(err instanceof Error ? err.message : 'Gagal memperbarui sesi.')
          return
        }
      }
      showAdminToast(`Sesi "${name}" berhasil diperbarui!`)
    } else if (name) {
      try {
        const res = await apiRequest<{ session: SessionItem }>('/api/sessions', {
          method: 'POST',
          body: JSON.stringify({
            conferenceId: confObj.id,
            conference: confObj.shortName,
            name,
            time: time || '14 Nov • 09:00',
            location: location || 'Ruang A',
            chair: chair || 'Belum ditentukan',
            paperIds: checkedPaperIds,
          }),
        })
        if (res?.session) sessionsData.push(res.session)
      } catch (err) {
        showAdminToast(err instanceof Error ? err.message : 'Gagal menambahkan sesi.')
        return
      }
      showAdminToast(`Sesi "${name}" berhasil ditambahkan!`)
    }
    closeModals()
  })

  // PUBLICATION ACTIONS
  document.querySelectorAll<HTMLInputElement>('.chk-pub-paper').forEach((chk) => {
    chk.addEventListener('change', () => {
      const id = chk.getAttribute('data-id')
      if (!id) return
      if (chk.checked) {
        if (!state.selectedPublishIds.includes(id)) state.selectedPublishIds.push(id)
      } else {
        state.selectedPublishIds = state.selectedPublishIds.filter((x) => x !== id)
      }
      renderApp()
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-pub-inspect').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const item = submissionsData.find((s) => s.id === id)
      if (item) {
        state.activePaperDetail = item
        state.modal = 'publicationModal'
        renderApp()
      }
    })
  })

  document.getElementById('form-save-pub-meta')?.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!state.activePaperDetail) return
    const item = submissionsData.find((s) => s.id === state.activePaperDetail!.id)
    if (item) {
      item.publicationInfo.proceedings = (document.getElementById('pub-proc') as HTMLInputElement)?.value.trim()
      item.publicationInfo.volume = (document.getElementById('pub-vol') as HTMLInputElement)?.value.trim()
      item.publicationInfo.isbn = (document.getElementById('pub-isbn') as HTMLInputElement)?.value.trim()
      item.publicationInfo.doi = (document.getElementById('pub-doi') as HTMLInputElement)?.value.trim()
      item.publicationInfo.pages = (document.getElementById('pub-pages') as HTMLInputElement)?.value.trim()
      apiRequest(`/api/submissions/${encodeURIComponent(item.id)}/publication`, {
        method: 'PUT',
        body: JSON.stringify({ ...item.publicationInfo, publishNow: false }),
      }).catch(() => {})
      showAdminToast(`Metadata publikasi ${item.id} berhasil disimpan!`)
    }
    closeModals()
  })

  const publishIds = async (ids: string[]) => {
    if (!ids.length) {
      showAdminToast('Pilih minimal 1 makalah berstatus Camera Ready yang sudah lunas pembayarannya.')
      return
    }
    const unpaid = ids.filter((id) => {
      const item = submissionsData.find((s) => s.id === id)
      return item && !getPresenterPaymentInfo(item).paid
    })
    if (unpaid.length > 0) {
      showAdminToast(`Makalah ${unpaid.join(', ')} belum dapat dipublikasikan karena presenter belum melunasi registrasi seminar.`)
      return
    }
    try {
      const res = await apiRequest<{ ok: boolean; publishedCount: number; blockedIds?: string[] }>(
        '/api/submissions/publish-batch',
        {
          method: 'POST',
          body: JSON.stringify({ paperIds: ids }),
        }
      )
      state.selectedPublishIds = []
      await hydrateAdminFromApi()
      showAdminToast(`${res.publishedCount} makalah berhasil dipublikasikan (Published)!`)
    } catch (err) {
      showAdminToast(err instanceof Error ? err.message : 'Gagal mempublikasikan makalah.')
    }
  }

  document.querySelectorAll<HTMLButtonElement>('.btn-pub-publish').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      if (id) void publishIds([id])
    })
  })

  document.getElementById('btn-publish-selected')?.addEventListener('click', () => {
    void publishIds(state.selectedPublishIds)
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-pub-return').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const item = submissionsData.find((s) => s.id === id)
      if (item) {
        state.activePaperDetail = item
        state.modal = 'returnFinalModal'
        renderApp()
      }
    })
  })

  document.getElementById('form-return-final')?.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!state.activePaperDetail) return
    const reason = (document.getElementById('return-reason') as HTMLTextAreaElement)?.value.trim()
    const item = submissionsData.find((s) => s.id === state.activePaperDetail!.id)
    if (item) {
      item.status = 'Accepted'
      item.finalReturnedReason = reason
      apiRequest(`/api/submissions/${encodeURIComponent(item.id)}/return-final`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }).catch(() => {})
      showAdminToast(`File final ${item.id} dikembalikan ke Author: "${reason}"`)
    }
    closeModals()
  })

  // SETTINGS & MANAGE ALL ACCOUNTS
  document.getElementById('input-users-search')?.addEventListener('input', (e) => {
    state.usersSearch = (e.target as HTMLInputElement).value
    renderApp()
    const el = document.getElementById('input-users-search') as HTMLInputElement | null
    el?.focus()
    el?.setSelectionRange(state.usersSearch.length, state.usersSearch.length)
  })

  document.getElementById('select-users-role')?.addEventListener('change', (e) => {
    state.usersRoleFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  document.getElementById('btn-add-user')?.addEventListener('click', () => {
    state.editingUser = null
    state.modal = 'tambahAkun'
    renderApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-user-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.getAttribute('data-id'))
      const found = usersData.find((u) => u.id === id)
      if (found) {
        state.editingUser = { ...found }
        state.modal = 'editAkun'
        renderApp()
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-user-delete').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = Number(btn.getAttribute('data-id'))
      const found = usersData.find((u) => u.id === id)
      if (!found || !confirm(`Hapus akun ${found.name} (${found.email}) secara permanen?\nSeluruh data terkait akun ini (makalah, registrasi, transaksi, penugasan review, dan notifikasi) juga akan ikut dihapus permanen.`)) return
      try {
        await apiRequest(`/api/admin/users/${id}`, { method: 'DELETE' })
        showAdminToast(`Akun ${found.name} berhasil dihapus.`)
        await hydrateAdminFromApi()
      } catch (err) {
        showAdminToast(err instanceof Error ? err.message : 'Gagal menghapus akun.')
      }
    })
  })

  document.getElementById('akun-role')?.addEventListener('change', (e) => {
    const val = (e.target as HTMLSelectElement).value
    const wrap = document.getElementById('akun-reviewer-fields')
    if (wrap) wrap.style.display = val === 'reviewer' ? '' : 'none'
  })

  document.getElementById('form-manage-account')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const name = (document.getElementById('akun-name') as HTMLInputElement)?.value.trim()
    const email = (document.getElementById('akun-email') as HTMLInputElement)?.value.trim()
    const role = ((document.getElementById('akun-role') as HTMLSelectElement)?.value || 'author') as ManagedUserItem['role']
    const institution = (document.getElementById('akun-institution') as HTMLInputElement)?.value.trim()
    const expertise = (document.getElementById('akun-expertise') as HTMLInputElement)?.value.trim()
    const status = ((document.getElementById('akun-status') as HTMLSelectElement)?.value || 'Aktif') as 'Aktif' | 'Nonaktif'
    const passwordVal = (document.getElementById('akun-password') as HTMLInputElement)?.value || ''

    if (passwordVal && passwordVal.length < 8) {
      showAdminToast('Kata sandi minimal harus 8 karakter.')
      return
    }

    try {
      if (state.editingUser) {
        const resp = await apiRequest<{ user: ManagedUserItem; token?: string }>(
          `/api/admin/users/${state.editingUser.id}`,
          {
            method: 'PUT',
            body: JSON.stringify({
              name,
              email,
              institution,
              role,
              status,
              expertise,
              newPassword: passwordVal || undefined,
            }),
          }
        )
        if (resp.token) {
          adminProfile.name = resp.user.name
          adminProfile.email = resp.user.email
          const existingSession = getSavedAuthSession()
          saveAuthSession({
            user: { id: resp.user.id, name: resp.user.name, email: resp.user.email, institution: resp.user.institution, role: 'admin' },
            token: resp.token,
            remember: existingSession?.remember ?? true,
          })
        }
        showAdminToast(`Akun ${resp.user.name} berhasil diperbarui!`)
      } else {
        const resp = await apiRequest<{ user: ManagedUserItem }>('/api/admin/users', {
          method: 'POST',
          body: JSON.stringify({
            name,
            email,
            institution,
            role,
            expertise,
            password: passwordVal,
          }),
        })
        showAdminToast(`Akun baru ${resp.user.name} (${resp.user.role}) berhasil ditambahkan!`)
      }
      closeModals()
      await hydrateAdminFromApi()
    } catch (err) {
      showAdminToast(err instanceof Error ? err.message : 'Gagal menyimpan data akun.')
    }
  })

  // MODAL CLOSE & EXPORT
  document.querySelectorAll('#btn-close-modal, #btn-cancel-modal').forEach((el) => {
    el.addEventListener('click', closeModals)
  })
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModals()
  })

  document.getElementById('btn-confirm-export')?.addEventListener('click', () => {
    const fmt =
      (document.querySelector<HTMLInputElement>('input[name="export-fmt"]:checked')?.value as 'csv' | 'pdf') || 'csv'
    const stamp = new Date().toISOString().slice(0, 10)

    const triggerBlobDownload = (blob: Blob, filename: string) => {
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    if (fmt === 'csv') {
      const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
      const header = ['ID', 'Judul', 'Author', 'Afiliasi', 'Email', 'Seminar', 'Track', 'Status', 'Tanggal', 'Reviewer', 'Nilai Rata-rata', 'DOI']
      const rows = submissionsData.map((s) => {
        const revs = monitoringData
          .filter((m) => m.paperId === s.id)
          .map((m) => m.reviewer)
          .join('; ')
        return [
          s.id,
          s.title,
          s.author,
          s.affiliation,
          s.authorEmail,
          s.conference,
          s.category,
          s.status,
          s.date,
          revs || '-',
          getPaperAvgScore(s.id),
          s.publicationInfo?.doi || '-',
        ]
          .map(esc)
          .join(',')
      })
      const csvText = '\uFEFF' + [header.map(esc).join(','), ...rows].join('\r\n')
      triggerBlobDownload(new Blob([csvText], { type: 'text/csv;charset=utf-8;' }), `PubDesk_Submissions_${stamp}.csv`)
      showAdminToast(`Ekspor CSV (${submissionsData.length} makalah) berhasil diunduh.`)
      closeModals()
      return
    }

    const pdfSafe = (v: string) => v.replace(/[^\x20-\x7E]/g, ' ').replace(/([()\\])/g, '\\$1')
    const lines: string[] = [
      `Tanggal Ekspor: ${stamp} | Total Makalah: ${submissionsData.length}`,
      '--------------------------------------------------------------------------',
    ]
    for (const s of submissionsData) {
      const revs = monitoringData
        .filter((m) => m.paperId === s.id)
        .map((m) => m.reviewer)
        .join(', ')
      lines.push(`${s.id} | [${s.status}] | ${s.conference} | Skor: ${getPaperAvgScore(s.id)}`)
      lines.push(`  Judul : ${s.title.slice(0, 74)}`)
      lines.push(`  Author: ${s.author.slice(0, 36)} (${s.affiliation.slice(0, 30)})`)
      lines.push(`  Rev   : ${(revs || 'Belum ditugaskan').slice(0, 68)}`)
      lines.push('')
    }

    const linesPerPage = 42
    const chunks: string[][] = []
    for (let i = 0; i < lines.length; i += linesPerPage) {
      chunks.push(lines.slice(i, i + linesPerPage))
    }
    if (chunks.length === 0) chunks.push(['Tidak ada data submission.'])

    const totalPages = chunks.length
    const fontObjId = 3 + totalPages * 2
    const pageObjIds = chunks.map((_, i) => 3 + i * 2)
    const objs: string[] = []
    objs.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')
    objs.push(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${totalPages} >>\nendobj\n`)

    chunks.forEach((pageLines, idx) => {
      const pageId = 3 + idx * 2
      const contentId = pageId + 1
      const streamLines = [
        'BT',
        '/F1 12 Tf',
        '42 790 Td',
        `(PubDesk - Rekapitulasi Paper Submissions \\(Hal. ${idx + 1}/${totalPages}\\)) Tj`,
        '/F1 9 Tf',
        '0 -20 Td',
        ...pageLines.flatMap((line) => [`(${pdfSafe(line)}) Tj`, '0 -16 Td']),
        'ET',
      ].join('\n')
      objs.push(
        `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${fontObjId} 0 R >> >> >>\nendobj\n`
      )
      objs.push(`${contentId} 0 obj\n<< /Length ${streamLines.length} >>\nstream\n${streamLines}\nendstream\nendobj\n`)
    })

    objs.push(`${fontObjId} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`)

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
    triggerBlobDownload(new Blob([pdf], { type: 'application/pdf' }), `PubDesk_Submissions_${stamp}.pdf`)
    showAdminToast(`Laporan PDF (${submissionsData.length} makalah) berhasil diunduh.`)
    closeModals()
  })

  document.getElementById('btn-admin-bell')?.addEventListener('click', () => {
    const pendingCount = monitoringData.filter((m) => m.status !== 'Selesai').length
    const lateCount = monitoringData.filter((m) => m.status === 'Terlambat').length
    showAdminToast(
      pendingCount > 0
        ? `${pendingCount} review masih dalam proses (${lateCount} terlambat).`
        : 'Seluruh penugasan review saat ini telah selesai.'
    )
  })
}

// ─────────────────────────────────────────
// INITIALIZATION — pulihkan posisi halaman saat refresh
// ─────────────────────────────────────────
restoreAdminViewState()
renderApp()
if (state.isLoggedIn) {
  hydrateAdminFromApi()
}
