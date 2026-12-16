import './admin.css'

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
}

interface ParticipantRegItem {
  id: string
  seminarId: string
  seminarName: string
  name: string
  email: string
  institution: string
  category: string
  status: 'Terdaftar' | 'Menunggu Verifikasi' | 'Dibatalkan'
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
  paperId: string
  reviewer: string
  assignedDate: string
  deadline: string
  status: 'Selesai' | 'Dalam proses' | 'Terlambat'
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

// ─────────────────────────────────────────
// STATE MANAGEMENT
// ─────────────────────────────────────────
interface AdminState {
  isLoggedIn: boolean
  currentTab: AdminTab
  seminarsSubTab: 'daftar' | 'peserta'
  pesertaSeminarFilter: string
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
    | null
  activePaperDetail: SubmissionItem | null
  editingSubmission: SubmissionItem | null
  editingReviewer: ReviewerItem | null
  editingSeminar: SeminarItem | null
  editingSession: SessionItem | null
  sessionsSubTab: 'sessions' | 'proceedings'
}

const adminProfile = {
  name: 'Admin PubDesk',
  email: 'admin@pubdesk.org',
}

let ADMIN_EMAIL = 'admin@pubdesk.org'
let ADMIN_PASSWORD = 'admin123'
let adminMobileMenuOpen = false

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
      })
    )
  } catch {
    // ignore storage errors
  }
}

function restoreAdminViewState(): void {
  try {
    const raw = sessionStorage.getItem(ADMIN_VIEW_STATE_KEY)
    if (!raw) return
    const saved = JSON.parse(raw) as {
      isLoggedIn?: boolean
      currentTab?: AdminTab
      seminarsSubTab?: 'daftar' | 'peserta'
      sessionsSubTab?: 'sessions' | 'proceedings'
    }
    if (typeof saved.isLoggedIn === 'boolean') state.isLoggedIn = saved.isLoggedIn
    if (saved.currentTab) state.currentTab = saved.currentTab
    if (saved.seminarsSubTab) state.seminarsSubTab = saved.seminarsSubTab
    if (saved.sessionsSubTab) state.sessionsSubTab = saved.sessionsSubTab
  } catch {
    // ignore invalid JSON
  }
}

const state: AdminState = {
  isLoggedIn: false,
  currentTab: 'dashboard',
  seminarsSubTab: 'daftar',
  pesertaSeminarFilter: 'all',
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
  editingSubmission: null,
  editingReviewer: null,
  editingSeminar: null,
  editingSession: null,
  sessionsSubTab: 'sessions',
}

const seminarsData: SeminarItem[] = [
  {
    id: 'icti2026',
    shortName: 'ICTI 2026',
    title: 'International Conference on Technology and Innovation 2026',
    tagline: 'Beyond Ideas, shaping tomorrow.',
    location: 'Jakarta Convention Center',
    dates: '12–14 November 2026',
    dateRange: 'Jakarta • 12–14 Nov',
    deadline: '20 Okt 2026',
    announcementDate: '1 Nov 2026',
    cameraReadyDate: '6 Nov 2026',
    conferenceStartDate: '12 Nov 2026',
    description:
      'Konferensi internasional untuk peneliti, praktisi, dan akademisi berbagi inovasi terkini di bidang teknologi dan transformasi digital.',
    topics: [
      'Artificial Intelligence dan Data Science',
      'Information Systems',
      'Cyber Security',
      'Digital Innovation',
      'Cloud Computing & Edge Intelligence',
      'Human-Computer Interaction',
    ],
    cfpSummary:
      'ICTI 2026 mengundang peneliti, akademisi, dan praktisi industri untuk mengirimkan makalah penelitian orisinal yang belum pernah dipublikasikan maupun sedang direview di konferensi atau jurnal lain.',
    cfpRequirements: [
      'Makalah ditulis dalam Bahasa Indonesia atau Bahasa Inggris sepanjang 6–8 halaman sesuai template resmi.',
      'Format dokumen unggahan wajib PDF dengan ukuran maksimal 10 MB.',
      'Seluruh makalah melewati proses double-blind peer review.',
      'Makalah yang diterima wajib mengunggah versi Camera Ready untuk diterbitkan dalam prosiding ber-ISBN.',
    ],
    registrationTerms: [
      'Setiap makalah yang diterima wajib memiliki minimal 1 penulis terdaftar sebagai Presenter.',
      'Biaya registrasi mencakup akses seluruh sesi paralel, e-sertifikat, dan prosiding digital.',
      'Harga belum termasuk PPN 11%. Pembatalan setelah batas camera-ready tidak dapat dilakukan pengembalian dana.',
    ],
    fees: [
      { category: 'Mahasiswa', earlyBird: 'Rp 500.000', regular: 'Rp 750.000', onSite: 'Rp 900.000' },
      { category: 'Akademisi', earlyBird: 'Rp 1.200.000', regular: 'Rp 1.500.000', onSite: 'Rp 1.800.000' },
      { category: 'Profesional', earlyBird: 'Rp 1.800.000', regular: 'Rp 2.200.000', onSite: 'Rp 2.500.000' },
      { category: 'Pendengar', earlyBird: 'Rp 300.000', regular: 'Rp 400.000', onSite: 'Rp 500.000' },
    ],
    timeline: [
      { label: 'Call for Paper', date: '15 Sep 2026', status: 'done' },
      { label: 'Batas Submit', date: '20 Okt 2026', status: 'active' },
      { label: 'Review', date: '1 Nov 2026', status: 'upcoming' },
      { label: 'Konferensi', date: '12 Nov 2026', status: 'upcoming' },
    ],
    registrationOpen: true,
  },
  {
    id: 'icsd2026',
    shortName: 'ICSD 2026',
    title: 'International Conference on Software Development 2026',
    tagline: 'Building the future, one line at a time.',
    location: 'Bandung Convention Hall',
    dates: '4–6 Desember 2026',
    dateRange: 'Bandung • 4–6 Des',
    deadline: '5 Nov 2026',
    announcementDate: '20 Nov 2026',
    cameraReadyDate: '1 Des 2026',
    conferenceStartDate: '4 Des 2026',
    description: 'Forum utama untuk insinyur perangkat lunak dan arsitek sistem.',
    topics: ['Software Architecture & Microservices', 'DevOps & Continuous Delivery', 'Cloud Native Applications'],
    cfpSummary: 'ICSD 2026 membuka Call for Paper untuk studi kasus industri, penelitian empiris, serta inovasi rekayasa perangkat lunak modern.',
    cfpRequirements: ['Panjang naskah 5–8 halaman format PDF (maksimal 10 MB).', 'Bebas plagiarisme (similarity index maks 20%).'],
    registrationTerms: ['Peserta mahasiswa wajib melampirkan KTM aktif saat verifikasi.', 'Satu registrasi Presenter berlaku untuk maksimal 1 makalah.'],
    fees: [
      { category: 'Mahasiswa', earlyBird: 'Rp 450.000', regular: 'Rp 650.000', onSite: 'Rp 800.000' },
      { category: 'Akademisi', earlyBird: 'Rp 1.000.000', regular: 'Rp 1.300.000', onSite: 'Rp 1.600.000' },
      { category: 'Profesional', earlyBird: 'Rp 1.600.000', regular: 'Rp 2.000.000', onSite: 'Rp 2.300.000' },
      { category: 'Pendengar', earlyBird: 'Rp 250.000', regular: 'Rp 350.000', onSite: 'Rp 450.000' },
    ],
    timeline: [
      { label: 'Call for Paper', date: '20 Sep 2026', status: 'done' },
      { label: 'Batas Submit', date: '5 Nov 2026', status: 'active' },
      { label: 'Review', date: '20 Nov 2026', status: 'upcoming' },
      { label: 'Konferensi', date: '4 Des 2026', status: 'upcoming' },
    ],
    registrationOpen: true,
  },
  {
    id: 'snti2027',
    shortName: 'SNTI 2027',
    title: 'Seminar Nasional Teknologi Informasi 2027',
    tagline: 'Inovasi lokal berdaya saing global.',
    location: 'Surabaya Grand City',
    dates: '7–9 Januari 2027',
    dateRange: 'Surabaya • 7–9 Jan',
    deadline: '15 Nov 2026',
    announcementDate: '15 Des 2026',
    cameraReadyDate: '5 Jan 2027',
    conferenceStartDate: '7 Jan 2027',
    description: 'Pertemuan akademisi dan praktisi nasional di bidang tata kelola TI.',
    topics: ['Smart City & e-Government', 'Tata Kelola & Keamanan Sistem Informasi', 'Teknologi Finansial & E-Commerce'],
    cfpSummary: 'SNTI 2027 mengundang mahasiswa, dosen, dan praktisi TI di Indonesia untuk mempublikasikan hasil riset terapan tingkat nasional.',
    cfpRequirements: ['Makalah ditulis dalam Bahasa Indonesia (4–6 halaman PDF).', 'Wajib menggunakan template prosiding SNTI 2027.'],
    registrationTerms: ['Peserta terdaftar memperoleh e-sertifikat dan akses prosiding SNTI.', 'Kuota peserta luring terbatas.'],
    fees: [
      { category: 'Mahasiswa', earlyBird: 'Rp 350.000', regular: 'Rp 500.000', onSite: 'Rp 650.000' },
      { category: 'Akademisi', earlyBird: 'Rp 750.000', regular: 'Rp 950.000', onSite: 'Rp 1.200.000' },
      { category: 'Profesional', earlyBird: 'Rp 1.100.000', regular: 'Rp 1.400.000', onSite: 'Rp 1.700.000' },
      { category: 'Pendengar', earlyBird: 'Rp 200.000', regular: 'Rp 250.000', onSite: 'Rp 300.000' },
    ],
    timeline: [
      { label: 'Call for Paper', date: '1 Okt 2026', status: 'done' },
      { label: 'Batas Submit', date: '15 Nov 2026', status: 'upcoming' },
      { label: 'Review', date: '15 Des 2026', status: 'upcoming' },
      { label: 'Konferensi', date: '7 Jan 2027', status: 'upcoming' },
    ],
    registrationOpen: true,
  },
  {
    id: 'icai2027',
    shortName: 'ICAI 2027',
    title: 'International Conference on Artificial Intelligence 2027',
    tagline: 'Where intelligence meets innovation.',
    location: 'Bali International Convention Center',
    dates: '7–9 Februari 2027',
    dateRange: 'Bali • 7–9 Feb',
    deadline: '15 Nov 2026',
    announcementDate: '15 Des 2026',
    cameraReadyDate: '5 Jan 2027',
    conferenceStartDate: '7 Feb 2027',
    description: 'Konferensi internasional terkemuka di bidang kecerdasan buatan.',
    topics: ['Machine Learning & Deep Learning', 'Natural Language Processing', 'Computer Vision & Image Processing'],
    cfpSummary: 'ICAI 2027 memfokuskan publikasi pada riset kecerdasan buatan mutakhir, AI generatif, dan implementasi AI yang bertanggung jawab.',
    cfpRequirements: ['Naskah lengkap berbahasa Inggris, format PDF maksimal 10 MB.', 'Menyertakan deklarasi etika penelitian apabila menggunakan data sensitif.'],
    registrationTerms: ['Pendaftaran gelombang saat ini telah ditutup oleh panitia.'],
    fees: [
      { category: 'Mahasiswa', earlyBird: 'Rp 600.000', regular: 'Rp 900.000', onSite: 'Rp 1.100.000' },
      { category: 'Akademisi', earlyBird: 'Rp 1.500.000', regular: 'Rp 1.800.000', onSite: 'Rp 2.100.000' },
      { category: 'Profesional', earlyBird: 'Rp 2.200.000', regular: 'Rp 2.700.000', onSite: 'Rp 3.000.000' },
      { category: 'Pendengar', earlyBird: 'Rp 400.000', regular: 'Rp 550.000', onSite: 'Rp 650.000' },
    ],
    timeline: [
      { label: 'Call for Paper', date: '1 Okt 2026', status: 'done' },
      { label: 'Batas Submit', date: '15 Nov 2026', status: 'upcoming' },
      { label: 'Review', date: '15 Des 2026', status: 'upcoming' },
      { label: 'Konferensi', date: '7 Feb 2027', status: 'upcoming' },
    ],
    registrationOpen: false,
  },
]

