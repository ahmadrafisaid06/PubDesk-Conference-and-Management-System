import './style.css'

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
  colorFrom: string
  colorTo: string
  description: string
  topics: string[]
  fees: { category: string; earlyBird: string; regular: string; onSite: string }[]
  deadlines: { label: string; date: string; status: 'urgent' | 'soon' | 'normal' }[]
  timeline: { label: string; date: string; status: 'done' | 'active' | 'upcoming' }[]
  registrationOpen: boolean
  cfpSummary: string
  cfpRequirements: string[]
  registrationTerms: string[]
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
  status: 'Terdaftar' | 'Menunggu Verifikasi' | 'Dibatalkan'
}

interface ActivityItem {
  id: string
  title: string
  time: string
}

// ─────────────────────────────────────────
// DATABASE & INITIAL STATE
// ─────────────────────────────────────────
const usersDB: User[] = [
  { name: 'Rina Ahmad', email: 'rina@email.com', institution: 'Universitas Indonesia', password: 'password123', role: 'author' },
  { name: 'Dr. Budi Santoso', email: 'budi.santoso@univ.ac.id', institution: 'Institut Teknologi Sepuluh Nopember', password: 'password123', role: 'reviewer' },
  { name: 'Admin PubDesk', email: 'admin@pubdesk.org', institution: 'Sekretariat PubDesk', password: 'password123', role: 'admin' },
]

const registrationsDB: SeminarRegistration[] = [
  {
    id: 'REG-001',
    conferenceId: 'icti2026',
    conferenceShortName: 'ICTI 2026',
    userEmail: 'rina@email.com',
    userName: 'Rina Ahmad',
    institution: 'Universitas Indonesia',
    category: 'Akademisi',
    participationType: 'Presenter',
    phone: '081234567890',
    feeAmount: 'Rp 1.200.000',
    registeredAt: '10 Okt 2026',
    status: 'Terdaftar',
  },
]

const authorNotificationsDB: AuthorNotification[] = [
  {
    id: 'an1',
    userEmail: 'rina@email.com',
    title: 'Keputusan Review PD-1031: Revision Required',
    message: 'Dua reviewer telah menyelesaikan penilaian. Mohon unggah dokumen revisi sebelum 30 Okt 2026.',
    time: 'Kemarin, 15:30',
    read: false,
  },
  {
    id: 'an2',
    userEmail: 'rina@email.com',
    title: 'Selamat! Paper PD-1038 Diterima (Accepted)',
    message: 'Makalah Anda diterima pada ICTI 2026. Silakan unggah dokumen Camera Ready Paper.',
    time: '29 Okt 2026',
    read: false,
  },
]

const submissionsDB: Submission[] = [
  {
    id: 's1',
    paperId: 'PD-1042',
    title: 'AI untuk Deteksi Dini Penyakit',
    authors: 'Rina Ahmad, Dimas Putra',
    authorEmail: 'rina@email.com',
    affiliation: 'Universitas Indonesia',
    category: 'Artificial Intelligence',
    conference: 'ICTI 2026',
    status: 'Under Review',
    submittedAt: '20 Okt 2026',
    abstract: 'Penelitian ini mengembangkan model kecerdasan buatan berbasis deep learning untuk mendeteksi dini penyakit dari citra medis dengan tingkat akurasi tinggi.',
    keywords: 'artificial intelligence, healthcare',
    manuscriptFile: 'manuscript_PD1042.pdf',
    reviewerNotes: [
      {
        reviewer: 'Catatan reviewer',
        note: 'Metodologi sudah relevan, namun penulis perlu memperjelas sumber dataset, menambahkan evaluasi pembanding, dan memperbaiki format sitasi.'
      },
      {
        reviewer: 'Reviewer 2',
        note: 'Hasil eksperimen menjanjikan. Mohon sertakan pembahasan keterbatasan model dan validasi eksternal.'
      }
    ],
    revisionDeadline: '30 Okt 2026',
    publicationInfo: {
      proceedings: 'ICTI 2026',
      isbn: '978-602-456-789-0',
      doi: 'Segera tersedia',
      deadline: '6 Nov 2026'
    }
  },
  {
    id: 's2',
    paperId: 'PD-1038',
    title: 'Sistem Informasi Desa Cerdas Berbasis Cloud',
    authors: 'Rina Ahmad, Dimas Putra',
    authorEmail: 'rina@email.com',
    affiliation: 'Universitas Indonesia',
    category: 'Information Systems',
    conference: 'ICTI 2026',
    status: 'Accepted',
    submittedAt: '18 Okt 2026',
    abstract: 'Implementasi arsitektur komputasi awan untuk tata kelola layanan informasi desa cerdas dan integrasi kependudukan terpadu.',
    keywords: 'smart village, cloud computing',
    manuscriptFile: 'manuscript_PD1038.pdf',
    publicationInfo: {
      proceedings: 'ICTI 2026',
      isbn: '978-602-456-789-0',
      doi: 'Segera tersedia',
      deadline: '6 Nov 2026'
    }
  },
  {
    id: 's3',
    paperId: 'PD-1031',
    title: 'Keamanan Data pada IoT',
    authors: 'Rina Ahmad, Dimas Putra',
    authorEmail: 'rina@email.com',
    affiliation: 'Universitas Indonesia',
    category: 'Cyber Security',
    conference: 'ICTI 2026',
    status: 'Revision Required',
    submittedAt: '16 Okt 2026',
    abstract: 'Analisis protokol enkripsi ringan untuk perlindungan privasi dan keamanan data pada perangkat IoT berdaya rendah.',
    keywords: 'iot security, encryption',
    manuscriptFile: 'manuscript_PD1031.pdf',
    reviewerNotes: [
      {
        reviewer: 'Reviewer 1',
        originalitas: 4,
        metodologi: 4,
        kejelasan: 3,
        rekomendasi: 'Minor Revision',
        note: 'Metodologi sudah relevan, namun penulis perlu memperjelas sumber dataset, menambahkan evaluasi pembanding, dan memperbaiki format sitasi.'
      },
      {
        reviewer: 'Reviewer 2',
        originalitas: 4,
        metodologi: 3,
        kejelasan: 4,
        rekomendasi: 'Major Revision',
        note: 'Hasil eksperimen menjanjikan. Mohon sertakan pembahasan keterbatasan model dan validasi eksternal.'
      }
    ],
    revisionDeadline: '30 Okt 2026',
    publicationInfo: {
      proceedings: 'ICTI 2026',
      isbn: '978-602-456-789-0',
      doi: 'Segera tersedia',
      deadline: '6 Nov 2026'
    }
  },
  {
    id: 's4',
    paperId: 'PD-1026',
    title: 'Model Pembelajaran Adaptif Berbasis AI',
    authors: 'Rina Ahmad, Dimas Putra',
    authorEmail: 'rina@email.com',
    affiliation: 'Universitas Indonesia',
    category: 'Artificial Intelligence',
    conference: 'ICTI 2026',
    status: 'Submitted',
    submittedAt: '14 Okt 2026',
    abstract: 'Penerapan algoritma machine learning untuk memetakan jalur belajar personal bagi mahasiswa.',
    keywords: 'adaptive learning, artificial intelligence',
    manuscriptFile: 'manuscript_PD1026.pdf',
    publicationInfo: {
      proceedings: 'ICTI 2026',
      isbn: '978-602-456-789-0',
      doi: 'Segera tersedia',
      deadline: '6 Nov 2026'
    }
  }
]

