import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark, Briefcase, Building2, Check, ChevronDown, Download, ExternalLink,
  FileText, Import, LayoutDashboard, Loader2, Lock, LogOut, MapPin, Plus,
  RefreshCw, Search, Send, Sparkles, Trash2, UserRound, Wallet,
} from 'lucide-react';

type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  category?: string | null;
  workMode?: string;
  jobType?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryText?: string | null;
  source?: string;
  sourceUrl?: string | null;
  requirements?: string;
  recruitEmail?: string | null;
  applyMethod?: string;
  matchScore?: number;
  matchReasons?: string[];
  redFlags?: string[];
  companyType?: string | null;
  companyAddress?: string | null;
  companyProfile?: string | null;
  companyNotes?: string | null;
  companySourceUrl?: string | null;
  companyCheckedAt?: string | null;
  shortlisted?: boolean;
  status?: string;
  postedDate?: string | null;
  deadlineDate?: string | null;
  notes?: string;
};

type Application = {
  id: number;
  jobId: number;
  channel: string;
  recipient?: string | null;
  subject: string;
  body: string;
  attachmentName?: string | null;
  status: string;
  sentAt?: string | null;
  messageId?: string | null;
};

type QueueItem = {
  id: number;
  kind: string;
  url?: string | null;
  note?: string | null;
  status: string;
  resultNote?: string | null;
};

type Profile = Record<string, unknown> & {
  fullName?: string;
  headline?: string;
  currentRole?: string;
  experienceSummary?: string;
  skills?: string;
  education?: string;
  certifications?: string;
  profileUrl?: string;
  linkedinUrl?: string;
  email?: string;
  phone?: string;
  targetLocations?: string;
  targetRoles?: string;
  targetSalaryMin?: number;
  attachmentName?: string;
  qualityNotes?: string;
};

type State = {
  profile: Profile | null;
  jobs: Job[];
  applications: Application[];
  queue: QueueItem[];
  sentToday: number;
  dailyLimit: number;
};

type Setup = {
  passwordConfigured: boolean;
  sessionSecretConfigured: boolean;
  apiTokenConfigured: boolean;
  githubActionsTokenConfigured?: boolean;
  dbConfigured: boolean;
};

const TARGET_SALARY = 5000000;
const SOURCES = [
  { name: 'JobStreet', url: 'https://id.jobstreet.com' },
  { name: 'Glints', url: 'https://glints.com/id' },
  { name: 'Pintarnya', url: 'https://pintarnya.com' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/jobs' },
  { name: 'Kitalulus', url: 'https://www.kitalulus.com' },
  { name: 'Jora', url: 'https://jorajobs.com' },
];

async function api<T = Record<string, unknown>>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: 'same-origin',
    headers: {
      'content-type': 'application/json',
      'x-job-client': '1',
      ...(init.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = (data as { message?: string }).message || `Request gagal (${response.status}).`;
    throw new Error(message);
  }
  return data as T;
}

function rupiah(value?: number | null) {
  if (!value) return null;
  return `Rp${value.toLocaleString('id-ID')}`;
}

function salaryLabel(job: Job) {
  if (job.salaryText) return job.salaryText;
  const min = rupiah(job.salaryMin);
  const max = rupiah(job.salaryMax);
  if (min && max && min !== max) return `${min} – ${max}`;
  return min || max || 'Gaji belum tercantum';
}

function salaryState(job: Job, target: number): 'ok' | 'nego' | 'unknown' | 'below' {
  if (job.salaryMin == null && job.salaryMax == null) return 'unknown';
  if ((job.salaryMin || 0) >= target) return 'ok';
  if ((job.salaryMax || 0) >= target) return 'nego';
  return 'below';
}

function draftBody(profile: Profile | null, job: Job) {
  const name = profile?.fullName || '';
  const summary = profile?.experienceSummary || '';
  const skills = profile?.skills || '';
  return [
    'Yth. Tim Rekrutmen',
    `${job.company}`,
    '',
    `Saya ${name} mengajukan lamaran untuk posisi ${job.title} di ${job.location}.`,
    summary ? `Pengalaman saya: ${summary}.` : '',
    skills ? `Keahlian yang relevan: ${skills}.` : '',
    'CV saya lampirkan untuk bahan pertimbangan. Saya siap mengikuti proses seleksi dan wawancara.',
    '',
    'Terima kasih atas waktu dan pertimbangannya.',
    '',
    'Hormat saya,',
    name,
    [profile?.phone, profile?.email, profile?.linkedinUrl].filter(Boolean).join(' | '),
  ].filter((line, index, lines) => line || (index > 0 && lines[index - 1])).join('\n');
}

function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  row.push(cell);
  rows.push(row);
  const [header, ...body] = rows.filter((r) => r.some((c) => c.trim()));
  if (!header) return [];
  const keys = header.map((h) => h.trim());
  return body.map((r) => Object.fromEntries(keys.map((key, i) => [key, (r[i] || '').trim()])));
}