const participantsData: ParticipantRegItem[] = [
  {
    id: 'REG-001',
    seminarId: 'icti2026',
    seminarName: 'ICTI 2026',
    name: 'Rina Ahmad',
    email: 'rina@email.com',
    institution: 'Universitas Indonesia',
    category: 'Akademisi (Presenter)',
    status: 'Terdaftar',
  },
  {
    id: 'REG-002',
    seminarId: 'icti2026',
    seminarName: 'ICTI 2026',
    name: 'Dimas Putra',
    email: 'dimas@univ.ac.id',
    institution: 'Institut Teknologi Bandung',
    category: 'Mahasiswa (Presenter)',
    status: 'Terdaftar',
  },
  {
    id: 'REG-003',
    seminarId: 'icsd2026',
    seminarName: 'ICSD 2026',
    name: 'Siti Rahma',
    email: 'siti@its.ac.id',
    institution: 'ITS Surabaya',
    category: 'Akademisi (Pendengar)',
    status: 'Menunggu Verifikasi',
  },
]

const sessionsData: SessionItem[] = [
  {
    id: 'S-01',
    conferenceId: 'icti2026',
    conference: 'ICTI 2026',
    name: 'AI & Data Science',
    time: '12 Nov • 09:00',
    location: 'Ruang A',
    chair: 'Dr. Budi Santoso',
    paperIds: [],
    paperCount: 0,
  },
  {
    id: 'S-02',
    conferenceId: 'icti2026',
    conference: 'ICTI 2026',
    name: 'Information Systems',
    time: '12 Nov • 13:00',
    location: 'Ruang B',
    chair: 'Dr. Maya Lestari',
    paperIds: ['PD-1038', 'PD-1009'],
    paperCount: 2,
  },
  {
    id: 'S-03',
    conferenceId: 'icti2026',
    conference: 'ICTI 2026',
    name: 'Cyber Security',
    time: '13 Nov • 09:00',
    location: 'Ruang C',
    chair: 'Dr. Arif Nugroho',
    paperIds: [],
    paperCount: 0,
  },
  {
    id: 'S-04',
    conferenceId: 'icti2026',
    conference: 'ICTI 2026',
    name: 'Digital Innovation',
    time: '13 Nov • 13:00',
    location: 'Ruang A',
    chair: 'Dr. Maya Lestari',
    paperIds: [],
    paperCount: 0,
  },
]