const activityLogDB: ActivityItem[] = [
  { id: 'a1', title: 'Paper berhasil dikirim', time: 'Hari ini, 09:42' },
  { id: 'a2', title: 'Reviewer memberikan catatan', time: 'Kemarin, 15:30' },
  { id: 'a3', title: 'Batas revisi diperbaharui', time: '12 Okt, 11:05' },
]

const conferences: Conference[] = [
  {
    id: 'icti2026',
    title: 'International Conference on Technology and Innovation 2026',
    shortName: 'ICTI 2026',
    tagline: 'Beyond Ideas, shaping tomorrow.',
    location: 'Jakarta Convention Center',
    dates: '12–14 November 2026',
    dateRange: 'Jakarta • 12–14 Nov',
    colorFrom: '#dbeafe',
    colorTo: '#eff6ff',
    description:
      'Konferensi internasional untuk peneliti, praktisi, dan akademisi berbagi inovasi terkini di bidang teknologi dan transformasi digital. ICTI 2026 menghadirkan para pemimpin industri, inovator, dan akademisi dari seluruh penjuru dunia untuk mendiskusikan tren teknologi masa depan.',
    topics: [
      'Artificial Intelligence dan Data Science',
      'Information Systems',
      'Cyber Security',
      'Digital Innovation',
      'Cloud Computing & Edge Intelligence',
      'Human-Computer Interaction',
    ],
    fees: [
      { category: 'Mahasiswa', earlyBird: 'Rp 500.000', regular: 'Rp 750.000', onSite: 'Rp 900.000' },
      { category: 'Akademisi', earlyBird: 'Rp 1.200.000', regular: 'Rp 1.500.000', onSite: 'Rp 1.800.000' },
      { category: 'Profesional', earlyBird: 'Rp 1.800.000', regular: 'Rp 2.200.000', onSite: 'Rp 2.500.000' },
      { category: 'Pendengar', earlyBird: 'Rp 300.000', regular: 'Rp 400.000', onSite: 'Rp 500.000' },
    ],
    deadlines: [
      { label: 'Batas submission', date: '20 Okt 2026', status: 'urgent' },
      { label: 'Pengumuman', date: '1 Nov 2026', status: 'soon' },
      { label: 'Camera ready', date: '6 Nov 2026', status: 'normal' },
      { label: 'Konferensi', date: '12 Nov 2026', status: 'normal' },
    ],
    timeline: [
      { label: 'Call for Paper', date: '15 Sep 2026', status: 'done' },
      { label: 'Batas Submit', date: '20 Okt 2026', status: 'active' },
      { label: 'Review', date: '1 Nov 2026', status: 'upcoming' },
      { label: 'Konferensi', date: '12 Nov 2026', status: 'upcoming' },
    ],
    registrationOpen: true,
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
  },
  {
    id: 'icsd2026',
    title: 'International Conference on Software Development 2026',
    shortName: 'ICSD 2026',
    tagline: 'Building the future, one line at a time.',
    location: 'Bandung Convention Hall',
    dates: '4–6 Desember 2026',
    dateRange: 'Bandung • 4–6 Des',
    colorFrom: '#dcfce7',
    colorTo: '#f0fdf4',
    description:
      'Forum utama untuk insinyur perangkat lunak, arsitek sistem, dan peneliti bertukar pengalaman dalam metode pengembangan modern, DevOps, arsitektur microservices, dan keandalan sistem berskala besar.',
    topics: [
      'Software Architecture & Microservices',
      'DevOps & Continuous Delivery',
      'Software Quality & Testing',
      'Agile & Modern Engineering Practices',
      'Open Source Ecosystems',
      'Cloud Native Applications',
    ],
    fees: [
      { category: 'Mahasiswa', earlyBird: 'Rp 450.000', regular: 'Rp 650.000', onSite: 'Rp 800.000' },
      { category: 'Akademisi', earlyBird: 'Rp 1.000.000', regular: 'Rp 1.300.000', onSite: 'Rp 1.600.000' },
      { category: 'Profesional', earlyBird: 'Rp 1.600.000', regular: 'Rp 2.000.000', onSite: 'Rp 2.300.000' },
      { category: 'Pendengar', earlyBird: 'Rp 250.000', regular: 'Rp 350.000', onSite: 'Rp 450.000' },
    ],
    deadlines: [
      { label: 'Batas submission', date: '5 Nov 2026', status: 'soon' },
      { label: 'Pengumuman', date: '20 Nov 2026', status: 'normal' },
      { label: 'Camera ready', date: '1 Des 2026', status: 'normal' },
      { label: 'Konferensi', date: '4 Des 2026', status: 'normal' },
    ],
    timeline: [
      { label: 'Call for Paper', date: '20 Sep 2026', status: 'done' },
      { label: 'Batas Submit', date: '5 Nov 2026', status: 'active' },
      { label: 'Review', date: '20 Nov 2026', status: 'upcoming' },
      { label: 'Konferensi', date: '4 Des 2026', status: 'upcoming' },
    ],
    registrationOpen: true,
    cfpSummary:
      'ICSD 2026 membuka Call for Paper untuk studi kasus industri, penelitian empiris, serta inovasi metode rekayasa perangkat lunak modern.',
    cfpRequirements: [
      'Panjang naskah 5–8 halaman format PDF (maksimal 10 MB).',
      'Menyertakan abstrak maksimal 250 kata dan 3–5 kata kunci.',
      'Naskah harus bebas dari plagiarisme (maksimal similarity index 20%).',
    ],
    registrationTerms: [
      'Peserta mahasiswa wajib melampirkan kartu tanda mahasiswa aktif saat verifikasi.',
      'Satu registrasi Presenter berlaku untuk maksimal 1 makalah.',
    ],
  },
  {
    id: 'snti2027',
    title: 'Seminar Nasional Teknologi Informasi 2027',
    shortName: 'SNTI 2027',
    tagline: 'Inovasi lokal berdaya saing global.',
    location: 'Surabaya Grand City',
    dates: '7–9 Januari 2027',
    dateRange: 'Surabaya • 7–9 Jan',
    colorFrom: '#fef9c3',
    colorTo: '#fefce8',
    description:
      'Pertemuan akademisi dan praktisi nasional untuk memaparkan hasil riset terapan di bidang tata kelola TI, e-Government, Smart City, dan transformasi digital UMKM.',
    topics: [
      'Smart City & e-Government',
      'Tata Kelola & Keamanan Sistem Informasi',
      'Teknologi Finansial & E-Commerce',
      'Infrastruktur Jaringan & Telekomunikasi',
      'Sistem Cerdas Pertanian & Maritim',
      'Pendidikan Berbasis Teknologi',
    ],
    fees: [
      { category: 'Mahasiswa', earlyBird: 'Rp 350.000', regular: 'Rp 500.000', onSite: 'Rp 650.000' },
      { category: 'Akademisi', earlyBird: 'Rp 750.000', regular: 'Rp 950.000', onSite: 'Rp 1.200.000' },
      { category: 'Profesional', earlyBird: 'Rp 1.100.000', regular: 'Rp 1.400.000', onSite: 'Rp 1.700.000' },
      { category: 'Pendengar', earlyBird: 'Rp 200.000', regular: 'Rp 250.000', onSite: 'Rp 300.000' },
    ],
    deadlines: [
      { label: 'Batas submission', date: '15 Nov 2026', status: 'soon' },
      { label: 'Pengumuman', date: '15 Des 2026', status: 'normal' },
      { label: 'Camera ready', date: '5 Jan 2027', status: 'normal' },
      { label: 'Konferensi', date: '7 Jan 2027', status: 'normal' },
    ],
    timeline: [
      { label: 'Call for Paper', date: '1 Okt 2026', status: 'done' },
      { label: 'Batas Submit', date: '15 Nov 2026', status: 'upcoming' },
      { label: 'Review', date: '15 Des 2026', status: 'upcoming' },
      { label: 'Konferensi', date: '7 Jan 2027', status: 'upcoming' },
    ],
    registrationOpen: true,
    cfpSummary:
      'SNTI 2027 mengundang mahasiswa, dosen, dan praktisi TI di Indonesia untuk mempublikasikan hasil riset terapan tingkat nasional.',
    cfpRequirements: [
      'Makalah ditulis dalam Bahasa Indonesia yang baik dan benar (4–6 halaman PDF).',
      'Wajib menggunakan template prosiding SNTI 2027.',
    ],
    registrationTerms: [
      'Peserta terdaftar akan memperoleh e-sertifikat dan akses prosiding SNTI.',
      'Kuota peserta luring terbatas sesuai kapasitas ruangan.',
    ],
  },
  {
    id: 'icai2027',
    title: 'International Conference on Artificial Intelligence 2027',
    shortName: 'ICAI 2027',
    tagline: 'Where intelligence meets innovation.',
    location: 'Bali International Convention Center',
    dates: '7–9 Februari 2027',
    dateRange: 'Bali • 7–9 Feb',
    colorFrom: '#ede9fe',
    colorTo: '#faf5ff',
    description:
      'ICAI 2027 adalah konferensi internasional terkemuka di bidang kecerdasan buatan yang mengumpulkan para peneliti, insinyur, dan pembuat kebijakan untuk mendiskusikan perkembangan mutakhir dalam AI dan dampaknya terhadap masyarakat.',
    topics: [
      'Machine Learning & Deep Learning',
      'Natural Language Processing',
      'Computer Vision & Image Processing',
      'Robotics & Autonomous Systems',
      'Explainable AI & Ethics',
      'Generative AI & Large Language Models',
    ],
    fees: [
      { category: 'Mahasiswa', earlyBird: 'Rp 600.000', regular: 'Rp 900.000', onSite: 'Rp 1.100.000' },
      { category: 'Akademisi', earlyBird: 'Rp 1.500.000', regular: 'Rp 1.800.000', onSite: 'Rp 2.100.000' },
      { category: 'Profesional', earlyBird: 'Rp 2.200.000', regular: 'Rp 2.700.000', onSite: 'Rp 3.000.000' },
      { category: 'Pendengar', earlyBird: 'Rp 400.000', regular: 'Rp 550.000', onSite: 'Rp 650.000' },
    ],
    deadlines: [
      { label: 'Batas submission', date: '15 Nov 2026', status: 'normal' },
      { label: 'Pengumuman', date: '15 Des 2026', status: 'normal' },
      { label: 'Camera ready', date: '5 Jan 2027', status: 'normal' },
      { label: 'Konferensi', date: '7 Feb 2027', status: 'normal' },
    ],
    timeline: [
      { label: 'Call for Paper', date: '1 Okt 2026', status: 'done' },
      { label: 'Batas Submit', date: '15 Nov 2026', status: 'upcoming' },
      { label: 'Review', date: '15 Des 2026', status: 'upcoming' },
      { label: 'Konferensi', date: '7 Feb 2027', status: 'upcoming' },
    ],
    registrationOpen: false,
    cfpSummary:
      'ICAI 2027 memfokuskan publikasi pada riset kecerdasan buatan mutakhir, AI generatif, dan implementasi AI yang bertanggung jawab.',
    cfpRequirements: [
      'Naskah lengkap berbahasa Inggris, format PDF maksimal 10 MB.',
      'Menyertakan deklarasi etika penelitian apabila menggunakan data sensitif.',
    ],
    registrationTerms: [
      'Pendaftaran gelombang saat ini telah ditutup oleh panitia.',
    ],
  },
]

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
}[] = [
  { id: 'S-01', conferenceId: 'icti2026', conference: 'ICTI 2026', name: 'AI & Data Science', time: '12 Nov • 09:00', location: 'Ruang A', chair: 'Dr. Budi Santoso', paperIds: [], paperTitles: [], paperCount: 0 },
  {
    id: 'S-02',
    conferenceId: 'icti2026',
    conference: 'ICTI 2026',
    name: 'Information Systems',
    time: '12 Nov • 13:00',
    location: 'Ruang B',
    chair: 'Dr. Maya Lestari',
    paperIds: ['PD-1038', 'PD-1009'],
    paperTitles: ['PD-1038 — Sistem Informasi Desa Cerdas Berbasis Cloud', 'PD-1009 — Analitik Pembelajaran Berbasis Rekam Jejak Digital Siswa'],
    paperCount: 2,
  },
  { id: 'S-03', conferenceId: 'icti2026', conference: 'ICTI 2026', name: 'Cyber Security', time: '13 Nov • 09:00', location: 'Ruang C', chair: 'Dr. Arif Nugroho', paperIds: [], paperTitles: [], paperCount: 0 },
  { id: 'S-04', conferenceId: 'icti2026', conference: 'ICTI 2026', name: 'Digital Innovation', time: '13 Nov • 13:00', location: 'Ruang A', chair: 'Dr. Maya Lestari', paperIds: [], paperTitles: [], paperCount: 0 },
]

