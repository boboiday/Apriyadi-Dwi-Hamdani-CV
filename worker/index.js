// Private Lowongan HRGA API + static asset passthrough.
//
// Security model:
// - The public CV is served from Workers Static Assets exactly as before.
// - /job is a hidden PWA shell (noindex, no link from the CV).
// - /api/job/* requires either a signed HttpOnly session cookie (password
//   login, secret JOB_PASSWORD) or an automation token (secret JOB_API_TOKEN).
// - Data lives in Cloudflare D1 (binding DB). The binding is optional in code:
//   until D1 and the secrets exist, the API answers 503 setup_needed and the
//   public CV keeps working. No password, token, or personal data is in code.

const SESSION_COOKIE = 'job_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const DAILY_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const REFRESH_COOLDOWN_MS = 10 * 60 * 1000;
const GITHUB_DISPATCH_URL = 'https://api.github.com/repos/boboiday/Apriyadi-Dwi-Hamdani-CV/actions/workflows/job-refresh.yml/dispatches';
const loginAttempts = new Map();

const JOB_FIELDS = [
  'title', 'company', 'location', 'category', 'workMode', 'jobType',
  'salaryMin', 'salaryMax', 'salaryText', 'source', 'sourceUrl',
  'requirements', 'recruitEmail', 'applyMethod', 'matchScore',
  'matchReasons', 'redFlags', 'companyType', 'companyAddress',
  'companyProfile', 'companyNotes', 'companySourceUrl', 'companyCheckedAt',
  'shortlisted', 'status', 'postedDate', 'deadlineDate', 'notes',
];

const JOB_COLUMNS = {
  title: 'title', company: 'company', location: 'location', category: 'category',
  workMode: 'work_mode', jobType: 'job_type', salaryMin: 'salary_min',
  salaryMax: 'salary_max', salaryText: 'salary_text', source: 'source',
  sourceUrl: 'source_url', requirements: 'requirements',
  recruitEmail: 'recruit_email', applyMethod: 'apply_method',
  matchScore: 'match_score', matchReasons: 'match_reasons_json',
  redFlags: 'red_flags_json', companyType: 'company_type',
  companyAddress: 'company_address', companyProfile: 'company_profile',
  companyNotes: 'company_notes', companySourceUrl: 'company_source_url',
  companyCheckedAt: 'company_checked_at', shortlisted: 'shortlisted',
  status: 'status', postedDate: 'posted_date', deadlineDate: 'deadline_date',
  notes: 'notes',
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
      ...extraHeaders,
    },
  });
}

function errorJson(status, code, message) {
  return json({ ok: false, error: code, message }, status);
}

function setupState(env) {
  return {
    passwordConfigured: Boolean(env.JOB_PASSWORD),
    sessionSecretConfigured: Boolean(env.JOB_SESSION_SECRET || env.JOB_PASSWORD),
    apiTokenConfigured: Boolean(env.JOB_API_TOKEN),
    githubActionsTokenConfigured: Boolean(env.GITHUB_ACTIONS_TOKEN || env.GITHUB_ACTION_TOKEN),
    dbConfigured: Boolean(env.DB),
  };
}

function setupNeeded(env) {
  const s = setupState(env);
  return !(s.passwordConfigured && s.dbConfigured);
}

function setupResponse(env) {
  return json({
    ok: false,
    error: 'setup_needed',
    message: 'Infra /job belum siap. Buat D1, pasang binding DB, lalu set secret JOB_PASSWORD (lihat JOB-SETUP.md).',
    setup: setupState(env),
  }, 503);
}

// ---------- crypto helpers ----------

const encoder = new TextEncoder();

function base64UrlEncode(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(text) {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (text.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
}

async function sha256(text) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text)));
}

export async function timingSafeEqualText(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const [ha, hb] = await Promise.all([sha256(a), sha256(b)]);
  let diff = 0;
  for (let i = 0; i < ha.length; i += 1) diff |= ha[i] ^ hb[i];
  return diff === 0;
}

async function hmacKey(env) {
  const secret = env.JOB_SESSION_SECRET || env.JOB_PASSWORD || '';
  // Derive a purpose-bound key so the raw password is never the HMAC key.
  const derived = await sha256(`lowongan-hrga-session-v1:${secret}`);
  return crypto.subtle.importKey('raw', derived, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function createSessionToken(env, nowSeconds = Math.floor(Date.now() / 1000)) {
  const payload = { v: 1, iat: nowSeconds, exp: nowSeconds + SESSION_MAX_AGE };
  const payloadPart = base64UrlEncode(encoder.encode(JSON.stringify(payload)));
  const key = await hmacKey(env);
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(payloadPart)));
  return `${payloadPart}.${base64UrlEncode(signature)}`;
}