const submissionsData: SubmissionItem[] = [
  {
    id: 'PD-1042',
    title: 'AI untuk Deteksi Dini Penyakit',
    author: 'Rina Ahmad',
    authorEmail: 'rina@email.com',
    affiliation: 'Universitas Indonesia',
    conference: 'ICTI 2026',
    category: 'Artificial Intelligence',
    abstract: 'Penelitian ini mengembangkan model kecerdasan buatan berbasis deep learning untuk mendeteksi dini penyakit dari citra medis.',
    manuscriptFile: 'manuscript_PD1042.pdf',
    status: 'Under Review',
    date: '20 Okt 2026',
    publicationInfo: { proceedings: 'Prosiding ICTI 2026', volume: 'Vol. 1', isbn: '978-602-456-789-0', doi: '10.1109/ICTI.2026.1042', pages: '1–8' },
  },
  {
    id: 'PD-1038',
    title: 'Sistem Informasi Desa Cerdas Berbasis Cloud',
    author: 'Dimas Putra',
    authorEmail: 'dimas@univ.ac.id',
    affiliation: 'Institut Teknologi Bandung',
    conference: 'ICTI 2026',
    category: 'Information Systems',
    abstract: 'Implementasi arsitektur komputasi awan untuk tata kelola layanan informasi desa cerdas.',
    manuscriptFile: 'manuscript_PD1038.pdf',
    finalFile: 'ICTI2026_PD1038_Final.pdf',
    status: 'Camera Ready',
    date: '18 Okt 2026',
    decisionNotes: 'Makalah diterima untuk dipresentasikan pada ICTI 2026. Final paper telah diterima sistem.',
    decisionHistory: [
      { round: 1, date: '24 Okt 2026', status: 'Accepted', notes: 'Metodologi dan implementasi cloud sangat baik. Silakan unggah Camera Ready.' },
      { round: 2, date: '28 Okt 2026', status: 'Camera Ready', notes: 'Dokumen final diverifikasi dan siap masuk proses publikasi.' },
    ],
    publicationInfo: { proceedings: 'Prosiding ICTI 2026', volume: 'Vol. 1', isbn: '978-602-456-789-0', doi: '10.1109/ICTI.2026.1038', pages: '9–16' },
  },
  {
    id: 'PD-1031',
    title: 'Keamanan Data pada IoT',
    author: 'Siti Rahma',
    authorEmail: 'siti@its.ac.id',
    affiliation: 'ITS Surabaya',
    conference: 'ICTI 2026',
    category: 'Cyber Security',
    abstract: 'Analisis protokol enkripsi ringan untuk perlindungan privasi dan keamanan data pada perangkat IoT.',
    manuscriptFile: 'manuscript_PD1031.pdf',
    status: 'Revision Required',
    date: '16 Okt 2026',
    revisionDeadline: '30 Okt 2026',
    decisionNotes: 'Harap lengkapi penjelasan sumber dataset dan tambahkan evaluasi pembanding sesuai masukan reviewer.',
    decisionHistory: [
      {
        round: 1,
        date: '27 Okt 2026',
        status: 'Revision Required',
        revisionDeadline: '30 Okt 2026',
        notes: 'Perlu memperjelas sumber dataset dan menambah evaluasi pembanding.',
      },
    ],
    publicationInfo: { proceedings: 'Prosiding ICTI 2026', volume: 'Vol. 1', isbn: '978-602-456-789-0', doi: 'Segera tersedia', pages: '-' },
  },
  {
    id: 'PD-1026',
    title: 'Model Pembelajaran Adaptif Berbasis AI',
    author: 'Andi Wijaya',
    authorEmail: 'andi@ugm.ac.id',
    affiliation: 'Universitas Gadjah Mada',
    conference: 'ICTI 2026',
    category: 'Artificial Intelligence',
    abstract: 'Penerapan algoritma machine learning untuk memetakan jalur belajar personal bagi mahasiswa.',
    manuscriptFile: 'manuscript_PD1026.pdf',
    status: 'Submitted',
    date: '14 Okt 2026',
    publicationInfo: { proceedings: 'Prosiding ICTI 2026', volume: 'Vol. 1', isbn: '978-602-456-789-0', doi: 'Segera tersedia', pages: '-' },
  },
  {
    id: 'PD-1009',
    title: 'Analitik Pembelajaran Berbasis Rekam Jejak Digital Siswa',
    author: 'Nadia Putri',
    authorEmail: 'nadia@unair.ac.id',
    affiliation: 'Universitas Airlangga',
    conference: 'ICTI 2026',
    category: 'Information Systems',
    abstract: 'Pemanfaatan learning analytics untuk mendeteksi risiko keterlambatan studi pada LMS.',
    manuscriptFile: 'manuscript_PD1009.pdf',
    finalFile: 'ICTI2026_PD1009_Final.pdf',
    status: 'Published',
    date: '12 Okt 2026',
    publicationInfo: { proceedings: 'Prosiding ICTI 2026', volume: 'Vol. 1', isbn: '978-602-456-789-0', doi: '10.1109/ICTI.2026.1009', pages: '25–32' },
  },
  {
    id: 'PD-1019',
    title: 'Transformasi Digital UMKM',
    author: 'Nadia Putri',
    authorEmail: 'nadia@unair.ac.id',
    affiliation: 'Universitas Airlangga',
    conference: 'ICTI 2026',
    category: 'Digital Innovation',
    abstract: 'Kajian penerapan perangkat lunak manajemen rantai pasok terbuka pada UMKM.',
    manuscriptFile: 'manuscript_PD1019.pdf',
    status: 'Rejected',
    date: '12 Okt 2026',
    publicationInfo: { proceedings: 'Prosiding ICTI 2026', volume: 'Vol. 1', isbn: '978-602-456-789-0', doi: '-', pages: '-' },
  },
]

const reviewersData: ReviewerItem[] = [
  { id: 'RV-012', name: 'Dr. Budi Santoso', email: 'budi.santoso@univ.ac.id', institution: 'ITS Surabaya', expertise: 'AI & Data Science', paperCount: 3, status: 'Aktif' },
  { id: 'RV-018', name: 'Dr. Maya Lestari', email: 'maya.lestari@ui.ac.id', institution: 'Universitas Indonesia', expertise: 'Information Systems', paperCount: 2, status: 'Aktif' },
  { id: 'RV-024', name: 'Dr. Arif Nugroho', email: 'arif.nugroho@itb.ac.id', institution: 'Institut Teknologi Bandung', expertise: 'Cyber Security', paperCount: 4, status: 'Aktif' },
  { id: 'RV-031', name: 'Dr. Nia Kurnia', email: 'nia.kurnia@ugm.ac.id', institution: 'Universitas Gadjah Mada', expertise: 'Digital Innovation', paperCount: 1, status: 'Nonaktif' },
]

const monitoringData: MonitoringItem[] = [
  {
    paperId: 'PD-1042',
    reviewer: 'Dr. Budi Santoso',
    assignedDate: '20 Okt',
    deadline: '28 Okt',
    status: 'Selesai',
    scoreOrig: 4,
    scoreMetod: 4,
    scoreKej: 4,
    recommendation: 'Accept',
    comment: 'Metodologi kuat dan relevan dengan topik konferensi.',
  },
  {
    paperId: 'PD-1038',
    reviewer: 'Dr. Maya Lestari',
    assignedDate: '19 Okt',
    deadline: '30 Okt',
    status: 'Selesai',
    scoreOrig: 5,
    scoreMetod: 4,
    scoreKej: 5,
    recommendation: 'Accept',
    comment: 'Implementasi cloud sangat baik dan siap dipublikasikan.',
  },
  {
    paperId: 'PD-1031',
    reviewer: 'Dr. Arif Nugroho',
    assignedDate: '18 Okt',
    deadline: '27 Okt',
    status: 'Selesai',
    scoreOrig: 4,
    scoreMetod: 3,
    scoreKej: 4,
    recommendation: 'Minor Revision',
    comment: 'Perlu memperjelas sumber dataset dan menambah evaluasi pembanding.',
  },
  {
    paperId: 'PD-1019',
    reviewer: 'Dr. Budi Santoso',
    assignedDate: '16 Okt',
    deadline: '26 Okt',
    status: 'Selesai',
    scoreOrig: 2,
    scoreMetod: 2,
    scoreKej: 3,
    recommendation: 'Reject',
    comment: 'Kurang analisis empiris dan metrik evaluasi kuantitatif.',
  },
]

const activitiesData: ActivityItem[] = [
  { id: '1', text: 'Submission baru dari Rina Ahmad', time: '1j', isGreen: true },
  { id: '2', text: 'Reviewer ditugaskan ke PD-1042', time: '2j', isGreen: false },
  { id: '3', text: 'Sesi presentasi diperbarui', time: '3j', isGreen: false },
  { id: '4', text: 'Paper PD-1038 siap dipublikasikan', time: '4j', isGreen: false },
]

