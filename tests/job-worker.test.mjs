import test from 'node:test';
import assert from 'node:assert/strict';
import worker, {
  createSessionToken,
  dedupeKey,
  normalizeUrl,
  verifySessionToken,
} from '../worker/index.js';

const PASSWORD = 'test-password-only';
const TOKEN = 'test-token-only';

class FakeStatement {
  constructor(db, sql) {
    this.db = db;
    this.sql = sql.replace(/\s+/g, ' ').trim();
    this.args = [];
  }

  bind(...args) {
    this.args = args;
    return this;
  }

  async first() {
    const { db, sql, args } = this;
    if (sql.startsWith('SELECT data_json FROM profile')) {
      return db.profile ? { data_json: JSON.stringify(db.profile) } : null;
    }
    if (sql.startsWith('SELECT COUNT(*) AS total FROM applications')) {
      const sent = ['sent', 'platform_applied', 'reply', 'interview', 'rejected', 'accepted'];
      return {
        total: db.applications.filter(
          (app) => app.sent_date_jakarta === args[0] && sent.includes(app.status),
        ).length,
      };
    }
    if (sql.startsWith('SELECT * FROM jobs WHERE dedupe_key')) {
      const [key, urlKey] = args;
      return db.jobs.find((job) => job.dedupe_key === key || (urlKey && job.dedupe_url === urlKey)) || null;
    }
    if (sql.startsWith('SELECT * FROM jobs WHERE id')) {
      return db.jobs.find((job) => job.id === args[0]) || null;
    }
    if (sql.startsWith('SELECT * FROM applications WHERE job_id')) {
      return db.applications.find(
        (app) => app.job_id === args[0] && app.channel === args[1]
          && ['draft', 'approved'].includes(app.status),
      ) || null;
    }
    if (sql.startsWith('SELECT * FROM applications WHERE id')) {
      return db.applications.find((app) => app.id === args[0]) || null;
    }
    if (sql.startsWith('SELECT a.id FROM applications')) {
      const sent = args.slice(2);
      const job = db.jobs.find((item) => item.dedupe_key === args[1]);
      if (!job) return null;
      return db.applications.find(
        (app) => app.id !== args[0] && app.job_id === job.id && sent.includes(app.status),
      ) || null;
    }
    if (sql.startsWith('SELECT * FROM import_queue WHERE id')) {
      return db.queue.find((item) => item.id === args[0]) || null;
    }
    if (sql.startsWith("SELECT * FROM import_queue WHERE kind = 'refresh'")) {
      return [...db.queue]
        .filter((item) => item.kind === 'refresh')
        .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)) || b.id - a.id)[0] || null;
    }
    return null;
  }

  async all() {
    const { db, sql, args } = this;
    if (sql.startsWith('SELECT * FROM jobs WHERE dedupe_key')) {
      const [key, urlKey] = args;
      return {
        results: db.jobs.filter(
          (job) => job.dedupe_key === key || (urlKey && job.dedupe_url === urlKey),
        ),
      };
    }
    if (sql.startsWith('SELECT * FROM jobs ORDER')) return { results: [...db.jobs] };
    if (sql.startsWith('SELECT * FROM applications ORDER')) return { results: [...db.applications] };
    if (sql.startsWith('SELECT * FROM import_queue ORDER')) return { results: [...db.queue] };
    if (sql.includes("WHERE a.status = 'approved'")) {
      return {
        results: db.applications
          .filter((app) => app.status === 'approved')
          .map((app) => {
            const job = db.jobs.find((item) => item.id === app.job_id) || {};
            return {
              ...app,
              job_title: job.title,
              job_company: job.company,
              job_location: job.location,
              job_source_url: job.source_url,
            };
          }),
      };
    }
    return { results: [] };
  }

  async run() {
    const { db, sql, args } = this;
    if (sql.startsWith('INSERT INTO profile')) {
      db.profile = JSON.parse(args[0]);
      return { meta: { last_row_id: 1 } };
    }
    if (sql.startsWith('INSERT INTO jobs')) {
      const columns = [
        'title', 'company', 'location', 'category', 'work_mode', 'job_type',
        'salary_min', 'salary_max', 'salary_text', 'source', 'source_url',
        'dedupe_url', 'dedupe_key', 'requirements', 'recruit_email',
        'apply_method', 'match_score', 'match_reasons_json', 'red_flags_json',
        'company_type', 'company_address', 'company_profile', 'company_notes',
        'company_source_url', 'company_checked_at', 'shortlisted', 'status',
        'posted_date', 'deadline_date', 'notes', 'created_at', 'updated_at',
      ];
      const row = { id: db.nextJobId++ };
      columns.forEach((column, index) => { row[column] = args[index]; });
      db.jobs.push(row);
      return { meta: { last_row_id: row.id } };
    }
    if (sql.startsWith('INSERT INTO applications')) {
      const row = {
        id: db.nextApplicationId++,
        job_id: args[0], channel: args[1], recipient: args[2], subject: args[3],
        body: args[4], attachment_name: args[5], status: 'draft',
        approved_at: null, sent_at: null, sent_date_jakarta: null, message_id: null,
        created_at: args[6], updated_at: args[7],
      };
      db.applications.push(row);
      return { meta: { last_row_id: row.id } };
    }
    if (sql.startsWith('INSERT INTO import_queue')) {
      const hasResultNote = args.length === 6;
      const row = {
        id: db.nextQueueId++, kind: args[0], url: args[1], note: args[2],
        status: 'pending',
        result_note: hasResultNote ? args[3] : null,
        created_at: hasResultNote ? args[4] : args[3],
        updated_at: hasResultNote ? args[5] : args[4],
      };
      db.queue.push(row);
      return { meta: { last_row_id: row.id } };
    }
    if (sql.startsWith("UPDATE applications SET status = 'approved'")) {
      const app = db.applications.find((item) => item.id === args[2]);
      if (app && app.status === 'draft') {
        app.status = 'approved';
        app.approved_at = args[0];
        app.updated_at = args[1];
      }
      return { meta: {} };
    }
    if (sql.startsWith('UPDATE applications SET status = ?, sent_at')) {
      const app = db.applications.find((item) => item.id === args[5]);
      if (app) {
        [app.status, app.sent_at, app.sent_date_jakarta, app.message_id, app.updated_at] = args;
      }
      return { meta: {} };
    }
    if (sql.startsWith("UPDATE jobs SET status = 'dilamar'")) {
      const job = db.jobs.find((item) => item.id === args[1]);
      if (job) job.status = 'dilamar';
      return { meta: {} };
    }
    if (sql.startsWith('UPDATE jobs SET shortlisted')) {
      const job = db.jobs.find((item) => item.id === args[2]);
      if (job) job.shortlisted = args[0];
      return { meta: {} };
    }
    return { meta: {} };
  }
}