const publishedPapersDB = [
  {
    paperId: 'PD-1009',
    title: 'Analitik Pembelajaran Berbasis Rekam Jejak Digital Siswa',
    authors: 'Nadia Putri, Bagus Pratama',
    affiliation: 'Universitas Airlangga',
    proceedings: 'Prosiding ICTI 2026 • Vol. 1',
    doi: '10.1109/ICTI.2026.1009',
    pages: '25–32',
    status: 'Published',
  },
  {
    paperId: 'PD-1014',
    title: 'Optimasi Jaringan 5G untuk Komunikasi Kendaraan Otonom',
    authors: 'Rina Ahmad, Hendra Kusuma',
    affiliation: 'Universitas Indonesia',
    proceedings: 'Prosiding ICTI 2026 • Vol. 1',
    doi: '10.1109/ICTI.2026.1014',
    pages: '17–24',
    status: 'Published',
  },
]

function getPublicSessions() {
  try {
    const raw = localStorage.getItem('pubdesk_admin_sessions_v1')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // fallback to default
  }
  return publicSessionsDB
}

function getPublishedPapers() {
  try {
    const raw = localStorage.getItem('pubdesk_admin_published_v1')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // fallback to default
  }
  return publishedPapersDB
}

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
}

// ─────────────────────────────────────────
// APP STATE
// ─────────────────────────────────────────
type PageType = 'home' | 'detail' | 'login' | 'register' | 'dashboard'
type AuthorView = 'dashboard' | 'registrations' | 'my-submissions' | 'submit-paper' | 'review-detail' | 'final-paper'

