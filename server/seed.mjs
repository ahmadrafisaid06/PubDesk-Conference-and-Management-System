import { dbGet, dbRun, hashPassword, ensureSeedPdf } from './db.mjs'

export async function seedIfEmpty() {
  const seedFlag = await dbGet("SELECT value FROM app_config WHERE `key` = 'initial_seed_done'")
  if (seedFlag?.value === '1') {
    return
  }

  const userCount = Number((await dbGet('SELECT COUNT(*) AS c FROM users'))?.c || 0)
  if (userCount === 0) {
    const usersSql = 'INSERT INTO users (name, email, institution, password_hash, role) VALUES (?, ?, ?, ?, ?)'
    await dbRun(usersSql, ['Rina Ahmad', 'rina@email.com', 'Universitas Indonesia', hashPassword('password123'), 'author'])
    await dbRun(usersSql, ['Dr. Budi Santoso', 'budi.santoso@univ.ac.id', 'ITS Surabaya', hashPassword('password123'), 'reviewer'])
    await dbRun(usersSql, ['Dr. Maya Lestari', 'maya.lestari@ui.ac.id', 'Universitas Indonesia', hashPassword('password123'), 'reviewer'])
    await dbRun(usersSql, ['Dr. Arif Nugroho', 'arif.nugroho@itb.ac.id', 'Institut Teknologi Bandung', hashPassword('password123'), 'reviewer'])
    await dbRun(usersSql, ['Dr. Nia Kurnia', 'nia.kurnia@ugm.ac.id', 'Universitas Gadjah Mada', hashPassword('password123'), 'reviewer'])
    await dbRun(usersSql, ['Admin PubDesk', 'admin@pubdesk.org', 'Sekretariat PubDesk', hashPassword('admin123'), 'admin'])
  }

  const confCount = Number((await dbGet('SELECT COUNT(*) AS c FROM conferences'))?.c || 0)
  if (confCount === 0) {
    const confSql = `
      INSERT INTO conferences (
        id, short_name, title, tagline, location, dates, date_range, color_from, color_to,
        description, submission_deadline, registration_open, cfp_summary,
        topics_json, fees_json, deadlines_json, timeline_json, cfp_requirements_json, registration_terms_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `

    await dbRun(confSql, [
      'icti2026',
      'ICTI 2026',
      'International Conference on Technology and Innovation 2026',
      'Beyond Ideas, shaping tomorrow.',
      'Jakarta Convention Center',
      '12–14 November 2026',
      'Jakarta • 12–14 Nov',
      '#dbeafe',
      '#eff6ff',
      'Konferensi internasional yang mempertemukan peneliti, praktisi industri, dan akademisi terkemuka untuk berbagi temuan riset terkini di bidang teknologi dan inovasi.',
      '20 Okt 2026',
      1,
      'ICTI 2026 mengundang peneliti, akademisi, dan praktisi industri untuk mengirimkan makalah penelitian orisinal yang belum pernah dipublikasikan maupun sedang direview di konferensi atau jurnal lain.',
      JSON.stringify([
        'Artificial Intelligence',
        'Information Systems',
        'Cyber Security',
        'Digital Innovation',
        'Cloud & Distributed Computing',
        'Human-Computer Interaction',
      ]),
      JSON.stringify([
        { category: 'Mahasiswa', earlyBird: 'Rp 500.000', regular: 'Rp 750.000', onSite: 'Rp 900.000', earlyBirdUsd: '$35', regularUsd: '$50', onSiteUsd: '$60' },
        { category: 'Akademisi', earlyBird: 'Rp 1.200.000', regular: 'Rp 1.500.000', onSite: 'Rp 1.800.000', earlyBirdUsd: '$80', regularUsd: '$100', onSiteUsd: '$120' },
        { category: 'Profesional', earlyBird: 'Rp 1.800.000', regular: 'Rp 2.200.000', onSite: 'Rp 2.500.000', earlyBirdUsd: '$120', regularUsd: '$145', onSiteUsd: '$165' },
        { category: 'Pendengar', earlyBird: 'Rp 300.000', regular: 'Rp 400.000', onSite: 'Rp 500.000', earlyBirdUsd: '$20', regularUsd: '$25', onSiteUsd: '$35' },
      ]),
      JSON.stringify([
        { label: 'Batas submission', date: '20 Okt 2026', status: 'urgent' },
        { label: 'Pengumuman', date: '1 Nov 2026', status: 'soon' },
        { label: 'Camera ready', date: '6 Nov 2026', status: 'normal' },
        { label: 'Konferensi', date: '12 Nov 2026', status: 'normal' },
      ]),
      JSON.stringify([
        { label: 'Call for Paper', date: '15 Sep 2026', status: 'done' },
        { label: 'Batas Submit', date: '20 Okt 2026', status: 'active' },
        { label: 'Review', date: '1 Nov 2026', status: 'upcoming' },
        { label: 'Konferensi', date: '12 Nov 2026', status: 'upcoming' },
      ]),
      JSON.stringify([
        'Makalah ditulis dalam Bahasa Indonesia atau Bahasa Inggris sepanjang 6–8 halaman sesuai template resmi.',
        'Format dokumen unggahan wajib PDF dengan ukuran maksimal 10 MB.',
        'Seluruh makalah melewati proses double-blind peer review.',
        'Makalah yang diterima wajib mengunggah versi Camera Ready untuk diterbitkan dalam prosiding ber-ISBN.',
      ]),
      JSON.stringify([
        'Setiap makalah yang diterima wajib memiliki minimal 1 penulis terdaftar sebagai Presenter.',
        'Biaya registrasi mencakup akses seluruh sesi paralel, e-sertifikat, dan prosiding digital.',
        'Harga belum termasuk PPN 11%. Pembatalan setelah batas camera-ready tidak dapat dilakukan pengembalian dana.',
      ]),
    ])

    await dbRun(confSql, [
      'icsd2026',
      'ICSD 2026',
      'International Conference on Software Development 2026',
      'Building the future, one line at a time.',
      'Bandung Convention Hall',
      '4–6 Desember 2026',
      'Bandung • 4–6 Des',
      '#dcfce7',
      '#f0fdf4',
      'Forum ilmiah internasional yang berfokus pada rekayasa perangkat lunak modern, arsitektur cloud-native, dan metode pengembangan tangkas.',
      '10 Nov 2026',
      1,
      'ICSD 2026 menerima makalah penelitian maupun studi kasus industri terkait rekayasa perangkat lunak, arsitektur sistem terdistribusi, dan DevSecOps.',
      JSON.stringify([
        'Software Architecture',
        'DevOps & CI/CD',
        'Cloud Native Systems',
        'Automated Testing',
        'Agile Methodologies',
      ]),
      JSON.stringify([
        { category: 'Mahasiswa', earlyBird: 'Rp 450.000', regular: 'Rp 650.000', onSite: 'Rp 800.000', earlyBirdUsd: '$30', regularUsd: '$45', onSiteUsd: '$55' },
        { category: 'Akademisi', earlyBird: 'Rp 1.000.000', regular: 'Rp 1.300.000', onSite: 'Rp 1.600.000', earlyBirdUsd: '$65', regularUsd: '$85', onSiteUsd: '$105' },
        { category: 'Profesional', earlyBird: 'Rp 1.500.000', regular: 'Rp 1.900.000', onSite: 'Rp 2.200.000', earlyBirdUsd: '$100', regularUsd: '$125', onSiteUsd: '$145' },
      ]),
      JSON.stringify([
        { label: 'Batas submission', date: '10 Nov 2026', status: 'urgent' },
        { label: 'Pengumuman', date: '20 Nov 2026', status: 'soon' },
        { label: 'Camera ready', date: '28 Nov 2026', status: 'normal' },
        { label: 'Konferensi', date: '4 Des 2026', status: 'normal' },
      ]),
      JSON.stringify([
        { label: 'Call for Paper', date: '1 Okt 2026', status: 'done' },
        { label: 'Batas Submit', date: '10 Nov 2026', status: 'active' },
        { label: 'Review', date: '20 Nov 2026', status: 'upcoming' },
        { label: 'Konferensi', date: '4 Des 2026', status: 'upcoming' },
      ]),
      JSON.stringify([
        'Panjang naskah penuh antara 6 hingga 10 halaman format dua kolom.',
        'Format file wajib PDF tanpa proteksi kata sandi (maksimal 10 MB).',
        'Minimal tingkat kemiripan (similarity index) di bawah 20%.',
      ]),
      JSON.stringify([
        'Satu registrasi presenter berlaku untuk maksimal satu makalah diterima.',
        'Peserta wajib mengikuti sesi presentasi sesuai jadwal yang ditetapkan panitia.',
      ]),
    ])
  }

  const regCount = Number((await dbGet('SELECT COUNT(*) AS c FROM registrations'))?.c || 0)
  if (regCount === 0) {
    const regSql = `
      INSERT INTO registrations (
        id, conference_id, conference_short_name, user_email, user_name, institution,
        category, participation_type, phone, fee_amount, registered_at, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
    await dbRun(regSql, ['REG-001', 'icti2026', 'ICTI 2026', 'rina@email.com', 'Rina Ahmad', 'Universitas Indonesia', 'Akademisi', 'Presenter', '081234567890', 'Rp 1.200.000', '10 Okt 2026', 'Terdaftar'])
    await dbRun(regSql, ['REG-002', 'icti2026', 'ICTI 2026', 'dimas@univ.ac.id', 'Dimas Putra', 'Institut Teknologi Bandung', 'Akademisi', 'Presenter', '081298765432', 'Rp 1.200.000', '11 Okt 2026', 'Terdaftar'])
    await dbRun(regSql, ['REG-003', 'icti2026', 'ICTI 2026', 'siti@its.ac.id', 'Siti Rahma', 'ITS Surabaya', 'Mahasiswa', 'Presenter', '081345678901', 'Rp 500.000', '12 Okt 2026', 'Terdaftar'])
    await dbRun(regSql, ['REG-004', 'icsd2026', 'ICSD 2026', 'andi@ugm.ac.id', 'Andi Wijaya', 'Universitas Gadjah Mada', 'Profesional', 'Presenter', '081456789012', 'Rp 1.500.000', '13 Okt 2026', 'Menunggu Verifikasi'])
    await dbRun(regSql, ['REG-005', 'icti2026', 'ICTI 2026', 'nadia@unair.ac.id', 'Nadia Putri', 'Universitas Airlangga', 'Pendengar', 'Peserta / Pendengar', '081567890123', 'Rp 300.000', '14 Okt 2026', 'Terdaftar'])
  }

  const revCount = Number((await dbGet('SELECT COUNT(*) AS c FROM reviewers'))?.c || 0)
  if (revCount === 0) {
    const revSql = 'INSERT INTO reviewers (id, name, email, institution, expertise, status) VALUES (?, ?, ?, ?, ?, ?)'
    await dbRun(revSql, ['RV-012', 'Dr. Budi Santoso', 'budi.santoso@univ.ac.id', 'ITS Surabaya', 'AI & Data Science', 'Aktif'])
    await dbRun(revSql, ['RV-018', 'Dr. Maya Lestari', 'maya.lestari@ui.ac.id', 'Universitas Indonesia', 'Information Systems', 'Aktif'])
    await dbRun(revSql, ['RV-024', 'Dr. Arif Nugroho', 'arif.nugroho@itb.ac.id', 'Institut Teknologi Bandung', 'Cyber Security', 'Aktif'])
    await dbRun(revSql, ['RV-031', 'Dr. Nia Kurnia', 'nia.kurnia@ugm.ac.id', 'Universitas Gadjah Mada', 'Digital Innovation', 'Nonaktif'])
  }

  const subCount = Number((await dbGet('SELECT COUNT(*) AS c FROM submissions'))?.c || 0)
  if (subCount === 0) {
    const subSql = `
      INSERT INTO submissions (
        id, title, authors, author_email, affiliation, conference, category, abstract, keywords,
        manuscript_file, manuscript_url, revision_deadline, final_file, final_url, final_submitted_at,
        status, submitted_at, decision_notes, pub_proceedings, pub_volume, pub_isbn, pub_doi, pub_pages
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `

    const m1042 = ensureSeedPdf('manuscript_PD1042.pdf', 'PD-1042: AI untuk Deteksi Dini Penyakit', ['Author: Rina Ahmad', 'Conference: ICTI 2026', 'Track: Artificial Intelligence'])
    await dbRun(subSql, [
      'PD-1042', 'AI untuk Deteksi Dini Penyakit', 'Rina Ahmad, Dimas Putra', 'rina@email.com', 'Universitas Indonesia',
      'ICTI 2026', 'Artificial Intelligence',
      'Penelitian ini mengembangkan model kecerdasan buatan berbasis deep learning untuk mendeteksi dini penyakit dari citra medis dengan tingkat akurasi tinggi.',
      'artificial intelligence, healthcare', 'manuscript_PD1042.pdf', m1042, '30 Okt 2026', null, null, null,
      'Under Review', '20 Okt 2026', null, 'Prosiding ICTI 2026', 'Vol. 1', '978-602-456-789-0', '10.1109/ICTI.2026.1042', '1–8',
    ])

    const m1038 = ensureSeedPdf('manuscript_PD1038.pdf', 'PD-1038: Sistem Informasi Desa Cerdas Berbasis Cloud', ['Author: Dimas Putra', 'Conference: ICTI 2026', 'Track: Information Systems'])
    const f1038 = ensureSeedPdf('ICTI2026_PD1038_Final.pdf', 'PD-1038 FINAL: Sistem Informasi Desa Cerdas Berbasis Cloud', ['Author: Dimas Putra', 'Status: Camera Ready'])
    await dbRun(subSql, [
      'PD-1038', 'Sistem Informasi Desa Cerdas Berbasis Cloud', 'Dimas Putra', 'dimas@univ.ac.id', 'Institut Teknologi Bandung',
      'ICTI 2026', 'Information Systems',
      'Implementasi arsitektur komputasi awan untuk tata kelola layanan informasi desa cerdas dan integrasi kependudukan terpadu.',
      'smart village, cloud computing', 'manuscript_PD1038.pdf', m1038, null, 'ICTI2026_PD1038_Final.pdf', f1038, '28 Okt 2026',
      'Camera Ready', '18 Okt 2026', 'Makalah diterima untuk dipresentasikan pada ICTI 2026. Final paper telah diterima sistem.',
      'Prosiding ICTI 2026', 'Vol. 1', '978-602-456-789-0', '10.1109/ICTI.2026.1038', '9–16',
    ])

    const m1031 = ensureSeedPdf('manuscript_PD1031.pdf', 'PD-1031: Keamanan Data pada IoT', ['Author: Siti Rahma', 'Conference: ICTI 2026', 'Track: Cyber Security'])
    await dbRun(subSql, [
      'PD-1031', 'Keamanan Data pada IoT', 'Siti Rahma', 'siti@its.ac.id', 'ITS Surabaya',
      'ICTI 2026', 'Cyber Security',
      'Analisis protokol enkripsi ringan untuk perlindungan privasi dan keamanan data pada perangkat IoT.',
      'iot security, encryption', 'manuscript_PD1031.pdf', m1031, '30 Okt 2026', null, null, null,
      'Revision Required', '16 Okt 2026', 'Harap lengkapi penjelasan sumber dataset dan tambahkan evaluasi pembanding sesuai masukan reviewer.',
      'Prosiding ICTI 2026', 'Vol. 1', '978-602-456-789-0', 'Segera tersedia', '-',
    ])

    const m1026 = ensureSeedPdf('manuscript_PD1026.pdf', 'PD-1026: Model Pembelajaran Adaptif Berbasis AI', ['Author: Andi Wijaya', 'Conference: ICTI 2026', 'Track: Artificial Intelligence'])
    await dbRun(subSql, [
      'PD-1026', 'Model Pembelajaran Adaptif Berbasis AI', 'Andi Wijaya', 'andi@ugm.ac.id', 'Universitas Gadjah Mada',
      'ICTI 2026', 'Artificial Intelligence',
      'Penerapan algoritma machine learning untuk memetakan jalur belajar personal bagi mahasiswa.',
      'adaptive learning, machine learning', 'manuscript_PD1026.pdf', m1026, null, null, null, null,
      'Submitted', '14 Okt 2026', null, 'Prosiding ICTI 2026', 'Vol. 1', '978-602-456-789-0', 'Segera tersedia', '-',
    ])

    const m1009 = ensureSeedPdf('manuscript_PD1009.pdf', 'PD-1009: Analitik Pembelajaran Berbasis Rekam Jejak Digital Siswa', ['Author: Nadia Putri', 'Conference: ICTI 2026'])
    const f1009 = ensureSeedPdf('ICTI2026_PD1009_Final.pdf', 'PD-1009 FINAL: Analitik Pembelajaran Berbasis Rekam Jejak Digital Siswa', ['Author: Nadia Putri', 'Status: Published'])
    await dbRun(subSql, [
      'PD-1009', 'Analitik Pembelajaran Berbasis Rekam Jejak Digital Siswa', 'Nadia Putri', 'nadia@unair.ac.id', 'Universitas Airlangga',
      'ICTI 2026', 'Information Systems',
      'Pemanfaatan learning analytics untuk mendeteksi risiko keterlambatan studi pada LMS.',
      'learning analytics, lms', 'manuscript_PD1009.pdf', m1009, null, 'ICTI2026_PD1009_Final.pdf', f1009, '25 Okt 2026',
      'Published', '12 Okt 2026', 'Diterima dan telah diterbitkan pada prosiding.',
      'Prosiding ICTI 2026', 'Vol. 1', '978-602-456-789-0', '10.1109/ICTI.2026.1009', '25–32',
    ])

    const m1019 = ensureSeedPdf('manuscript_PD1019.pdf', 'PD-1019: Transformasi Digital UMKM', ['Author: Nadia Putri', 'Conference: ICTI 2026'])
    await dbRun(subSql, [
      'PD-1019', 'Transformasi Digital UMKM', 'Nadia Putri', 'nadia@unair.ac.id', 'Universitas Airlangga',
      'ICTI 2026', 'Digital Innovation',
      'Kajian penerapan perangkat lunak manajemen rantai pasok terbuka pada UMKM.',
      'umkm, supply chain', 'manuscript_PD1019.pdf', m1019, null, null, null, null,
      'Rejected', '12 Okt 2026', 'Kurang analisis empiris dan metrik evaluasi kuantitatif.',
      'Prosiding ICTI 2026', 'Vol. 1', '978-602-456-789-0', '-', '-',
    ])

    const histSql = 'INSERT INTO decision_history (paper_id, round, date, status, notes, revision_deadline) VALUES (?, ?, ?, ?, ?, ?)'
    await dbRun(histSql, ['PD-1038', 1, '24 Okt 2026', 'Accepted', 'Metodologi dan implementasi cloud sangat baik. Silakan unggah Camera Ready.', null])
    await dbRun(histSql, ['PD-1038', 2, '28 Okt 2026', 'Camera Ready', 'Dokumen final diverifikasi dan siap masuk proses publikasi.', null])
    await dbRun(histSql, ['PD-1031', 1, '27 Okt 2026', 'Revision Required', 'Perlu memperjelas sumber dataset dan menambah evaluasi pembanding.', '30 Okt 2026'])
    await dbRun(histSql, ['PD-1019', 1, '26 Okt 2026', 'Rejected', 'Kurang analisis empiris dan metrik evaluasi kuantitatif.', null])
  }

  const assignCount = Number((await dbGet('SELECT COUNT(*) AS c FROM review_assignments'))?.c || 0)
  if (assignCount === 0) {
    const assignSql = `
      INSERT INTO review_assignments (
        paper_id, reviewer_id, reviewer_name, assigned_date, deadline, status,
        score_orig, score_metod, score_kej, recommendation, comment, submitted_at, response_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
    await dbRun(assignSql, ['PD-1042', 'RV-012', 'Dr. Budi Santoso', '20 Okt', '28 Okt', 'Selesai', 4, 4, 4, 'Accept', 'Metodologi kuat dan relevan dengan topik konferensi.', '24 Okt 2026', 'accepted'])
    await dbRun(assignSql, ['PD-1038', 'RV-018', 'Dr. Maya Lestari', '19 Okt', '30 Okt', 'Selesai', 5, 4, 5, 'Accept', 'Implementasi cloud sangat baik dan siap dipublikasikan.', '23 Okt 2026', 'accepted'])
    await dbRun(assignSql, ['PD-1031', 'RV-024', 'Dr. Arif Nugroho', '18 Okt', '27 Okt', 'Selesai', 4, 3, 4, 'Minor Revision', 'Perlu memperjelas sumber dataset dan menambah evaluasi pembanding.', '24 Okt 2026', 'accepted'])
    await dbRun(assignSql, ['PD-1019', 'RV-012', 'Dr. Budi Santoso', '16 Okt', '26 Okt', 'Selesai', 2, 2, 3, 'Reject', 'Kurang analisis empiris dan metrik evaluasi kuantitatif.', '22 Okt 2026', 'accepted'])
  }

  const sessionCount = Number((await dbGet('SELECT COUNT(*) AS c FROM sessions'))?.c || 0)
  if (sessionCount === 0) {
    const sesSql = 'INSERT INTO sessions (id, conference_id, conference, name, time, location, chair, paper_ids_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    await dbRun(sesSql, ['S-01', 'icti2026', 'ICTI 2026', 'AI & Data Science', '12 Nov • 09:00', 'Ruang A', 'Dr. Budi Santoso', JSON.stringify([])])
    await dbRun(sesSql, ['S-02', 'icti2026', 'ICTI 2026', 'Information Systems', '12 Nov • 13:00', 'Ruang B', 'Dr. Maya Lestari', JSON.stringify(['PD-1038', 'PD-1009'])])
    await dbRun(sesSql, ['S-03', 'icti2026', 'ICTI 2026', 'Cyber Security', '13 Nov • 09:00', 'Ruang C', 'Dr. Arif Nugroho', JSON.stringify([])])
    await dbRun(sesSql, ['S-04', 'icti2026', 'ICTI 2026', 'Digital Innovation', '13 Nov • 13:00', 'Ruang A', 'Dr. Maya Lestari', JSON.stringify([])])
  }

  const notifCount = Number((await dbGet('SELECT COUNT(*) AS c FROM notifications'))?.c || 0)
  if (notifCount === 0) {
    const notifSql = 'INSERT INTO notifications (id, audience, user_email, title, message, time, `read`, action_view) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    await dbRun(notifSql, ['an1', 'author', 'rina@email.com', 'Keputusan Review PD-1031: Revision Required', 'Dua reviewer telah menyelesaikan penilaian. Mohon unggah dokumen revisi sebelum 30 Okt 2026.', 'Kemarin, 15:30', 0, 'review-detail'])
    await dbRun(notifSql, ['an2', 'author', 'rina@email.com', 'Selamat! Paper PD-1038 Diterima (Accepted)', 'Makalah Anda diterima pada ICTI 2026. Silakan unggah dokumen Camera Ready Paper.', '29 Okt 2026', 0, 'final-paper'])
    await dbRun(notifSql, ['rn1', 'reviewer', 'budi.santoso@univ.ac.id', 'Paper PD-1042 telah ditugaskan untuk direview', '', 'Hari ini, 09:15', 0, 'review-paper'])
    await dbRun(notifSql, ['rn2', 'reviewer', 'budi.santoso@univ.ac.id', 'Deadline review PD-1038 tinggal 3 hari', '', 'Kemarin, 15:42', 0, 'review-paper'])
  }

  const actCount = Number((await dbGet('SELECT COUNT(*) AS c FROM activities'))?.c || 0)
  if (actCount === 0) {
    const actSql = 'INSERT INTO activities (id, text, time, is_green) VALUES (?, ?, ?, ?)'
    await dbRun(actSql, ['1', 'Submission baru dari Rina Ahmad', '1j', 1])
    await dbRun(actSql, ['2', 'Reviewer ditugaskan ke PD-1042', '2j', 0])
    await dbRun(actSql, ['3', 'Sesi presentasi diperbarui', '3j', 0])
    await dbRun(actSql, ['4', 'Paper PD-1038 siap dipublikasikan', '4j', 0])
  }

  await dbRun("INSERT IGNORE INTO app_config (`key`, value) VALUES ('initial_seed_done', '1')")
}