class FakeDB {
  constructor() {
    this.profile = null;
    this.jobs = [];
    this.applications = [];
    this.queue = [];
    this.nextJobId = 1;
    this.nextApplicationId = 1;
    this.nextQueueId = 1;
  }

  prepare(sql) {
    return new FakeStatement(this, sql);
  }
}

function envWithDb() {
  return {
    JOB_PASSWORD: PASSWORD,
    JOB_SESSION_SECRET: 'test-session-secret-only',
    JOB_API_TOKEN: TOKEN,
    DB: new FakeDB(),
    ASSETS: {
      fetch: async () => new Response(
        '<!doctype html><html><head><title>CV</title></head><body>cv</body></html>',
        { headers: { 'content-type': 'text/html' } },
      ),
    },
  };
}

function request(path, init = {}) {
  return new Request(`https://example.test${path}`, init);
}

function tokenInit(body) {
  return {
    method: 'POST',
    headers: {
      authorization: `Bearer ${TOKEN}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  };
}

test('normalisasi URL dan dedupe key', () => {
  assert.equal(
    normalizeUrl('https://www.glints.com/id/jobs/abc/?utm_source=x&traceInfo=y'),
    'https://glints.com/id/jobs/abc',
  );
  assert.equal(
    dedupeKey({ company: 'PT. Contoh!', title: 'HRGA Staff', location: 'Surabaya' }),
    'pt contoh|hrga staff|surabaya',
  );
});

test('session token valid, kedaluwarsa, dan rusak ditolak', async () => {
  const env = envWithDb();
  const token = await createSessionToken(env, 1000);
  assert.equal(await verifySessionToken(env, token, 1001), true);
  assert.equal(await verifySessionToken(env, token, 1000 + 60 * 60 * 24 * 31), false);
  assert.equal(await verifySessionToken(env, `${token}x`, 1001), false);
});

test('tanpa infra: session setup_needed, login dan state 503/401 aman', async () => {
  const env = { ASSETS: envWithDb().ASSETS };
  const session = await worker.fetch(request('/api/job/session'), env);
  assert.equal(session.status, 200);
  const sessionBody = await session.json();
  assert.equal(sessionBody.setupNeeded, true);
  assert.equal(sessionBody.authenticated, false);

  const login = await worker.fetch(request('/api/job/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ password: 'apa saja' }),
  }), env);
  assert.equal(login.status, 503);

  const state = await worker.fetch(request('/api/job/state'), env);
  assert.equal(state.status, 401);
});

test('login password salah ditolak, benar memberi cookie HttpOnly', async () => {
  const env = envWithDb();
  const wrong = await worker.fetch(request('/api/job/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ password: 'salah' }),
  }), env);
  assert.equal(wrong.status, 401);

  const right = await worker.fetch(request('/api/job/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ password: PASSWORD }),
  }), env);
  assert.equal(right.status, 200);
  const cookie = right.headers.get('set-cookie') || '';
  assert.match(cookie, /job_session=/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);

  const state = await worker.fetch(request('/api/job/state', {
    headers: { cookie: cookie.split(';')[0] },
  }), env);
  assert.equal(state.status, 200);
  assert.equal((await state.json()).dailyLimit, 5);
});

test('token otomasi: salah 401, benar bisa seed + dedupe impor', async () => {
  const env = envWithDb();
  const unauthorized = await worker.fetch(request('/api/job/state', {
    headers: { authorization: 'Bearer token-salah' },
  }), env);
  assert.equal(unauthorized.status, 401);

  const job = {
    title: 'HRGA Staff',
    company: 'PT Contoh',
    location: 'Surabaya',
    salaryMin: 5000000,
    salaryMax: 6000000,
    source: 'jobstreet',
    sourceUrl: 'https://id.jobstreet.com/job/123?utm_source=test',
    companyType: 'Manufaktur',
    companyAddress: 'Surabaya',
  };
  const seed = await worker.fetch(request('/api/job/seed', tokenInit({
    profile: { fullName: 'Contoh', targetSalaryMin: 5000000 },
    jobs: [job, { ...job, sourceUrl: 'https://id.jobstreet.com/job/123' }],
  })), env);
  assert.equal(seed.status, 200);
  const seedBody = await seed.json();
  assert.equal(seedBody.jobs.inserted, 1);
  assert.equal(seedBody.jobs.duplicates, 1);
  assert.equal(seedBody.state.jobs[0].companyType, 'Manufaktur');
});

test('draft harus disetujui, mark-sent idempotent dan anti-duplikat', async () => {
  const env = envWithDb();
  await worker.fetch(request('/api/job/jobs/import', tokenInit({
    jobs: [{
      title: 'HRD Staff', company: 'PT Contoh', location: 'Sidoarjo',
      salaryMin: 5500000, source: 'glints', sourceUrl: 'https://glints.com/id/jobs/1',
      recruitEmail: 'hrd@contoh.example',
    }],
  })), env);

  const created = await worker.fetch(request('/api/job/applications', tokenInit({
    jobId: 1, channel: 'email', recipient: 'hrd@contoh.example',
    subject: 'Lamaran', body: 'Isi', attachmentName: 'CV.pdf',
  })), env);
  assert.equal(created.status, 201);

  const early = await worker.fetch(request('/api/job/applications/1/mark-sent', tokenInit({})), env);
  assert.equal(early.status, 409);

  const approved = await worker.fetch(request('/api/job/applications/1/approve', tokenInit({})), env);
  assert.equal(approved.status, 200);

  const sent = await worker.fetch(request('/api/job/applications/1/mark-sent', tokenInit({
    messageId: 'msg-1',
  })), env);
  assert.equal(sent.status, 200);
  assert.equal((await sent.json()).application.status, 'sent');

  const again = await worker.fetch(request('/api/job/applications/1/mark-sent', tokenInit({})), env);
  assert.equal(again.status, 200);
  assert.equal((await again.json()).alreadySent, true);
});

test('refresh manual: auth, secret belum ada, sukses mock GitHub, cooldown', async () => {
  const env = envWithDb();

  const unauthorized = await worker.fetch(request('/api/job/refresh', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-job-client': '1' },
    body: '{}',
  }), env);
  assert.equal(unauthorized.status, 401);

  const login = await worker.fetch(request('/api/job/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ password: PASSWORD }),
  }), env);
  assert.equal(login.status, 200);
  const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
  const sessionInit = (body = {}) => ({
    method: 'POST',
    headers: { cookie, 'content-type': 'application/json', 'x-job-client': '1' },
    body: JSON.stringify(body),
  });

  const noSecret = await worker.fetch(request('/api/job/refresh', sessionInit()), env);
  assert.equal(noSecret.status, 503);
  const noSecretBody = await noSecret.json();
  assert.equal(noSecretBody.error, 'setup_needed');
  assert.match(noSecretBody.message, /GITHUB_ACTIONS_TOKEN/);

  env.GITHUB_ACTIONS_TOKEN = 'test-github-token-only';
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    return new Response(null, { status: 204 });
  };
  try {
    const ok = await worker.fetch(request('/api/job/refresh', sessionInit()), env);
    assert.equal(ok.status, 200);
    assert.equal((await ok.json()).queued, true);
    assert.equal(calls.length, 1);
    assert.equal(
      calls[0].url,
      'https://api.github.com/repos/boboiday/Apriyadi-Dwi-Hamdani-CV/actions/workflows/job-refresh.yml/dispatches',
    );
    assert.equal(calls[0].init.method, 'POST');
    assert.equal(calls[0].init.headers.authorization, 'Bearer test-github-token-only');
    assert.equal(calls[0].init.headers.accept, 'application/vnd.github+json');
    assert.equal(calls[0].init.headers['x-github-api-version'], '2022-11-28');
    assert.deepEqual(JSON.parse(calls[0].init.body), { ref: 'main' });
    assert.equal(env.DB.queue.filter((item) => item.kind === 'refresh').length, 1);

    const cooldown = await worker.fetch(request('/api/job/refresh', sessionInit()), env);
    assert.equal(cooldown.status, 429);
    const cooldownBody = await cooldown.json();
    assert.equal(cooldownBody.error, 'refresh_cooldown');
    assert.ok(cooldownBody.retryAfterSeconds > 0);
    assert.equal(calls.length, 1);

    const forced = await worker.fetch(
      request('/api/job/refresh', sessionInit({ force: true })),
      env,
    );
    assert.equal(forced.status, 200);
    assert.equal(calls.length, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('/job shell noindex + manifest, CV publik diteruskan ke assets', async () => {
  const env = envWithDb();
  const job = await worker.fetch(request('/job/'), env);
  assert.equal(job.status, 200);
  assert.match(job.headers.get('x-robots-tag') || '', /noindex/);
  const html = await job.text();
  assert.match(html, /job-manifest\.webmanifest/);
  assert.match(html, /<title>Lowongan HRGA<\/title>/);

  const redirect = await worker.fetch(request('/job'), env);
  assert.equal(redirect.status, 302);
  assert.match(redirect.headers.get('location') || '', /\/job\/$/);

  const cv = await worker.fetch(request('/'), env);
  assert.equal(cv.status, 200);
  assert.match(await cv.text(), /<title>CV<\/title>/);
});