function syncPublicDataToStorage() {
  try {
    const exportedSessions = sessionsData.map((ses) => {
      const assignedPapers = ses.paperIds
        .map((pid) => submissionsData.find((sub) => sub.id === pid))
        .filter((sub): sub is SubmissionItem => Boolean(sub))
      return {
        ...ses,
        paperCount: assignedPapers.length,
        paperTitles: assignedPapers.map((sub) => `${sub.id} — ${sub.title}`),
      }
    })
    localStorage.setItem('pubdesk_admin_sessions_v1', JSON.stringify(exportedSessions))
    localStorage.setItem('pubdesk_admin_conferences_v1', JSON.stringify(seminarsData))
    const published = submissionsData
      .filter((s) => s.status === 'Published')
      .map((s) => ({
        paperId: s.id,
        title: s.title,
        authors: s.author,
        affiliation: s.affiliation,
        proceedings: `${s.publicationInfo.proceedings} • ${s.publicationInfo.volume}`,
        doi: s.publicationInfo.doi,
        pages: s.publicationInfo.pages,
        status: 'Published',
      }))
    localStorage.setItem('pubdesk_admin_published_v1', JSON.stringify(published))

    const decMap: Record<
      string,
      {
        status: PaperStatus
        decisionNotes?: string
        revisionDeadline?: string
        decisionHistory?: DecisionHistoryEntry[]
      }
    > = {}
    submissionsData.forEach((s) => {
      decMap[s.id] = {
        status: s.status,
        decisionNotes: s.decisionNotes,
        revisionDeadline: s.revisionDeadline,
        decisionHistory: s.decisionHistory,
      }
    })
    localStorage.setItem('pubdesk_admin_decisions_v1', JSON.stringify(decMap))
    localStorage.setItem('pubdesk_admin_assignments_v1', JSON.stringify(monitoringData))
  } catch {
    // ignore storage errors
  }
}

function pullExternalUpdatesToAdmin() {
  try {
    const rawSubs = localStorage.getItem('pubdesk_author_submissions_v1')
    if (rawSubs) {
      const authorSubs = JSON.parse(rawSubs) as Array<{
        paperId: string
        title: string
        authors: string
        authorEmail?: string
        affiliation: string
        conference: string
        category: string
        abstract?: string
        manuscriptFile?: string
        revisionFile?: string
        revisionNotes?: string
        revisionSubmittedAt?: string
        finalFile?: string
        status: PaperStatus
        submittedAt: string
      }>
      if (Array.isArray(authorSubs)) {
        authorSubs.forEach((asub) => {
          const existing = submissionsData.find((s) => s.id === asub.paperId)
          if (existing) {
            if (asub.status === 'Revised' || asub.status === 'Camera Ready') {
              existing.status = asub.status
            }
            if (asub.revisionFile) existing.revisionFile = asub.revisionFile
            if (asub.revisionNotes) existing.revisionNotes = asub.revisionNotes
            if (asub.revisionSubmittedAt) existing.revisionSubmittedAt = asub.revisionSubmittedAt
            if (asub.finalFile) existing.finalFile = asub.finalFile
          } else {
            submissionsData.unshift({
              id: asub.paperId,
              title: asub.title,
              author: asub.authors,
              authorEmail: asub.authorEmail || 'author@email.com',
              affiliation: asub.affiliation,
              conference: asub.conference,
              category: asub.category,
              abstract: asub.abstract || '-',
              manuscriptFile: asub.manuscriptFile || `manuscript_${asub.paperId}.pdf`,
              revisionFile: asub.revisionFile,
              revisionNotes: asub.revisionNotes,
              revisionSubmittedAt: asub.revisionSubmittedAt,
              finalFile: asub.finalFile,
              status: asub.status,
              date: asub.submittedAt,
              publicationInfo: {
                proceedings: `Prosiding ${asub.conference}`,
                volume: 'Vol. 1',
                isbn: '978-602-456-789-0',
                doi: 'Segera tersedia',
                pages: '-',
              },
            })
          }
        })
      }
    }

    const rawRegs = localStorage.getItem('pubdesk_author_registrations_v1')
    if (rawRegs) {
      const authorRegs = JSON.parse(rawRegs) as Array<{
        id: string
        conferenceId: string
        conferenceShortName: string
        userName: string
        userEmail: string
        institution: string
        category: string
        participationType: string
        status: 'Terdaftar' | 'Menunggu Verifikasi' | 'Dibatalkan'
      }>
      if (Array.isArray(authorRegs)) {
        authorRegs.forEach((ar) => {
          if (!participantsData.some((p) => p.id === ar.id)) {
            participantsData.unshift({
              id: ar.id,
              seminarId: ar.conferenceId,
              seminarName: ar.conferenceShortName,
              name: ar.userName,
              email: ar.userEmail,
              institution: ar.institution,
              category: `${ar.category} (${ar.participationType})`,
              status: ar.status,
            })
          }
        })
      }
    }

    const rawRev = localStorage.getItem('pubdesk_reviewer_results_v1')
    if (rawRev) {
      const revResults = JSON.parse(rawRev) as Array<{
        id: string
        status: 'Belum direview' | 'In Review' | 'Completed'
        originalitas?: string
        metodologi?: string
        kejelasan?: string
        komentar?: string
        rekomendasi?: 'Accept' | 'Minor Revision' | 'Major Revision' | 'Reject'
      }>
      if (Array.isArray(revResults)) {
        revResults.forEach((rr) => {
          const mon = monitoringData.find((m) => m.paperId === rr.id)
          if (mon) {
            mon.status = rr.status === 'Completed' ? 'Selesai' : 'Dalam proses'
            if (rr.originalitas) mon.scoreOrig = parseInt(rr.originalitas, 10)
            if (rr.metodologi) mon.scoreMetod = parseInt(rr.metodologi, 10)
            if (rr.kejelasan) mon.scoreKej = parseInt(rr.kejelasan, 10)
            if (rr.komentar) mon.comment = rr.komentar
            if (rr.rekomendasi) mon.recommendation = rr.rekomendasi
          }
        })
      }
    }
  } catch {
    // ignore
  }
}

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
// RENDER: ADMIN LOGIN VIEW
// ─────────────────────────────────────────
let loginErrorMsg = ''