export async function verifySessionToken(env, token, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (!token || typeof token !== 'string') return false;
  const [payloadPart, signaturePart, ...rest] = token.split('.');
  if (!payloadPart || !signaturePart || rest.length) return false;
  try {
    const key = await hmacKey(env);
    const valid = await crypto.subtle.verify(
      'HMAC', key, base64UrlDecode(signaturePart), encoder.encode(payloadPart),
    );
    if (!valid) return false;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(payloadPart)));
    return payload.v === 1 && typeof payload.exp === 'number' && payload.exp > nowSeconds;
  } catch {
    return false;
  }
}

function readCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const [key, ...value] = part.trim().split('=');
    if (key === name) return decodeURIComponent(value.join('='));
  }
  return null;
}

function sessionCookie(token) {
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${SESSION_MAX_AGE}; HttpOnly; Secure; SameSite=Lax`;
}

function clearedCookie() {
  return `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
}

async function authKind(request, env) {
  const auth = request.headers.get('authorization') || '';
  const bearer = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
  const headerToken = request.headers.get('x-job-api-token') || bearer;
  if (env.JOB_API_TOKEN && headerToken && await timingSafeEqualText(headerToken, env.JOB_API_TOKEN)) {
    return 'token';
  }
  const cookie = readCookie(request, SESSION_COOKIE);
  if (cookie && (env.JOB_SESSION_SECRET || env.JOB_PASSWORD) && await verifySessionToken(env, cookie)) {
    return 'session';
  }
  return null;
}

// ---------- normalization / dedupe ----------

export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function normalizeUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(String(value).trim());
    url.protocol = 'https:';
    url.hostname = url.hostname.toLowerCase().replace(/^www\./, '');
    url.hash = '';
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|traceinfo|ref|referrer|source|fbclid|gclid)/i.test(key)) url.searchParams.delete(key);
    }
    url.pathname = url.pathname.replace(/\/+$/, '') || '/';
    const query = url.searchParams.toString();
    return `${url.origin}${url.pathname}${query ? `?${query}` : ''}`.toLowerCase();
  } catch {
    return null;
  }
}

export function normalizeLocation(value) {
  const text = normalizeText(value);
  // Boards format the same city differently ("Surabaya" vs
  // "Surabaya, East Java, Indonesia"); dedupe on the city alone.
  if (/\bsurabaya\b/.test(text)) return 'surabaya';
  if (/\bsidoarjo\b/.test(text)) return 'sidoarjo';
  return text
    .replace(/\b(kota|kabupaten|east java|jawa timur|indonesia)\b/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function dedupeKey(job) {
  return [normalizeText(job.company), normalizeText(job.title), normalizeLocation(job.location)].join('|');
}

function cleanString(value, max = 2000) {
  if (value === null || value === undefined) return null;
  const text = String(value).trim().slice(0, max);
  return text || null;
}

function cleanInt(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? Math.round(num) : null;
}

function cleanStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => cleanString(item, 300)).filter(Boolean).slice(0, 20);
}

function sanitizeJob(input = {}) {
  const job = {
    title: cleanString(input.title, 200),
    company: cleanString(input.company, 200),
    location: cleanString(input.location, 200),
    category: cleanString(input.category, 80),
    workMode: ['onsite', 'hybrid', 'remote', 'tidak_diketahui'].includes(input.workMode)
      ? input.workMode : 'tidak_diketahui',
    jobType: cleanString(input.jobType, 80),
    salaryMin: cleanInt(input.salaryMin),
    salaryMax: cleanInt(input.salaryMax),
    salaryText: cleanString(input.salaryText, 120),
    source: cleanString(input.source, 60) || 'manual',
    sourceUrl: cleanString(input.sourceUrl, 1000),
    requirements: cleanString(input.requirements, 8000) || '',
    recruitEmail: cleanString(input.recruitEmail, 200),
    applyMethod: input.applyMethod === 'email' || input.recruitEmail ? 'email' : 'platform',
    matchScore: cleanInt(input.matchScore),
    matchReasons: cleanStringArray(input.matchReasons),
    redFlags: cleanStringArray(input.redFlags),
    companyType: cleanString(input.companyType, 300),
    companyAddress: cleanString(input.companyAddress, 1000),
    companyProfile: cleanString(input.companyProfile, 2000),
    companyNotes: cleanString(input.companyNotes, 2000),
    companySourceUrl: cleanString(input.companySourceUrl, 1000),
    companyCheckedAt: cleanString(input.companyCheckedAt, 40),
    shortlisted: Boolean(input.shortlisted),
    status: cleanString(input.status, 40) || 'baru',
    postedDate: cleanString(input.postedDate, 40),
    deadlineDate: cleanString(input.deadlineDate, 40),
    notes: cleanString(input.notes, 2000) || '',
  };
  if (job.matchScore === null) job.matchScore = computeMatchScore(job);
  job.matchScore = Math.max(0, Math.min(100, job.matchScore));
  return job;
}