function csvRowToJob(row: Record<string, string>) {
  const num = (value?: string) => {
    const parsed = Number(String(value || '').replace(/[^0-9]/g, ''));
    return parsed || null;
  };
  return {
    title: row.title || row.posisi || row.jabatan || '',
    company: row.company || row.perusahaan || '',
    location: row.location || row.lokasi || '',
    category: row.category || row.kategori || null,
    workMode: row.workMode || row.mode_kerja || 'tidak_diketahui',
    jobType: row.jobType || row.tipe || null,
    salaryMin: num(row.salaryMin || row.gaji_min),
    salaryMax: num(row.salaryMax || row.gaji_max),
    salaryText: row.salaryText || row.gaji || null,
    source: row.source || row.sumber || 'csv',
    sourceUrl: row.sourceUrl || row.url || row.link || null,
    requirements: row.requirements || row.syarat || '',
    recruitEmail: row.recruitEmail || row.email_rekrutmen || null,
    companyType: row.companyType || row.jenis_perusahaan || null,
    companyAddress: row.companyAddress || row.alamat_perusahaan || null,
    companyProfile: row.companyProfile || row.profil_perusahaan || null,
    companyNotes: row.companyNotes || row.catatan_perusahaan || null,
    companySourceUrl: row.companySourceUrl || row.sumber_perusahaan || null,
    postedDate: row.postedDate || row.tanggal_posting || null,
    deadlineDate: row.deadlineDate || row.deadline || null,
  };
}

