-- PubDesk MySQL / MariaDB Full Export (Siap Import di phpMyAdmin)
-- Generated: 2026-12-27T14:23:18.306Z
-- Database: pubdesk

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `pubdesk` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `pubdesk`;

-- PubDesk MySQL / MariaDB Schema (Kompatibel dengan phpMyAdmin)
-- Engine: InnoDB | Charset: utf8mb4

CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  institution VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('author', 'reviewer', 'admin') NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS conferences (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  short_name VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  tagline VARCHAR(255) NOT NULL DEFAULT '',
  location VARCHAR(255) NOT NULL,
  dates VARCHAR(120) NOT NULL,
  date_range VARCHAR(160) NOT NULL DEFAULT '',
  image_url VARCHAR(500) NOT NULL DEFAULT '',
  color_from VARCHAR(32) NOT NULL DEFAULT '#dbeafe',
  color_to VARCHAR(32) NOT NULL DEFAULT '#eff6ff',
  description TEXT NULL,
  submission_deadline VARCHAR(100) NOT NULL,
  registration_open TINYINT(1) NOT NULL DEFAULT 1,
  cfp_summary TEXT NULL,
  topics_json LONGTEXT NULL,
  fees_json LONGTEXT NULL,
  deadlines_json LONGTEXT NULL,
  timeline_json LONGTEXT NULL,
  cfp_requirements_json LONGTEXT NULL,
  registration_terms_json LONGTEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registrations (
  seq BIGINT NOT NULL AUTO_INCREMENT,
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  conference_id VARCHAR(64) NOT NULL,
  conference_short_name VARCHAR(100) NOT NULL,
  user_email VARCHAR(191) NOT NULL,
  user_name VARCHAR(191) NOT NULL,
  institution VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  participation_type VARCHAR(100) NOT NULL DEFAULT 'Presenter',
  phone VARCHAR(64) NOT NULL DEFAULT '',
  fee_amount VARCHAR(100) NOT NULL DEFAULT '',
  registered_at VARCHAR(100) NOT NULL,
  status ENUM('Terdaftar', 'Menunggu Verifikasi', 'Dibatalkan') NOT NULL,
  checked_in TINYINT(1) NOT NULL DEFAULT 0,
  checked_in_at VARCHAR(100) NOT NULL DEFAULT '',
  UNIQUE KEY idx_registrations_seq (seq),
  KEY idx_registrations_email (user_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reviewers (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  institution VARCHAR(255) NOT NULL,
  expertise VARCHAR(255) NOT NULL,
  status ENUM('Aktif', 'Nonaktif') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS submissions (
  seq BIGINT NOT NULL AUTO_INCREMENT,
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  authors VARCHAR(500) NOT NULL,
  author_email VARCHAR(191) NOT NULL,
  affiliation VARCHAR(500) NOT NULL,
  conference VARCHAR(100) NOT NULL,
  category VARCHAR(150) NOT NULL,
  abstract TEXT NULL,
  keywords VARCHAR(500) NOT NULL DEFAULT '',
  manuscript_file VARCHAR(255) NOT NULL DEFAULT '',
  manuscript_url VARCHAR(500) NOT NULL DEFAULT '',
  revision_file VARCHAR(255) NULL,
  revision_url VARCHAR(500) NULL,
  revision_notes TEXT NULL,
  revision_submitted_at VARCHAR(100) NULL,
  revision_deadline VARCHAR(100) NULL,
  final_file VARCHAR(255) NULL,
  final_url VARCHAR(500) NULL,
  final_submitted_at VARCHAR(100) NULL,
  final_returned_reason TEXT NULL,
  status ENUM('Submitted', 'Under Review', 'Revision Required', 'Revised', 'Accepted', 'Camera Ready', 'Published', 'Rejected') NOT NULL,
  submitted_at VARCHAR(100) NOT NULL,
  decision_notes TEXT NULL,
  pub_proceedings VARCHAR(255) NOT NULL DEFAULT '',
  pub_volume VARCHAR(100) NOT NULL DEFAULT 'Vol. 1',
  pub_isbn VARCHAR(100) NOT NULL DEFAULT '978-602-456-789-0',
  pub_doi VARCHAR(255) NOT NULL DEFAULT 'Segera tersedia',
  pub_pages VARCHAR(64) NOT NULL DEFAULT '-',
  UNIQUE KEY idx_submissions_seq (seq),
  KEY idx_submissions_author_email (author_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS decision_history (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  paper_id VARCHAR(64) NOT NULL,
  round INT NOT NULL,
  date VARCHAR(100) NOT NULL,
  status VARCHAR(64) NOT NULL,
  notes TEXT NULL,
  revision_deadline VARCHAR(100) NULL,
  CONSTRAINT fk_decision_paper FOREIGN KEY (paper_id) REFERENCES submissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS review_assignments (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  paper_id VARCHAR(64) NOT NULL,
  reviewer_id VARCHAR(64) NOT NULL,
  reviewer_name VARCHAR(191) NOT NULL,
  assigned_date VARCHAR(100) NOT NULL,
  deadline VARCHAR(100) NOT NULL,
  status ENUM('Belum direview', 'Dalam proses', 'Selesai', 'Terlambat') NOT NULL,
  score_orig INT NULL,
  score_metod INT NULL,
  score_kej INT NULL,
  recommendation VARCHAR(64) NULL,
  comment TEXT NULL,
  submitted_at VARCHAR(100) NULL,
  response_status VARCHAR(32) NOT NULL DEFAULT 'pending',
  decline_reason VARCHAR(500) NOT NULL DEFAULT '',
  CONSTRAINT fk_assignment_paper FOREIGN KEY (paper_id) REFERENCES submissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  conference_id VARCHAR(64) NOT NULL,
  conference VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  time VARCHAR(120) NOT NULL,
  location VARCHAR(191) NOT NULL,
  chair VARCHAR(191) NOT NULL DEFAULT '',
  paper_ids_json LONGTEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
  seq BIGINT NOT NULL AUTO_INCREMENT,
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  audience ENUM('author', 'reviewer', 'admin') NOT NULL,
  user_email VARCHAR(191) NOT NULL DEFAULT '',
  paper_id VARCHAR(64) NOT NULL DEFAULT '',
  title VARCHAR(255) NOT NULL,
  message TEXT NULL,
  time VARCHAR(100) NOT NULL,
  `read` TINYINT(1) NOT NULL DEFAULT 0,
  action_view VARCHAR(64) NOT NULL DEFAULT '',
  UNIQUE KEY idx_notifications_seq (seq),
  KEY idx_notifications_audience (audience, user_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS paper_activities (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  paper_id VARCHAR(64) NOT NULL,
  actor VARCHAR(191) NOT NULL,
  event_type VARCHAR(64) NOT NULL,
  description TEXT NOT NULL,
  event_date VARCHAR(100) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_paper_activity_paper FOREIGN KEY (paper_id) REFERENCES submissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS activities (
  seq BIGINT NOT NULL AUTO_INCREMENT,
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  text VARCHAR(500) NOT NULL,
  time VARCHAR(100) NOT NULL,
  is_green TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY idx_activities_seq (seq)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS app_config (
  `key` VARCHAR(64) NOT NULL PRIMARY KEY,
  value TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data: users
INSERT IGNORE INTO `users` (`id`, `name`, `email`, `institution`, `password_hash`, `role`, `created_at`) VALUES (1, 'Rina Ahmad', 'rina@email.com', 'Universitas Indonesia', 'dc2b2c600ff2b141ec96f863997922d6:a98701f8106c644de5e18e8bae8e6f6470ed0735dc8d954e1016e52a2678fb6c99963fab8daaeac40ffb29a0f1f94d44f2ebd7b4145fea53137d4bcbb504789e', 'author', '2026-12-10 02:05:21');
INSERT IGNORE INTO `users` (`id`, `name`, `email`, `institution`, `password_hash`, `role`, `created_at`) VALUES (2, 'Budi santoso', 'budi.santoso@univ.ac.id', 'Universitas Indonesia', '29b2c63586fe58dfc52bcc59d0ce5c34:eac45ef36dcbc8a36b35730c8beeb2c259fc6c3a6c90e85f75ed9879b90e493db721d509da2fa02d26c88fd72f4c3077604f550882f7475a5c37b0bbfa32af41', 'reviewer', '2026-12-10 02:05:21');
INSERT IGNORE INTO `users` (`id`, `name`, `email`, `institution`, `password_hash`, `role`, `created_at`) VALUES (3, 'Admin PubDesk', 'admin@pubdesk.org', 'Sekretariat PubDesk', '61c7c1edb5fd10fceafad7d1d8d31751:7306380e9af371a8f34c60fe1a0d0d0ff26bc83fb2aa32044497d1c9ba9339d428f15ce42f5b0a4704115aa0b957ad67118e1db80d0058ce21b880c4335fcb3a', 'admin', '2026-12-10 02:05:21');
INSERT IGNORE INTO `users` (`id`, `name`, `email`, `institution`, `password_hash`, `role`, `created_at`) VALUES (4, 'Dr. Maya Lestari', 'maya.lestari@ui.ac.id', 'Universitas Indonesia', '970c632ccdd97217d4766610e9228616:0188e6ffc76a265f96479550947bb157baa221d2b780bda0a70bfe62502f00d07ac772c3eb9c1eb403e2aaae948ea9cedc2acb7304ba1714690d518db70e41e2', 'reviewer', '2026-12-27 12:24:46');
INSERT IGNORE INTO `users` (`id`, `name`, `email`, `institution`, `password_hash`, `role`, `created_at`) VALUES (5, 'Dr. Arif Nugroho', 'arif.nugroho@itb.ac.id', 'Institut Teknologi Bandung', '970c632ccdd97217d4766610e9228616:0188e6ffc76a265f96479550947bb157baa221d2b780bda0a70bfe62502f00d07ac772c3eb9c1eb403e2aaae948ea9cedc2acb7304ba1714690d518db70e41e2', 'reviewer', '2026-12-27 12:24:46');
INSERT IGNORE INTO `users` (`id`, `name`, `email`, `institution`, `password_hash`, `role`, `created_at`) VALUES (6, 'Dr. Nia Kurnia', 'nia.kurnia@ugm.ac.id', 'Universitas Gadjah Mada', '970c632ccdd97217d4766610e9228616:0188e6ffc76a265f96479550947bb157baa221d2b780bda0a70bfe62502f00d07ac772c3eb9c1eb403e2aaae948ea9cedc2acb7304ba1714690d518db70e41e2', 'reviewer', '2026-12-27 12:24:46');

-- Data: conferences
INSERT IGNORE INTO `conferences` (`id`, `short_name`, `title`, `tagline`, `location`, `dates`, `date_range`, `image_url`, `color_from`, `color_to`, `description`, `submission_deadline`, `registration_open`, `cfp_summary`, `topics_json`, `fees_json`, `deadlines_json`, `timeline_json`, `cfp_requirements_json`, `registration_terms_json`) VALUES ('icti2026', 'ICTI 2026', 'International Conference on Technology and Innovation 2026', 'Beyond Ideas, shaping tomorrow.', 'Jl. Ahmad Yani, Batam Kota (Batam Center), Kota Batam, Kepulauan Riau 29461, Indonesia.', '12–20 Desember 2026', 'POLIBATAM • 12–20 Des', '/uploads/1797812258231_poltek__1_.jpeg', '#dbeafe', '#eff6ff', 'Konferensi internasional yang mempertemukan peneliti, praktisi industri, dan akademisi terkemuka untuk berbagi temuan riset terkini di bidang teknologi dan inovasi.', '15 Des 2026', 1, 'ICTI 2026 mengundang peneliti, akademisi, dan praktisi industri untuk mengirimkan makalah penelitian orisinal yang belum pernah dipublikasikan maupun sedang direview di konferensi atau jurnal lain.', '[\"Artificial Intelligence\",\"Information Systems\",\"Cyber Security\",\"Digital Innovation\",\"Cloud & Distributed Computing\",\"Human-Computer Interaction\"]', '[{\"category\":\"Mahasiswa\",\"earlyBird\":\"Rp 500.000\",\"earlyBirdUsd\":\"$35\",\"regular\":\"Rp 750.000\",\"regularUsd\":\"$50\",\"onSite\":\"Rp 900.000\",\"onSiteUsd\":\"$60\"},{\"category\":\"Akademisi\",\"earlyBird\":\"Rp 1.200.000\",\"earlyBirdUsd\":\"$35\",\"regular\":\"Rp 1.500.000\",\"regularUsd\":\"$50\",\"onSite\":\"Rp 1.800.000\",\"onSiteUsd\":\"$60\"},{\"category\":\"Profesional\",\"earlyBird\":\"Rp 1.800.000\",\"earlyBirdUsd\":\"$35\",\"regular\":\"Rp 2.200.000\",\"regularUsd\":\"$50\",\"onSite\":\"Rp 2.500.000\",\"onSiteUsd\":\"$60\"},{\"category\":\"Pendengar\",\"earlyBird\":\"Rp 300.000\",\"earlyBirdUsd\":\"$35\",\"regular\":\"Rp 400.000\",\"regularUsd\":\"$50\",\"onSite\":\"Rp 500.000\",\"onSiteUsd\":\"$60\"}]', '[{\"label\":\"Batas submission\",\"date\":\"15 Des 2026\",\"status\":\"urgent\"},{\"label\":\"Pengumuman\",\"date\":\"16 Des 2026\",\"status\":\"soon\"},{\"label\":\"Camera ready\",\"date\":\"16 Des 2026\",\"status\":\"normal\"},{\"label\":\"Konferensi\",\"date\":\"25 Des 2026\",\"status\":\"normal\"}]', '[{\"label\":\"Call for Paper\",\"date\":\"13 Des 2026\",\"status\":\"done\"},{\"label\":\"Batas Submit\",\"date\":\"15 Des 2026\",\"status\":\"active\"},{\"label\":\"Review\",\"date\":\"12 Des 2026\",\"status\":\"upcoming\"},{\"label\":\"Konferensi\",\"date\":\"25 Des 2026\",\"status\":\"upcoming\"}]', '[\"Makalah ditulis dalam Bahasa Indonesia atau Bahasa Inggris sepanjang 6–8 halaman sesuai template resmi.\",\"Format dokumen unggahan wajib PDF dengan ukuran maksimal 10 MB.\",\"Seluruh makalah melewati proses double-blind peer review.\",\"Makalah yang diterima wajib mengunggah versi Camera Ready untuk diterbitkan dalam prosiding ber-ISBN.\"]', '[\"Setiap makalah yang diterima wajib memiliki minimal 1 penulis terdaftar sebagai Presenter.\",\"Biaya registrasi mencakup akses seluruh sesi paralel, e-sertifikat, dan prosiding digital.\",\"Harga belum termasuk PPN 11%. Pembatalan setelah batas camera-ready tidak dapat dilakukan pengembalian dana.\"]');
INSERT IGNORE INTO `conferences` (`id`, `short_name`, `title`, `tagline`, `location`, `dates`, `date_range`, `image_url`, `color_from`, `color_to`, `description`, `submission_deadline`, `registration_open`, `cfp_summary`, `topics_json`, `fees_json`, `deadlines_json`, `timeline_json`, `cfp_requirements_json`, `registration_terms_json`) VALUES ('icsd2026', 'ICSD 2026', 'International Conference on Software Development 2026', 'Building the future, one line at a time.', 'Jl. Ahmad Yani, Batam Kota (Batam Center), Kota Batam, Kepulauan Riau 29461, Indonesia.', '4–6 Desember 2026', 'Polibatam • 4–6 Des', '/uploads/1797812310850_gambar_ta_poltek.jpeg', '#dcfce7', '#f0fdf4', 'Forum ilmiah internasional yang berfokus pada rekayasa perangkat lunak modern, arsitektur cloud-native, dan metode pengembangan tangkas.', '10 Nov 2026', 0, 'ICSD 2026 menerima makalah penelitian maupun studi kasus industri terkait rekayasa perangkat lunak, arsitektur sistem terdistribusi, dan DevSecOps.', '[\"Software Architecture\",\"DevOps & CI/CD\",\"Cloud Native Systems\",\"Automated Testing\",\"Agile Methodologies\"]', '[{\"category\":\"Mahasiswa\",\"earlyBird\":\"Rp 450.000\",\"earlyBirdUsd\":\"$30\",\"regular\":\"Rp 650.000\",\"regularUsd\":\"$45\",\"onSite\":\"Rp 800.000\",\"onSiteUsd\":\"$55\"},{\"category\":\"Akademisi\",\"earlyBird\":\"Rp 1.000.000\",\"earlyBirdUsd\":\"$65\",\"regular\":\"Rp 1.300.000\",\"regularUsd\":\"$85\",\"onSite\":\"Rp 1.600.000\",\"onSiteUsd\":\"$105\"},{\"category\":\"Profesional\",\"earlyBird\":\"Rp 1.500.000\",\"earlyBirdUsd\":\"$100\",\"regular\":\"Rp 1.900.000\",\"regularUsd\":\"$125\",\"onSite\":\"Rp 2.200.000\",\"onSiteUsd\":\"$145\"},{\"category\":\"Pendengar\",\"earlyBird\":\"-\",\"earlyBirdUsd\":\"$50\",\"regular\":\"-\",\"regularUsd\":\"$50\",\"onSite\":\"-\",\"onSiteUsd\":\"$50\"}]', '[{\"label\":\"Batas submission\",\"date\":\"10 Nov 2026\",\"status\":\"urgent\"},{\"label\":\"Pengumuman\",\"date\":\"20 Nov 2026\",\"status\":\"soon\"},{\"label\":\"Camera ready\",\"date\":\"28 Nov 2026\",\"status\":\"normal\"},{\"label\":\"Konferensi\",\"date\":\"4 Des 2026\",\"status\":\"normal\"}]', '[{\"label\":\"Call for Paper\",\"date\":\"1 Okt 2026\",\"status\":\"done\"},{\"label\":\"Batas Submit\",\"date\":\"10 Nov 2026\",\"status\":\"active\"},{\"label\":\"Review\",\"date\":\"20 Nov 2026\",\"status\":\"upcoming\"},{\"label\":\"Konferensi\",\"date\":\"4 Des 2026\",\"status\":\"upcoming\"}]', '[\"Panjang naskah penuh antara 6 hingga 10 halaman format dua kolom.\",\"Format file wajib PDF tanpa proteksi kata sandi (maksimal 10 MB).\",\"Minimal tingkat kemiripan (similarity index) di bawah 20%.\"]', '[\"Satu registrasi presenter berlaku untuk maksimal satu makalah diterima.\",\"Peserta wajib mengikuti sesi presentasi sesuai jadwal yang ditetapkan panitia.\"]');

-- Data: registrations
INSERT IGNORE INTO `registrations` (`id`, `conference_id`, `conference_short_name`, `user_email`, `user_name`, `institution`, `category`, `participation_type`, `phone`, `fee_amount`, `registered_at`, `status`, `checked_in`, `checked_in_at`) VALUES ('REG-001', 'icti2026', 'ICTI 2026', 'rina@email.com', 'Rina Ahmad', 'Universitas Indonesia', 'Akademisi', 'Presenter', '081234567890', 'Rp 1.200.000', '10 Okt 2026', 'Terdaftar', 0, '');
INSERT IGNORE INTO `registrations` (`id`, `conference_id`, `conference_short_name`, `user_email`, `user_name`, `institution`, `category`, `participation_type`, `phone`, `fee_amount`, `registered_at`, `status`, `checked_in`, `checked_in_at`) VALUES ('REG-002', 'icti2026', 'ICTI 2026', 'dimas@univ.ac.id', 'Dimas Putra', 'Institut Teknologi Bandung', 'Akademisi', 'Presenter', '081298765432', 'Rp 1.200.000', '11 Okt 2026', 'Terdaftar', 0, '');
INSERT IGNORE INTO `registrations` (`id`, `conference_id`, `conference_short_name`, `user_email`, `user_name`, `institution`, `category`, `participation_type`, `phone`, `fee_amount`, `registered_at`, `status`, `checked_in`, `checked_in_at`) VALUES ('REG-003', 'icti2026', 'ICTI 2026', 'siti@its.ac.id', 'Siti Rahma', 'ITS Surabaya', 'Mahasiswa', 'Presenter', '081345678901', 'Rp 500.000', '12 Okt 2026', 'Terdaftar', 0, '');
INSERT IGNORE INTO `registrations` (`id`, `conference_id`, `conference_short_name`, `user_email`, `user_name`, `institution`, `category`, `participation_type`, `phone`, `fee_amount`, `registered_at`, `status`, `checked_in`, `checked_in_at`) VALUES ('REG-004', 'icsd2026', 'ICSD 2026', 'andi@ugm.ac.id', 'Andi Wijaya', 'Universitas Gadjah Mada', 'Profesional', 'Presenter', '081456789012', 'Rp 1.500.000', '13 Okt 2026', 'Terdaftar', 0, '');
INSERT IGNORE INTO `registrations` (`id`, `conference_id`, `conference_short_name`, `user_email`, `user_name`, `institution`, `category`, `participation_type`, `phone`, `fee_amount`, `registered_at`, `status`, `checked_in`, `checked_in_at`) VALUES ('REG-005', 'icti2026', 'ICTI 2026', 'nadia@unair.ac.id', 'Nadia Putri', 'Universitas Airlangga', 'Pendengar', 'Peserta / Pendengar', '081567890123', 'Rp 300.000', '14 Okt 2026', 'Terdaftar', 0, '');
INSERT IGNORE INTO `registrations` (`id`, `conference_id`, `conference_short_name`, `user_email`, `user_name`, `institution`, `category`, `participation_type`, `phone`, `fee_amount`, `registered_at`, `status`, `checked_in`, `checked_in_at`) VALUES ('REG-006', 'icsd2026', 'ICSD 2026', 'rina@email.com', 'Rina Ahmad', 'Universitas Indonesia', 'Mahasiswa', 'Non-Presenter / Pendengar', '08123456789', 'Rp 450.000', '10 Des 2026', 'Terdaftar', 1, '27 Des 2026, 20.40');

-- Data: reviewers
INSERT IGNORE INTO `reviewers` (`id`, `name`, `email`, `institution`, `expertise`, `status`) VALUES ('RV-012', 'Budi santoso', 'budi.santoso@univ.ac.id', 'Universitas Indonesia', 'AI & Data Science', 'Aktif');
INSERT IGNORE INTO `reviewers` (`id`, `name`, `email`, `institution`, `expertise`, `status`) VALUES ('RV-018', 'Dr. Maya Lestari', 'maya.lestari@ui.ac.id', 'Universitas Indonesia', 'Information Systems', 'Aktif');
INSERT IGNORE INTO `reviewers` (`id`, `name`, `email`, `institution`, `expertise`, `status`) VALUES ('RV-024', 'Dr. Arif Nugroho', 'arif.nugroho@itb.ac.id', 'Institut Teknologi Bandung', 'Cyber Security', 'Aktif');
INSERT IGNORE INTO `reviewers` (`id`, `name`, `email`, `institution`, `expertise`, `status`) VALUES ('RV-031', 'Dr. Nia Kurnia', 'nia.kurnia@ugm.ac.id', 'Universitas Gadjah Mada', 'Digital Innovation', 'Nonaktif');

-- Data: submissions
INSERT IGNORE INTO `submissions` (`id`, `title`, `authors`, `author_email`, `affiliation`, `conference`, `category`, `abstract`, `keywords`, `manuscript_file`, `manuscript_url`, `revision_file`, `revision_url`, `revision_notes`, `revision_submitted_at`, `revision_deadline`, `final_file`, `final_url`, `final_submitted_at`, `final_returned_reason`, `status`, `submitted_at`, `decision_notes`, `pub_proceedings`, `pub_volume`, `pub_isbn`, `pub_doi`, `pub_pages`) VALUES ('PD-1042', 'AI untuk Deteksi Dini Penyakit', 'Rina Ahmad, Dimas Putra', 'rina@email.com', 'Universitas Indonesia', 'ICTI 2026', 'Artificial Intelligence', 'Penelitian ini mengembangkan model kecerdasan buatan berbasis deep learning untuk mendeteksi dini penyakit dari citra medis dengan tingkat akurasi tinggi.', 'artificial intelligence, healthcare', 'manuscript_PD1042.pdf', '/uploads/manuscript_PD1042.pdf', NULL, NULL, NULL, NULL, '30 Okt 2026', NULL, NULL, NULL, NULL, 'Under Review', '20 Okt 2026', NULL, 'Prosiding ICTI 2026', 'Vol. 1', '978-602-456-789-0', '10.1109/ICTI.2026.1042', '1–8');
INSERT IGNORE INTO `submissions` (`id`, `title`, `authors`, `author_email`, `affiliation`, `conference`, `category`, `abstract`, `keywords`, `manuscript_file`, `manuscript_url`, `revision_file`, `revision_url`, `revision_notes`, `revision_submitted_at`, `revision_deadline`, `final_file`, `final_url`, `final_submitted_at`, `final_returned_reason`, `status`, `submitted_at`, `decision_notes`, `pub_proceedings`, `pub_volume`, `pub_isbn`, `pub_doi`, `pub_pages`) VALUES ('PD-1038', 'Sistem Informasi Desa Cerdas Berbasis Cloud', 'Dimas Putra', 'dimas@univ.ac.id', 'Institut Teknologi Bandung', 'ICTI 2026', 'Information Systems', 'Implementasi arsitektur komputasi awan untuk tata kelola layanan informasi desa cerdas dan integrasi kependudukan terpadu.', 'smart village, cloud computing', 'manuscript_PD1038.pdf', '/uploads/manuscript_PD1038.pdf', NULL, NULL, NULL, NULL, NULL, 'ICTI2026_PD1038_Final.pdf', '/uploads/ICTI2026_PD1038_Final.pdf', '28 Okt 2026', NULL, 'Published', '18 Okt 2026', 'Makalah diterima untuk dipresentasikan pada ICTI 2026. Final paper telah diterima sistem.', 'Prosiding ICTI 2026', 'Vol. 1', '978-602-456-789-0', '10.1109/ICTI.2026.1038', '9–16');
INSERT IGNORE INTO `submissions` (`id`, `title`, `authors`, `author_email`, `affiliation`, `conference`, `category`, `abstract`, `keywords`, `manuscript_file`, `manuscript_url`, `revision_file`, `revision_url`, `revision_notes`, `revision_submitted_at`, `revision_deadline`, `final_file`, `final_url`, `final_submitted_at`, `final_returned_reason`, `status`, `submitted_at`, `decision_notes`, `pub_proceedings`, `pub_volume`, `pub_isbn`, `pub_doi`, `pub_pages`) VALUES ('PD-1031', 'Keamanan Data pada IoT', 'Siti Rahma', 'siti@its.ac.id', 'ITS Surabaya', 'ICTI 2026', 'Cyber Security', 'Analisis protokol enkripsi ringan untuk perlindungan privasi dan keamanan data pada perangkat IoT.', 'iot security, encryption', 'manuscript_PD1031.pdf', '/uploads/manuscript_PD1031.pdf', NULL, NULL, NULL, NULL, '30 Okt 2026', NULL, NULL, NULL, NULL, 'Revision Required', '16 Okt 2026', 'Harap lengkapi penjelasan sumber dataset dan tambahkan evaluasi pembanding sesuai masukan reviewer.', 'Prosiding ICTI 2026', 'Vol. 1', '978-602-456-789-0', 'Segera tersedia', '-');
INSERT IGNORE INTO `submissions` (`id`, `title`, `authors`, `author_email`, `affiliation`, `conference`, `category`, `abstract`, `keywords`, `manuscript_file`, `manuscript_url`, `revision_file`, `revision_url`, `revision_notes`, `revision_submitted_at`, `revision_deadline`, `final_file`, `final_url`, `final_submitted_at`, `final_returned_reason`, `status`, `submitted_at`, `decision_notes`, `pub_proceedings`, `pub_volume`, `pub_isbn`, `pub_doi`, `pub_pages`) VALUES ('PD-1026', 'Model Pembelajaran Adaptif Berbasis AI', 'Andi Wijaya', 'andi@ugm.ac.id', 'Universitas Gadjah Mada', 'ICTI 2026', 'Artificial Intelligence', 'Penerapan algoritma machine learning untuk memetakan jalur belajar personal bagi mahasiswa.', 'adaptive learning, machine learning', 'manuscript_PD1026.pdf', '/uploads/manuscript_PD1026.pdf', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Submitted', '14 Okt 2026', NULL, 'Prosiding ICTI 2026', 'Vol. 1', '978-602-456-789-0', 'Segera tersedia', '-');
INSERT IGNORE INTO `submissions` (`id`, `title`, `authors`, `author_email`, `affiliation`, `conference`, `category`, `abstract`, `keywords`, `manuscript_file`, `manuscript_url`, `revision_file`, `revision_url`, `revision_notes`, `revision_submitted_at`, `revision_deadline`, `final_file`, `final_url`, `final_submitted_at`, `final_returned_reason`, `status`, `submitted_at`, `decision_notes`, `pub_proceedings`, `pub_volume`, `pub_isbn`, `pub_doi`, `pub_pages`) VALUES ('PD-1009', 'Analitik Pembelajaran Berbasis Rekam Jejak Digital Siswa', 'Nadia Putri', 'nadia@unair.ac.id', 'Universitas Airlangga', 'ICTI 2026', 'Information Systems', 'Pemanfaatan learning analytics untuk mendeteksi risiko keterlambatan studi pada LMS.', 'learning analytics, lms', 'manuscript_PD1009.pdf', '/uploads/manuscript_PD1009.pdf', NULL, NULL, NULL, NULL, NULL, 'ICTI2026_PD1009_Final.pdf', '/uploads/ICTI2026_PD1009_Final.pdf', '25 Okt 2026', NULL, 'Published', '12 Okt 2026', 'Diterima dan telah diterbitkan pada prosiding.', 'Prosiding ICTI 2026', 'Vol. 1', '978-602-456-789-0', '10.1109/ICTI.2026.1009', '25–32');
INSERT IGNORE INTO `submissions` (`id`, `title`, `authors`, `author_email`, `affiliation`, `conference`, `category`, `abstract`, `keywords`, `manuscript_file`, `manuscript_url`, `revision_file`, `revision_url`, `revision_notes`, `revision_submitted_at`, `revision_deadline`, `final_file`, `final_url`, `final_submitted_at`, `final_returned_reason`, `status`, `submitted_at`, `decision_notes`, `pub_proceedings`, `pub_volume`, `pub_isbn`, `pub_doi`, `pub_pages`) VALUES ('PD-1019', 'Transformasi Digital UMKM', 'Nadia Putri', 'nadia@unair.ac.id', 'Universitas Airlangga', 'ICTI 2026', 'Digital Innovation', 'Kajian penerapan perangkat lunak manajemen rantai pasok terbuka pada UMKM.', 'umkm, supply chain', 'manuscript_PD1019.pdf', '/uploads/manuscript_PD1019.pdf', NULL, NULL, NULL, NULL, '14 Nov 2026', NULL, NULL, NULL, NULL, 'Revision Required', '12 Okt 2026', 'Makalah Anda memerlukan revisi sesuai komentar reviewer. Harap unggah naskah perbaikan beserta catatan revisi sebelum batas waktu yang ditentukan.', 'Prosiding ICTI 2026', 'Vol. 1', '978-602-456-789-0', '-', '-');
INSERT IGNORE INTO `submissions` (`id`, `title`, `authors`, `author_email`, `affiliation`, `conference`, `category`, `abstract`, `keywords`, `manuscript_file`, `manuscript_url`, `revision_file`, `revision_url`, `revision_notes`, `revision_submitted_at`, `revision_deadline`, `final_file`, `final_url`, `final_submitted_at`, `final_returned_reason`, `status`, `submitted_at`, `decision_notes`, `pub_proceedings`, `pub_volume`, `pub_isbn`, `pub_doi`, `pub_pages`) VALUES ('PD-1049', 'pembahasan ai', 'Rina Ahmad, albert', 'rina@email.com', 'Universitas Indonesia; polibatam', 'ICTI 2026', 'Artificial Intelligence', 'ahmad rafi said', 'ai', 'Laporan_ATS_ IF3-PA15-Pubdesk.pdf', '/uploads/1797489566699_Laporan_ATS__IF3-PA15-Pubdesk.pdf', NULL, NULL, NULL, NULL, '20 Okt 2026', 'Laporan_ATS_ IF3-PA15-Pubdesk.pdf', '/uploads/1797489898921_Laporan_ATS__IF3-PA15-Pubdesk.pdf', 'Hari ini', NULL, 'Published', '17 Des 2026', 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).', 'ICTI 2026', 'Vol. 1', '978-602-456-789-0', 'Segera tersedia', '-');
INSERT IGNORE INTO `submissions` (`id`, `title`, `authors`, `author_email`, `affiliation`, `conference`, `category`, `abstract`, `keywords`, `manuscript_file`, `manuscript_url`, `revision_file`, `revision_url`, `revision_notes`, `revision_submitted_at`, `revision_deadline`, `final_file`, `final_url`, `final_submitted_at`, `final_returned_reason`, `status`, `submitted_at`, `decision_notes`, `pub_proceedings`, `pub_volume`, `pub_isbn`, `pub_doi`, `pub_pages`) VALUES ('PD-1050', 'Test paper', 'Rina Ahmad, rafi', 'rina@email.com', 'Universitas Indonesia; polibatam', 'ICTI 2026', 'Artificial Intelligence', 'abc', 'abd', 'SKPL_Pubdesk_PagiA_Kelp.15.pdf', '/uploads/1797821149212_SKPL_Pubdesk_PagiA_Kelp_15.pdf', NULL, NULL, NULL, NULL, '15 Des 2026', NULL, NULL, NULL, NULL, 'Accepted', '21 Des 2026', 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).', 'ICTI 2026', 'Vol. 1', '978-602-456-789-0', 'Segera tersedia', '-');
INSERT IGNORE INTO `submissions` (`id`, `title`, `authors`, `author_email`, `affiliation`, `conference`, `category`, `abstract`, `keywords`, `manuscript_file`, `manuscript_url`, `revision_file`, `revision_url`, `revision_notes`, `revision_submitted_at`, `revision_deadline`, `final_file`, `final_url`, `final_submitted_at`, `final_returned_reason`, `status`, `submitted_at`, `decision_notes`, `pub_proceedings`, `pub_volume`, `pub_isbn`, `pub_doi`, `pub_pages`) VALUES ('PD-1051', 'abc', 'Rina Ahmad, budi', 'rina@email.com', 'Universitas Indonesia; poltek', 'ICTI 2026', 'Information Systems', 'abc', 'informasi sistem', 'SKPL_Pubdesk_PagiA_Kelp.15.pdf', '/uploads/1797821580780_SKPL_Pubdesk_PagiA_Kelp_15.pdf', 'P12_WEB_3312501051.pdf', '/uploads/1797822198044_P12_WEB_3312501051.pdf', '', 'Hari ini', '15 Des 2026', 'P12_WEB_3312501051.pdf', '/uploads/1797824414327_P12_WEB_3312501051.pdf', '21 Des 2026, 10.40', NULL, 'Published', '21 Des 2026', 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).', 'ICTI 2026', 'Vol. 1', '978-602-456-789-0', 'Segera tersedia', '11');

-- Data: decision_history
INSERT IGNORE INTO `decision_history` (`id`, `paper_id`, `round`, `date`, `status`, `notes`, `revision_deadline`) VALUES (1, 'PD-1038', 1, '24 Okt 2026', 'Accepted', 'Metodologi dan implementasi cloud sangat baik. Silakan unggah Camera Ready.', NULL);
INSERT IGNORE INTO `decision_history` (`id`, `paper_id`, `round`, `date`, `status`, `notes`, `revision_deadline`) VALUES (2, 'PD-1038', 2, '28 Okt 2026', 'Camera Ready', 'Dokumen final diverifikasi dan siap masuk proses publikasi.', NULL);
INSERT IGNORE INTO `decision_history` (`id`, `paper_id`, `round`, `date`, `status`, `notes`, `revision_deadline`) VALUES (3, 'PD-1031', 1, '27 Okt 2026', 'Revision Required', 'Perlu memperjelas sumber dataset dan menambah evaluasi pembanding.', '30 Okt 2026');
INSERT IGNORE INTO `decision_history` (`id`, `paper_id`, `round`, `date`, `status`, `notes`, `revision_deadline`) VALUES (4, 'PD-1019', 1, '26 Okt 2026', 'Rejected', 'Kurang analisis empiris dan metrik evaluasi kuantitatif.', NULL);
INSERT IGNORE INTO `decision_history` (`id`, `paper_id`, `round`, `date`, `status`, `notes`, `revision_deadline`) VALUES (5, 'PD-1019', 2, '10 Des 2026', 'Revision Required', 'Makalah Anda memerlukan revisi sesuai komentar reviewer. Harap unggah naskah perbaikan beserta catatan revisi sebelum batas waktu yang ditentukan.', '14 Nov 2026');
INSERT IGNORE INTO `decision_history` (`id`, `paper_id`, `round`, `date`, `status`, `notes`, `revision_deadline`) VALUES (8, 'PD-1049', 1, '17 Des 2026', 'Accepted', 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).', NULL);
INSERT IGNORE INTO `decision_history` (`id`, `paper_id`, `round`, `date`, `status`, `notes`, `revision_deadline`) VALUES (10, 'PD-1050', 1, '21 Des 2026', 'Accepted', 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).', NULL);
INSERT IGNORE INTO `decision_history` (`id`, `paper_id`, `round`, `date`, `status`, `notes`, `revision_deadline`) VALUES (11, 'PD-1051', 1, '21 Des 2026', 'Revision Required', 'Makalah Anda memerlukan revisi sesuai komentar reviewer. Harap unggah naskah perbaikan beserta catatan revisi sebelum batas waktu yang ditentukan.', '15 Des 2026');
INSERT IGNORE INTO `decision_history` (`id`, `paper_id`, `round`, `date`, `status`, `notes`, `revision_deadline`) VALUES (13, 'PD-1051', 2, '21 Des 2026', 'Accepted', 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).', NULL);

-- Data: review_assignments
INSERT IGNORE INTO `review_assignments` (`id`, `paper_id`, `reviewer_id`, `reviewer_name`, `assigned_date`, `deadline`, `status`, `score_orig`, `score_metod`, `score_kej`, `recommendation`, `comment`, `submitted_at`, `response_status`, `decline_reason`) VALUES (1, 'PD-1042', 'RV-012', 'Budi santoso', '20 Okt', '28 Okt', 'Selesai', 4, 4, 4, 'Accept', 'Metodologi kuat dan relevan dengan topik konferensi.', '24 Okt 2026', 'accepted', '');
INSERT IGNORE INTO `review_assignments` (`id`, `paper_id`, `reviewer_id`, `reviewer_name`, `assigned_date`, `deadline`, `status`, `score_orig`, `score_metod`, `score_kej`, `recommendation`, `comment`, `submitted_at`, `response_status`, `decline_reason`) VALUES (2, 'PD-1038', 'RV-018', 'Dr. Maya Lestari', '19 Okt', '30 Okt', 'Selesai', 5, 4, 5, 'Accept', 'Implementasi cloud sangat baik dan siap dipublikasikan.', '23 Okt 2026', 'accepted', '');
INSERT IGNORE INTO `review_assignments` (`id`, `paper_id`, `reviewer_id`, `reviewer_name`, `assigned_date`, `deadline`, `status`, `score_orig`, `score_metod`, `score_kej`, `recommendation`, `comment`, `submitted_at`, `response_status`, `decline_reason`) VALUES (3, 'PD-1031', 'RV-024', 'Dr. Arif Nugroho', '18 Okt', '27 Okt', 'Selesai', 4, 3, 4, 'Minor Revision', 'Perlu memperjelas sumber dataset dan menambah evaluasi pembanding.', '24 Okt 2026', 'accepted', '');
INSERT IGNORE INTO `review_assignments` (`id`, `paper_id`, `reviewer_id`, `reviewer_name`, `assigned_date`, `deadline`, `status`, `score_orig`, `score_metod`, `score_kej`, `recommendation`, `comment`, `submitted_at`, `response_status`, `decline_reason`) VALUES (4, 'PD-1019', 'RV-012', 'Budi santoso', '16 Okt', '26 Okt', 'Selesai', 4, 4, 4, 'Accept', 'Kurang analisis empiris dan metrik evaluasi kuantitatif.', '10 Des 2026', 'accepted', '');
INSERT IGNORE INTO `review_assignments` (`id`, `paper_id`, `reviewer_id`, `reviewer_name`, `assigned_date`, `deadline`, `status`, `score_orig`, `score_metod`, `score_kej`, `recommendation`, `comment`, `submitted_at`, `response_status`, `decline_reason`) VALUES (6, 'PD-1049', 'RV-012', 'Budi santoso', 'Hari ini', '20 desember', 'Selesai', 5, 4, 4, 'Accept', 'sudah baik', '17 Des 2026', 'accepted', '');
INSERT IGNORE INTO `review_assignments` (`id`, `paper_id`, `reviewer_id`, `reviewer_name`, `assigned_date`, `deadline`, `status`, `score_orig`, `score_metod`, `score_kej`, `recommendation`, `comment`, `submitted_at`, `response_status`, `decline_reason`) VALUES (8, 'PD-1050', 'RV-012', 'Budi santoso', 'Hari ini', '30 desember', 'Selesai', 5, 5, 5, 'Minor Revision', 'sudah bagus', '21 Des 2026', 'accepted', '');
INSERT IGNORE INTO `review_assignments` (`id`, `paper_id`, `reviewer_id`, `reviewer_name`, `assigned_date`, `deadline`, `status`, `score_orig`, `score_metod`, `score_kej`, `recommendation`, `comment`, `submitted_at`, `response_status`, `decline_reason`) VALUES (9, 'PD-1051', 'RV-012', 'Budi santoso', 'Hari ini', '5 Nov', 'Selesai', 2, 2, 2, 'Accept', 'sudah bagus', '21 Des 2026, 10.37', 'accepted', '');
INSERT IGNORE INTO `review_assignments` (`id`, `paper_id`, `reviewer_id`, `reviewer_name`, `assigned_date`, `deadline`, `status`, `score_orig`, `score_metod`, `score_kej`, `recommendation`, `comment`, `submitted_at`, `response_status`, `decline_reason`) VALUES (11, 'PD-1051', 'RV-018', 'Dr. Maya Lestari', 'Hari ini', '5 Nov', 'Dalam proses', NULL, NULL, NULL, NULL, NULL, NULL, 'accepted', '');

-- Data: sessions
INSERT IGNORE INTO `sessions` (`id`, `conference_id`, `conference`, `name`, `time`, `location`, `chair`, `paper_ids_json`) VALUES ('S-01', 'icti2026', 'ICTI 2026', 'AI & Data Science', '12 Nov • 09:00', 'Ruang A', 'Dr. Budi Santoso', '[\"PD-1051\"]');
INSERT IGNORE INTO `sessions` (`id`, `conference_id`, `conference`, `name`, `time`, `location`, `chair`, `paper_ids_json`) VALUES ('S-02', 'icti2026', 'ICTI 2026', 'Information Systems', '12 Nov • 13:00', 'Ruang B', 'Dr. Maya Lestari', '[]');
INSERT IGNORE INTO `sessions` (`id`, `conference_id`, `conference`, `name`, `time`, `location`, `chair`, `paper_ids_json`) VALUES ('S-03', 'icti2026', 'ICTI 2026', 'Cyber Security', '13 Nov • 09:00', 'Ruang C', 'Dr. Arif Nugroho', '[\"PD-1049\"]');
INSERT IGNORE INTO `sessions` (`id`, `conference_id`, `conference`, `name`, `time`, `location`, `chair`, `paper_ids_json`) VALUES ('S-04', 'icti2026', 'ICTI 2026', 'Digital Innovation', '13 Nov • 13:00', 'Ruang A', 'Dr. Maya Lestari', '[\"PD-1038\"]');

-- Data: notifications
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('an1', 'author', 'rina@email.com', '', 'Keputusan Review PD-1031: Revision Required', 'Dua reviewer telah menyelesaikan penilaian. Mohon unggah dokumen revisi sebelum 30 Okt 2026.', 'Kemarin, 15:30', 1, 'review-detail');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('an2', 'author', 'rina@email.com', '', 'Selamat! Paper PD-1038 Diterima (Accepted)', 'Makalah Anda diterima pada ICTI 2026. Silakan unggah dokumen Camera Ready Paper.', '29 Okt 2026', 1, 'final-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('rn1', 'reviewer', 'budi.santoso@univ.ac.id', '', 'Paper PD-1042 telah ditugaskan untuk direview', '', 'Hari ini, 09:15', 1, 'review-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('rn2', 'reviewer', 'budi.santoso@univ.ac.id', '', 'Deadline review PD-1038 tinggal 3 hari', '', 'Kemarin, 15:42', 1, 'review-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1796869576511-ym3r', 'author', 'nadia@unair.ac.id', '', 'Keputusan Makalah PD-1019: Revision Required (Batas revisi: 14 Nov 2026)', 'Makalah Anda memerlukan revisi sesuai komentar reviewer. Harap unggah naskah perbaikan beserta catatan revisi sebelum batas waktu yang ditentukan.', 'Baru saja', 0, 'review-detail');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1796869980965-01pt', 'reviewer', 'budi.santoso@univ.ac.id', '', 'Makalah PD-1049 ditugaskan kepada Anda (Deadline: 5 Nov)', '', 'Baru saja', 1, 'review-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1796870783859-7opr', 'reviewer', '', '', 'Paper PD-1049 telah mengunggah revisi', '', 'Baru saja', 1, 'revisi-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1796870896920-r9g7', 'reviewer', '', '', 'Paper PD-1049 telah mengunggah revisi', '', 'Baru saja', 1, 'revisi-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1796870995140-i2dj', 'author', 'rina@email.com', '', 'Keputusan Makalah PD-1049: Accepted', 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).', 'Baru saja', 1, 'final-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1796871262788-x6cy', 'author', 'rina@email.com', '', 'Keputusan Makalah PD-1049: Camera Ready', 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).', 'Baru saja', 1, 'final-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1797489619631-jdpx', 'reviewer', 'budi.santoso@univ.ac.id', '', 'Makalah PD-1049 ditugaskan kepada Anda (Deadline: 20 desember)', '', 'Baru saja', 1, 'review-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1797489705802-8t0c', 'author', 'rina@email.com', '', 'Keputusan Makalah PD-1049: Accepted', 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).', 'Baru saja', 1, 'final-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1797578798746-v2yw', 'reviewer', 'budi.santoso@univ.ac.id', '', 'Makalah PD-1050 ditugaskan kepada Anda (Deadline: 5 Nov)', '', 'Baru saja', 1, 'review-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1797579118828-8hug', 'author', 'rina@email.com', '', 'Keputusan Makalah PD-1050: Accepted', 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).', 'Baru saja', 1, 'final-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1797821174371-toez', 'reviewer', 'budi.santoso@univ.ac.id', '', 'Makalah PD-1050 ditugaskan kepada Anda (Deadline: 30 desember)', '', 'Baru saja', 1, 'review-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1797821257527-0iyi', 'author', 'rina@email.com', '', 'Keputusan Makalah PD-1050: Accepted', 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).', 'Baru saja', 1, 'final-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1797821707743-obgr', 'reviewer', 'budi.santoso@univ.ac.id', '', 'Makalah PD-1051 ditugaskan kepada Anda (Deadline: 5 Nov)', '', 'Baru saja', 1, 'review-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1797822156251-zf60', 'author', 'rina@email.com', '', 'Keputusan Makalah PD-1051: Revision Required (Batas revisi: 15 Des 2026)', 'Makalah Anda memerlukan revisi sesuai komentar reviewer. Harap unggah naskah perbaikan beserta catatan revisi sebelum batas waktu yang ditentukan.', 'Baru saja', 1, 'review-detail');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1797822198123-iewy', 'reviewer', '', '', 'Paper PD-1051 telah mengunggah revisi', '', 'Baru saja', 1, 'revisi-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1797824242723-g9he', 'author', 'rina@email.com', 'PD-1051', 'Revisi Makalah PD-1051 Disetujui Reviewer', 'sudah bagus', '21 Des 2026, 10.37', 1, 'review-detail');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1797824332284-hwye', 'author', 'rina@email.com', 'PD-1051', 'Keputusan Makalah PD-1051: Accepted', 'Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).', '21 Des 2026, 10.38', 1, 'final-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1798375293564-qi70', 'reviewer', 'maya.lestari@ui.ac.id', 'PD-1051', 'Makalah PD-1051 ditugaskan kepada Anda (Deadline: 5 Nov)', '', '27 Des 2026, 19.41', 0, 'review-paper');
INSERT IGNORE INTO `notifications` (`id`, `audience`, `user_email`, `paper_id`, `title`, `message`, `time`, `read`, `action_view`) VALUES ('n-1798376896136-1426', 'reviewer', 'maya.lestari@ui.ac.id', 'PD-1051', 'Pengingat Review PD-1051 (Tenggat: 5 Nov)', 'Sekretariat / Admin mengingatkan Anda untuk menyelesaikan evaluasi makalah \"abc\" sebelum 5 Nov.', '27 Des 2026, 20.08', 0, 'review-paper');

-- Data: paper_activities
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (1, 'PD-1042', 'Author', 'submitted', 'Makalah \"AI untuk Deteksi Dini Penyakit\" dikirim ke ICTI 2026 (manuscript_PD1042.pdf).', '20 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (2, 'PD-1042', 'Admin', 'assigned', 'Manuskrip ditugaskan ke Dr. Budi Santoso (Deadline: 28 Okt).', '20 Okt', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (3, 'PD-1042', 'Dr. Budi Santoso', 'review_submitted', 'Penilaian review dikirim — Rekomendasi: Accept, Skor rata-rata: 4.0 / 5.', '24 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (4, 'PD-1038', 'Author', 'submitted', 'Makalah \"Sistem Informasi Desa Cerdas Berbasis Cloud\" dikirim ke ICTI 2026 (manuscript_PD1038.pdf).', '18 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (5, 'PD-1038', 'Admin', 'assigned', 'Manuskrip ditugaskan ke Dr. Maya Lestari (Deadline: 30 Okt).', '19 Okt', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (6, 'PD-1038', 'Dr. Maya Lestari', 'review_submitted', 'Penilaian review dikirim — Rekomendasi: Accept, Skor rata-rata: 4.7 / 5.', '23 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (7, 'PD-1038', 'Editor / Admin', 'decision', 'Keputusan Putaran #1: Accepted — \"Metodologi dan implementasi cloud sangat baik. Silakan unggah Camera Ready.\"', '24 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (8, 'PD-1038', 'Editor / Admin', 'decision', 'Keputusan Putaran #2: Camera Ready — \"Dokumen final diverifikasi dan siap masuk proses publikasi.\"', '28 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (9, 'PD-1038', 'Author', 'final_uploaded', 'File Camera Ready \"ICTI2026_PD1038_Final.pdf\" diterima sistem.', '28 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (10, 'PD-1038', 'Admin', 'published', 'Makalah resmi diterbitkan di Prosiding ICTI 2026 (DOI: 10.1109/ICTI.2026.1038).', 'Published', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (11, 'PD-1031', 'Author', 'submitted', 'Makalah \"Keamanan Data pada IoT\" dikirim ke ICTI 2026 (manuscript_PD1031.pdf).', '16 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (12, 'PD-1031', 'Admin', 'assigned', 'Manuskrip ditugaskan ke Dr. Arif Nugroho (Deadline: 27 Okt).', '18 Okt', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (13, 'PD-1031', 'Dr. Arif Nugroho', 'review_submitted', 'Penilaian review dikirim — Rekomendasi: Minor Revision, Skor rata-rata: 3.7 / 5.', '24 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (14, 'PD-1031', 'Editor / Admin', 'decision', 'Keputusan Putaran #1: Revision Required • Batas revisi: 30 Okt 2026 — \"Perlu memperjelas sumber dataset dan menambah evaluasi pembanding.\"', '27 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (15, 'PD-1026', 'Author', 'submitted', 'Makalah \"Model Pembelajaran Adaptif Berbasis AI\" dikirim ke ICTI 2026 (manuscript_PD1026.pdf).', '14 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (16, 'PD-1009', 'Author', 'submitted', 'Makalah \"Analitik Pembelajaran Berbasis Rekam Jejak Digital Siswa\" dikirim ke ICTI 2026 (manuscript_PD1009.pdf).', '12 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (17, 'PD-1009', 'Author', 'final_uploaded', 'File Camera Ready \"ICTI2026_PD1009_Final.pdf\" diterima sistem.', '25 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (18, 'PD-1009', 'Admin', 'published', 'Makalah resmi diterbitkan di Prosiding ICTI 2026 (DOI: 10.1109/ICTI.2026.1009).', 'Published', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (19, 'PD-1019', 'Author', 'submitted', 'Makalah \"Transformasi Digital UMKM\" dikirim ke ICTI 2026 (manuscript_PD1019.pdf).', '12 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (20, 'PD-1019', 'Admin', 'assigned', 'Manuskrip ditugaskan ke Dr. Budi Santoso (Deadline: 26 Okt).', '16 Okt', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (21, 'PD-1019', 'Dr. Budi Santoso', 'review_submitted', 'Penilaian review dikirim — Rekomendasi: Accept, Skor rata-rata: 4.0 / 5.', '10 Des 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (22, 'PD-1019', 'Editor / Admin', 'decision', 'Keputusan Putaran #1: Rejected — \"Kurang analisis empiris dan metrik evaluasi kuantitatif.\"', '26 Okt 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (23, 'PD-1019', 'Editor / Admin', 'decision', 'Keputusan Putaran #2: Revision Required • Batas revisi: 14 Nov 2026 — \"Makalah Anda memerlukan revisi sesuai komentar reviewer. Harap unggah naskah perbaikan beserta catatan revisi sebelum batas waktu yang ditentukan.\"', '10 Des 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (24, 'PD-1049', 'Author', 'submitted', 'Makalah \"pembahasan ai\" dikirim ke ICTI 2026 (Laporan_ATS_ IF3-PA15-Pubdesk.pdf).', '17 Des 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (25, 'PD-1049', 'Admin', 'assigned', 'Manuskrip ditugaskan ke Dr. Budi Santoso (Deadline: 20 desember).', 'Hari ini', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (26, 'PD-1049', 'Dr. Budi Santoso', 'review_submitted', 'Penilaian review dikirim — Rekomendasi: Accept, Skor rata-rata: 4.3 / 5.', '17 Des 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (27, 'PD-1049', 'Editor / Admin', 'decision', 'Keputusan Putaran #1: Accepted — \"Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).\"', '17 Des 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (28, 'PD-1049', 'Author', 'final_uploaded', 'File Camera Ready \"Laporan_ATS_ IF3-PA15-Pubdesk.pdf\" diterima sistem.', 'Hari ini', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (29, 'PD-1049', 'Admin', 'published', 'Makalah resmi diterbitkan di ICTI 2026 (DOI: Segera tersedia).', 'Published', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (30, 'PD-1050', 'Author', 'submitted', 'Makalah \"Test paper\" dikirim ke ICTI 2026 (SKPL_Pubdesk_PagiA_Kelp.15.pdf).', '21 Des 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (31, 'PD-1050', 'Admin', 'assigned', 'Manuskrip ditugaskan ke Dr. Budi Santoso (Deadline: 30 desember).', 'Hari ini', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (32, 'PD-1050', 'Dr. Budi Santoso', 'review_submitted', 'Penilaian review dikirim — Rekomendasi: Minor Revision, Skor rata-rata: 5.0 / 5.', '21 Des 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (33, 'PD-1050', 'Editor / Admin', 'decision', 'Keputusan Putaran #1: Accepted — \"Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).\"', '21 Des 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (34, 'PD-1051', 'Author', 'submitted', 'Makalah \"abc\" dikirim ke ICTI 2026 (SKPL_Pubdesk_PagiA_Kelp.15.pdf).', '21 Des 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (35, 'PD-1051', 'Admin', 'assigned', 'Manuskrip ditugaskan ke Dr. Budi Santoso (Deadline: 5 Nov).', 'Hari ini', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (36, 'PD-1051', 'Dr. Budi Santoso', 'review_submitted', 'Penilaian review dikirim — Rekomendasi: Major Revision, Skor rata-rata: 2.0 / 5.', '21 Des 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (37, 'PD-1051', 'Editor / Admin', 'decision', 'Keputusan Putaran #1: Revision Required • Batas revisi: 15 Des 2026 — \"Makalah Anda memerlukan revisi sesuai komentar reviewer. Harap unggah naskah perbaikan beserta catatan revisi sebelum batas waktu yang ditentukan.\"', '21 Des 2026', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (38, 'PD-1051', 'Author', 'revision_uploaded', 'File revisi \"P12_WEB_3312501051.pdf\" diunggah.', 'Hari ini', '2026-12-21 03:29:18');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (45, 'PD-1051', 'Dr. Budi Santoso', 'revision_accepted', 'Revisi disetujui oleh Reviewer (Rekomendasi: Accept) — Catatan: \"sudah bagus\".', '21 Des 2026, 10.37', '2026-12-21 03:37:22');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (46, 'PD-1051', 'Editor / Admin', 'decision', 'Keputusan Putaran #2: Accepted — \"Selamat, makalah Anda dinyatakan diterima berdasarkan hasil peer-review. Silakan lanjutkan dengan mengunggah versi final (Camera Ready Paper).\"', '21 Des 2026', '2026-12-21 03:38:52');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (47, 'PD-1051', 'Author', 'final_uploaded', 'File Camera Ready \"P12_WEB_3312501051.pdf\" diterima sistem.', '21 Des 2026, 10.40', '2026-12-21 03:40:14');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (48, 'PD-1051', 'Admin', 'published', 'Makalah dipublikasikan ke prosiding (batch publish).', '21 Des 2026, 10.40', '2026-12-21 03:40:48');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (49, 'PD-1051', 'Admin', 'assigned', 'Manuskrip ditugaskan ke Dr. Maya Lestari (Deadline: 5 Nov).', '27 Des 2026, 19.41', '2026-12-27 12:41:33');
INSERT IGNORE INTO `paper_activities` (`id`, `paper_id`, `actor`, `event_type`, `description`, `event_date`, `created_at`) VALUES (50, 'PD-1051', 'Admin', 'reminder_sent', 'Pengingat review dikirim ke Dr. Maya Lestari (Tenggat: 5 Nov).', '27 Des 2026, 20.08', '2026-12-27 13:08:16');

-- Data: activities
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1', 'Submission baru dari Rina Ahmad', '1j', 1, '2026-12-10 02:05:21');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('2', 'Reviewer ditugaskan ke PD-1042', '2j', 0, '2026-12-10 02:05:21');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('3', 'Sesi presentasi diperbarui', '3j', 0, '2026-12-10 02:05:21');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('4', 'Paper PD-1038 siap dipublikasikan', '4j', 0, '2026-12-10 02:05:21');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796869511565-9gw1', 'Pendaftaran seminar baru: Rina Ahmad (ICSD 2026)', 'Baru saja', 1, '2026-12-10 02:25:11');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796869576517-5h30', 'Keputusan Revision Required dikirim ke Nadia Putri (PD-1019)', 'Baru saja', 1, '2026-12-10 02:26:16');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796869640826-9m8u', 'Review PD-1019 diselesaikan oleh Dr. Budi Santoso (Reject)', 'Baru saja', 1, '2026-12-10 02:27:20');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796869678157-dwio', 'Review PD-1019 diselesaikan oleh Dr. Budi Santoso (Accept)', 'Baru saja', 1, '2026-12-10 02:27:58');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796869873730-0qgf', 'Submission baru PD-1049 dari Rina Ahmad, ahmad rafi', 'Baru saja', 1, '2026-12-10 02:31:13');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796869980972-013i', 'Dr. Budi Santoso ditugaskan ke PD-1049', 'Baru saja', 0, '2026-12-10 02:33:00');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796870091646-g8k2', 'Review PD-1049 diselesaikan oleh Dr. Budi Santoso (Major Revision)', 'Baru saja', 1, '2026-12-10 02:34:51');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796870783858-en3k', 'Revisi makalah PD-1049 diunggah oleh Rina Ahmad, ahmad rafi', 'Baru saja', 1, '2026-12-10 02:46:23');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796870896919-d3qq', 'Revisi makalah PD-1049 diunggah oleh Rina Ahmad, ahmad rafi', 'Baru saja', 1, '2026-12-10 02:48:16');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796870995140-ze4y', 'Keputusan Accepted dikirim ke Rina Ahmad, ahmad rafi (PD-1049)', 'Baru saja', 1, '2026-12-10 02:49:55');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796871134741-qx5k', 'Camera Ready Paper PD-1049 diterima sistem', 'Baru saja', 1, '2026-12-10 02:52:14');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796871262793-gert', 'Keputusan Camera Ready dikirim ke Rina Ahmad, ahmad rafi (PD-1049)', 'Baru saja', 1, '2026-12-10 02:54:22');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796871271235-ayk0', '1 makalah dipublikasikan ke prosiding', 'Baru saja', 1, '2026-12-10 02:54:31');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1796871521344-x95l', 'Review PD-1019 diselesaikan oleh Dr. Budi Santoso (Accept)', 'Baru saja', 1, '2026-12-10 02:58:41');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797489566906-2t1g', 'Submission baru PD-1049 dari Rina Ahmad, albert', 'Baru saja', 1, '2026-12-17 06:39:26');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797489619632-39b1', 'Dr. Budi Santoso ditugaskan ke PD-1049', 'Baru saja', 0, '2026-12-17 06:40:19');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797489673831-hcbi', 'Review PD-1049 diselesaikan oleh Dr. Budi Santoso (Accept)', 'Baru saja', 1, '2026-12-17 06:41:13');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797489705809-173b', 'Keputusan Accepted dikirim ke Rina Ahmad, albert (PD-1049)', 'Baru saja', 1, '2026-12-17 06:41:45');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797489899020-yje0', 'Camera Ready Paper PD-1049 diterima sistem', 'Baru saja', 1, '2026-12-17 06:44:59');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797490278130-c5dg', '1 makalah dipublikasikan ke prosiding', 'Baru saja', 1, '2026-12-17 06:51:18');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797491213332-jw1d', '1 makalah dipublikasikan ke prosiding', 'Baru saja', 1, '2026-12-17 07:06:53');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797578007307-mxeu', 'Submission baru PD-1050 dari Ahmad rafi, siti halimah', 'Baru saja', 1, '2026-12-18 07:13:27');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797578772657-vzbz', 'Submission baru PD-1050 dari Rina Ahmad, ahmad rafi', 'Baru saja', 1, '2026-12-18 07:26:12');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797578798747-8vwn', 'Dr. Budi Santoso ditugaskan ke PD-1050', 'Baru saja', 0, '2026-12-18 07:26:38');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797579067202-95an', 'Review PD-1050 diselesaikan oleh Dr. Budi Santoso (Accept)', 'Baru saja', 1, '2026-12-18 07:31:07');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797579118828-93c9', 'Keputusan Accepted dikirim ke Rina Ahmad, ahmad rafi (PD-1050)', 'Baru saja', 1, '2026-12-18 07:31:58');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797821149730-g6at', 'Submission baru PD-1050 dari Rina Ahmad, rafi', 'Baru saja', 1, '2026-12-21 02:45:49');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797821174380-d5qi', 'Dr. Budi Santoso ditugaskan ke PD-1050', 'Baru saja', 0, '2026-12-21 02:46:14');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797821221683-9r3n', 'Review PD-1050 diselesaikan oleh Dr. Budi Santoso (Accept)', 'Baru saja', 1, '2026-12-21 02:47:01');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797821257611-7cbq', 'Keputusan Accepted dikirim ke Rina Ahmad, rafi (PD-1050)', 'Baru saja', 1, '2026-12-21 02:47:37');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797821436069-hjo7', 'Review PD-1050 diselesaikan oleh Dr. Budi Santoso (Minor Revision)', 'Baru saja', 1, '2026-12-21 02:50:36');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797821580969-gnsd', 'Submission baru PD-1051 dari Rina Ahmad, budi', 'Baru saja', 1, '2026-12-21 02:53:00');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797821707745-xu6y', 'Dr. Budi Santoso ditugaskan ke PD-1051', 'Baru saja', 0, '2026-12-21 02:55:07');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797821738319-nez5', 'Review PD-1051 diselesaikan oleh Dr. Budi Santoso (Major Revision)', 'Baru saja', 1, '2026-12-21 02:55:38');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797822156253-sryd', 'Keputusan Revision Required dikirim ke Rina Ahmad, budi (PD-1051)', 'Baru saja', 1, '2026-12-21 03:02:36');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797822198122-424q', 'Revisi makalah PD-1051 diunggah oleh Rina Ahmad, budi', 'Baru saja', 1, '2026-12-21 03:03:18');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797822313897-bgui', 'Review PD-1051 diselesaikan oleh Dr. Budi Santoso (Major Revision)', 'Baru saja', 1, '2026-12-21 03:05:13');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797824242721-e29q', 'Reviewer Dr. Budi Santoso menyetujui revisi makalah PD-1051', 'Baru saja', 1, '2026-12-21 03:37:22');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797824332288-smtg', 'Keputusan Accepted dikirim ke Rina Ahmad, budi (PD-1051)', 'Baru saja', 1, '2026-12-21 03:38:52');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797824414375-d5j7', 'Camera Ready Paper PD-1051 diterima sistem', 'Baru saja', 1, '2026-12-21 03:40:14');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1797824448367-s2nt', '1 makalah dipublikasikan ke prosiding', 'Baru saja', 1, '2026-12-21 03:40:48');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1798375293580-kdne', 'Dr. Maya Lestari ditugaskan ke PD-1051', 'Baru saja', 0, '2026-12-27 12:41:33');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1798375615895-g8zp', 'Akun baru (reviewer) ditambahkan: Temp User Test', 'Baru saja', 1, '2026-12-27 12:46:55');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1798375615916-azae', 'Data akun Temp User Edited (reviewer) diperbarui oleh Admin', 'Baru saja', 0, '2026-12-27 12:46:55');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1798375615940-4cgh', 'Akun Temp User Edited (tempuser@test.local) dihapus oleh Admin', 'Baru saja', 0, '2026-12-27 12:46:55');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1798376896171-npg1', 'Pengingat review dikirim ke Dr. Maya Lestari (1 tugas)', 'Baru saja', 1, '2026-12-27 13:08:16');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1798378826784-k5hk', 'Rina Ahmad (ICSD 2026) hadir / check-in', 'Baru saja', 1, '2026-12-27 13:40:26');
INSERT IGNORE INTO `activities` (`id`, `text`, `time`, `is_green`, `created_at`) VALUES ('1798379151965-saaf', 'Data akun Budi santoso (reviewer) diperbarui oleh Admin', 'Baru saja', 0, '2026-12-27 13:45:51');

-- Data: app_config
INSERT IGNORE INTO `app_config` (`key`, `value`) VALUES ('auth_secret', '2648c112c3b54a58ac200025186469ae9bf4a9d88ea07f58376bea2344a5ba08');

SET FOREIGN_KEY_CHECKS = 1;
