PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  institution TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('author', 'reviewer', 'admin')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS conferences (
  id TEXT PRIMARY KEY,
  short_name TEXT NOT NULL,
  title TEXT NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL,
  dates TEXT NOT NULL,
  date_range TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  color_from TEXT NOT NULL DEFAULT '#dbeafe',
  color_to TEXT NOT NULL DEFAULT '#eff6ff',
  description TEXT NOT NULL DEFAULT '',
  submission_deadline TEXT NOT NULL,
  registration_open INTEGER NOT NULL DEFAULT 1,
  cfp_summary TEXT NOT NULL DEFAULT '',
  topics_json TEXT NOT NULL DEFAULT '[]',
  fees_json TEXT NOT NULL DEFAULT '[]',
  deadlines_json TEXT NOT NULL DEFAULT '[]',
  timeline_json TEXT NOT NULL DEFAULT '[]',
  cfp_requirements_json TEXT NOT NULL DEFAULT '[]',
  registration_terms_json TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS registrations (
  id TEXT PRIMARY KEY,
  conference_id TEXT NOT NULL,
  conference_short_name TEXT NOT NULL,
  user_email TEXT NOT NULL,
  user_name TEXT NOT NULL,
  institution TEXT NOT NULL,
  category TEXT NOT NULL,
  participation_type TEXT NOT NULL DEFAULT 'Presenter',
  phone TEXT NOT NULL DEFAULT '',
  fee_amount TEXT NOT NULL DEFAULT '',
  registered_at TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Terdaftar', 'Menunggu Verifikasi', 'Dibatalkan'))
);

CREATE TABLE IF NOT EXISTS reviewers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  institution TEXT NOT NULL,
  expertise TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Aktif', 'Nonaktif'))
);

CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  authors TEXT NOT NULL,
  author_email TEXT NOT NULL,
  affiliation TEXT NOT NULL,
  conference TEXT NOT NULL,
  category TEXT NOT NULL,
  abstract TEXT NOT NULL DEFAULT '',
  keywords TEXT NOT NULL DEFAULT '',
  manuscript_file TEXT NOT NULL DEFAULT '',
  manuscript_url TEXT NOT NULL DEFAULT '',
  revision_file TEXT,
  revision_url TEXT,
  revision_notes TEXT,
  revision_submitted_at TEXT,
  revision_deadline TEXT,
  final_file TEXT,
  final_url TEXT,
  final_submitted_at TEXT,
  final_returned_reason TEXT,
  status TEXT NOT NULL CHECK (status IN ('Submitted', 'Under Review', 'Revision Required', 'Revised', 'Accepted', 'Camera Ready', 'Published', 'Rejected')),
  submitted_at TEXT NOT NULL,
  decision_notes TEXT,
  pub_proceedings TEXT NOT NULL DEFAULT '',
  pub_volume TEXT NOT NULL DEFAULT 'Vol. 1',
  pub_isbn TEXT NOT NULL DEFAULT '978-602-456-789-0',
  pub_doi TEXT NOT NULL DEFAULT 'Segera tersedia',
  pub_pages TEXT NOT NULL DEFAULT '-'
);

CREATE TABLE IF NOT EXISTS decision_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paper_id TEXT NOT NULL,
  round INTEGER NOT NULL,
  date TEXT NOT NULL,
  status TEXT NOT NULL,
  notes TEXT,
  revision_deadline TEXT,
  FOREIGN KEY (paper_id) REFERENCES submissions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS review_assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paper_id TEXT NOT NULL,
  reviewer_id TEXT NOT NULL,
  reviewer_name TEXT NOT NULL,
  assigned_date TEXT NOT NULL,
  deadline TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Belum direview', 'Dalam proses', 'Selesai', 'Terlambat')),
  score_orig INTEGER,
  score_metod INTEGER,
  score_kej INTEGER,
  recommendation TEXT,
  comment TEXT,
  submitted_at TEXT,
  FOREIGN KEY (paper_id) REFERENCES submissions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  conference_id TEXT NOT NULL,
  conference TEXT NOT NULL,
  name TEXT NOT NULL,
  time TEXT NOT NULL,
  location TEXT NOT NULL,
  chair TEXT NOT NULL DEFAULT '',
  paper_ids_json TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  audience TEXT NOT NULL CHECK (audience IN ('author', 'reviewer', 'admin')),
  user_email TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  time TEXT NOT NULL,
  read INTEGER NOT NULL DEFAULT 0,
  action_view TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  text TEXT NOT NULL,
  time TEXT NOT NULL,
  is_green INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