export default function JobApp() {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [setupNeeded, setSetupNeeded] = useState(false);
  const [password, setPassword] = useState('');
  const [state, setState] = useState<State | null>(null);
  const [tab, setTab] = useState('jelajahi');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const refreshTimer = useRef<number | null>(null);
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState('semua');
  const [showBelow, setShowBelow] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);

  const targetSalary = Number(state?.profile?.targetSalaryMin) || TARGET_SALARY;

  const refresh = useCallback(async () => {
    const data = await api<State & { ok: boolean }>('/api/job/state');
    setState(data);
  }, []);

  useEffect(() => {
    document.title = 'Lowongan HRGA';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow, noarchive';
    document.head.appendChild(meta);
    if (!document.querySelector('link[rel="manifest"]')) {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = '/job-manifest.webmanifest';
      document.head.appendChild(link);
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/job-sw.js', { scope: '/job/' }).catch(() => undefined);
    }
    const onInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    window.addEventListener('beforeinstallprompt', onInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', onInstall);
      if (refreshTimer.current) window.clearTimeout(refreshTimer.current);
      meta.remove();
    };
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const session = await api<{ authenticated: boolean; setup: Setup; setupNeeded: boolean }>('/api/job/session');
        setSetup(session.setup);
        setSetupNeeded(session.setupNeeded);
        setAuthenticated(session.authenticated);
        if (session.authenticated && !session.setupNeeded) await refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat sesi.');
      } finally {
        setLoading(false);
      }
    })();
  }, [refresh]);

  async function run(action: () => Promise<void>, success?: string) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
      if (success) setNotice(success);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan.');
    } finally {
      setBusy(false);
    }
  }

  async function login(event: React.FormEvent) {
    event.preventDefault();
    await run(async () => {
      const data = await api<{ setup: Setup; setupNeeded: boolean }>('/api/job/login', {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      setPassword('');
      setAuthenticated(true);
      setSetup(data.setup);
      setSetupNeeded(data.setupNeeded);
      if (!data.setupNeeded) await refresh();
    });
  }

  async function logout() {
    await run(async () => {
      await api('/api/job/logout', { method: 'POST', body: '{}' });
      setAuthenticated(false);
      setState(null);
    });
  }

  async function triggerRefresh() {
    setRefreshing(true);
    setError('');
    setNotice('');
    try {
      await api('/api/job/refresh', { method: 'POST', body: '{}' });
      setNotice('Refresh jalan, lowongan baru masuk sekitar 1 menit. Daftar akan dimuat ulang otomatis.');
      if (refreshTimer.current) window.clearTimeout(refreshTimer.current);
      refreshTimer.current = window.setTimeout(() => {
        refresh()
          .then(() => setNotice('Daftar lowongan sudah dimuat ulang setelah refresh.'))
          .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat ulang daftar lowongan.'));
      }, 75000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Refresh gagal dijalankan.');
    } finally {
      setRefreshing(false);
    }
  }

  async function install() {
    const prompt = installPrompt as unknown as { prompt: () => Promise<void> } | null;
    if (prompt) {
      await prompt.prompt();
      setInstallPrompt(null);
    }
  }

  const visibleJobs = useMemo(() => {
    const jobs = state?.jobs || [];
    return jobs.filter((job) => {
      if (!showBelow && salaryState(job, targetSalary) === 'below') return false;
      if (sourceFilter !== 'semua' && (job.source || '').toLowerCase() !== sourceFilter) return false;
      if (query) {
        const haystack = `${job.title} ${job.company} ${job.location} ${job.companyType || ''}`.toLowerCase();
        if (!haystack.includes(query.toLowerCase())) return false;
      }
      return true;
    });
  }, [state, showBelow, sourceFilter, query, targetSalary]);

  const belowCount = (state?.jobs || []).filter((job) => salaryState(job, targetSalary) === 'below').length;
  const sources = useMemo(
    () => [...new Set((state?.jobs || []).map((job) => (job.source || 'manual').toLowerCase()))],
    [state],
  );

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f7f9] text-[#0f2a43]">
        <Loader2 className="h-6 w-6 animate-spin" />
      </main>
    );
  }

  if (!authenticated || setupNeeded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0f2a43] px-4 py-10 text-white">
        <section className="w-full max-w-md rounded-3xl bg-white p-6 text-[#17202a] shadow-2xl sm:p-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0f2a43] text-white">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Lowongan HRGA</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Area pribadi. Orang lain tidak bisa mengakses data lowongan, draft, dan pipeline di sini.
          </p>

          {setup && (!setup.passwordConfigured || !setup.dbConfigured) && (
            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">Infra belum siap</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {!setup.dbConfigured && <li>Database D1 belum terhubung (binding DB).</li>}
                {!setup.passwordConfigured && <li>Secret JOB_PASSWORD belum diset.</li>}
                {!setup.apiTokenConfigured && <li>Secret JOB_API_TOKEN belum diset (untuk otomasi Muse).</li>}
              </ul>
              <p className="mt-2">Ikuti langkah di <code>JOB-SETUP.md</code> di repo.</p>
            </div>
          )}

          {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          {!authenticated && setup?.passwordConfigured && (
            <form onSubmit={login} className="mt-6 space-y-3">
              <label className="block text-sm font-medium">
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-[#0f2a43]"
                  placeholder="Masukkan password /job"
                />
              </label>
              <button
                type="submit"
                disabled={busy || !password}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f2a43] px-4 py-3 font-semibold text-white disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lock className="h-5 w-5" />}
                Masuk
              </button>
            </form>
          )}

          {authenticated && setupNeeded && (
            <button onClick={logout} className="mt-6 w-full rounded-xl border border-slate-300 px-4 py-3 font-semibold">
              Keluar
            </button>
          )}

          {installPrompt && (
            <button onClick={install} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 font-semibold text-white">
              <Download className="h-5 w-5" /> Install aplikasi
            </button>
          )}
        </section>
      </main>
    );
  }

  const jobs = state?.jobs || [];
  const applications = state?.applications || [];
  const jobById = new Map(jobs.map((job) => [job.id, job]));
  const tabs = [
    { id: 'jelajahi', label: 'Jelajahi', icon: Search },
    { id: 'cocok', label: 'Cocok buatku', icon: Sparkles },
    { id: 'shortlist', label: 'Shortlist', icon: Bookmark },
    { id: 'draft', label: 'Draft lamaran', icon: FileText },
    { id: 'pipeline', label: 'Pipeline', icon: LayoutDashboard },
    { id: 'impor', label: 'Impor & sumber', icon: Import },
    { id: 'profil', label: 'Profil/CV', icon: UserRound },
  ];

  async function toggleShortlist(job: Job) {
    await run(async () => {
      await api(`/api/job/jobs/${job.id}/shortlist`, {
        method: 'POST',
        body: JSON.stringify({ shortlisted: !job.shortlisted }),
      });
      await refresh();
    });
  }

  async function createDraft(job: Job) {
    await run(async () => {
      const channel = job.recruitEmail ? 'email' : 'platform';
      await api('/api/job/applications', {
        method: 'POST',
        body: JSON.stringify({
          jobId: job.id,
          channel,
          recipient: job.recruitEmail || null,
          subject: `Lamaran ${job.title} — ${state?.profile?.fullName || ''}`.trim(),
          body: draftBody(state?.profile || null, job),
          attachmentName: state?.profile?.attachmentName || null,
        }),
      });
      await refresh();
      setTab('draft');
    }, channelNote(job));
  }

  function channelNote(job: Job) {
    return job.recruitEmail
      ? 'Draft email dibuat. Periksa teks persisnya sebelum disetujui.'
      : 'Draft antrean lamar via platform dibuat.';
  }

  function JobCard({ job }: { job: Job }) {
    const salary = salaryState(job, targetSalary);
    const open = expanded === job.id;
    return (
      <article className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-bold leading-snug text-[#0f2a43]">{job.title}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-700">
              <Building2 className="h-4 w-4 shrink-0" /> {job.company}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin className="h-4 w-4 shrink-0" /> {job.location}
              {job.workMode && job.workMode !== 'tidak_diketahui' ? ` · ${job.workMode}` : ''}
            </p>
          </div>
          <div className="shrink-0 rounded-2xl bg-[#0f2a43] px-3 py-2 text-center text-white">
            <div className="text-lg font-bold leading-none">{job.matchScore ?? '-'}</div>
            <div className="mt-1 text-[10px] uppercase tracking-wide opacity-80">cocok</div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
            <Wallet className="h-3.5 w-3.5" /> {salaryLabel(job)}
          </span>
          {salary === 'below' && <span className="rounded-full bg-red-100 px-2.5 py-1 text-red-700">Di bawah target — tidak di-apply</span>}
          {salary === 'nego' && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">Nego gaji wajib ≥ {rupiah(targetSalary)}</span>}
          {salary === 'unknown' && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">Gaji belum terkonfirmasi</span>}
          <span className="rounded-full bg-blue-50 px-2.5 py-1 capitalize text-blue-700">{job.source || 'manual'}</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
            {job.recruitEmail ? 'Email resmi tercantum' : 'Lamar via platform'}
          </span>
        </div>

        {(job.companyType || job.companyAddress) && (
          <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-sm text-slate-700">
            {job.companyType && <p><span className="font-semibold">Jenis perusahaan:</span> {job.companyType}</p>}
            {job.companyAddress && <p className="mt-1"><span className="font-semibold">Alamat:</span> {job.companyAddress}</p>}
          </div>
        )}

        {open && (
          <div className="mt-4 space-y-4 border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-700">
            <section>
              <h4 className="font-bold text-[#0f2a43]">Detail perusahaan{job.companyCheckedAt ? ` · dicek ${job.companyCheckedAt}` : ''}</h4>
              {job.companyProfile || job.companyNotes || job.companyType ? (
                <>
                  {job.companyProfile && <p className="mt-1">{job.companyProfile}</p>}
                  {job.companyNotes && <p className="mt-1">{job.companyNotes}</p>}
                  {job.companySourceUrl && (
                    <a className="mt-1 inline-flex items-center gap-1 font-medium text-blue-700" href={job.companySourceUrl} target="_blank" rel="noreferrer">
                      Sumber detail <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </>
              ) : <p className="mt-1 text-slate-500">Belum terkonfirmasi.</p>}
            </section>
            {job.requirements && (
              <section>
                <h4 className="font-bold text-[#0f2a43]">Syarat & tugas</h4>
                <p className="mt-1 whitespace-pre-wrap">{job.requirements}</p>
              </section>
            )}
            {!!job.matchReasons?.length && (
              <section>
                <h4 className="font-bold text-[#0f2a43]">Alasan cocok</h4>
                <ul className="mt-1 list-disc pl-5">{job.matchReasons.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
            )}
            {!!job.redFlags?.length && (
              <section>
                <h4 className="font-bold text-red-700">Red flag</h4>
                <ul className="mt-1 list-disc pl-5">{job.redFlags.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
            )}
            {job.notes && <p className="whitespace-pre-wrap">{job.notes}</p>}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => setExpanded(open ? null : job.id)} className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold">
            Detail <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
          </button>
          <button onClick={() => toggleShortlist(job)} disabled={busy} className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold ${job.shortlisted ? 'bg-orange-500 text-white' : 'border border-slate-300'}`}>
            <Bookmark className="h-4 w-4" /> {job.shortlisted ? 'Shortlisted' : 'Shortlist'}
          </button>
          <button
            onClick={() => createDraft(job)}
            disabled={busy || salary === 'below'}
            title={salary === 'below' ? 'Gaji di bawah target Rp5 juta' : undefined}
            className="inline-flex items-center gap-1 rounded-xl bg-[#0f2a43] px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            <FileText className="h-4 w-4" /> Buat draft
          </button>
          {job.sourceUrl && (
            <a href={job.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold">
              Sumber <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </article>
    );
  }

  function JobList({ items, empty }: { items: Job[]; empty: string }) {
    if (!items.length) {
      return <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">{empty}</div>;
    }
    return <div className="grid gap-4 lg:grid-cols-2">{items.map((job) => <JobCard key={job.id} job={job} />)}</div>;
  }

  return (
    <main className="min-h-screen bg-[#f6f7f9] text-[#17202a]">
      <header className="sticky top-0 z-20 bg-[#0f2a43] text-white shadow">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <img src="/icons/job-192.png" alt="" className="h-10 w-10 rounded-xl" />
            <div>
              <h1 className="font-bold leading-tight">Lowongan HRGA</h1>
              <p className="text-xs text-white/70">
                Target gaji ≥ {rupiah(targetSalary)} · terkirim hari ini {state?.sentToday || 0}/{state?.dailyLimit || 5}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={triggerRefresh}
              disabled={refreshing}
              aria-label="Refresh lowongan"
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Menjalankan…' : 'Refresh lowongan'}
            </button>
            {installPrompt && (
              <button onClick={install} className="inline-flex items-center gap-1 rounded-xl bg-orange-500 px-3 py-2 text-sm font-semibold">
                <Download className="h-4 w-4" /> Install
              </button>
            )}
            <button onClick={logout} className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-sm font-semibold">
              <LogOut className="h-4 w-4" /> Keluar
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 pb-3">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold ${tab === id ? 'bg-white text-[#0f2a43]' : 'bg-white/10 text-white'}`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-5">
        {error && <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
        {notice && <p className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{notice}</p>}

        {(tab === 'jelajahi' || tab === 'cocok' || tab === 'shortlist') && (
          <>
            <div className="mb-4 grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_180px_auto]">
              <label className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari posisi, perusahaan, lokasi…" className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 outline-none focus:border-[#0f2a43]" />
              </label>
              <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2.5 capitalize">
                <option value="semua">Semua sumber</option>
                {sources.map((source) => <option key={source} value={source}>{source}</option>)}
              </select>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={showBelow} onChange={(e) => setShowBelow(e.target.checked)} className="h-4 w-4" />
                Lihat di bawah target ({belowCount})
              </label>
            </div>
            {tab === 'jelajahi' && <JobList items={visibleJobs} empty="Belum ada lowongan yang tampil. Impor dari tab Impor & sumber, atau nyalakan “Lihat di bawah target”." />}
            {tab === 'cocok' && (
              <JobList
                items={visibleJobs.filter((job) => (job.matchScore || 0) >= 70)}
                empty="Belum ada lowongan skor cocok 70+ dengan filter gaji saat ini."
              />
            )}
            {tab === 'shortlist' && (
              <JobList items={visibleJobs.filter((job) => job.shortlisted)} empty="Shortlist masih kosong. Tandai lowongan dari tab Jelajahi." />
            )}
          </>
        )}

        {tab === 'draft' && (
          <Drafts
            applications={applications.filter((app) => ['draft', 'approved'].includes(app.status))}
            jobById={jobById}
            busy={busy}
            run={run}
            refresh={refresh}
          />
        )}

        {tab === 'pipeline' && (
          <Pipeline applications={applications} jobById={jobById} busy={busy} run={run} refresh={refresh} />
        )}

        {tab === 'impor' && (
          <ImportPanel queue={state?.queue || []} busy={busy} run={run} refresh={refresh} setNotice={setNotice} />
        )}

        {tab === 'profil' && (
          <ProfilePanel profile={state?.profile || null} busy={busy} run={run} refresh={refresh} />
        )}
      </section>
    </main>
  );
}

function Drafts({
  applications, jobById, busy, run, refresh,
}: {
  applications: Application[];
  jobById: Map<number, Job>;
  busy: boolean;
  run: (action: () => Promise<void>, success?: string) => Promise<void>;
  refresh: () => Promise<void>;
}) {
  const [edits, setEdits] = useState<Record<number, { recipient: string; subject: string; body: string }>>({});
  if (!applications.length) {
    return <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">Belum ada draft. Buat dari kartu lowongan.</div>;
  }
  return (
    <div className="grid gap-4">
      {applications.map((app) => {
        const job = jobById.get(app.jobId);
        const edit = edits[app.id] || {
          recipient: app.recipient || '', subject: app.subject, body: app.body,
        };
        const setEdit = (patch: Partial<typeof edit>) => setEdits((prev) => ({ ...prev, [app.id]: { ...edit, ...patch } }));
        return (
          <article key={app.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-bold text-[#0f2a43]">{job?.title || 'Lowongan'} — {job?.company || ''}</h3>
                <p className="text-sm text-slate-500">
                  {app.channel === 'email' ? 'Draft email' : 'Antrean lamar via platform'} · status {app.status}
                  {app.attachmentName ? ` · lampiran ${app.attachmentName}` : ''}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${app.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                {app.status === 'approved' ? 'Disetujui' : 'Draft'}
              </span>
            </div>
            <div className="mt-4 grid gap-3">
              {app.channel === 'email' && (
                <label className="text-sm font-medium">Penerima (email rekrutmen resmi)
                  <input value={edit.recipient} onChange={(e) => setEdit({ recipient: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5" />
                </label>
              )}
              <label className="text-sm font-medium">Subjek
                <input value={edit.subject} onChange={(e) => setEdit({ subject: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5" />
              </label>
              <label className="text-sm font-medium">Isi lamaran
                <textarea value={edit.body} onChange={(e) => setEdit({ body: e.target.value })} rows={12} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 leading-relaxed" />
              </label>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button disabled={busy} onClick={() => run(async () => {
                await api(`/api/job/applications/${app.id}`, {
                  method: 'PUT',
                  body: JSON.stringify({ ...edit, attachmentName: app.attachmentName }),
                });
                await refresh();
              }, 'Draft disimpan. Persetujuan lama dibatalkan bila teks berubah.')} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold">
                Simpan
              </button>
              {app.status !== 'approved' && (
                <button disabled={busy} onClick={() => run(async () => {
                  await api(`/api/job/applications/${app.id}`, {
                    method: 'PUT',
                    body: JSON.stringify({ ...edit, attachmentName: app.attachmentName }),
                  });
                  await api(`/api/job/applications/${app.id}/approve`, { method: 'POST', body: '{}' });
                  await refresh();
                }, 'Draft disetujui. Muse bisa mengirimnya via Gmail atau kamu lamar via platform.')} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white">
                  <Check className="h-4 w-4" /> Setujui teks ini
                </button>
              )}
              {app.status === 'approved' && app.channel === 'platform' && (
                <button disabled={busy} onClick={() => run(async () => {
                  await api(`/api/job/applications/${app.id}/mark-platform-applied`, { method: 'POST', body: '{}' });
                  await refresh();
                }, 'Ditandai sudah dilamar via platform.')} className="inline-flex items-center gap-1 rounded-xl bg-[#0f2a43] px-3 py-2 text-sm font-semibold text-white">
                  <Send className="h-4 w-4" /> Sudah dilamar via platform
                </button>
              )}
              <button disabled={busy} onClick={() => run(async () => {
                await api(`/api/job/applications/${app.id}`, { method: 'DELETE' });
                await refresh();
              }, 'Draft dihapus.')} className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-700">
                <Trash2 className="h-4 w-4" /> Hapus
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function Pipeline({
  applications, jobById, busy, run, refresh,
}: {
  applications: Application[];
  jobById: Map<number, Job>;
  busy: boolean;
  run: (action: () => Promise<void>, success?: string) => Promise<void>;
  refresh: () => Promise<void>;
}) {
  const sent = applications.filter((app) => !['draft', 'approved'].includes(app.status));
  if (!sent.length) {
    return <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">Pipeline masih kosong. Lamaran terkirim akan tampil di sini.</div>;
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {sent.map((app) => {
        const job = jobById.get(app.jobId);
        return (
          <article key={app.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="font-bold text-[#0f2a43]">{job?.title} — {job?.company}</h3>
            <p className="mt-1 text-sm text-slate-500">
              {app.channel === 'email' ? 'Email' : 'Platform'} · {app.status}
              {app.sentAt ? ` · ${new Date(app.sentAt).toLocaleString('id-ID')}` : ''}
            </p>
            <label className="mt-3 block text-sm font-medium">Tahap berikutnya
              <select
                value={['reply', 'interview', 'rejected', 'accepted'].includes(app.status) ? app.status : ''}
                disabled={busy}
                onChange={(event) => run(async () => {
                  await api(`/api/job/applications/${app.id}/status`, {
                    method: 'POST',
                    body: JSON.stringify({ status: event.target.value }),
                  });
                  await refresh();
                }, 'Pipeline diperbarui.')}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5"
              >
                <option value="">Terkirim</option>
                <option value="reply">Ada balasan</option>
                <option value="interview">Interview</option>
                <option value="rejected">Ditolak</option>
                <option value="accepted">Diterima</option>
              </select>
            </label>
          </article>
        );
      })}
    </div>
  );
}

function ImportPanel({
  queue, busy, run, refresh, setNotice,
}: {
  queue: QueueItem[];
  busy: boolean;
  run: (action: () => Promise<void>, success?: string) => Promise<void>;
  refresh: () => Promise<void>;
  setNotice: (message: string) => void;
}) {
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [bulk, setBulk] = useState('');
  const [manual, setManual] = useState({
    title: '', company: '', location: '', salaryMin: '', salaryMax: '',
    source: 'manual', sourceUrl: '', recruitEmail: '', requirements: '',
    companyType: '', companyAddress: '',
  });
  const fileRef = useRef<HTMLInputElement>(null);

  async function importBulk(text: string) {
    const trimmed = text.trim();
    if (!trimmed) throw new Error('Tempel data CSV/JSON dulu.');
    let jobs: unknown[];
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      const parsed = JSON.parse(trimmed);
      jobs = Array.isArray(parsed) ? parsed : parsed.jobs;
      if (!Array.isArray(jobs)) throw new Error('JSON harus array lowongan atau { "jobs": [...] }.');
    } else {
      jobs = parseCsv(trimmed).map(csvRowToJob);
    }
    const report = await api<{ inserted: number; duplicates: number; invalid: number }>('/api/job/jobs/import', {
      method: 'POST',
      body: JSON.stringify({ jobs }),
    });
    await refresh();
    return report;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-[#0f2a43]"><Briefcase className="h-5 w-5" /> Sumber lowongan</h2>
        <p className="mt-2 text-sm text-slate-600">
          Pencarian terarah saja, tanpa scrape massal dan tanpa bypass login/CAPTCHA. Lowongan baru wajib punya link sumber asli dan detail perusahaan bila tersedia.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SOURCES.map((source) => (
            <a key={source.name} href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-3 py-2 text-sm font-semibold">
              {source.name} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ))}
        </div>
        <form
          className="mt-5 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            run(async () => {
              await api('/api/job/queue', {
                method: 'POST',
                body: JSON.stringify({ kind: 'url', url, note }),
              });
              setUrl(''); setNote('');
              await refresh();
            }, 'URL masuk antrean impor untuk dibaca Muse.');
          }}
        >
          <label className="text-sm font-medium">Tempel URL lowongan
            <input value={url} onChange={(e) => setUrl(e.target.value)} required placeholder="https://…" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5" />
          </label>
          <label className="text-sm font-medium">Catatan / job alert
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5" />
          </label>
          <button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f2a43] px-4 py-3 font-semibold text-white disabled:opacity-50">
            <Plus className="h-5 w-5" /> Masukkan antrean
          </button>
        </form>
        {!!queue.length && (
          <div className="mt-5 space-y-2">
            <h3 className="font-bold">Antrean impor</h3>
            {queue.map((item) => (
              <div key={item.id} className="rounded-2xl bg-slate-50 p-3 text-sm">
                <p className="font-semibold">{item.kind} · {item.status}</p>
                {item.url && <p className="break-all text-blue-700">{item.url}</p>}
                {item.note && <p className="text-slate-600">{item.note}</p>}
                {item.resultNote && <p className="text-slate-600">{item.resultNote}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-[#0f2a43]">Tambah manual</h2>
        <form
          className="mt-4 grid gap-3 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            run(async () => {
              await api('/api/job/jobs', {
                method: 'POST',
                body: JSON.stringify({
                  ...manual,
                  salaryMin: manual.salaryMin ? Number(manual.salaryMin) : null,
                  salaryMax: manual.salaryMax ? Number(manual.salaryMax) : null,
                  sourceUrl: manual.sourceUrl || null,
                  recruitEmail: manual.recruitEmail || null,
                  companyType: manual.companyType || null,
                  companyAddress: manual.companyAddress || null,
                }),
              });
              await refresh();
            }, 'Lowongan ditambahkan.');
          }}
        >
          {([
            ['title', 'Posisi', true], ['company', 'Perusahaan', true], ['location', 'Lokasi', true],
            ['salaryMin', 'Gaji min (angka)', false], ['salaryMax', 'Gaji max (angka)', false],
            ['source', 'Sumber', false], ['sourceUrl', 'URL sumber', false],
            ['recruitEmail', 'Email rekrutmen resmi', false],
            ['companyType', 'Jenis perusahaan', false], ['companyAddress', 'Alamat perusahaan', false],
          ] as const).map(([key, label, required]) => (
            <label key={key} className="text-sm font-medium">{label}
              <input
                required={required}
                value={manual[key]}
                onChange={(e) => setManual((prev) => ({ ...prev, [key]: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5"
              />
            </label>
          ))}
          <label className="text-sm font-medium sm:col-span-2">Syarat & tugas
            <textarea value={manual.requirements} onChange={(e) => setManual((prev) => ({ ...prev, requirements: e.target.value }))} rows={4} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5" />
          </label>
          <button disabled={busy} className="rounded-xl bg-[#0f2a43] px-4 py-3 font-semibold text-white disabled:opacity-50 sm:col-span-2">
            Tambah lowongan
          </button>
        </form>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
        <h2 className="font-bold text-[#0f2a43]">Impor CSV / JSON</h2>
        <p className="mt-2 text-sm text-slate-600">
          Kolom CSV yang dikenali antara lain: title, company, location, salaryMin, salaryMax, source, sourceUrl,
          requirements, recruitEmail, companyType, companyAddress. Dedupe URL dan perusahaan+posisi+lokasi otomatis.
        </p>
        <textarea value={bulk} onChange={(e) => setBulk(e.target.value)} rows={8} placeholder="Tempel CSV atau JSON di sini…" className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm" />
        <div className="mt-3 flex flex-wrap gap-2">
          <button disabled={busy || !bulk.trim()} onClick={() => run(async () => {
            const report = await importBulk(bulk);
            setBulk('');
            setNotice(`Impor selesai: ${report.inserted} masuk, ${report.duplicates} duplikat, ${report.invalid} tidak valid.`);
          })} className="rounded-xl bg-[#0f2a43] px-4 py-2.5 font-semibold text-white disabled:opacity-50">
            Impor teks
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.json,text/csv,application/json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              run(async () => {
                const report = await importBulk(await file.text());
                setNotice(`Impor file selesai: ${report.inserted} masuk, ${report.duplicates} duplikat, ${report.invalid} tidak valid.`);
              });
            }}
          />
          <button disabled={busy} onClick={() => fileRef.current?.click()} className="rounded-xl border border-slate-300 px-4 py-2.5 font-semibold">
            Pilih file CSV/JSON
          </button>
        </div>
      </section>
    </div>
  );
}

function ProfilePanel({
  profile, busy, run, refresh,
}: {
  profile: Profile | null;
  busy: boolean;
  run: (action: () => Promise<void>, success?: string) => Promise<void>;
  refresh: () => Promise<void>;
}) {
  const [form, setForm] = useState<Profile>(() => profile || { targetSalaryMin: TARGET_SALARY });
  useEffect(() => {
    setForm(profile || { targetSalaryMin: TARGET_SALARY });
  }, [profile]);

  const fields: Array<[keyof Profile, string, boolean]> = [
    ['fullName', 'Nama lengkap', false],
    ['headline', 'Headline', false],
    ['currentRole', 'Peran saat ini', false],
    ['targetRoles', 'Target posisi', false],
    ['targetLocations', 'Target lokasi', false],
    ['attachmentName', 'Nama lampiran CV', false],
    ['profileUrl', 'URL profil/CV online', false],
    ['linkedinUrl', 'LinkedIn', false],
    ['email', 'Email', false],
    ['phone', 'Telepon/WhatsApp', false],
    ['education', 'Pendidikan', false],
    ['certifications', 'Sertifikasi', false],
    ['experienceSummary', 'Ringkasan pengalaman', true],
    ['skills', 'Keahlian', true],
    ['qualityNotes', 'Catatan kualitas/konfirmasi klaim', true],
  ];

  return (
    <form
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
      onSubmit={(event) => {
        event.preventDefault();
        run(async () => {
          await api('/api/job/profile', {
            method: 'PUT',
            body: JSON.stringify({ ...form, targetSalaryMin: Number(form.targetSalaryMin) || TARGET_SALARY }),
          });
          await refresh();
        }, 'Profil disimpan.');
      }}
    >
      <h2 className="font-bold text-[#0f2a43]">Profil / CV</h2>
      <p className="mt-1 text-sm text-slate-600">
        Data ini hanya tersimpan di D1 pribadi dan dipakai untuk draft lamaran. Jangan klaim BPJS/payroll.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {fields.map(([key, label, long]) => (
          <label key={String(key)} className={`text-sm font-medium ${long ? 'sm:col-span-2' : ''}`}>{label}
            {long ? (
              <textarea
                value={String(form[key] || '')}
                onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                rows={4}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5"
              />
            ) : (
              <input
                value={String(form[key] || '')}
                onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5"
              />
            )}
          </label>
        ))}
        <label className="text-sm font-medium">Target gaji minimum / bulan
          <input
            type="number"
            min={0}
            step={100000}
            value={Number(form.targetSalaryMin) || TARGET_SALARY}
            onChange={(e) => setForm((prev) => ({ ...prev, targetSalaryMin: Number(e.target.value) }))}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5"
          />
        </label>
      </div>
      <button disabled={busy} className="mt-5 rounded-xl bg-[#0f2a43] px-5 py-3 font-semibold text-white disabled:opacity-50">
        Simpan profil
      </button>
    </form>
  );
}
