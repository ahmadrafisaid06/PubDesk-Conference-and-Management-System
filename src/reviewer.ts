import './style.css'
import './reviewer.css'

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
      })
    )
  } catch {
    // ignore storage errors
  }
}

function restoreReviewerViewState() {
  try {
    const raw = sessionStorage.getItem(REVIEWER_VIEW_STATE_KEY)
    if (!raw) return
    const saved = JSON.parse(raw) as {
      isLoggedIn?: boolean
      currentView?: ReviewerView
      selectedPaperId?: string
      manuscriptSubtab?: 'abstrak' | 'manuskrip' | 'riwayat'
    }
    if (typeof saved.isLoggedIn === 'boolean') state.isLoggedIn = saved.isLoggedIn
    if (saved.currentView) state.currentView = saved.currentView
    if (saved.selectedPaperId) state.selectedPaperId = saved.selectedPaperId
    if (saved.manuscriptSubtab) state.manuscriptSubtab = saved.manuscriptSubtab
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
  reviewErrorMsg: '',
  revisiCatatan: '',
}

const reviewerUser = {
  name: 'Dr. Budi Santoso',
  role: 'Reviewer',
  email: 'budi.santoso@univ.ac.id',
  institution: 'Institut Teknologi Sepuluh Nopember',
  expertise: 'Artificial Intelligence, Machine Learning, Data Mining',
}

interface AssignedPaperItem {
  id: string
  title: string
  shortTitle: string
  track: string
  assignedDate: string
  deadline: string
  status: 'Belum direview' | 'In Review' | 'Completed'
  badgeClass: string
  abstract: string
  keywords: string
  fileName: string
  fileSize: string
  originalitas?: string
  metodologi?: string
  kejelasan?: string
  komentar?: string
  rekomendasi?: string
  submittedAt?: string
}

const assignedPapers: AssignedPaperItem[] = [
  {
    id: 'PD-1042',
    title: 'AI untuk Deteksi Dini Penyakit Berbasis Machine Learning',
    shortTitle: 'AI untuk Deteksi Dini Pe...',
    track: 'Artificial Intelligence',
    assignedDate: '20 Okt 2026',
    deadline: '28 Okt 2026',
    status: 'Belum direview',
    badgeClass: 'rev-badge-gray',
    abstract:
      'Penelitian ini mengusulkan model klasifikasi untuk membantu deteksi dini penyakit dengan memanfaatkan rekam medis terstruktur. Evaluasi dilakukan pada tiga arsitektur pembelajaran mesin.',
    keywords: 'artificial intelligence, healthcare, machine learning',
    fileName: 'ICTI2026_PD1042_MainManuscript.pdf',
    fileSize: '4.2 MB',
  },
  {
    id: 'PD-1038',
    title: 'Sistem Informasi Desa Cerdas Terintegrasi Cloud',
    shortTitle: 'Sistem Informasi Desa...',
    track: 'Information Systems',
    assignedDate: '19 Okt 2026',
    deadline: '27 Okt 2026',
    status: 'In Review',
    badgeClass: 'rev-badge-yellow',
    abstract:
      'Implementasi arsitektur komputasi awan untuk tata kelola layanan informasi desa cerdas dan integrasi kependudukan terpadu secara real-time.',
    keywords: 'smart village, cloud computing, information systems',
    fileName: 'ICTI2026_PD1038_MainManuscript.pdf',
    fileSize: '3.4 MB',
    originalitas: '4',
    metodologi: '5',
    kejelasan: '4',
    komentar: 'Arsitektur cloud desa cerdas sudah baik, sedang menyelesaikan pengecekan detail keamanan API.',
    rekomendasi: 'Accept',
  },
  {
    id: 'PD-1031',
    title: 'Keamanan Data pada IoT dengan Kriptografi Ringan',
    shortTitle: 'Keamanan Data pada IoT',
    track: 'Cyber Security',
    assignedDate: '18 Okt 2026',
    deadline: '26 Okt 2026',
    status: 'Completed',
    badgeClass: 'rev-badge-green',
    abstract:
      'Analisis protokol enkripsi ringan untuk perlindungan privasi dan keamanan data pada perangkat IoT berdaya rendah dengan efisiensi komputasi tinggi.',
    keywords: 'iot security, encryption, cryptography',
    fileName: 'ICTI2026_PD1031_MainManuscript.pdf',
    fileSize: '2.9 MB',
    originalitas: '4',
    metodologi: '4',
    kejelasan: '3',
    komentar:
      'Metodologi sudah relevan, namun penulis perlu memperjelas sumber dataset, menambahkan evaluasi pembanding, dan memperbaiki format sitasi.',
    rekomendasi: 'Minor Revision',
    submittedAt: '24 Okt 2026, 14:32',
  },
  {
    id: 'PD-1026',
    title: 'Model Pembelajaran Adaptif Berbantuan Agentic AI',
    shortTitle: 'Model Pembelajaran Ad...',
    track: 'Artificial Intelligence',
    assignedDate: '17 Okt 2026',
    deadline: '25 Okt 2026',
    status: 'Completed',
    badgeClass: 'rev-badge-green',
    abstract:
      'Penerapan algoritma machine learning dan agen otonom untuk memetakan jalur belajar personal bagi mahasiswa di perguruan tinggi.',
    keywords: 'adaptive learning, agentic ai, edtech',
    fileName: 'ICTI2026_PD1026_MainManuscript.pdf',
    fileSize: '3.8 MB',
    originalitas: '5',
    metodologi: '4',
    kejelasan: '4',
    komentar: 'Konsep agen adaptif sangat kuat dan hasil uji coba menunjukkan peningkatan capaian belajar.',
    rekomendasi: 'Accept',
    submittedAt: '22 Okt 2026, 10:15',
  },
]

function getSelectedPaper(): AssignedPaperItem {
  return assignedPapers.find((p) => p.id === state.selectedPaperId) || assignedPapers[0]
}

const myReviewsHistory = [
  {
    id: 'PD-1014',
    title: 'Optimasi Jaringan 5G untuk Komunikasi Kendaraan Otonom',
    shortTitle: 'Optimasi Jaringan 5G',
    reviewDate: '8 Okt 2026',
    rekomendasi: 'Diterima',
    badgeClass: 'rev-badge-green',
    targetView: 'final-paper',
  },
  {
    id: 'PD-1009',
    title: 'Analitik Pembelajaran Berbasis Rekam Jejak Digital Siswa',
    shortTitle: 'Analitik Pembelajaran',
    reviewDate: '5 Okt 2026',
    rekomendasi: 'Revisi',
    badgeClass: 'rev-badge-yellow',
    targetView: 'hasil-review',
  },
  {
    id: 'PD-0998',
    title: 'Enkripsi Data Medis Menggunakan Kurva Elips Hybrid',
    shortTitle: 'Enkripsi Data Medis',
    reviewDate: '1 Okt 2026',
    rekomendasi: 'Diterima',
    badgeClass: 'rev-badge-green',
    targetView: 'final-paper',
  },
  {
    id: 'PD-0982',
    title: 'Smart City Berkelanjutan Berbasis Sensor Edge',
    shortTitle: 'Smart City Berkelanjutan',
    reviewDate: '28 Sep 2026',
    rekomendasi: 'Ditolak',
    badgeClass: 'rev-badge-red',
    targetView: 'hasil-review',
  },
]

const notificationsList = [
  {
    id: 'n1',
    icon: revIcons.document,
    title: 'Paper PD-1042 telah mengunggah revisi',
    time: 'Hari ini, 09:15',
    actionView: 'revisi-paper',
  },
  {
    id: 'n2',
    icon: revIcons.calendar,
    title: 'Deadline review PD-1038 tinggal 3 hari',
    time: 'Kemarin, 15:42',
    actionView: 'review-paper',
  },
  {
    id: 'n3',
    icon: revIcons.checkCircle,
    title: 'Review PD-1031 berhasil dikirim',
    time: '24 Okt 2026',
    actionView: 'hasil-review',
  },
  {
    id: 'n4',
    icon: revIcons.chat,
    title: 'Admin menambahkan catatan penugasan',
    time: '22 Okt 2026',
    actionView: 'assigned-papers',
  },
]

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
      <div>
        ${assignedPapers
          .slice(0, 3)
          .map(
            (p) => `
          <div class="rev-reminder-item">
            <div class="rev-reminder-left">
              <span class="rev-reminder-icon ${p.status === 'Belum direview' ? 'urgent' : ''}">${revIcons.bell}</span>
              <span>${p.id}</span>
            </div>
            <span class="rev-reminder-time">${p.status === 'Completed' ? 'Completed' : p.deadline}</span>
          </div>`
          )
          .join('')}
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
      (p) => `
    <tr style="cursor:pointer;" data-paper-id="${p.id}" class="assigned-row">
      <td class="rev-table-id">${p.id}</td>
      <td class="rev-table-title" title="${p.title}">${p.shortTitle}</td>
      <td class="rev-table-date">${p.assignedDate}</td>
      <td class="rev-table-date">${p.deadline}</td>
      <td>
        <span class="rev-badge ${p.badgeClass}">${p.status}</span>
      </td>
    </tr>
  `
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
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:16px; font-size:13px; color:#475569;">
        <div style="font-weight:600; color:#0f172a; margin-bottom:8px;">File Manuskrip Utama:</div>
        <div>📄 ${paper.fileName} (${paper.fileSize})</div>
        <div style="font-size:12px; color:#94a3b8; margin-top:4px;">Ditugaskan pada ${paper.assignedDate}</div>
      </div>
    `
  } else {
    subtabContent = `
      <div style="font-size:13px; color:#475569; display:flex; flex-direction:column; gap:8px;">
        <div>• <strong>${paper.assignedDate}:</strong> Manuskrip (${paper.id}) ditugaskan ke Dr. Budi Santoso.</div>
        <div>• <strong>Status saat ini:</strong> ${paper.status}</div>
        ${paper.submittedAt ? `<div>• <strong>${paper.submittedAt}:</strong> Penilaian final dikirim (Completed).</div>` : ''}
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
      ${
        state.reviewErrorMsg
          ? `<div style="background:#fef2f2; border:1px solid #fecaca; color:#b91c1c; font-size:12.5px; padding:10px 12px; border-radius:8px;">${state.reviewErrorMsg}</div>`
          : ''
      }
      <form id="form-review-submit" style="display:flex; flex-direction:column; gap:14px;">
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

// SCREEN 5: Revisi Paper (Dinamis per selectedPaperId)
function renderRevisiPaperView(): string {
  const paper = getSelectedPaper()
  return `
  <div class="rev-revisi-container">
    <!-- TOP CARD: REVISI PAPER TERSEDIA -->
    <div class="rev-card">
      <h3 class="rev-card-title" style="margin-bottom:8px;">Revisi paper tersedia (${paper.id})</h3>
      <p style="font-size:13.5px; color:#64748b; line-height:1.6;">
        <strong>${paper.title}</strong><br/>
        Author telah mengunggah versi revisi untuk paper ${paper.id}. Periksa perubahan dan berikan evaluasi lanjutan.
      </p>

      <div class="rev-attach-grid">
        <div class="rev-attach-box" id="download-manuscript-revisi" data-file="${paper.fileName.replace('.pdf', '_Revisi.pdf')}" title="Klik untuk mengunduh manuskrip revisi">
          <div class="rev-attach-icon">${revIcons.cloudUpload}</div>
          <div class="rev-attach-name">${paper.fileName.replace('.pdf', '_Revisi.pdf')}</div>
          <div class="rev-attach-meta">2.8 MB • 27 Okt 2026</div>
        </div>

        <div class="rev-attach-box" id="download-response-reviewers" title="Klik untuk mengunduh respon terhadap reviewers">
          <div class="rev-attach-icon">${revIcons.cloudUpload}</div>
          <div class="rev-attach-name">Response_to_Reviewers_${paper.id}.pdf</div>
          <div class="rev-attach-meta">620 KB • 27 Okt 2026</div>
        </div>
      </div>
    </div>

    <!-- BOTTOM CARD: EVALUASI REVISI -->
    <div class="rev-card">
      <h3 class="rev-card-title" style="margin-bottom:16px;">Evaluasi revisi</h3>
      <div class="rev-form-group">
        <label class="rev-form-label">Catatan keputusan</label>
        <textarea class="rev-form-textarea" id="input-catatan-revisi" placeholder="Tuliskan hasil evaluasi revisi">${state.revisiCatatan}</textarea>
      </div>

      <div style="display:flex; align-items:center; gap:12px; margin-top:20px;">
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

  const combined = [
    ...dynamicItems,
    ...myReviewsHistory.filter((h) => !dynamicItems.some((d) => d.id === h.id)),
  ]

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

  return `
  <div class="rev-split-layout">
    <!-- LEFT CARD -->
    <div class="rev-card" style="display:flex; flex-direction:column; gap:16px;">
      <div class="rev-green-pill">Accepted for publication</div>
      <div>
        <h2 class="rev-paper-heading">${paper.title}</h2>
        <div class="rev-paper-track" style="margin-top:6px;">Paper ID ${paper.id} • ${paper.track}</div>
      </div>

      <div style="margin-top:8px;">
        <h4 style="font-size:14px; font-weight:700; color:#0f172a; margin-bottom:12px;">Final camera-ready paper</h4>
        <div class="rev-attach-box" id="btn-download-final-pdf" data-file="${paper.fileName.replace('.pdf', '_Final.pdf')}" style="margin-bottom:16px;">
          <div class="rev-attach-icon">${revIcons.cloudUpload}</div>
          <div class="rev-attach-name">${paper.fileName.replace('.pdf', '_Final.pdf')}</div>
          <div class="rev-attach-meta">${paper.fileSize} • Versi final</div>
        </div>
      </div>

      <div>
        <button class="rev-btn-outline" id="btn-download-final-btn" data-file="${paper.fileName.replace('.pdf', '_Final.pdf')}">
          Unduh final paper
        </button>
      </div>
    </div>

    <!-- RIGHT CARD: RINGKASAN KEPUTUSAN -->
    <div class="rev-card" style="display:flex; flex-direction:column; gap:18px;">
      <h3 class="rev-card-title">Ringkasan keputusan</h3>

      <div class="rev-scores-list" style="border-top:none; padding-top:0;">
        <div class="rev-score-row">
          <span>Originalitas</span>
          <span class="rev-score-val">${orig.toFixed(1)}</span>
        </div>
        <div class="rev-score-row">
          <span>Metodologi</span>
          <span class="rev-score-val">${metod.toFixed(1)}</span>
        </div>
        <div class="rev-score-row">
          <span>Kejelasan</span>
          <span class="rev-score-val">${kej.toFixed(1)}</span>
        </div>
        <div class="rev-score-row" style="margin-top:6px; padding-top:8px; border-top:1px dashed #e2e8f0;">
          <span style="font-weight:600; color:#0f172a;">Rata-rata</span>
          <span class="rev-score-val highlight">${avg} / 5</span>
        </div>
      </div>

      <div class="rev-checklist">
        <div class="rev-check-item">
          <span class="rev-check-icon">${revIcons.checkCircle}</span>
          <span>Review selesai</span>
        </div>
        <div class="rev-check-item">
          <span class="rev-check-icon">${revIcons.checkCircle}</span>
          <span>Revisi disetujui</span>
        </div>
        <div class="rev-check-item">
          <span class="rev-check-icon">${revIcons.checkCircle}</span>
          <span>Final paper diterima</span>
        </div>
      </div>
    </div>
  </div>
  `
}

// SCREEN 8: Notifikasi
function renderNotificationsView(): string {
  const notifItems = notificationsList
    .map(
      (n) => `
    <div class="rev-notif-item" data-notif-view="${n.actionView}" style="cursor:pointer;">
      <div class="rev-notif-left">
        <div class="rev-notif-icon-circle">
          ${n.icon}
        </div>
        <div class="rev-notif-content">
          <span class="rev-notif-title">${n.title}</span>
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

  return `
  <div class="rev-modal-backdrop" id="profile-modal-backdrop">
    <div class="rev-modal">
      <div class="rev-modal-header">
        <h3 class="rev-modal-title">Profil Reviewer</h3>
        <button class="rev-modal-close" id="profile-modal-close">&times;</button>
      </div>

      <div style="display:flex; align-items:center; gap:16px; margin-bottom:20px; padding:16px; background:#f8fafc; border-radius:12px; border:1px solid #e2e8f0;">
        <div class="rev-avatar-circle" style="width:52px; height:52px; font-size:18px;">
          BS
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
          <span style="font-weight:700; color:#0284c7;">7 Paper</span>
        </div>
        <div style="display:flex; justify-content:space-between; padding:8px 0;">
          <span style="color:#64748b;">Review Terselesaikan:</span>
          <span style="font-weight:700; color:#166534;">4 Paper Selesai</span>
        </div>
      </div>

      <div style="margin-top:22px; display:flex; justify-content:flex-end;">
        <button class="rev-btn-primary" id="profile-modal-btn-close">
          Tutup
        </button>
      </div>
    </div>
  </div>
  `
}

function renderPreviewModal(): string {
  if (!state.previewModalOpen) return ''
  const paper = getSelectedPaper()
  return `
  <div class="rev-modal-backdrop" id="preview-modal-backdrop">
    <div class="rev-modal" style="max-width:660px; max-height:88vh; overflow-y:auto;">
      <div class="rev-modal-header">
        <h3 class="rev-modal-title">Pratinjau Dokumen Manuskrip (${paper.id})</h3>
        <button class="rev-modal-close" id="preview-modal-close">&times;</button>
      </div>
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:18px; font-size:13.5px; line-height:1.7; color:#334155;">
        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.05em; color:#64748b; margin-bottom:6px;">
          Blind Review Mode • ${paper.fileName} (${paper.fileSize})
        </div>
        <h4 style="font-size:17px; font-weight:700; color:#0f172a; margin-bottom:10px;">${paper.title}</h4>
        <p style="margin-bottom:12px;"><strong>Abstrak:</strong><br/>${paper.abstract}</p>
        <p style="margin-bottom:12px;"><strong>Kata Kunci:</strong> ${paper.keywords}</p>
        <div style="border-top:1px dashed #cbd5e1; padding-top:12px; color:#475569;">
          <strong>Struktur Isi Dokumen PDF:</strong><br/>
          1. Pendahuluan — Latar belakang masalah dan perumusan kontribusi di bidang ${paper.track}.<br/>
          2. Tinjauan Pustaka &amp; Metodologi — Rancangan eksperimen dan dataset pengujian.<br/>
          3. Hasil Eksperimen &amp; Pembahasan — Evaluasi metrik kinerja dan komparasi baseline.<br/>
          4. Kesimpulan &amp; Daftar Pustaka.
        </div>
      </div>
      <div style="margin-top:18px; display:flex; justify-content:flex-end;">
        <button class="rev-btn-primary" id="preview-modal-btn-close">Tutup Pratinjau</button>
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

// ─────────────────────────────────────────
// RENDER: REVIEWER LOGIN PAGE (TANPA REGISTER)
// ─────────────────────────────────────────
function renderReviewerLoginPage(): string {
  return `
  <div class="auth-page">
    <div class="auth-top-nav">
      <a href="/" class="auth-back-btn" id="btn-reviewer-back-home" title="Kembali ke Beranda" style="text-decoration:none;">
        ${revIcons.arrowLeft}
        <span>Kembali ke Beranda</span>
      </a>
    </div>
    <div class="auth-card">
      <div class="auth-header">
        <div class="auth-logo-badge" style="background-color:#1e293b;">P</div>
        <h2 class="auth-title">Login Reviewer</h2>
        <p style="font-size:12.5px; color:#64748b; margin-top:4px;">Portal Khusus Mitra Bestari & Reviewer</p>
      </div>

      <form class="auth-form" id="form-reviewer-login">
        <div class="auth-field">
          <label class="auth-label">Email institusi / reviewer</label>
          <input type="email" class="auth-input" id="rev-login-email" value="budi.santoso@univ.ac.id" placeholder="nama@univ.ac.id" required />
        </div>
        <div class="auth-field">
          <label class="auth-label">Password</label>
          <input type="password" class="auth-input" id="rev-login-password" value="password123" placeholder="Masukkan password" required />
        </div>
        <div class="auth-row-options">
          <label class="auth-checkbox-label">
            <input type="checkbox" id="rev-login-remember" checked />
            <span>Ingat saya</span>
          </label>
          <span class="auth-link-subtle" id="rev-link-forgot-pass">Lupa password?</span>
        </div>
        <button type="submit" class="auth-btn-primary" id="btn-submit-reviewer-login" style="background-color:#1e293b;">
          Login Reviewer
        </button>
      </form>

      <div class="auth-footer" style="margin-top:24px; padding-top:16px; border-top:1px solid #f1f5f9; font-size:12px; color:#94a3b8; line-height:1.6;">
        <span>🔒 Hak akses khusus Reviewer. Kredensial akun dikelola langsung oleh Sekretariat Konferensi tanpa pendaftaran mandiri (tanpa register).</span>
      </div>
    </div>
  </div>`
}

function attachReviewerLoginListeners() {
  document.getElementById('btn-reviewer-back-home')?.addEventListener('click', () => {
    try {
      sessionStorage.removeItem('pubdesk_main_view_state_v1')
    } catch {
      // ignore
    }
  })

  const form = document.getElementById('form-reviewer-login') as HTMLFormElement | null
  form?.addEventListener('submit', (e) => {
    e.preventDefault()
    state.isLoggedIn = true
    showToast(`Selamat datang kembali, ${reviewerUser.name}!`)
    renderReviewerApp()
  })

  document.getElementById('rev-link-forgot-pass')?.addEventListener('click', () => {
    showToast('Tautan pemulihan kata sandi telah dikirimkan ke email institusi Anda.')
  })
}

// ─────────────────────────────────────────
// MAIN APP COMPONENT
// ─────────────────────────────────────────
export function renderReviewerApp(containerSelector = '#reviewer-app') {
  saveReviewerViewState()
  const container = document.querySelector<HTMLDivElement>(containerSelector)
  if (!container) return

  // Tampilkan halaman login terlebih dahulu tanpa register
  if (!state.isLoggedIn) {
    revMobileMenuOpen = false
    container.innerHTML = renderReviewerLoginPage()
    attachReviewerLoginListeners()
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
          BS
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
            <span class="rev-badge-dot"></span>
          </button>
          <div class="rev-top-avatar" id="rev-btn-avatar" title="${reviewerUser.name}">
            BS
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
  })

  document.getElementById('nav-rev-notifications')?.addEventListener('click', () => {
    revMobileMenuOpen = false
    state.currentView = 'notifications'
    renderReviewerApp()
  })

  document.getElementById('nav-rev-profile')?.addEventListener('click', () => {
    revMobileMenuOpen = false
    state.profileModalOpen = true
    renderReviewerApp()
  })

  document.getElementById('rev-user-card')?.addEventListener('click', () => {
    revMobileMenuOpen = false
    state.profileModalOpen = true
    renderReviewerApp()
  })

  document.getElementById('rev-btn-avatar')?.addEventListener('click', () => {
    state.profileModalOpen = true
    renderReviewerApp()
  })

  document.getElementById('rev-btn-bell')?.addEventListener('click', () => {
    state.currentView = 'notifications'
    renderReviewerApp()
  })

  document.getElementById('nav-rev-logout')?.addEventListener('click', () => {
    revMobileMenuOpen = false
    if (confirm('Apakah Anda ingin keluar dari Portal Reviewer?')) {
      state.isLoggedIn = false
      showToast('Anda telah keluar dari Portal Reviewer.')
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
      if (targetView) {
        state.currentView = targetView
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
    state.previewModalOpen = true
    renderReviewerApp()
  })

  document.getElementById('btn-download-manuscript')?.addEventListener('click', (e) => {
    const file = (e.currentTarget as HTMLElement).dataset.file || 'manuscript.pdf'
    showToast(`Mengunduh manuskrip: ${file}`)
  })

  document.getElementById('download-manuscript-revisi')?.addEventListener('click', () => {
    showToast('Mengunduh Manuscript revisi.pdf (2.8 MB)')
  })

  document.getElementById('download-response-reviewers')?.addEventListener('click', () => {
    showToast('Mengunduh Response to reviewers.pdf (620 KB)')
  })

  document.getElementById('btn-download-final-pdf')?.addEventListener('click', () => {
    showToast('Mengunduh ICTI2026_PD1042_Final.pdf (3.1 MB)')
  })

  document.getElementById('btn-download-final-btn')?.addEventListener('click', () => {
    showToast('Mengunduh ICTI2026_PD1042_Final.pdf (3.1 MB)')
  })

  const saveReviewAction = (isFinal: boolean) => {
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
      localStorage.setItem('pubdesk_reviewer_results_v1', JSON.stringify(assignedPapers))
    } catch {
      // ignore
    }
    renderReviewerApp()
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
  document.getElementById('btn-terima-revisi')?.addEventListener('click', () => {
    const notes = (document.getElementById('input-catatan-revisi') as HTMLTextAreaElement)?.value || ''
    state.revisiCatatan = notes
    showToast('Revisi paper diterima! Status diperbarui menjadi Final Paper.')
    state.currentView = 'final-paper'
    renderReviewerApp()
  })

  // Revisi Paper: Minta revisi lanjutan
  document.getElementById('btn-minta-revisi-lanjutan')?.addEventListener('click', () => {
    const notes = (document.getElementById('input-catatan-revisi') as HTMLTextAreaElement)?.value || ''
    state.revisiCatatan = notes
    showToast('Permintaan revisi lanjutan telah dikirimkan ke Author.')
    state.currentView = 'assigned-papers'
    renderReviewerApp()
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
}
