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
  registration_terms_json LONGTEXT NULL,
  payment_info TEXT NULL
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
  status ENUM('Menunggu Pembayaran', 'Menunggu Verifikasi', 'Terdaftar', 'Dibatalkan') NOT NULL DEFAULT 'Menunggu Pembayaran',
  checked_in TINYINT(1) NOT NULL DEFAULT 0,
  checked_in_at VARCHAR(100) NOT NULL DEFAULT '',
  attendance_proof_file VARCHAR(255) NOT NULL DEFAULT '',
  attendance_proof_url VARCHAR(500) NOT NULL DEFAULT '',
  attendance_notes TEXT NULL,
  attendance_submitted_at VARCHAR(100) NOT NULL DEFAULT '',
  UNIQUE KEY idx_registrations_seq (seq),
  KEY idx_registrations_email (user_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS transactions (
  seq BIGINT NOT NULL AUTO_INCREMENT,
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  invoice_number VARCHAR(80) NOT NULL UNIQUE,
  registration_id VARCHAR(64) NOT NULL,
  conference_id VARCHAR(64) NOT NULL,
  conference_short_name VARCHAR(100) NOT NULL,
  user_email VARCHAR(191) NOT NULL,
  user_name VARCHAR(191) NOT NULL,
  amount VARCHAR(100) NOT NULL,
  currency VARCHAR(16) NOT NULL DEFAULT 'IDR',
  payment_method VARCHAR(100) NOT NULL DEFAULT 'Transfer Bank',
  sender_name VARCHAR(191) NOT NULL DEFAULT '',
  transfer_date VARCHAR(100) NOT NULL DEFAULT '',
  notes TEXT NULL,
  proof_file VARCHAR(255) NOT NULL DEFAULT '',
  proof_url VARCHAR(500) NOT NULL DEFAULT '',
  status ENUM('Menunggu Pembayaran', 'Menunggu Verifikasi', 'Lunas', 'Ditolak') NOT NULL DEFAULT 'Menunggu Pembayaran',
  rejection_reason TEXT NULL,
  verified_by VARCHAR(191) NOT NULL DEFAULT '',
  created_at VARCHAR(100) NOT NULL,
  paid_at VARCHAR(100) NOT NULL DEFAULT '',
  verified_at VARCHAR(100) NOT NULL DEFAULT '',
  UNIQUE KEY idx_transactions_seq (seq),
  KEY idx_transactions_reg (registration_id),
  KEY idx_transactions_email (user_email),
  CONSTRAINT fk_trx_registration FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE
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

CREATE TABLE IF NOT EXISTS password_resets (
  email VARCHAR(191) NOT NULL PRIMARY KEY,
  code VARCHAR(16) NOT NULL,
  expires_at BIGINT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS uploaded_files (
  stored_name VARCHAR(255) NOT NULL PRIMARY KEY,
  original_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120) NOT NULL DEFAULT 'application/octet-stream',
  size INT NOT NULL DEFAULT 0,
  chunk_count INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS uploaded_file_chunks (
  stored_name VARCHAR(255) NOT NULL,
  chunk_index INT NOT NULL,
  chunk_data MEDIUMBLOB NOT NULL,
  PRIMARY KEY (stored_name, chunk_index),
  CONSTRAINT fk_upload_chunk_file FOREIGN KEY (stored_name) REFERENCES uploaded_files(stored_name) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
