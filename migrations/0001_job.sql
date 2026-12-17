-- Private Lowongan HRGA (/job) schema.
-- Apply with: wrangler d1 migrations apply apriyadi-job --remote
-- (see JOB-SETUP.md). Contains no personal data; seed via the protected API.

CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT NOT NULL,
  category TEXT,
  work_mode TEXT NOT NULL DEFAULT 'tidak_diketahui',
  job_type TEXT,
  salary_min INTEGER,
  salary_max INTEGER,
  salary_text TEXT,
  source TEXT NOT NULL DEFAULT 'manual',
  source_url TEXT,
  dedupe_url TEXT,
  dedupe_key TEXT NOT NULL,
  requirements TEXT NOT NULL DEFAULT '',
  recruit_email TEXT,
  apply_method TEXT NOT NULL DEFAULT 'platform',
  match_score INTEGER NOT NULL DEFAULT 0,
  match_reasons_json TEXT NOT NULL DEFAULT '[]',
  red_flags_json TEXT NOT NULL DEFAULT '[]',
  company_type TEXT,
  company_address TEXT,
  company_profile TEXT,
  company_notes TEXT,
  company_source_url TEXT,
  company_checked_at TEXT,
  shortlisted INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'baru',
  posted_date TEXT,
  deadline_date TEXT,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_jobs_dedupe_key ON jobs (dedupe_key);
CREATE UNIQUE INDEX IF NOT EXISTS idx_jobs_dedupe_url ON jobs (dedupe_url) WHERE dedupe_url IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs (status);
CREATE INDEX IF NOT EXISTS idx_jobs_shortlisted ON jobs (shortlisted);

CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id INTEGER NOT NULL REFERENCES jobs (id),
  channel TEXT NOT NULL DEFAULT 'platform',
  recipient TEXT,
  subject TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  attachment_name TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  approved_at TEXT,
  sent_at TEXT,
  sent_date_jakarta TEXT,
  message_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_applications_job ON applications (job_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications (status);
CREATE INDEX IF NOT EXISTS idx_applications_sent_date ON applications (sent_date_jakarta);

CREATE TABLE IF NOT EXISTS import_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL DEFAULT 'url',
  url TEXT,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  result_note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_import_queue_status ON import_queue (status);