function renderLoginView(): string {
  return `
    <div class="admin-login-wrapper">
      <div class="admin-login-card">
        <div class="login-brand-header">
          <div class="login-brand-logo">P</div>
          <h2 class="login-brand-title">PubDesk Admin Portal</h2>
          <p class="login-brand-sub">
            Masuk dengan akun Administrator untuk mengelola konferensi, submission, dan reviewer.
          </p>
        </div>

        ${loginErrorMsg ? `<div class="login-error-box" id="login-error">${loginErrorMsg}</div>` : ''}

        <form id="admin-login-form" autocomplete="on">
          <div class="form-group">
            <label class="form-label" for="adm-email">Email</label>
            <input type="email" id="adm-email" name="email" class="form-control" required placeholder="nama@pubdesk.org" autocomplete="email" />
          </div>

          <div class="form-group">
            <label class="form-label" for="adm-password">Kata Sandi</label>
            <input type="password" id="adm-password" name="password" class="form-control" required placeholder="••••••••" autocomplete="current-password" />
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:22px; font-size:12.5px; color:#64748b;">
            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
              <input type="checkbox" id="adm-remember" checked /> Ingat saya
            </label>
            <span style="color:#2563eb; cursor:pointer; font-weight:500;">Lupa kata sandi?</span>
          </div>

          <button type="submit" class="btn-login-submit" id="btn-submit-admin-login">
            Masuk ke Dashboard Admin
          </button>
        </form>

        <a href="/" class="login-back-link">
          ← Kembali ke Beranda Utama PubDesk
        </a>
      </div>
    </div>
  `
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
    title = 'Pengaturan Akun Admin'
    subtitle = 'Kelola profil administrator dan kata sandi akun Admin PubDesk.'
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
        <button class="header-avatar-btn" title="Profil Admin"></button>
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
        <td class="table-id-cell">${sem.shortName}</td>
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
  } else {
    const filtered = participantsData.filter(
      (p) => state.pesertaSeminarFilter === 'all' || p.seminarId === state.pesertaSeminarFilter
    )
    const rows = filtered
      .map(
        (p) => `
      <tr>
        <td class="table-id-cell">${p.id}</td>
        <td class="table-title-cell">
          ${p.name}
          <div style="font-size:12px; color:#64748b; font-weight:400;">${p.email}</div>
        </td>
        <td>${p.institution}</td>
        <td>${p.seminarName}</td>
        <td>${p.category}</td>
        <td>
          <select class="filter-select sel-peserta-status" data-id="${p.id}" style="height:32px; min-width:135px; font-size:12px; padding:4px 8px;">
            <option value="Terdaftar" ${p.status === 'Terdaftar' ? 'selected' : ''}>Terdaftar</option>
            <option value="Menunggu Verifikasi" ${p.status === 'Menunggu Verifikasi' ? 'selected' : ''}>Menunggu Verifikasi</option>
            <option value="Dibatalkan" ${p.status === 'Dibatalkan' ? 'selected' : ''}>Dibatalkan</option>
          </select>
        </td>
        <td>
          <button class="btn-action-delete btn-peserta-delete" data-id="${p.id}">${icons.trash} <span>Hapus</span></button>
        </td>
      </tr>`
      )
      .join('')

    content = `
      <div class="controls-bar" style="margin-bottom:14px;">
        <div class="controls-left">
          <select class="filter-select" id="select-peserta-seminar">
            <option value="all" ${state.pesertaSeminarFilter === 'all' ? 'selected' : ''}>Semua Seminar</option>
            ${seminarsData.map((s) => `<option value="${s.id}" ${state.pesertaSeminarFilter === s.id ? 'selected' : ''}>${s.shortName}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="table-card">
        <table class="adm-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>PESERTA</th>
              <th>INSTITUSI</th>
              <th>SEMINAR</th>
              <th>KATEGORI</th>
              <th>STATUS</th>
              <th>AKSI</th>
            </tr>
          </thead>
          <tbody>
            ${rows || `<tr><td colspan="7" style="text-align:center; padding:32px; color:#94a3b8;">Belum ada peserta terdaftar.</td></tr>`}
          </tbody>
        </table>
      </div>
    `
  }

  return `
    <div class="sessions-tabs-bar">
      <div class="sessions-tabs-left">
        <button class="sessions-tab-item ${state.seminarsSubTab === 'daftar' ? 'active' : ''}" data-sem-tab="daftar">Daftar Seminar</button>
        <button class="sessions-tab-item ${state.seminarsSubTab === 'peserta' ? 'active' : ''}" data-sem-tab="peserta">Peserta Terdaftar (${participantsData.length})</button>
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

      return `
      <tr>
        <td class="table-id-cell">${item.paperId}</td>
        <td class="table-title-cell">${item.reviewer}</td>
        <td>${item.assignedDate}</td>
        <td>${item.deadline}</td>
        <td>
          <span class="status-pill ${badgeClass}">${item.status}</span>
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
          </tr>
        </thead>
        <tbody>
          ${rowsHtml || `<tr><td colspan="5" style="text-align:center; padding:32px; color:#94a3b8;">Tidak ada data monitoring review yang sesuai.</td></tr>`}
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
        const isChecked = state.selectedPublishIds.includes(sub.id)
        const canSelect = sub.status === 'Camera Ready'
        return `
        <tr>
          <td style="width:40px;">
            <input type="checkbox" class="chk-pub-paper" data-id="${sub.id}" ${isChecked ? 'checked' : ''} ${canSelect ? '' : 'disabled'} />
          </td>
          <td class="table-id-cell">${sub.id}</td>
          <td class="table-title-cell">
            ${sub.title}
            <div style="font-size:11.5px; color:#64748b; font-weight:400;">${sub.author} • ${sub.affiliation}</div>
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
                  ? `<button class="btn-dark btn-pub-publish" data-id="${sub.id}" style="height:28px; padding:0 10px; font-size:12px;">Publish</button>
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
// SCREEN 8: SETTINGS
// ─────────────────────────────────────────
function renderSettingsScreen(): string {
  return `
    <div class="table-card adm-settings-card" style="max-width: 620px; width: 100%;">
      <h3 style="font-size: 16px; margin-bottom: 6px; color:#0f172a;">Profil Akun Administrator</h3>
      <p style="color:#64748b; font-size: 13px; margin-bottom: 24px;">
        Sesuaikan profil data diri dan kata sandi akun administrator PubDesk.
      </p>

      <form id="form-admin-settings">
        <div class="form-group" style="margin-bottom: 16px;">
          <label class="form-label" style="font-size: 13px; font-weight: 600; color: #1e293b; margin-bottom: 6px; display: block;">Nama Administrator</label>
          <input type="text" id="admin-set-name" class="form-control" value="${adminProfile.name}" required />
        </div>

        <div class="form-group" style="margin-bottom: 16px;">
          <label class="form-label" style="font-size: 13px; font-weight: 600; color: #1e293b; margin-bottom: 6px; display: block;">Email Administrator</label>
          <input type="email" id="admin-set-email" class="form-control" value="${adminProfile.email}" required />
        </div>

        <div class="form-group" style="margin-bottom: 16px;">
          <label class="form-label" style="font-size: 13px; font-weight: 600; color: #1e293b; margin-bottom: 6px; display: block;">Kata Sandi Baru (Opsional)</label>
          <input type="password" id="admin-set-new-password" class="form-control" placeholder="Biarkan kosong jika tidak ingin mengubah" />
        </div>

        <div class="form-group" style="margin-bottom: 24px;">
          <label class="form-label" style="font-size: 13px; font-weight: 600; color: #1e293b; margin-bottom: 6px; display: block;">Konfirmasi Kata Sandi Baru</label>
          <input type="password" id="admin-set-confirm-password" class="form-control" placeholder="Ulangi kata sandi baru" />
        </div>

        <button type="submit" class="btn-dark" style="margin-top: 4px;">
          Simpan Perubahan
        </button>
      </form>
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
            <div style="margin-top:10px; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span><strong>File Makalah:</strong> ${sub.manuscriptFile}</span>
              <button type="button" class="btn-action-edit" id="btn-adm-preview-file">Pratinjau File</button>
              <button type="button" class="btn-action-edit" id="btn-adm-download-file" data-file="${sub.manuscriptFile}">Unduh File</button>
            </div>
          </div>

          <h4 style="font-size:13.5px; font-weight:700; margin:0 0 8px 0;">Reviewer Ditugaskan</h4>
          <div style="margin-bottom:14px;">
            ${
              assigned.length
                ? assigned
                    .map(
                      (a) =>
                        `<div style="padding:8px 10px; border:1px solid #e2e8f0; border-radius:8px; margin-bottom:6px; display:flex; justify-content:space-between; font-size:13px;">
                          <span><strong>${a.reviewer}</strong> • Deadline ${a.deadline}</span>
                          <span class="status-pill ${a.status === 'Selesai' ? 'selesai' : 'dalam-proses'}">${a.status}</span>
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
                <input type="text" id="assign-rev-deadline" class="form-control" value="5 Nov" required />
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
              <input type="text" id="rev-assign-deadline" class="form-control" value="5 Nov" required />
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
    const canIssueLoA = ['Accepted', 'Camera Ready', 'Published'].includes(sub.status)
    const showDeadline = sub.status === 'Revision Required'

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
            <div>File Revisi: <strong>${sub.revisionFile || 'Revisi_Terbaru.pdf'}</strong></div>
            ${sub.revisionNotes ? `<div style="margin-top:4px; color:#1e40af;">Catatan Author: "${sub.revisionNotes}"</div>` : ''}
          </div>`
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
        <div class="adm-modal adm-modal-lg" style="max-height:90vh; overflow-y:auto;">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Decision Makalah (${sub.id})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <div class="adm-detail-box">
            <strong>${sub.title}</strong>
            <div style="color:#64748b;">${sub.conference} • Author: ${sub.author} • Nilai Rata-rata: <strong>${getPaperAvgScore(sub.id)}</strong></div>
          </div>
          ${warningHtml}
          ${revisionPanelHtml}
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
                <option value="Accepted" ${sub.status === 'Accepted' ? 'selected' : ''}>Accepted</option>
                <option value="Revision Required" ${sub.status === 'Revision Required' ? 'selected' : ''}>Revision Required</option>
                <option value="Rejected" ${sub.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                <option value="Camera Ready" ${sub.status === 'Camera Ready' ? 'selected' : ''}>Camera Ready</option>
              </select>
            </div>
            <div class="form-group" id="decision-deadline-wrap" style="${showDeadline ? '' : 'display:none;'}">
              <label class="form-label">Batas Waktu Revisi</label>
              <input type="text" id="decision-deadline" class="form-control" value="${sub.revisionDeadline || '14 Nov 2026'}" placeholder="Contoh: 14 Nov 2026" />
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
              <textarea id="decision-notes" class="form-control" style="height:84px; padding-top:8px;" placeholder="Tuliskan catatan keputusan untuk author...">${sub.decisionNotes || ''}</textarea>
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
    const defaultFees: SeminarFeeItem[] = sem?.fees || [
      { category: 'Mahasiswa', earlyBird: 'Rp 500.000', regular: 'Rp 750.000', onSite: 'Rp 900.000' },
      { category: 'Akademisi', earlyBird: 'Rp 1.200.000', regular: 'Rp 1.500.000', onSite: 'Rp 1.800.000' },
      { category: 'Profesional', earlyBird: 'Rp 1.800.000', regular: 'Rp 2.200.000', onSite: 'Rp 2.500.000' },
      { category: 'Pendengar', earlyBird: 'Rp 300.000', regular: 'Rp 400.000', onSite: 'Rp 500.000' },
    ]
    const defaultTimeline: SeminarTimelineStep[] = sem?.timeline || [
      { label: 'Call for Paper', date: '15 Sep 2026', status: 'done' },
      { label: 'Batas Submit', date: sem?.deadline || '20 Okt 2026', status: 'active' },
      { label: 'Review', date: sem?.announcementDate || '1 Nov 2026', status: 'upcoming' },
      { label: 'Konferensi', date: sem?.conferenceStartDate || '12 Nov 2026', status: 'upcoming' },
    ]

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
                <label class="form-label">Ringkasan Kartu Homepage</label>
                <input type="text" id="sem-daterange" class="form-control" value="${sem?.dateRange || ''}" placeholder="Jakarta • 12–14 Nov" />
              </div>
            </div>
            <div class="adm-form-grid-3">
              <div class="form-group">
                <label class="form-label">Tanggal Lengkap</label>
                <input type="text" id="sem-dates" class="form-control" value="${sem?.dates || ''}" placeholder="12–14 November 2026" required />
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

            <div style="font-size:12px; font-weight:700; color:#0284c7; text-transform:uppercase; letter-spacing:0.04em; margin:16px 0 10px; padding-top:12px; border-top:1px solid #e2e8f0;">2. Jadwal Penting (Deadlines) &amp; Timeline</div>
            <div class="adm-form-grid-4">
              <div class="form-group">
                <label class="form-label">Batas Submission</label>
                <input type="text" id="sem-deadline" class="form-control" value="${sem?.deadline || '20 Okt 2026'}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Pengumuman</label>
                <input type="text" id="sem-ann-date" class="form-control" value="${sem?.announcementDate || '1 Nov 2026'}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Camera Ready</label>
                <input type="text" id="sem-cam-date" class="form-control" value="${sem?.cameraReadyDate || '6 Nov 2026'}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Hari Konferensi</label>
                <input type="text" id="sem-conf-date" class="form-control" value="${sem?.conferenceStartDate || '12 Nov 2026'}" required />
              </div>
            </div>
            <div class="adm-form-grid-2">
              ${defaultTimeline
                .map(
                  (t, i) => `
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; background:#f8fafc; padding:8px; border-radius:8px; border:1px solid #e2e8f0;">
                  <div>
                    <label style="font-size:11px; font-weight:600; color:#475569; display:block; margin-bottom:4px;">${t.label}</label>
                    <input type="text" id="sem-tl-date-${i}" class="form-control" style="height:34px; font-size:12.5px;" value="${t.date}" required />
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

            <div style="font-size:12px; font-weight:700; color:#0284c7; text-transform:uppercase; letter-spacing:0.04em; margin:16px 0 10px; padding-top:12px; border-top:1px solid #e2e8f0;">4. Biaya Registrasi (Fees)</div>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${defaultFees
                .map(
                  (f, idx) => `
                <div class="adm-form-grid-fee">
                  <span style="font-size:12.5px; font-weight:600; color:#1e293b;">${f.category}</span>
                  <input type="text" id="sem-fee-eb-${idx}" class="form-control" style="height:34px; font-size:12.5px;" value="${f.earlyBird}" placeholder="Early Bird" required />
                  <input type="text" id="sem-fee-reg-${idx}" class="form-control" style="height:34px; font-size:12.5px;" value="${f.regular}" placeholder="Regular" required />
                  <input type="text" id="sem-fee-onsite-${idx}" class="form-control" style="height:34px; font-size:12.5px;" value="${f.onSite}" placeholder="On-Site" required />
                </div>`
                )
                .join('')}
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

  if (state.modal === 'publicationModal' && state.activePaperDetail) {
    const sub = state.activePaperDetail
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal adm-modal-lg">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Periksa File Final &amp; Metadata (${sub.id})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <div class="adm-detail-box">
            <div><strong>Judul:</strong> ${sub.title}</div>
            <div><strong>Author:</strong> ${sub.author} (${sub.affiliation})</div>
            <div><strong>File Final:</strong> ${sub.finalFile || 'Belum diunggah'}</div>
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
    return `
      <div class="adm-modal-backdrop" id="modal-backdrop">
        <div class="adm-modal adm-modal-lg">
          <div class="adm-modal-header">
            <h3 class="adm-modal-title">Pratinjau Dokumen Makalah (${sub.id})</h3>
            <button class="adm-modal-close" id="btn-close-modal">✕</button>
          </div>
          <div class="adm-detail-box">
            <div style="font-size:11px; color:#64748b; text-transform:uppercase; margin-bottom:4px;">${sub.manuscriptFile} • ${sub.conference}</div>
            <h4 style="font-size:16px; font-weight:700; color:#0f172a; margin:0 0 6px 0;">${sub.title}</h4>
            <div style="margin-bottom:10px; color:#475569;"><strong>Author:</strong> ${sub.author} (${sub.affiliation})</div>
            <div style="margin-bottom:10px;"><strong>Abstrak:</strong><br/>${sub.abstract}</div>
            <div style="border-top:1px dashed #cbd5e1; padding-top:10px; color:#475569;">
              <strong>Struktur Dokumen PDF:</strong><br/>
              1. Pendahuluan &amp; Latar Belakang<br/>
              2. Tinjauan Pustaka &amp; Metodologi (${sub.category})<br/>
              3. Hasil Eksperimen &amp; Pembahasan<br/>
              4. Kesimpulan &amp; Referensi
            </div>
          </div>
          <div class="adm-modal-footer">
            <button type="button" class="btn-outline" id="btn-back-detail-paper">Kembali ke Detail</button>
            <button type="button" class="btn-outline" id="btn-adm-download-file" data-file="${sub.manuscriptFile}">Unduh File</button>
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
              <input type="text" id="edit-sub-date" class="form-control" value="${sub.date}" required />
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
    const eligiblePapers = submissionsData.filter((s) => ['Accepted', 'Camera Ready', 'Published'].includes(s.status))
    const selectedIds = ses?.paperIds || []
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
                <label class="form-label">Waktu Sesi</label>
                <input type="text" id="add-session-time" class="form-control" value="${ses?.time || ''}" placeholder="Contoh: 14 Nov • 09:00" required />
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
              <label class="form-label">Makalah Terjadwal (Accepted / Camera Ready / Published)</label>
              <div style="border:1px solid #e2e8f0; border-radius:8px; padding:10px; max-height:170px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; background:#f8fafc;">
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
                    : `<div style="font-size:12.5px; color:#94a3b8;">Belum ada makalah berstatus Accepted, Camera Ready, atau Published.</div>`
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
  pullExternalUpdatesToAdmin()
  saveAdminViewState()
  const root = document.getElementById('admin-app')
  if (!root) return

  if (!state.isLoggedIn) {
    adminMobileMenuOpen = false
    root.innerHTML = renderLoginView()
    attachLoginEvents()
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
}

// ─────────────────────────────────────────
// EVENT LISTENERS
// ─────────────────────────────────────────
function attachLoginEvents(): void {
  document.querySelector('.login-back-link')?.addEventListener('click', () => {
    try {
      sessionStorage.removeItem('pubdesk_main_view_state_v1')
    } catch {
      // ignore
    }
  })

  document.getElementById('admin-login-form')?.addEventListener('submit', (e) => {
    e.preventDefault()
    const email = (document.getElementById('adm-email') as HTMLInputElement)?.value.trim()
    const password = (document.getElementById('adm-password') as HTMLInputElement)?.value

    if (email.toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      loginErrorMsg = ''
      state.isLoggedIn = true
      syncPublicDataToStorage()
      renderApp()
      showAdminToast('Selamat datang, Admin PubDesk!')
    } else {
      loginErrorMsg = 'Email atau kata sandi salah. Silakan coba lagi.'
      renderApp()
      ;(document.getElementById('adm-email') as HTMLInputElement)?.focus()
    }
  })
}

function closeModals() {
  state.modal = null
  state.activePaperDetail = null
  state.editingSubmission = null
  state.editingReviewer = null
  state.editingSeminar = null
  state.editingSession = null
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

  monitoringData.unshift({
    paperId: sub.id,
    reviewer: rev.name,
    assignedDate: 'Hari ini',
    deadline: deadline || '5 Nov',
    status: 'Dalam proses',
  })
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
  syncPublicDataToStorage()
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
      }
    })
  })

  document.getElementById('btn-sidebar-logout')?.addEventListener('click', () => {
    adminMobileMenuOpen = false
    state.isLoggedIn = false
    renderApp()
    showAdminToast('Anda telah logout dari Admin PubDesk.')
  })

  // SEMINARS
  document.querySelectorAll<HTMLButtonElement>('[data-sem-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-sem-tab') as 'daftar' | 'peserta'
      if (t) {
        state.seminarsSubTab = t
        renderApp()
      }
    })
  })

  document.getElementById('btn-add-seminar')?.addEventListener('click', () => {
    state.editingSeminar = null
    state.modal = 'tambahSeminar'
    renderApp()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-sem-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const sem = seminarsData.find((s) => s.id === id)
      if (sem) {
        sem.registrationOpen = !sem.registrationOpen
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
        seminarsData.splice(idx, 1)
        renderApp()
        showAdminToast('Data seminar berhasil dihapus.')
      }
    })
  })

  document.getElementById('form-save-seminar')?.addEventListener('submit', (e) => {
    e.preventDefault()
    const shortName = (document.getElementById('sem-short') as HTMLInputElement)?.value.trim()
    const title = (document.getElementById('sem-title') as HTMLInputElement)?.value.trim()
    const tagline = (document.getElementById('sem-tagline') as HTMLInputElement)?.value.trim() || 'Advancing research and innovation.'
    const dates = (document.getElementById('sem-dates') as HTMLInputElement)?.value.trim()
    const location = (document.getElementById('sem-location') as HTMLInputElement)?.value.trim()
    const dateRange = (document.getElementById('sem-daterange') as HTMLInputElement)?.value.trim() || `${location.split(' ')[0]} • ${dates}`
    const deadline = (document.getElementById('sem-deadline') as HTMLInputElement)?.value.trim()
    const announcementDate = (document.getElementById('sem-ann-date') as HTMLInputElement)?.value.trim()
    const cameraReadyDate = (document.getElementById('sem-cam-date') as HTMLInputElement)?.value.trim()
    const conferenceStartDate = (document.getElementById('sem-conf-date') as HTMLInputElement)?.value.trim()
    const regOpen = (document.getElementById('sem-open') as HTMLSelectElement)?.value === 'true'
    const desc = (document.getElementById('sem-desc') as HTMLTextAreaElement)?.value.trim()
    const topics = (document.getElementById('sem-topics') as HTMLInputElement)?.value.split(',').map((t) => t.trim()).filter(Boolean)
    const cfpSummary = (document.getElementById('sem-cfp') as HTMLTextAreaElement)?.value.trim()
    const cfpRequirements = (document.getElementById('sem-cfp-reqs') as HTMLTextAreaElement)?.value.split('\n').map((t) => t.trim()).filter(Boolean)
    const terms = (document.getElementById('sem-terms') as HTMLTextAreaElement)?.value.split('\n').map((t) => t.trim()).filter(Boolean)

    const feeCategories = ['Mahasiswa', 'Akademisi', 'Profesional', 'Pendengar']
    const fees: SeminarFeeItem[] = feeCategories.map((cat, idx) => ({
      category: cat,
      earlyBird: (document.getElementById(`sem-fee-eb-${idx}`) as HTMLInputElement)?.value.trim() || '-',
      regular: (document.getElementById(`sem-fee-reg-${idx}`) as HTMLInputElement)?.value.trim() || '-',
      onSite: (document.getElementById(`sem-fee-onsite-${idx}`) as HTMLInputElement)?.value.trim() || '-',
    }))

    const tlLabels = ['Call for Paper', 'Batas Submit', 'Review', 'Konferensi']
    const timeline: SeminarTimelineStep[] = tlLabels.map((lbl, idx) => ({
      label: lbl,
      date: (document.getElementById(`sem-tl-date-${idx}`) as HTMLInputElement)?.value.trim() || '-',
      status: ((document.getElementById(`sem-tl-status-${idx}`) as HTMLSelectElement)?.value || 'upcoming') as SeminarTimelineStep['status'],
    }))

    if (state.editingSeminar) {
      const target = seminarsData.find((s) => s.id === state.editingSeminar!.id)
      if (target) {
        target.shortName = shortName
        target.title = title
        target.tagline = tagline
        target.dates = dates
        target.dateRange = dateRange
        target.location = location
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
      }
      showAdminToast(`Seminar ${shortName} berhasil diperbarui!`)
    } else {
      seminarsData.push({
        id: shortName.toLowerCase().replace(/[^a-z0-9]/g, '') + Date.now().toString().slice(-3),
        shortName,
        title,
        tagline,
        dates,
        dateRange,
        location,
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
      })
      showAdminToast(`Seminar ${shortName} berhasil ditambahkan!`)
    }
    syncPublicDataToStorage()
    closeModals()
  })

  document.getElementById('select-peserta-seminar')?.addEventListener('change', (e) => {
    state.pesertaSeminarFilter = (e.target as HTMLSelectElement).value
    renderApp()
  })

  document.querySelectorAll<HTMLSelectElement>('.sel-peserta-status').forEach((sel) => {
    sel.addEventListener('change', () => {
      const id = sel.getAttribute('data-id')
      const p = participantsData.find((x) => x.id === id)
      if (p) {
        p.status = sel.value as ParticipantRegItem['status']
        showAdminToast(`Status peserta ${p.name} diperbarui menjadi ${p.status}.`)
      }
    })
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-peserta-delete').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const idx = participantsData.findIndex((x) => x.id === id)
      if (idx !== -1 && confirm(`Hapus data peserta "${participantsData[idx].name}"?`)) {
        participantsData.splice(idx, 1)
        renderApp()
        showAdminToast('Data peserta berhasil dihapus.')
      }
    })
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

  document.getElementById('btn-adm-preview-file')?.addEventListener('click', () => {
    state.modal = 'previewPaper'
    renderApp()
  })

  document.getElementById('btn-back-detail-paper')?.addEventListener('click', () => {
    state.modal = 'detailPaper'
    renderApp()
  })

  document.getElementById('btn-adm-download-file')?.addEventListener('click', () => {
    const sub = state.activePaperDetail
    if (!sub) return
    const safe = (s: string) => s.replace(/[^\x20-\x7E]/g, ' ').replace(/([()\\])/g, '\\$1')
    const lines = [
      `Paper ID   : ${sub.id}`,
      `Konferensi : ${sub.conference} - ${sub.category}`,
      `Author     : ${sub.author} (${sub.authorEmail})`,
      `Institusi  : ${sub.affiliation}`,
      `Status     : ${sub.status}`,
      'Abstrak:',
      ...(sub.abstract.match(/.{1,82}(\s|$)/g) || [sub.abstract]).map((l) => l.trim()),
    ]
    const stream = [
      'BT',
      '/F1 13 Tf',
      '50 760 Td',
      `(${safe(sub.title)}) Tj`,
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
    const offsets: number[] = [0]
    objs.forEach((o) => {
      offsets.push(pdf.length)
      pdf += o
    })
    const xrefPos = pdf.length
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
    offsets.slice(1).forEach((off) => {
      pdf += String(off).padStart(10, '0') + ' 00000 n \n'
    })
    pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`

    try {
      const blob = new Blob([pdf], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = sub.manuscriptFile || `manuscript_${sub.id}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch {
      // ignore fallback in non-browser environment
    }
    showAdminToast(`Mengunduh file ${sub.manuscriptFile}...`)
  })

  document.getElementById('form-assign-reviewer-paper')?.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!state.activePaperDetail) return
    const revId = (document.getElementById('assign-rev-select') as HTMLSelectElement)?.value
    const deadline = (document.getElementById('assign-rev-deadline') as HTMLInputElement)?.value.trim()
    assignReviewerToPaper(state.activePaperDetail.id, revId, deadline)
    renderApp()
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
        syncPublicDataToStorage()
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
      item.date = (document.getElementById('edit-sub-date') as HTMLInputElement)?.value.trim()
      syncPublicDataToStorage()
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
    const deadline = (document.getElementById('rev-assign-deadline') as HTMLInputElement)?.value.trim()
    assignReviewerToPaper(paperId, state.editingReviewer.id, deadline)
    closeModals()
  })

  document.querySelectorAll<HTMLButtonElement>('.btn-rev-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      const rev = reviewersData.find((r) => r.id === id)
      if (rev) {
        rev.status = rev.status === 'Aktif' ? 'Nonaktif' : 'Aktif'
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
      reviewersData.push({
        id: 'RV-0' + (reviewersData.length + 32),
        name,
        email,
        institution: inst,
        expertise: expertise || 'Computer Science',
        paperCount: 0,
        status: 'Aktif',
      })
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
    showAdminToast('Pengingat email telah berhasil dikirimkan ke seluruh reviewer terkait!')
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
        state.activePaperDetail = item
        state.modal = 'decisionModal'
        renderApp()
      }
    })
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
    const deadlineVal = (document.getElementById('decision-deadline') as HTMLInputElement)?.value.trim()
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
      try {
        const raw = localStorage.getItem('pubdesk_admin_author_notifs_v1')
        const existing = raw ? JSON.parse(raw) : []
        const deadlineText = status === 'Revision Required' && item.revisionDeadline ? ` (Batas revisi: ${item.revisionDeadline})` : ''
        existing.unshift({
          id: 'an-' + Date.now(),
          userEmail: item.authorEmail,
          title: `Keputusan Makalah ${item.id}: ${status}${deadlineText}`,
          message: notes || `Keputusan panitia untuk makalah "${item.title}": ${status}${deadlineText}.`,
          time: 'Baru saja',
          read: false,
        })
        localStorage.setItem('pubdesk_admin_author_notifs_v1', JSON.stringify(existing))
      } catch {
        // ignore
      }
      syncPublicDataToStorage()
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
        syncPublicDataToStorage()
        renderApp()
        showAdminToast('Sesi presentasi berhasil dihapus.')
      }
    })
  })

  document.getElementById('form-tambah-sesi')?.addEventListener('submit', (e) => {
    e.preventDefault()
    const confId = (document.getElementById('add-session-conf') as HTMLSelectElement)?.value || 'icti2026'
    const confObj = seminarsData.find((c) => c.id === confId) || seminarsData[0]
    const name = (document.getElementById('add-session-name') as HTMLInputElement)?.value.trim()
    const time = (document.getElementById('add-session-time') as HTMLInputElement)?.value.trim()
    const location = (document.getElementById('add-session-location') as HTMLInputElement)?.value.trim()
    const chair = (document.getElementById('add-session-chair') as HTMLInputElement)?.value.trim()
    const checkedPaperIds = Array.from(document.querySelectorAll<HTMLInputElement>('.chk-session-paper:checked')).map((el) => el.value)

    if (state.editingSession) {
      const target = sessionsData.find((s) => s.id === state.editingSession!.id)
      if (target) {
        target.conferenceId = confObj.id
        target.conference = confObj.shortName
        target.name = name
        target.time = time
        target.location = location
        target.chair = chair
        target.paperIds = checkedPaperIds
        target.paperCount = checkedPaperIds.length
      }
      showAdminToast(`Sesi "${name}" berhasil diperbarui!`)
    } else if (name) {
      sessionsData.push({
        id: 'S-0' + (sessionsData.length + 1),
        conferenceId: confObj.id,
        conference: confObj.shortName,
        name,
        time: time || '14 Nov • 09:00',
        location: location || 'Ruang A',
        chair: chair || 'Belum ditentukan',
        paperIds: checkedPaperIds,
        paperCount: checkedPaperIds.length,
      })
      showAdminToast(`Sesi "${name}" berhasil ditambahkan!`)
    }
    syncPublicDataToStorage()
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
      syncPublicDataToStorage()
      showAdminToast(`Metadata publikasi ${item.id} berhasil disimpan!`)
    }
    closeModals()
  })

  const publishIds = (ids: string[]) => {
    if (!ids.length) {
      showAdminToast('Pilih minimal 1 makalah berstatus Camera Ready.')
      return
    }
    ids.forEach((id) => {
      const item = submissionsData.find((s) => s.id === id)
      if (item) item.status = 'Published'
    })
    state.selectedPublishIds = []
    syncPublicDataToStorage()
    renderApp()
    showAdminToast(`${ids.length} makalah berhasil dipublikasikan (Published)!`)
  }

  document.querySelectorAll<HTMLButtonElement>('.btn-pub-publish').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      if (id) publishIds([id])
    })
  })

  document.getElementById('btn-publish-selected')?.addEventListener('click', () => {
    publishIds(state.selectedPublishIds)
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
      syncPublicDataToStorage()
      showAdminToast(`File final ${item.id} dikembalikan ke Author: "${reason}"`)
    }
    closeModals()
  })

  // SETTINGS
  document.getElementById('form-admin-settings')?.addEventListener('submit', (e) => {
    e.preventDefault()
    const name = (document.getElementById('admin-set-name') as HTMLInputElement)?.value.trim()
    const email = (document.getElementById('admin-set-email') as HTMLInputElement)?.value.trim()
    const newPass = (document.getElementById('admin-set-new-password') as HTMLInputElement)?.value
    const confirmPass = (document.getElementById('admin-set-confirm-password') as HTMLInputElement)?.value

    if (newPass && newPass !== confirmPass) {
      alert('Konfirmasi kata sandi baru tidak cocok!')
      return
    }

    if (name) adminProfile.name = name
    if (email) {
      adminProfile.email = email
      ADMIN_EMAIL = email
    }
    if (newPass) {
      ADMIN_PASSWORD = newPass
    }

    renderApp()
    showAdminToast('Pengaturan akun administrator berhasil disimpan!')
  })

  // MODAL CLOSE & EXPORT
  document.querySelectorAll('#btn-close-modal, #btn-cancel-modal').forEach((el) => {
    el.addEventListener('click', closeModals)
  })
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModals()
  })

  document.getElementById('btn-confirm-export')?.addEventListener('click', () => {
    showAdminToast('File data submission berhasil diunduh.')
    closeModals()
  })

  document.getElementById('btn-admin-bell')?.addEventListener('click', () => {
    showAdminToast('3 Pengingat baru: Ada 2 reviewer yang mendekati deadline review.')
  })
}

// ─────────────────────────────────────────
// INITIALIZATION — pulihkan posisi halaman saat refresh
// ─────────────────────────────────────────
restoreAdminViewState()
renderApp()