function computeMatchScore(job) {
  let score = 35;
  const text = normalizeText(`${job.title} ${job.category || ''}`);
  if (/hrga|hrd|human resource|general affair|recruitment|hr admin/.test(text)) score += 25;
  if (/surabaya|sidoarjo|remote|hybrid/.test(normalizeText(job.location))) score += 20;
  if ((job.salaryMin || 0) >= 5000000) score += 10;
  else if ((job.salaryMax || 0) >= 5000000) score += 5;
  if (/bpjs|payroll/.test(normalizeText(job.requirements))) score -= 8;
  return Math.max(0, Math.min(100, score));
}

function jobRowToApi(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    company: row.company,
    location: row.location,
    category: row.category,
    workMode: row.work_mode,
    jobType: row.job_type,
    salaryMin: row.salary_min,
    salaryMax: row.salary_max,
    salaryText: row.salary_text,
    source: row.source,
    sourceUrl: row.source_url,
    requirements: row.requirements || '',
    recruitEmail: row.recruit_email,
    applyMethod: row.apply_method,
    matchScore: row.match_score,
    matchReasons: safeJsonArray(row.match_reasons_json),
    redFlags: safeJsonArray(row.red_flags_json),
    companyType: row.company_type,
    companyAddress: row.company_address,
    companyProfile: row.company_profile,
    companyNotes: row.company_notes,
    companySourceUrl: row.company_source_url,
    companyCheckedAt: row.company_checked_at,
    shortlisted: Boolean(row.shortlisted),
    status: row.status,
    postedDate: row.posted_date,
    deadlineDate: row.deadline_date,
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function safeJsonArray(text) {
  try {
    const parsed = JSON.parse(text || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function applicationRowToApi(row) {
  return {
    id: row.id,
    jobId: row.job_id,
    channel: row.channel,
    recipient: row.recipient,
    subject: row.subject,
    body: row.body,
    attachmentName: row.attachment_name,
    status: row.status,
    approvedAt: row.approved_at,
    sentAt: row.sent_at,
    sentDateJakarta: row.sent_date_jakarta,
    messageId: row.message_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function queueRowToApi(row) {
  return {
    id: row.id,
    kind: row.kind,
    url: row.url,
    note: row.note,
    status: row.status,
    resultNote: row.result_note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function jakartaDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(date);
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

// ---------- D1 operations ----------

async function getProfile(env) {
  const row = await env.DB.prepare('SELECT data_json FROM profile WHERE id = 1').first();
  if (!row) return null;
  try { return JSON.parse(row.data_json); } catch { return null; }
}

async function saveProfile(env, profile) {
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO profile (id, data_json, updated_at) VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`,
  ).bind(JSON.stringify(profile), now).run();
  return profile;
}

async function findDuplicateJob(env, job, excludeId = null) {
  const urlKey = normalizeUrl(job.sourceUrl);
  const key = dedupeKey(job);
  const rows = await env.DB.prepare(
    'SELECT * FROM jobs WHERE dedupe_key = ? OR (? IS NOT NULL AND dedupe_url = ?)',
  ).bind(key, urlKey, urlKey).all();
  const direct = (rows.results || []).find((row) => row.id !== excludeId);
  if (direct) return direct;
  // Rows seeded before location normalization carry old dedupe keys;
  // compare recomputed keys so board-specific location formats still dedupe.
  const candidates = await env.DB.prepare(
    'SELECT * FROM jobs WHERE lower(company) = lower(?)',
  ).bind(job.company).all();
  return (candidates.results || []).find(
    (row) => row.id !== excludeId && dedupeKey(row) === key,
  ) || null;
}

function jobBindValues(job) {
  return [
    job.title, job.company, job.location, job.category, job.workMode, job.jobType,
    job.salaryMin, job.salaryMax, job.salaryText, job.source, job.sourceUrl,
    normalizeUrl(job.sourceUrl), dedupeKey(job), job.requirements, job.recruitEmail,
    job.applyMethod, job.matchScore, JSON.stringify(job.matchReasons),
    JSON.stringify(job.redFlags), job.companyType, job.companyAddress,
    job.companyProfile, job.companyNotes, job.companySourceUrl, job.companyCheckedAt,
    job.shortlisted ? 1 : 0, job.status, job.postedDate, job.deadlineDate, job.notes,
  ];
}

async function insertJob(env, job) {
  const now = new Date().toISOString();
  const result = await env.DB.prepare(
    `INSERT INTO jobs (
      title, company, location, category, work_mode, job_type, salary_min, salary_max,
      salary_text, source, source_url, dedupe_url, dedupe_key, requirements,
      recruit_email, apply_method, match_score, match_reasons_json, red_flags_json,
      company_type, company_address, company_profile, company_notes,
      company_source_url, company_checked_at, shortlisted, status, posted_date,
      deadline_date, notes, created_at, updated_at
    ) VALUES (${Array(32).fill('?').join(', ')})`,
  ).bind(...jobBindValues(job), now, now).run();
  const row = await env.DB.prepare('SELECT * FROM jobs WHERE id = ?')
    .bind(result.meta.last_row_id).first();
  return jobRowToApi(row);
}

async function importJobs(env, inputs) {
  const report = { inserted: 0, duplicates: 0, invalid: 0, jobs: [] };
  for (const input of inputs.slice(0, 200)) {
    const job = sanitizeJob(input);
    if (!job.title || !job.company || !job.location) {
      report.invalid += 1;
      continue;
    }
    const duplicate = await findDuplicateJob(env, job);
    if (duplicate) {
      report.duplicates += 1;
      continue;
    }
    try {
      const inserted = await insertJob(env, job);
      report.inserted += 1;
      report.jobs.push(inserted);
    } catch {
      // Unique-index race: treat as duplicate, never fail the whole import.
      report.duplicates += 1;
    }
  }
  return report;
}

async function getState(env) {
  const [profile, jobs, applications, queue, sent] = await Promise.all([
    getProfile(env),
    env.DB.prepare('SELECT * FROM jobs ORDER BY match_score DESC, id DESC').all(),
    env.DB.prepare('SELECT * FROM applications ORDER BY id DESC').all(),
    env.DB.prepare('SELECT * FROM import_queue ORDER BY id DESC').all(),
    env.DB.prepare(
      "SELECT COUNT(*) AS total FROM applications WHERE sent_date_jakarta = ? AND status IN ('sent', 'platform_applied', 'reply', 'interview', 'rejected', 'accepted')",
    ).bind(jakartaDate()).first(),
  ]);
  return {
    profile,
    jobs: (jobs.results || []).map(jobRowToApi),
    applications: (applications.results || []).map(applicationRowToApi),
    queue: (queue.results || []).map(queueRowToApi),
    sentToday: sent?.total || 0,
    dailyLimit: DAILY_LIMIT,
  };
}

async function markApplicationSent(env, application, channel, messageId) {
  const sentStatuses = ['sent', 'platform_applied', 'reply', 'interview', 'rejected', 'accepted'];
  if (sentStatuses.includes(application.status)) {
    return { ok: true, application: applicationRowToApi(application), alreadySent: true };
  }
  if (application.status !== 'approved') {
    return { ok: false, status: 409, code: 'not_approved', message: 'Draft harus disetujui dulu sebelum ditandai terkirim.' };
  }
  const job = await env.DB.prepare('SELECT * FROM jobs WHERE id = ?').bind(application.job_id).first();
  if (!job) return { ok: false, status: 404, code: 'job_not_found', message: 'Lowongan tidak ditemukan.' };

  const duplicate = await env.DB.prepare(
    `SELECT a.id FROM applications a JOIN jobs j ON j.id = a.job_id
     WHERE a.id != ? AND j.dedupe_key = ? AND a.status IN (${sentStatuses.map(() => '?').join(', ')})`,
  ).bind(application.id, job.dedupe_key, ...sentStatuses).first();
  if (duplicate) {
    return { ok: false, status: 409, code: 'duplicate_application', message: 'Perusahaan + posisi + lokasi ini sudah pernah dilamar.' };
  }

  const today = jakartaDate();
  const sent = await env.DB.prepare(
    `SELECT COUNT(*) AS total FROM applications
     WHERE sent_date_jakarta = ? AND status IN (${sentStatuses.map(() => '?').join(', ')})`,
  ).bind(today, ...sentStatuses).first();
  if ((sent?.total || 0) >= DAILY_LIMIT) {
    return { ok: false, status: 429, code: 'daily_limit', message: `Batas ${DAILY_LIMIT} lamaran/hari sudah tercapai.` };
  }

  const now = new Date().toISOString();
  const nextStatus = channel === 'platform' ? 'platform_applied' : 'sent';
  await env.DB.prepare(
    `UPDATE applications
     SET status = ?, sent_at = ?, sent_date_jakarta = ?, message_id = ?, updated_at = ?
     WHERE id = ?`,
  ).bind(nextStatus, now, today, cleanString(messageId, 300), now, application.id).run();
  await env.DB.prepare("UPDATE jobs SET status = 'dilamar', updated_at = ? WHERE id = ?")
    .bind(now, job.id).run();
  const updated = await env.DB.prepare('SELECT * FROM applications WHERE id = ?')
    .bind(application.id).first();
  return { ok: true, application: applicationRowToApi(updated) };
}

async function handleRefresh(env, kind, body) {
  const githubToken = env.GITHUB_ACTIONS_TOKEN || env.GITHUB_ACTION_TOKEN;
  if (!githubToken) {
    return json({
      ok: false,
      error: 'setup_needed',
      message: 'Tombol Refresh belum aktif: secret GITHUB_ACTIONS_TOKEN belum dipasang di Cloudflare Worker. Ikuti langkah di JOB-SETUP.md.',
      setup: setupState(env),
    }, 503);
  }

  const last = await env.DB.prepare(
    "SELECT * FROM import_queue WHERE kind = 'refresh' ORDER BY created_at DESC, id DESC LIMIT 1",
  ).first();
  const lastAt = last?.created_at ? Date.parse(last.created_at) : NaN;
  const elapsed = Date.now() - lastAt;
  const force = (kind === 'session' && body?.force === true) || kind === 'scheduled';
  if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < REFRESH_COOLDOWN_MS && !force) {
    const retryAfterSeconds = Math.ceil((REFRESH_COOLDOWN_MS - elapsed) / 1000);
    const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
    return json({
      ok: false,
      error: 'refresh_cooldown',
      message: `Refresh baru saja jalan. Coba lagi dalam ${minutes} menit.`,
      retryAfterSeconds,
    }, 429, { 'retry-after': String(retryAfterSeconds) });
  }

  let githubResponse;
  try {
    githubResponse = await fetch(GITHUB_DISPATCH_URL, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${githubToken}`,
        accept: 'application/vnd.github+json',
        'x-github-api-version': '2022-11-28',
        'user-agent': 'lowongan-hrga-job-refresh',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ ref: 'main' }),
    });
  } catch {
    return errorJson(502, 'github_unreachable', 'Gagal menghubungi GitHub untuk menjalankan refresh. Coba lagi nanti.');
  }

  if (githubResponse.status !== 204) {
    let detail = '';
    try {
      const data = await githubResponse.json();
      detail = cleanString(data?.message, 200) || '';
    } catch {
      detail = '';
    }
    return json({
      ok: false,
      error: 'github_dispatch_failed',
      message: detail
        ? `GitHub menolak refresh (${githubResponse.status}): ${detail}`
        : `GitHub menolak refresh (${githubResponse.status}). Cek token dan permission Actions di JOB-SETUP.md.`,
      githubStatus: githubResponse.status,
    }, 502);
  }

  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO import_queue (kind, url, note, status, result_note, created_at, updated_at)
     VALUES (?, ?, ?, 'pending', ?, ?, ?)`,
  ).bind(
    'refresh',
    'https://github.com/boboiday/Apriyadi-Dwi-Hamdani-CV/actions/workflows/job-refresh.yml',
    `Refresh manual dipicu dari /job (${kind === 'session' ? 'login' : 'token otomasi'}).`,
    'Workflow Refresh lowongan HRGA terpicu.',
    now,
    now,
  ).run();

  return json({ ok: true, queued: true, triggeredAt: now });
}

// ---------- API router ----------

async function handleApi(request, env, url) {
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  if (path === '/api/job/session' && method === 'GET') {
    const kind = await authKind(request, env);
    return json({
      ok: true,
      authenticated: Boolean(kind),
      authKind: kind,
      setup: setupState(env),
      setupNeeded: setupNeeded(env),
    });
  }

  if (path === '/api/job/login' && method === 'POST') {
    if (!env.JOB_PASSWORD) return setupResponse(env);
    const ip = request.headers.get('cf-connecting-ip') || 'local';
    const now = Date.now();
    const attempts = (loginAttempts.get(ip) || []).filter((t) => now - t < LOGIN_WINDOW_MS);
    if (attempts.length >= LOGIN_MAX_ATTEMPTS) {
      return errorJson(429, 'too_many_attempts', 'Terlalu banyak percobaan login. Coba lagi nanti.');
    }
    const body = await readJson(request);
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!await timingSafeEqualText(password, env.JOB_PASSWORD)) {
      attempts.push(now);
      loginAttempts.set(ip, attempts);
      return errorJson(401, 'invalid_password', 'Password salah.');
    }
    loginAttempts.delete(ip);
    const token = await createSessionToken(env);
    return json(
      { ok: true, authenticated: true, setup: setupState(env), setupNeeded: setupNeeded(env) },
      200,
      { 'set-cookie': sessionCookie(token) },
    );
  }

  if (path === '/api/job/logout' && method === 'POST') {
    return json({ ok: true }, 200, { 'set-cookie': clearedCookie() });
  }

  const kind = await authKind(request, env);
  if (!kind) return errorJson(401, 'unauthorized', 'Login dulu untuk membuka /job.');
  if (kind === 'session' && method !== 'GET' && request.headers.get('x-job-client') !== '1') {
    return errorJson(403, 'csrf_check_failed', 'Request ditolak oleh pemeriksaan CSRF.');
  }
  if (!env.DB) return setupResponse(env);

  try {
    if (path === '/api/job/state' && method === 'GET') {
      return json({ ok: true, ...(await getState(env)) });
    }

    if (path === '/api/job/refresh' && method === 'POST') {
      return handleRefresh(env, kind, await readJson(request) || {});
    }

    if (path === '/api/job/profile' && method === 'PUT') {
      const body = await readJson(request);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return errorJson(400, 'invalid_profile', 'Profil tidak valid.');
      }
      const profile = { ...body, targetSalaryMin: cleanInt(body.targetSalaryMin) ?? 5000000 };
      return json({ ok: true, profile: await saveProfile(env, profile) });
    }

    if (path === '/api/job/seed' && method === 'POST') {
      const body = await readJson(request);
      if (!body || typeof body !== 'object') return errorJson(400, 'invalid_seed', 'Data seed tidak valid.');
      let profile = null;
      if (body.profile && typeof body.profile === 'object') {
        profile = await saveProfile(env, body.profile);
      }
      const jobs = Array.isArray(body.jobs) ? await importJobs(env, body.jobs) : null;
      return json({ ok: true, profile, jobs, state: await getState(env) });
    }

    if (path === '/api/job/jobs' && method === 'POST') {
      const job = sanitizeJob(await readJson(request) || {});
      if (!job.title || !job.company || !job.location) {
        return errorJson(400, 'invalid_job', 'Judul, perusahaan, dan lokasi wajib diisi.');
      }
      const duplicate = await findDuplicateJob(env, job);
      if (duplicate) {
        return json({ ok: false, error: 'duplicate_job', message: 'Lowongan duplikat.', job: jobRowToApi(duplicate) }, 409);
      }
      return json({ ok: true, job: await insertJob(env, job) }, 201);
    }

    if (path === '/api/job/jobs/import' && method === 'POST') {
      const body = await readJson(request);
      const inputs = Array.isArray(body) ? body : body?.jobs;
      if (!Array.isArray(inputs)) return errorJson(400, 'invalid_import', 'Format impor harus array lowongan.');
      return json({ ok: true, ...(await importJobs(env, inputs)) });
    }

    const jobMatch = path.match(/^\/api\/job\/jobs\/(\d+)(?:\/(shortlist|status))?$/);
    if (jobMatch) {
      const id = Number(jobMatch[1]);
      const action = jobMatch[2];
      const existing = await env.DB.prepare('SELECT * FROM jobs WHERE id = ?').bind(id).first();
      if (!existing) return errorJson(404, 'job_not_found', 'Lowongan tidak ditemukan.');

      if (!action && method === 'PUT') {
        const input = await readJson(request) || {};
        const merged = sanitizeJob({ ...jobRowToApi(existing), ...input });
        if (!merged.title || !merged.company || !merged.location) {
          return errorJson(400, 'invalid_job', 'Judul, perusahaan, dan lokasi wajib diisi.');
        }
        const duplicate = await findDuplicateJob(env, merged, id);
        if (duplicate) {
          return json({ ok: false, error: 'duplicate_job', message: 'Lowongan duplikat.', job: jobRowToApi(duplicate) }, 409);
        }
        const assignments = JOB_FIELDS.map((field) => `${JOB_COLUMNS[field]} = ?`).join(', ');
        const values = JOB_FIELDS.map((field) => {
          if (field === 'matchReasons' || field === 'redFlags') return JSON.stringify(merged[field]);
          if (field === 'shortlisted') return merged.shortlisted ? 1 : 0;
          return merged[field];
        });
        await env.DB.prepare(
          `UPDATE jobs SET ${assignments}, dedupe_url = ?, dedupe_key = ?, updated_at = ? WHERE id = ?`,
        ).bind(...values, normalizeUrl(merged.sourceUrl), dedupeKey(merged), new Date().toISOString(), id).run();
        const updated = await env.DB.prepare('SELECT * FROM jobs WHERE id = ?').bind(id).first();
        return json({ ok: true, job: jobRowToApi(updated) });
      }

      if (!action && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM applications WHERE job_id = ?').bind(id).run();
        await env.DB.prepare('DELETE FROM jobs WHERE id = ?').bind(id).run();
        return json({ ok: true });
      }

      if (action === 'shortlist' && method === 'POST') {
        const body = await readJson(request);
        const shortlisted = body?.shortlisted === undefined ? !existing.shortlisted : Boolean(body.shortlisted);
        await env.DB.prepare('UPDATE jobs SET shortlisted = ?, updated_at = ? WHERE id = ?')
          .bind(shortlisted ? 1 : 0, new Date().toISOString(), id).run();
        const updated = await env.DB.prepare('SELECT * FROM jobs WHERE id = ?').bind(id).first();
        return json({ ok: true, job: jobRowToApi(updated) });
      }

      if (action === 'status' && method === 'POST') {
        const body = await readJson(request);
        const status = cleanString(body?.status, 40);
        if (!status) return errorJson(400, 'invalid_status', 'Status wajib diisi.');
        await env.DB.prepare('UPDATE jobs SET status = ?, updated_at = ? WHERE id = ?')
          .bind(status, new Date().toISOString(), id).run();
        const updated = await env.DB.prepare('SELECT * FROM jobs WHERE id = ?').bind(id).first();
        return json({ ok: true, job: jobRowToApi(updated) });
      }
    }

    if (path === '/api/job/applications' && method === 'POST') {
      const body = await readJson(request) || {};
      const jobId = cleanInt(body.jobId);
      const job = jobId
        ? await env.DB.prepare('SELECT * FROM jobs WHERE id = ?').bind(jobId).first()
        : null;
      if (!job) return errorJson(404, 'job_not_found', 'Lowongan tidak ditemukan.');
      const channel = body.channel === 'email' || job.recruit_email ? 'email' : 'platform';
      const existing = await env.DB.prepare(
        "SELECT * FROM applications WHERE job_id = ? AND channel = ? AND status IN ('draft', 'approved') ORDER BY id DESC",
      ).bind(jobId, channel).first();
      if (existing) return json({ ok: true, application: applicationRowToApi(existing), reused: true });
      const now = new Date().toISOString();
      const result = await env.DB.prepare(
        `INSERT INTO applications (
          job_id, channel, recipient, subject, body, attachment_name, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'draft', ?, ?)`,
      ).bind(
        jobId, channel, cleanString(body.recipient, 300) || job.recruit_email,
        cleanString(body.subject, 300) || '', cleanString(body.body, 20000) || '',
        cleanString(body.attachmentName, 300), now, now,
      ).run();
      const row = await env.DB.prepare('SELECT * FROM applications WHERE id = ?')
        .bind(result.meta.last_row_id).first();
      return json({ ok: true, application: applicationRowToApi(row) }, 201);
    }

    if (path === '/api/job/applications/approved' && method === 'GET') {
      const rows = await env.DB.prepare(
        `SELECT a.*, j.title AS job_title, j.company AS job_company, j.location AS job_location,
                j.source_url AS job_source_url
         FROM applications a JOIN jobs j ON j.id = a.job_id
         WHERE a.status = 'approved' ORDER BY a.id ASC`,
      ).all();
      return json({
        ok: true,
        applications: (rows.results || []).map((row) => ({
          ...applicationRowToApi(row),
          jobTitle: row.job_title,
          jobCompany: row.job_company,
          jobLocation: row.job_location,
          jobSourceUrl: row.job_source_url,
        })),
      });
    }

    const appMatch = path.match(/^\/api\/job\/applications\/(\d+)(?:\/(approve|mark-sent|mark-platform-applied|status))?$/);
    if (appMatch) {
      const id = Number(appMatch[1]);
      const action = appMatch[2];
      const existing = await env.DB.prepare('SELECT * FROM applications WHERE id = ?').bind(id).first();
      if (!existing) return errorJson(404, 'application_not_found', 'Draft lamaran tidak ditemukan.');
      const now = new Date().toISOString();

      if (!action && method === 'PUT') {
        if (['sent', 'platform_applied'].includes(existing.status)) {
          return errorJson(409, 'already_sent', 'Lamaran terkirim tidak bisa diedit.');
        }
        const body = await readJson(request) || {};
        await env.DB.prepare(
          `UPDATE applications
           SET recipient = ?, subject = ?, body = ?, attachment_name = ?,
               status = CASE WHEN status = 'approved' THEN 'draft' ELSE status END,
               approved_at = CASE WHEN status = 'approved' THEN NULL ELSE approved_at END,
               updated_at = ?
           WHERE id = ?`,
        ).bind(
          cleanString(body.recipient, 300), cleanString(body.subject, 300) || '',
          cleanString(body.body, 20000) || '', cleanString(body.attachmentName, 300),
          now, id,
        ).run();
        const updated = await env.DB.prepare('SELECT * FROM applications WHERE id = ?').bind(id).first();
        return json({ ok: true, application: applicationRowToApi(updated) });
      }

      if (!action && method === 'DELETE') {
        if (['sent', 'platform_applied'].includes(existing.status)) {
          return errorJson(409, 'already_sent', 'Lamaran terkirim tidak bisa dihapus.');
        }
        await env.DB.prepare('DELETE FROM applications WHERE id = ?').bind(id).run();
        return json({ ok: true });
      }

      if (action === 'approve' && method === 'POST') {
        if (existing.channel === 'email' && !existing.recipient) {
          return errorJson(400, 'recipient_required', 'Draft email wajib punya alamat penerima resmi.');
        }
        await env.DB.prepare(
          "UPDATE applications SET status = 'approved', approved_at = ?, updated_at = ? WHERE id = ? AND status = 'draft'",
        ).bind(now, now, id).run();
        const updated = await env.DB.prepare('SELECT * FROM applications WHERE id = ?').bind(id).first();
        return json({ ok: true, application: applicationRowToApi(updated) });
      }

      if ((action === 'mark-sent' || action === 'mark-platform-applied') && method === 'POST') {
        const body = await readJson(request) || {};
        const result = await markApplicationSent(
          env, existing, action === 'mark-platform-applied' ? 'platform' : 'email', body.messageId,
        );
        if (!result.ok) return errorJson(result.status, result.code, result.message);
        return json({ ok: true, application: result.application, alreadySent: Boolean(result.alreadySent) });
      }

      if (action === 'status' && method === 'POST') {
        const body = await readJson(request);
        const allowed = ['reply', 'interview', 'rejected', 'accepted'];
        if (!allowed.includes(body?.status)) return errorJson(400, 'invalid_status', 'Status pipeline tidak valid.');
        await env.DB.prepare('UPDATE applications SET status = ?, updated_at = ? WHERE id = ?')
          .bind(body.status, now, id).run();
        const updated = await env.DB.prepare('SELECT * FROM applications WHERE id = ?').bind(id).first();
        return json({ ok: true, application: applicationRowToApi(updated) });
      }
    }

    if (path === '/api/job/queue' && method === 'POST') {
      const body = await readJson(request) || {};
      const now = new Date().toISOString();
      const result = await env.DB.prepare(
        `INSERT INTO import_queue (kind, url, note, status, result_note, created_at, updated_at)
         VALUES (?, ?, ?, 'pending', NULL, ?, ?)`,
      ).bind(
        cleanString(body.kind, 60) || 'url', cleanString(body.url, 1000),
        cleanString(body.note, 2000), now, now,
      ).run();
      const row = await env.DB.prepare('SELECT * FROM import_queue WHERE id = ?')
        .bind(result.meta.last_row_id).first();
      return json({ ok: true, item: queueRowToApi(row) }, 201);
    }

    const queueMatch = path.match(/^\/api\/job\/queue\/(\d+)$/);
    if (queueMatch) {
      const id = Number(queueMatch[1]);
      if (method === 'PUT') {
        const body = await readJson(request) || {};
        await env.DB.prepare(
          'UPDATE import_queue SET status = ?, result_note = ?, updated_at = ? WHERE id = ?',
        ).bind(
          cleanString(body.status, 40) || 'pending', cleanString(body.resultNote, 2000),
          new Date().toISOString(), id,
        ).run();
        const row = await env.DB.prepare('SELECT * FROM import_queue WHERE id = ?').bind(id).first();
        if (!row) return errorJson(404, 'queue_not_found', 'Item antrean tidak ditemukan.');
        return json({ ok: true, item: queueRowToApi(row) });
      }
      if (method === 'DELETE') {
        await env.DB.prepare('DELETE FROM import_queue WHERE id = ?').bind(id).run();
        return json({ ok: true });
      }
    }

    return errorJson(404, 'not_found', 'Endpoint tidak ditemukan.');
  } catch (err) {
    console.error('job api error', err);
    return errorJson(500, 'server_error', 'Terjadi kesalahan server. Cek log Worker dan skema D1.');
  }
}

async function serveJobShell(request, env, url) {
  if (url.pathname === '/job') {
    return Response.redirect(new URL('/job/', url), 302);
  }
  if (!env.ASSETS) return new Response('Assets binding belum tersedia.', { status: 503 });
  // Fetch '/' rather than '/index.html': Workers Assets html_handling
  // redirects /index.html to /, which would bounce /job to the CV homepage.
  const assetUrl = new URL('/', url);
  const assetResponse = await env.ASSETS.fetch(new Request(assetUrl, { headers: { accept: 'text/html' } }));
  if (!assetResponse.ok) return assetResponse;
  let html = await assetResponse.text();
  html = html
    .replace(/<title>.*?<\/title>/i, '<title>Lowongan HRGA</title>')
    .replace(
      '</head>',
      [
        '<meta name="robots" content="noindex, nofollow, noarchive" />',
        '<meta name="theme-color" content="#0f2a43" />',
        '<meta name="mobile-web-app-capable" content="yes" />',
        '<meta name="apple-mobile-web-app-capable" content="yes" />',
        '<meta name="apple-mobile-web-app-title" content="Lowongan HRGA" />',
        '<link rel="manifest" href="/job-manifest.webmanifest" />',
        '<link rel="apple-touch-icon" href="/icons/job-192.png" />',
        '</head>',
      ].join('\n'),
    );
  return new Response(html, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-cache',
      'x-robots-tag': 'noindex, nofollow, noarchive',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
    },
  });
}

export default {
  // Cloudflare Cron Trigger 00:02 UTC = 07:02 WIB: GitHub's own schedule
  // ran ~4.5 hours late three days in a row, so the Worker dispatches the
  // workflow itself with the same token as the Refresh button.
  async scheduled(event, env, ctx) {
    ctx.waitUntil(handleRefresh(env, 'scheduled', { force: true }));
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/job/') || url.pathname === '/api/job') {
      return handleApi(request, env, url);
    }
    if (url.pathname === '/job' || url.pathname.startsWith('/job/')) {
      return serveJobShell(request, env, url);
    }
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response('Not found', { status: 404 });
  },
};