let currentUser: User | null = null
let currentPage: PageType = 'home'
let authorCurrentView: AuthorView = 'my-submissions'
let selectedPaperId: string = 'PD-1042'
let submissionsSearchQuery: string = ''
let submissionsStatusFilter: string = 'all'
let currentConf: Conference = conferences[0]
let activeModal: 'profile' | 'about' | 'register-seminar' | 'notifications' | 'loa' | null = null
let postLoginRedirect: AuthorView | 'register-seminar' | null = null
let authErrorMessage: string = ''
let submitPaperError: string = ''
let revisionError: string = ''
let finalPaperError: string = ''
let selectedManuscriptFile: File | null = null
let selectedRevisionFile: File | null = null
let selectedFinalFile: File | null = null
let coAuthorsDraft: { name: string; affiliation: string }[] = []
let mobileMenuOpen: boolean = false
let detailActiveTab: string = 'overview'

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
        currentUser,
      })
    )
  } catch {
    // ignore storage errors
  }
}

function restoreMainViewState() {
  try {
    applyExternalAdminSync()
    const raw = sessionStorage.getItem(MAIN_VIEW_STATE_KEY)
    if (!raw) return
    const saved = JSON.parse(raw) as {
      currentPage?: PageType
      authorCurrentView?: AuthorView
      currentConfId?: string
      detailActiveTab?: string
      selectedPaperId?: string
      currentUser?: User | null
    }
    if (saved.currentUser && saved.currentUser.email) {
      if (!usersDB.some((u) => u.email.toLowerCase() === saved.currentUser!.email.toLowerCase())) {
        usersDB.push(saved.currentUser)
      }
      currentUser = saved.currentUser
    }
    if (saved.currentConfId) {
      const foundConf = conferences.find((c) => c.id === saved.currentConfId)
      if (foundConf) currentConf = foundConf
    }
    if (saved.detailActiveTab) {
      detailActiveTab = saved.detailActiveTab
    }
    if (saved.selectedPaperId && submissionsDB.some((s) => s.paperId === saved.selectedPaperId)) {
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
  const email = (currentUser?.email || 'rina@email.com').toLowerCase()
  let merged = [...authorNotificationsDB]
  try {
    const raw = localStorage.getItem('pubdesk_admin_author_notifs_v1')
    if (raw) {
      const fromAdmin = JSON.parse(raw) as AuthorNotification[]
      if (Array.isArray(fromAdmin)) {
        fromAdmin.forEach((n) => {
          if (!merged.some((m) => m.id === n.id)) merged.unshift(n)
        })
      }
    }
  } catch {
    // ignore
  }
  return merged.filter((n) => !n.userEmail || n.userEmail.toLowerCase() === email)
}

function syncAuthorDataToStorage() {
  try {
    localStorage.setItem('pubdesk_author_submissions_v1', JSON.stringify(submissionsDB))
    localStorage.setItem('pubdesk_author_registrations_v1', JSON.stringify(registrationsDB))
  } catch {
    // ignore
  }
}

function applyExternalAdminSync() {
  try {
    const rawConfs = localStorage.getItem('pubdesk_admin_conferences_v1')
    if (rawConfs) {
      const adminConfs = JSON.parse(rawConfs) as Array<{
        id: string
        shortName: string
        title: string
        tagline?: string
        location: string
        dates: string
        dateRange?: string
        deadline: string
        announcementDate?: string
        cameraReadyDate?: string
        conferenceStartDate?: string
        description: string
        topics?: string[]
        cfpSummary?: string
        cfpRequirements?: string[]
        registrationTerms: string[]
        fees?: { category: string; earlyBird: string; regular: string; onSite: string }[]
        timeline?: { label: string; date: string; status: 'done' | 'active' | 'upcoming' }[]
        registrationOpen: boolean
      }>
      if (Array.isArray(adminConfs)) {
        adminConfs.forEach((ac) => {
          const existing = conferences.find((c) => c.id === ac.id)
          if (existing) {
            existing.shortName = ac.shortName
            existing.title = ac.title
            if (ac.tagline) existing.tagline = ac.tagline
            existing.location = ac.location
            existing.dates = ac.dates
            if (ac.dateRange) existing.dateRange = ac.dateRange
            existing.description = ac.description
            existing.registrationOpen = ac.registrationOpen
            if (ac.topics?.length) existing.topics = ac.topics
            if (ac.cfpSummary) existing.cfpSummary = ac.cfpSummary
            if (ac.cfpRequirements?.length) existing.cfpRequirements = ac.cfpRequirements
            if (ac.registrationTerms?.length) existing.registrationTerms = ac.registrationTerms
            if (ac.fees?.length) existing.fees = ac.fees
            if (ac.timeline?.length) existing.timeline = ac.timeline
            if (existing.deadlines[0]) existing.deadlines[0].date = ac.deadline
            if (existing.deadlines[1] && ac.announcementDate) existing.deadlines[1].date = ac.announcementDate
            if (existing.deadlines[2] && ac.cameraReadyDate) existing.deadlines[2].date = ac.cameraReadyDate
            if (existing.deadlines[3] && ac.conferenceStartDate) existing.deadlines[3].date = ac.conferenceStartDate
          } else {
            conferences.push({
              id: ac.id,
              shortName: ac.shortName,
              title: ac.title,
              tagline: ac.tagline || 'Advancing research and academic collaboration.',
              location: ac.location,
              dates: ac.dates,
              dateRange: ac.dateRange || `${ac.location.split(' ')[0]} • ${ac.dates}`,
              colorFrom: '#dbeafe',
              colorTo: '#eff6ff',
              description: ac.description,
              topics: ac.topics?.length ? ac.topics : ['Technology & Innovation'],
              fees: ac.fees?.length
                ? ac.fees
                : [
                    { category: 'Mahasiswa', earlyBird: 'Rp 450.000', regular: 'Rp 650.000', onSite: 'Rp 800.000' },
                    { category: 'Akademisi', earlyBird: 'Rp 1.000.000', regular: 'Rp 1.300.000', onSite: 'Rp 1.600.000' },
                    { category: 'Profesional', earlyBird: 'Rp 1.500.000', regular: 'Rp 1.900.000', onSite: 'Rp 2.200.000' },
                    { category: 'Pendengar', earlyBird: 'Rp 250.000', regular: 'Rp 350.000', onSite: 'Rp 450.000' },
                  ],
              deadlines: [
                { label: 'Batas submission', date: ac.deadline, status: 'soon' },
                { label: 'Pengumuman', date: ac.announcementDate || '1 Des 2026', status: 'normal' },
                { label: 'Camera ready', date: ac.cameraReadyDate || '10 Des 2026', status: 'normal' },
                { label: 'Konferensi', date: ac.conferenceStartDate || ac.dates, status: 'normal' },
              ],
              timeline: ac.timeline?.length
                ? ac.timeline
                : [
                    { label: 'Call for Paper', date: 'Hari ini', status: 'done' },
                    { label: 'Batas Submit', date: ac.deadline, status: 'active' },
                    { label: 'Review', date: ac.announcementDate || '1 Des 2026', status: 'upcoming' },
                    { label: 'Konferensi', date: ac.conferenceStartDate || ac.dates, status: 'upcoming' },
                  ],
              registrationOpen: ac.registrationOpen,
              cfpSummary: ac.cfpSummary || `${ac.shortName} mengundang peneliti dan akademisi untuk mempublikasikan karya ilmiah.`,
              cfpRequirements: ac.cfpRequirements?.length ? ac.cfpRequirements : ['Format PDF maksimal 10 MB sesuai template resmi.'],
              registrationTerms: ac.registrationTerms?.length ? ac.registrationTerms : ['Peserta wajib mendaftar sebelum batas waktu.'],
            })
          }
        })
      }
    }

    const rawDecs = localStorage.getItem('pubdesk_admin_decisions_v1')
    if (rawDecs) {
      const decs = JSON.parse(rawDecs) as Record<
        string,
        {
          status: PaperStatus
          decisionNotes?: string
          revisionDeadline?: string
          decisionHistory?: DecisionHistoryEntry[]
        }
      >
      submissionsDB.forEach((s) => {
        const d = decs[s.paperId]
        if (d) {
          s.status = d.status
          if (d.decisionNotes) s.decisionNotes = d.decisionNotes
          if (d.revisionDeadline) s.revisionDeadline = d.revisionDeadline
          if (Array.isArray(d.decisionHistory)) s.decisionHistory = d.decisionHistory
        }
      })
    }
  } catch {
    // ignore
  }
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
  const userActions = currentUser
    ? `
      <div class="navbar-actions">
        <button class="btn btn-outline btn-sm" id="btn-to-dashboard" style="display:flex; align-items:center; gap:6px;">
          ${icons.dashboard} Dashboard
        </button>
        <button class="btn btn-sm" id="btn-logout-nav" style="background:#f1f5f9; color:#475569; border:1px solid #cbd5e1;">
          Keluar
        </button>
      </div>`
    : `
      <div class="navbar-actions">
        <a href="/reviewer.html" class="btn btn-sm" id="btn-reviewer-nav" style="background:#f0f9ff; color:#0284c7; border:1px solid #bae6fd; font-weight:600; text-decoration:none; display:inline-flex; align-items:center; gap:6px;">
          Portal Reviewer
        </a>
        <a href="/admin.html" class="btn btn-sm" id="btn-admin-nav" style="background:#1e293b; color:#ffffff; border:1px solid #0f172a; font-weight:600; text-decoration:none; display:inline-flex; align-items:center; gap:6px;">
          Portal Admin
        </a>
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
          <a href="#" id="nav-tentang">Tentang</a>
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
      <div class="conf-card-image">
        ${icons.image}
      </div>
      <div class="conf-card-body">
        <div class="conf-card-title">${c.shortName}</div>
        <div class="conf-card-meta">${c.dateRange}</div>
        <span class="conf-status-chip ${c.registrationOpen ? 'open' : 'closed'}">
          ${c.registrationOpen ? 'Pendaftaran Dibuka' : 'Pendaftaran Ditutup'}
        </span>
      </div>
    </div>`
    )
    .join('')

  const timelineSteps = [
    { num: 1, label: 'Call for Paper', date: '12 Sep', isDone: true },
    { num: 2, label: 'Batas Submit', date: '20 Okt', isDone: false },
    { num: 3, label: 'Review', date: '1 Nov', isDone: false },
    { num: 4, label: 'Konferensi', date: '12 Nov', isDone: false },
  ]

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
        <div class="home-hero-image-box">
          ${icons.image}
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
            ${confCards}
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
            ${getPublicSessions()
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
          <div class="section-header">
            <h2 class="section-title">Publikasi &amp; Prosiding</h2>
          </div>
          <div class="public-section-grid">
            ${getPublishedPapers()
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
              .join('')}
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

  const feesRowsHTML = conf.fees
    .map(
      (f) => `
    <tr>
      <td>${f.category}</td>
      <td class="fee-highlight">${f.earlyBird}</td>
      <td>${f.regular}</td>
      <td>${f.onSite}</td>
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
            ${icons.image}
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
                      getPublicSessions().filter((s) => s.conferenceId === conf.id).length > 0
                        ? getPublicSessions()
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
// RENDER: LOGIN PAGE 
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
        <h2 class="auth-title">Login</h2>
      </div>
      ${authErrorMessage ? `<div class="auth-error-box">${authErrorMessage}</div>` : ''}
      <form class="auth-form" id="form-login">
        <div class="auth-field">
          <label class="auth-label">Email address</label>
          <input type="email" class="auth-input" id="login-email" placeholder="nama@email.com" value="rina@email.com" required />
        </div>
        <div class="auth-field">
          <label class="auth-label">Password</label>
          <input type="password" class="auth-input" id="login-password" placeholder="Masukkan password" value="password123" required />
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
    </div>
  </div>`
}

// ─────────────────────────────────────────
// RENDER: REGISTER PAGE 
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
        <h2 class="auth-title">Register</h2>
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
          <input type="password" class="auth-input" id="reg-password" placeholder="Minimal 8 karakter" minlength="8" required />
        </div>
        <div class="auth-field">
          <label class="auth-label">Konfirmasi password</label>
          <input type="password" class="auth-input" id="reg-confirm-password" placeholder="Ulangi password" minlength="8" required />
        </div>
        <button type="submit" class="auth-btn-primary" id="btn-submit-register">
          Register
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

  const activityItemsHTML = activityLogDB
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
function renderAuthorRegistrationsView(): string {
  const userEmail = (currentUser?.email || 'rina@email.com').toLowerCase()
  const myRegs = registrationsDB.filter((r) => r.userEmail.toLowerCase() === userEmail)

  const myRegRows = myRegs.length
    ? myRegs
        .map(
          (r) => `
      <tr class="author-table-row">
        <td class="author-cell-id">${r.id}</td>
        <td class="author-cell-title">${r.conferenceShortName}</td>
        <td>${r.category} (${r.participationType})</td>
        <td>${r.feeAmount}</td>
        <td class="author-cell-date">${r.registeredAt}</td>
        <td>
          <span class="badge-pill ${r.status === 'Terdaftar' ? 'badge-accepted' : r.status === 'Dibatalkan' ? 'badge-rejected' : 'badge-revision'}">${r.status}</span>
        </td>
      </tr>`
        )
        .join('')
    : `<tr><td colspan="6" style="text-align:center; padding:28px; color:#94a3b8;">Anda belum mendaftar pada seminar apa pun.</td></tr>`

  const seminarCards = conferences
    .map((conf) => {
      const alreadyReg = myRegs.find((r) => r.conferenceId === conf.id && r.status !== 'Dibatalkan')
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
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${
            alreadyReg
              ? `<span class="badge-pill badge-accepted">Sudah Terdaftar (${alreadyReg.id})</span>`
              : conf.registrationOpen
              ? `<button class="btn btn-primary btn-sm btn-open-reg-modal" data-conf-id="${conf.id}">Daftar Sekarang</button>`
              : `<button class="btn btn-outline btn-sm" disabled style="opacity:0.6; cursor:not-allowed;">Pendaftaran Ditutup</button>`
          }
        </div>
      </div>`
    })
    .join('')

  return `
  <div class="author-page-container">
    <h3 class="author-card-sec-title" style="margin-bottom:12px;">Status Pendaftaran Saya</h3>
    <div class="author-table-card" style="margin-bottom:28px;">
      <table class="author-submissions-table">
        <thead>
          <tr>
            <th>ID REG</th>
            <th>SEMINAR</th>
            <th>KATEGORI</th>
            <th>BIAYA</th>
            <th>TANGGAL</th>
            <th>STATUS</th>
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

  return `
  <div class="author-page-container">
    <div class="author-form-card">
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
              <option value="Artificial Intelligence">Artificial Intelligence</option>
              <option value="Information Systems">Information Systems</option>
              <option value="Cyber Security">Cyber Security</option>
              <option value="Digital Innovation">Digital Innovation</option>
              <option value="Data Science">Data Science</option>
              <option value="Internet of Things">Internet of Things</option>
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

        <div style="margin-top: 32px;">
          <button class="author-btn-outline" id="btn-unduh-manuscript" data-paper-id="${sub.paperId}">
            Unduh manuscript
          </button>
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
  const sub = submissionsDB.find((s) => s.paperId === selectedPaperId) || submissionsDB[1]
  const badgeClass = getPaperStatusBadgeClass(sub.status)
  const isFinalReceived = sub.status === 'Camera Ready' || sub.status === 'Published'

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

        <h3 class="author-card-sec-title" style="margin-bottom: 8px;">Instruksi final paper (Camera Ready)</h3>
        <p class="author-card-paragraph" style="color: #475569; margin-bottom: 16px;">
          Pastikan dokumen mengikuti template konferensi, tidak memiliki komentar aktif, dan memuat biodata singkat seluruh penulis.
        </p>

        ${finalPaperError ? `<div class="author-form-error">${finalPaperError}</div>` : ''}

        <!-- Dropzone final paper -->
        <div class="author-upload-dropzone" id="dropzone-final-paper-box" role="button" tabindex="0" style="padding: 30px 20px; margin-bottom: 20px;" title="Klik untuk mengunggah final paper">
          <input type="file" id="input-final-paper-file" accept=".pdf,application/pdf" style="display:none;" />
          <div class="author-upload-icon-wrap">
            ${icons.cloudUpload}
          </div>
          <div class="author-upload-maintext">Unggah Camera Ready / Final Paper</div>
          <div class="author-upload-subtext">Format PDF (.pdf), maksimal 10 MB</div>
          <div class="author-upload-feedback" id="final-paper-file-display" style="${selectedFinalFile ? 'display:inline-flex;' : 'display:none;'}">
            ${selectedFinalFile ? `File terpilih: ${selectedFinalFile.name} (${(selectedFinalFile.size / 1024).toFixed(1)} KB)` : ''}
          </div>
        </div>

        <button class="btn-author-dark" id="btn-kirim-final-paper">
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
          ${userName.charAt(0)}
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
    const u = currentUser || { name: 'Rina Ahmad', email: 'rina@email.com', role: 'author' }
    return `
    <div class="modal-overlay" id="modal-container">
      <div class="modal-content" style="max-width:440px;">
        <div class="modal-header">
          <h3 class="modal-title">Profil Pengguna</h3>
          <button class="modal-close" id="modal-btn-close">&times;</button>
        </div>
        <div style="display:flex; align-items:center; gap:16px; margin-bottom:20px; padding:16px; background:#f8fafc; border-radius:12px;">
          <div class="dash-avatar-circle" style="width:50px; height:50px; font-size:18px;">
            ${u.name.charAt(0)}
          </div>
          <div>
            <h4 style="font-size:16px; font-weight:700; color:#1e293b;">${u.name}</h4>
            <p style="font-size:12.5px; color:#64748b;">${u.email}</p>
            <span class="tag tag-blue" style="margin-top:4px;">Peserta / Author Terverifikasi</span>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:12px; font-size:13px;">
          <div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #f1f5f9;">
            <span style="color:#64748b;">Afiliasi:</span>
            <span style="font-weight:500;">Institut Teknologi & Sains</span>
          </div>
          <div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #f1f5f9;">
            <span style="color:#64748b;">Negara:</span>
            <span style="font-weight:500;">Indonesia</span>
          </div>
          <div style="display:flex; justify-content:space-between; padding:8px 0;">
            <span style="color:#64748b;">Total Manuskrip:</span>
            <span style="font-weight:600; color:var(--primary);">${submissionsDB.length} Paper</span>
          </div>
        </div>
        <div style="margin-top:20px; display:flex; justify-content:flex-end;">
          <button class="btn btn-secondary btn-sm" id="modal-btn-cancel">Tutup</button>
        </div>
      </div>
    </div>`
  }

  if (activeModal === 'register-seminar') {
    const u = currentUser
    const conf = currentConf
    const feeOpts = conf.fees
      .map(
        (f) =>
          `<option value="${f.category}" data-fee="${f.earlyBird}">${f.category} (Early Bird: ${f.earlyBird})</option>`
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
        <form id="form-seminar-registration">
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
                ${feeOpts}
              </select>
            </div>
            <div class="author-form-group" style="margin-bottom:0;">
              <label class="author-form-label">Peran Partisipasi</label>
              <select id="sem-reg-type" class="author-form-control author-select" required>
                <option value="Presenter">Presenter (Pemakalah)</option>
                <option value="Non-Presenter / Pendengar">Non-Presenter / Pendengar</option>
              </select>
            </div>
          </div>
          <div class="author-form-group" style="margin-bottom:16px;">
            <label class="author-form-label">Nomor Telepon / WhatsApp</label>
            <input type="tel" id="sem-reg-phone" class="author-form-control" placeholder="Contoh: 081234567890" required />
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

  if (activeModal === 'about') {
    return `
    <div class="modal-overlay" id="modal-container">
      <div class="modal-content" style="max-width:500px;">
        <div class="modal-header">
          <h3 class="modal-title">Tentang PubDesk</h3>
          <button class="modal-close" id="modal-btn-close">&times;</button>
        </div>
        <div style="font-size:13.5px; line-height:1.7; color:#334155;">
          <p style="margin-bottom:12px;">
            <strong>PubDesk</strong> adalah sistem manajemen konferensi dan publikasi ilmiah terintegrasi yang memudahkan akademisi, peneliti, dan praktisi dalam mengelola submisi makalah, proses peer-review transparan, pendaftaran peserta, hingga penerbitan prosiding.
          </p>
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:14px; margin-top:14px;">
            <div style="font-weight:600; color:#1e293b; margin-bottom:6px;">Fitur Utama:</div>
            <ul style="list-style:disc; margin-left:18px; color:#64748b; font-size:13px;">
              <li>Eksplorasi Konferensi Ilmiah Terakreditasi</li>
              <li>Manajemen Submisi Paper Real-time untuk Author</li>
              <li>Pelacakan Status Review & Revisi</li>
              <li>Registrasi Konferensi & Notifikasi Terpadu</li>
            </ul>
          </div>
        </div>
        <div style="margin-top:22px; display:flex; justify-content:flex-end;">
          <button class="btn btn-primary btn-sm" id="modal-btn-cancel">Tutup</button>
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

function renderApp() {
  applyExternalAdminSync()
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
    postLoginRedirect = null
    navigateTo('login')
  })
  document.getElementById('btn-to-dashboard')?.addEventListener('click', () => navigateTo('dashboard'))
  document.getElementById('btn-logout-nav')?.addEventListener('click', () => {
    currentUser = null
    showToast('Anda telah berhasil keluar.')
    navigateTo('home')
  })

  // Home: Hero Explore Button
  document.getElementById('btn-hero-explore')?.addEventListener('click', () => {
    document.getElementById('sec-konferensi')?.scrollIntoView({ behavior: 'smooth' })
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

  // Auth: Switch Login <-> Register
  document.getElementById('link-go-to-register')?.addEventListener('click', () => navigateTo('register'))
  document.getElementById('link-go-to-login')?.addEventListener('click', () => navigateTo('login'))
  document.getElementById('link-forgot-pass')?.addEventListener('click', () => {
    showToast('Tautan pemulihan kata sandi telah dikirimkan ke email Anda.')
  })

  // Auth: Submit Login Form
  const formLogin = document.getElementById('form-login') as HTMLFormElement | null
  formLogin?.addEventListener('submit', (e) => {
    e.preventDefault()
    const email = (document.getElementById('login-email') as HTMLInputElement)?.value.trim()
    const password = (document.getElementById('login-password') as HTMLInputElement)?.value

    if (!email || !password) {
      authErrorMessage = 'Email dan password wajib diisi.'
      renderApp()
      return
    }

    const matchedUser = usersDB.find((u) => u.email.toLowerCase() === email.toLowerCase())
    if (!matchedUser) {
      authErrorMessage = 'Email tidak terdaftar. Silakan periksa kembali atau daftar akun baru.'
      renderApp()
      return
    }
    if (matchedUser.password !== password) {
      authErrorMessage = 'Password yang Anda masukkan salah.'
      renderApp()
      return
    }

    currentUser = matchedUser
    authErrorMessage = ''
    if (currentUser.role === 'reviewer') {
      window.location.href = '/reviewer.html'
      return
    }
    if (currentUser.role === 'admin') {
      window.location.href = '/admin.html'
      return
    }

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

  // Auth: Submit Register Form
  const formRegister = document.getElementById('form-register') as HTMLFormElement | null
  formRegister?.addEventListener('submit', (e) => {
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

    if (usersDB.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      authErrorMessage = 'Email sudah digunakan oleh akun lain. Silakan gunakan email berbeda atau login.'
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

    const newUser: User = { name, email, institution, password, role: 'author' }
    usersDB.push(newUser)
    currentUser = newUser
    authErrorMessage = ''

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

  // Seminar Registration Modal Submit
  document.getElementById('form-seminar-registration')?.addEventListener('submit', (e) => {
    e.preventDefault()
    const name = (document.getElementById('sem-reg-name') as HTMLInputElement)?.value.trim()
    const email = (document.getElementById('sem-reg-email') as HTMLInputElement)?.value.trim()
    const institution = (document.getElementById('sem-reg-inst') as HTMLInputElement)?.value.trim()
    const catEl = document.getElementById('sem-reg-category') as HTMLSelectElement | null
    const category = catEl?.value || 'Akademisi'
    const feeAmount = catEl?.selectedOptions?.[0]?.getAttribute('data-fee') || 'Rp 1.000.000'
    const participationType = (document.getElementById('sem-reg-type') as HTMLSelectElement)?.value || 'Presenter'
    const phone = (document.getElementById('sem-reg-phone') as HTMLInputElement)?.value.trim()

    if (!name || !email || !institution || !phone) {
      showToast('Lengkapi seluruh data pendaftaran terlebih dahulu.')
      return
    }

    const nextNum = String(registrationsDB.length + 1).padStart(3, '0')
    registrationsDB.unshift({
      id: `REG-${nextNum}`,
      conferenceId: currentConf.id,
      conferenceShortName: currentConf.shortName,
      userEmail: email,
      userName: name,
      institution,
      category,
      participationType,
      phone,
      feeAmount,
      registeredAt: 'Hari ini',
      status: 'Terdaftar',
    })

    activeModal = null
    authorCurrentView = 'registrations'
    currentPage = 'dashboard'
    syncAuthorDataToStorage()
    showToast(`Pendaftaran ${currentConf.shortName} berhasil!`)
    renderApp()
  })

  // Dashboard Sidebar Menu
  document.getElementById('menu-dash')?.addEventListener('click', () => {
    mobileMenuOpen = false
    authorCurrentView = 'dashboard'
    activeModal = null
    renderApp()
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
    activeModal = 'profile'
    renderApp()
  })
  document.getElementById('menu-logout')?.addEventListener('click', () => {
    mobileMenuOpen = false
    if (confirm('Apakah Anda yakin ingin keluar dari dashboard?')) {
      currentUser = null
      showToast('Anda telah berhasil logout.')
      navigateTo('home')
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
    showToast(`Mengunduh manuskrip ${selectedPaperId}...`)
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

  document.getElementById('btn-upload-revisi')?.addEventListener('click', () => {
    const err = validatePdfFile(selectedRevisionFile)
    if (err) {
      revisionError = err
      renderApp()
      return
    }
    const notes = (document.getElementById('input-revision-notes') as HTMLTextAreaElement)?.value.trim() || ''
    const currentSub = submissionsDB.find((s) => s.paperId === selectedPaperId)
    if (currentSub && selectedRevisionFile) {
      currentSub.revisionFile = selectedRevisionFile.name
      currentSub.revisionNotes = notes
      currentSub.revisionSubmittedAt = 'Hari ini'
      currentSub.status = 'Revised'
      activityLogDB.unshift({
        id: 'a' + (activityLogDB.length + 1),
        title: `Revisi untuk ${selectedPaperId} dikirim (Status: Revised)`,
        time: 'Baru saja',
      })
      selectedRevisionFile = null
      revisionError = ''
      syncAuthorDataToStorage()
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

  document.getElementById('btn-kirim-final-paper')?.addEventListener('click', () => {
    const err = validatePdfFile(selectedFinalFile)
    if (err) {
      finalPaperError = err
      renderApp()
      return
    }
    const sub = submissionsDB.find((s) => s.paperId === selectedPaperId)
    if (sub && selectedFinalFile) {
      sub.finalFile = selectedFinalFile.name
      sub.finalSubmittedAt = 'Hari ini'
      sub.status = 'Camera Ready'
      activityLogDB.unshift({
        id: 'a' + (activityLogDB.length + 1),
        title: `Final paper ${selectedPaperId} diterima sistem (Camera Ready)`,
        time: 'Baru saja',
      })
      selectedFinalFile = null
      finalPaperError = ''
      syncAuthorDataToStorage()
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
  formAuthorSubmit?.addEventListener('submit', (e) => {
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

    const allAuthors = [author, ...filledCoAuthors.map((c) => c.name)].join(', ')
    const allAffiliations = [affiliation, ...filledCoAuthors.map((c) => c.affiliation)]
      .filter((v, i, arr) => arr.indexOf(v) === i)
      .join('; ')

    const nextNumber = 1042 + submissionsDB.length + 1
    const nextPaperId = `PD-${nextNumber}`

    const newSub: Submission = {
      id: 's' + (submissionsDB.length + 1),
      paperId: nextPaperId,
      title,
      authors: allAuthors,
      authorEmail: currentUser?.email || 'rina@email.com',
      affiliation: allAffiliations,
      category,
      conference: confObj.shortName,
      status: 'Submitted',
      submittedAt: 'Hari ini',
      abstract,
      keywords,
      manuscriptFile: selectedManuscriptFile!.name,
      revisionDeadline: confObj.deadlines[0]?.date || '10 Nov 2026',
      publicationInfo: {
        proceedings: confObj.shortName,
        isbn: '978-602-456-789-0',
        doi: 'Segera tersedia',
        deadline: confObj.deadlines[2]?.date || '20 Nov 2026',
      },
    }

    submissionsDB.unshift(newSub)
    activityLogDB.unshift({
      id: 'a' + (activityLogDB.length + 1),
      title: `Paper ${nextPaperId} "${title.slice(0, 26)}..." dikirim (Submitted)`,
      time: 'Baru saja',
    })

    submitPaperError = ''
    selectedManuscriptFile = null
    coAuthorsDraft = []
    syncAuthorDataToStorage()
    showToast(`Paper ${nextPaperId} berhasil disubmit dengan status Submitted!`)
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
if (window.location.hash === '#reviewer' || window.location.search.includes('reviewer')) {
  window.location.href = '/reviewer.html'
} else if (window.location.hash === '#author' || window.location.search.includes('author')) {
  currentUser = usersDB[0]
  currentPage = 'dashboard'
  authorCurrentView = 'my-submissions'
  renderApp()
} else {
  restoreMainViewState()
  renderApp()
}
