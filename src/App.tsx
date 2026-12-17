import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Eye,
  Globe,
  Mail,
  Phone,
  Printer,
  X,
} from 'lucide-react';
import { DEFAULT_CV_DATA } from './data/defaultCV';
import { CertificationItem, ExperienceTrack, Locale } from './types/cv';
import { CompanyLogo } from './components/CompanyLogo';

const LOCALE_KEY = 'apriyadi_dwi_hamdani_locale_v2';

export default function App() {
  const cv = DEFAULT_CV_DATA;

  const [locale, setLocale] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem(LOCALE_KEY);
      return saved === 'id' ? 'id' : 'en';
    } catch {
      return 'en';
    }
  });

  const [trackFilter, setTrackFilter] = useState<ExperienceTrack>('all');
  const [openCertId, setOpenCertId] = useState<string>(
    () => DEFAULT_CV_DATA.certifications[0]?.id ?? 'cert-1'
  );
  const [selectedCert, setSelectedCert] = useState<CertificationItem | null>(null);
  const [portraitError, setPortraitError] = useState(false);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LOCALE_KEY, locale);
      document.documentElement.lang = locale;
    } catch {
      // Ignore storage issues
    }
  }, [locale]);

  useEffect(() => {
    if (!selectedCert) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedCert(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCert]);

  const isId = locale === 'id';

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = async (text: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  const filteredExperiences = cv.experiences.filter((exp) => {
    if (trackFilter === 'all') return true;
    return exp.track === trackFilter || exp.track === 'both';
  });

  const linkedinHandle = cv.linkedinUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#0C0407]">
      {/* Top Bar Contract: Strict 3-zone header */}
      <header className="sticky top-0 z-30 border-b border-[#E5E5E5] bg-white/95 backdrop-blur-md no-print">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:gap-8 sm:px-6 sm:py-4">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#profil"
            className="max-w-[195px] truncate text-base font-semibold tracking-tight text-[#0C0407] whitespace-nowrap shrink-0 sm:max-w-none sm:text-lg"
          >
            {cv.fullName}
          </a>

          {/* Zone 2: 3 clean single-line navigation links */}
          <nav
            aria-label={isId ? 'Navigasi utama' : 'Primary navigation'}
            className="hidden items-center gap-6 text-sm font-medium text-[#4C4C4C] md:flex"
          >
            <a
              href="#profil"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0C0407] hover:underline underline-offset-4"
            >
              {isId ? 'Profil' : 'Profile'}
            </a>
            <a
              href="#pengalaman"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0C0407] hover:underline underline-offset-4"
            >
              {isId ? 'Karier' : 'Career'}
            </a>
            <a
              href="#kredensial"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0C0407] hover:underline underline-offset-4"
            >
              {isId ? 'Kredensial' : 'Credentials'}
            </a>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-[#0C0407] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#333333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407] sm:px-5"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{isId ? 'Cetak / PDF' : 'Print / PDF'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Quick Navigation */}
      <nav
        aria-label={isId ? 'Navigasi cepat mobile' : 'Mobile quick navigation'}
        className="mx-auto flex max-w-6xl items-center gap-5 overflow-x-auto border-b border-[#E5E5E5] px-4 py-2.5 text-xs font-medium text-[#4C4C4C] md:hidden no-print"
      >
        <a href="#profil" className="whitespace-nowrap shrink-0 py-1 hover:text-[#0C0407]">
          {isId ? 'Profil' : 'Profile'}
        </a>
        <a href="#pengalaman" className="whitespace-nowrap shrink-0 py-1 hover:text-[#0C0407]">
          {isId ? 'Karier' : 'Career'}
        </a>
        <a href="#kredensial" className="whitespace-nowrap shrink-0 py-1 hover:text-[#0C0407]">
          {isId ? 'Kredensial' : 'Credentials'}
        </a>
      </nav>

      <main className="print:max-w-none print:px-0 print:py-0">
        {/* Print-only executive CV header */}
        <section className="hidden print:block border-b-2 border-neutral-900 pb-4 mb-5">
          <div className="flex items-start justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-neutral-950">
                {cv.fullName}
              </h1>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
                {cv.headline[locale]}
              </p>
              <p className="mt-2 font-mono text-[10pt] text-neutral-700 tabular-nums">
                {cv.location} · {cv.phone} · {cv.email} · {linkedinHandle}
              </p>
            </div>
            {!portraitError && cv.portraitUrl && (
              <img
                src={cv.portraitUrl}
                alt={cv.fullName}
                referrerPolicy="no-referrer"
                className="h-20 w-16 shrink-0 rounded border border-neutral-300 object-cover object-top"
              />
            )}
          </div>
        </section>

        {/* SECTION 1: EASTON-STYLE HERO CENTERPIECE (#profil) */}
        <section
          id="profil"
          className="scroll-mt-24 bg-[linear-gradient(180deg,#FFFFFF_0%,#F9F9F9_100%)] pt-10 pb-14 sm:pt-16 sm:pb-20 print:bg-white print:pt-0 print:pb-4"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 print:px-0">
            {/* Top Language Switcher + Centered Display Headline */}
            <div className="mx-auto max-w-4xl text-center print:hidden">
              <div className="mb-5 flex justify-center">
                <div
                  className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-[#F3F3F3] p-1"
                  role="group"
                  aria-label={isId ? 'Pilihan bahasa' : 'Language selector'}
                >
                  <Globe className="ml-2 mr-0.5 h-3.5 w-3.5 text-[#666666]" />
                  <button
                    type="button"
                    onClick={() => setLocale('en')}
                    className={`min-h-[32px] whitespace-nowrap shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      locale === 'en'
                        ? 'bg-white text-[#0C0407] shadow-xs'
                        : 'text-[#666666] hover:text-[#0C0407]'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale('id')}
                    className={`min-h-[32px] whitespace-nowrap shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      locale === 'id'
                        ? 'bg-white text-[#0C0407] shadow-xs'
                        : 'text-[#666666] hover:text-[#0C0407]'
                    }`}
                  >
                    ID
                  </button>
                </div>
              </div>

              <h1 className="text-4xl font-semibold tracking-[-0.04em] text-[#0C0407] text-balance sm:text-6xl lg:text-[4.25rem] lg:leading-[1.05]">
                {isId ? (
                  <>
                    Halo, saya {cv.fullName.split(' ')[0]}
                    <span className="mt-1 block text-[#4C4C4C]">Profesional Human Resources &amp; General Affairs</span>
                  </>
                ) : (
                  <>
                    Hey, I&apos;m {cv.fullName.split(' ')[0]}
                    <span className="mt-1 block text-[#4C4C4C]">Professional Human Resources &amp; General Affairs</span>
                  </>
                )}
              </h1>
            </div>

            {/* Middle 3-Column Balanced Grid: Left Contacts/LinkedIn, Center Portrait, Right Bio */}
            <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-10 print:hidden">
              {/* Left Column: Email, Phone, LinkedIn */}
              <div className="order-2 w-full lg:order-1 lg:col-span-4">
                <div className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
                  {isId ? 'Profil & Kontak' : 'Profile & Contact'}
                </div>

                <div className="mt-3 divide-y divide-[#E5E5E5] border-y border-[#E5E5E5] text-xs">
                  <div className="flex items-center justify-between gap-2 py-3">
                    <a
                      href={`mailto:${cv.email}`}
                      className="inline-flex min-w-0 items-center gap-2 font-medium text-[#0C0407] hover:underline underline-offset-4"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#666666]" />
                      <span className="truncate">{cv.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(cv.email, 'email')}
                      className="inline-flex shrink-0 items-center gap-1 text-[#666666] hover:text-[#0C0407]"
                    >
                      {copiedField === 'email' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#1E3A8A]" />
                          <span className="font-semibold text-[#1E3A8A]">{isId ? 'Tersalin' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{isId ? 'Salin' : 'Copy'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-3">
                    <a
                      href={`tel:${cv.phone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-2 font-mono font-medium text-[#0C0407] tabular-nums hover:underline underline-offset-4"
                    >
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#666666]" />
                      <span>{cv.phone}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(cv.phone, 'phone')}
                      className="inline-flex shrink-0 items-center gap-1 text-[#666666] hover:text-[#0C0407]"
                    >
                      {copiedField === 'phone' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#1E3A8A]" />
                          <span className="font-semibold text-[#1E3A8A]">{isId ? 'Tersalin' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{isId ? 'Salin' : 'Copy'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-3">
                    <a
                      href={cv.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-w-0 items-center gap-2 font-medium text-[#0C0407] hover:text-[#1E3A8A] hover:underline underline-offset-4"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#666666]" />
                      <span className="truncate">{linkedinHandle}</span>
                    </a>
                    <span className="shrink-0 text-[#666666]">LinkedIn</span>
                  </div>
                </div>
              </div>

              {/* Center Column: Clean Elevated Portrait */}
              <div className="order-1 flex flex-col items-center lg:order-2 lg:col-span-4">
                <div className="aspect-[3/4] w-full max-w-[280px] overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#0F3460] shadow-[0_8px_30px_rgba(12,4,7,0.06)]">
                  {!portraitError && cv.portraitUrl ? (
                    <img
                      src={cv.portraitUrl}
                      alt={cv.fullName}
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitError(true)}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#F3F3F3] p-6 text-center">
                      <span className="text-5xl font-semibold tracking-tight text-[#0C0407]">
                        {cv.initials}
                      </span>
                      <span className="mt-2 text-xs text-[#4C4C4C]">{cv.fullName}</span>
                    </div>
                  )}
                </div>

                {/* Clean Centered Experience Summary beneath portrait */}
                <div className="mt-4 text-center">
                  <div className="font-mono text-sm font-semibold tracking-tight text-[#0C0407] tabular-nums">
                    7+ {isId ? 'Tahun Pengalaman' : 'Years Experience'}
                  </div>
                  <p className="mt-0.5 text-xs text-[#666666]">
                    {isId
                      ? 'Operasional Multi-Cabang · Jawa Timur & Kalimantan'
                      : 'Multi-Branch Operations · East Java & Kalimantan'}
                  </p>
                </div>
              </div>

              {/* Right Column: Positioning Paragraph */}
              <div className="order-3 lg:col-span-4">
                <p className="text-[15px] leading-[1.75] text-[#4C4C4C]">
                  {isId
                    ? 'Memastikan kesiapan cabang dealer, infrastruktur fasilitas, perizinan usaha, serta koordinasi vendor dan administrasi HR berjalan tertib tanpa hambatan.'
                    : 'Ensuring dealer branch readiness, facility infrastructure, business licensing, vendor coordination, and HR workflows run seamlessly every day.'}
                </p>
              </div>
            </div>

            {/* Bottom Centered Lead Bio */}
            <div className="mx-auto mt-12 max-w-3xl text-center print:mt-0 print:max-w-none print:text-left">
              <p className="text-[15px] leading-[1.8] text-[#4C4C4C] sm:text-base print:text-sm print:text-neutral-800">
                {cv.summary[locale]}
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2: METRICS & PROFESSIONAL EXPERIENCE (#pengalaman) */}
        <section id="pengalaman" className="scroll-mt-24 border-t border-[#E5E5E5] py-14 sm:py-20 print:border-0 print:py-4">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 print:px-0">
            <div className="flex flex-col justify-between gap-4 pb-8 sm:flex-row sm:items-end print:pb-2">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#0C0407] sm:text-5xl print:text-xl">
                {isId ? 'Rekam Jejak & Karier' : 'Track Record & Career'}
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[#4C4C4C] print:hidden">
                {isId
                  ? 'Kepercayaan dibangun melalui konsistensi eksekusi operasional cabang, kepatuhan regulasi, dan layanan karyawan.'
                  : 'Trust earned through steady execution across dealer launches, regulatory administration, and day-to-day branch reliability.'}
              </p>
            </div>

            {/* 4 KPI Metric Blocks (mobile overflow-safe) */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 print:gap-3">
              {cv.metrics.map((metric, idx) => (
                <div
                  key={metric.value.en + idx}
                  className="flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#F9F9F9] p-4 sm:p-6 print:rounded-none print:border-neutral-300 print:bg-white print:p-3"
                >
                  <div className="min-w-0 font-sans text-[clamp(1rem,4.6vw,2.25rem)] font-semibold leading-tight tracking-tight text-[#0C0407] tabular-nums break-words print:text-lg">
                    {metric.value[locale]}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#4C4C4C] sm:mt-3">
                    {metric.label[locale]}
                  </p>
                </div>
              ))}
            </div>

            {/* Experience Filter Bar */}
            <div className="mt-12 flex flex-col justify-between gap-3 border-b border-[#E5E5E5] pb-4 sm:flex-row sm:items-center print:mt-6 print:border-neutral-900 print:pb-2">
              <h3 className="text-xl font-semibold tracking-tight text-[#0C0407] sm:text-2xl print:text-lg">
                {isId ? 'Riwayat Pengalaman Profesional' : 'Professional Experience'}
              </h3>

              <div className="grid w-full grid-cols-3 gap-1 rounded-full border border-[#E5E5E5] bg-[#F3F3F3] p-1 sm:inline-flex sm:w-auto no-print">
                <button
                  type="button"
                  onClick={() => setTrackFilter('all')}
                  className={`min-h-[36px] whitespace-nowrap rounded-full px-3 py-1.5 text-center text-xs font-semibold transition-colors sm:px-4 ${
                    trackFilter === 'all'
                      ? 'bg-[#0C0407] text-white'
                      : 'text-[#4C4C4C] hover:text-[#0C0407]'
                  }`}
                >
                  {isId ? `Semua (${cv.experiences.length})` : `All (${cv.experiences.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setTrackFilter('ga')}
                  className={`min-h-[36px] whitespace-nowrap rounded-full px-3 py-1.5 text-center text-xs font-semibold transition-colors sm:px-4 ${
                    trackFilter === 'ga'
                      ? 'bg-[#0C0407] text-white'
                      : 'text-[#4C4C4C] hover:text-[#0C0407]'
                  }`}
                >
                  GA &amp; Ops
                </button>
                <button
                  type="button"
                  onClick={() => setTrackFilter('hr')}
                  className={`min-h-[36px] whitespace-nowrap rounded-full px-3 py-1.5 text-center text-xs font-semibold transition-colors sm:px-4 ${
                    trackFilter === 'hr'
                      ? 'bg-[#0C0407] text-white'
                      : 'text-[#4C4C4C] hover:text-[#0C0407]'
                  }`}
                >
                  HR &amp; Admin
                </button>
              </div>
            </div>

            {/* Experience Stack */}
            <div className="mt-6 space-y-4 print:mt-2 print:space-y-0 print:divide-y print:divide-neutral-200">
              {filteredExperiences.map((exp) => (
                <article
                  key={exp.id}
                  className="grid grid-cols-1 gap-5 rounded-2xl border border-[#E5E5E5] bg-white p-5 transition-colors hover:border-[#CCCCCC] sm:p-7 md:grid-cols-12 md:gap-8 print:rounded-none print:border-0 print:px-0 print:py-4 print-break-inside-avoid"
                >
                  <div className="min-w-0 md:col-span-4">
                    <div className="flex items-start gap-3.5">
                      <CompanyLogo company={exp.company} logoUrl={exp.logoUrl} />
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-xs font-semibold text-[#1E3A8A] tabular-nums">
                          {exp.period}
                        </div>
                        <div className="mt-1 break-words text-sm font-semibold leading-snug text-[#0C0407]">
                          {exp.company}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#666666]">
                          <span>{exp.employmentType[locale]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{exp.location}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="min-w-0 md:col-span-8">
                    <h4 className="text-lg font-semibold leading-snug tracking-tight text-[#0C0407] sm:text-xl print:text-base">
                      {exp.role[locale]}
                    </h4>
                    <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#4C4C4C] sm:mt-3.5 print:mt-2 print:space-y-1.5">
                      {exp.highlights[locale].map((point, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-3">
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0C0407]"
                            aria-hidden="true"
                          />
                          <span className="min-w-0 break-words">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6: EDUCATION, LANGUAGES & CERTIFICATIONS ACCORDION (#kredensial — Easton FAQ style) */}
        <section
          id="kredensial"
          className="scroll-mt-24 border-t border-[#E5E5E5] bg-[#F9F9F9] py-14 sm:py-20 print:border-0 print:bg-white print:py-4"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 print:px-0">
            <div className="flex flex-col justify-between gap-4 pb-8 sm:flex-row sm:items-end print:border-b print:border-neutral-900 print:pb-2">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#0C0407] sm:text-5xl print:text-xl">
                {isId ? 'Pendidikan & Sertifikasi' : 'Education & Certifications'}
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[#4C4C4C] print:hidden">
                {isId
                  ? 'Latar belakang akademis administrasi perpajakan serta sertifikasi profesional di bidang SDM dan rekrutmen.'
                  : 'Academic foundation in taxation administration paired with 2025 professional credentials in Human Resources and recruitment.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 print:gap-5">
              {/* Left Column: Education & Languages */}
              <div className="space-y-5 lg:col-span-5">
                <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 print:rounded-none print:border-0 print:p-0">
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
                    {isId ? 'Pendidikan Tinggi' : 'Education'}
                  </h3>
                  <div className="mt-4 divide-y divide-[#E5E5E5]">
                    {cv.education.map((edu) => (
                      <div key={edu.id} className="py-4 first:pt-0 last:pb-0 print-break-inside-avoid">
                        <div className="flex items-start gap-3.5">
                          <CompanyLogo company={edu.institution} logoUrl={edu.logoUrl} size="md" />
                          <div className="min-w-0 flex-1">
                            <div className="font-mono text-xs font-semibold text-[#1E3A8A] tabular-nums">
                              {edu.period}
                            </div>
                            <h4 className="mt-1 text-base font-semibold tracking-tight text-[#0C0407] sm:text-lg print:text-base">
                              {edu.degree[locale]}
                            </h4>
                            <div className="mt-0.5 text-sm text-[#333333]">{edu.field[locale]}</div>
                            <div className="mt-1 text-xs text-[#666666]">
                              {edu.institution} · {edu.location}
                            </div>
                            {edu.notes && (
                              <p className="mt-2.5 text-xs leading-relaxed text-[#4C4C4C]">
                                {edu.notes[locale]}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 print:rounded-none print:border-0 print:p-0 print-break-inside-avoid">
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
                    {isId ? 'Bahasa' : 'Languages'}
                  </h3>
                  <dl className="mt-4 space-y-2.5 text-sm">
                    {cv.languages.map((lang) => (
                      <div
                        key={lang.name.en}
                        className="flex items-center justify-between gap-4 border-b border-[#E5E5E5] pb-2.5 last:border-0 last:pb-0"
                      >
                        <dt className="font-medium text-[#0C0407]">{lang.name[locale]}</dt>
                        <dd className="text-xs text-[#666666]">{lang.proficiency[locale]}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {/* Right Column: Interactive Certifications Accordion (Easton FAQ style) */}
              <div className="lg:col-span-7">
                <div className="divide-y divide-[#E5E5E5] overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white print:rounded-none print:border-x-0">
                  {cv.certifications.map((cert) => {
                    const isOpen = openCertId === cert.id;
                    return (
                      <div key={cert.id} className="print-break-inside-avoid">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenCertId((prev) => (prev === cert.id ? '' : cert.id))
                          }
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FAFAFA] sm:px-6 sm:py-5 no-print"
                        >
                          <div className="flex min-w-0 items-start gap-3.5">
                            <CompanyLogo company={cert.issuer} size="sm" />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#666666]">
                                <span>{cert.issuer}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono font-medium text-[#1E3A8A] tabular-nums">
                                  {cert.year}
                                </span>
                                {cert.credentialId && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono text-[#4C4C4C] tabular-nums">
                                      {cert.credentialId}
                                    </span>
                                  </>
                                )}
                              </div>
                              <h3 className="mt-1 break-words text-base font-semibold tracking-tight text-[#0C0407] sm:text-lg">
                                {cert.title}
                              </h3>
                            </div>
                          </div>

                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[#4C4C4C] transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#0C0407]' : ''
                            }`}
                          />
                        </button>

                        <div
                          className={`${
                            isOpen ? 'block' : 'hidden print:block'
                          } border-t border-[#E5E5E5] bg-[#FAFAFA] px-5 py-4 sm:px-6 print:bg-white print:px-0 print:py-2`}
                        >
                          <div className="hidden print:flex items-center justify-between gap-4 text-xs font-semibold text-[#0C0407] mb-1">
                            <span>{cert.title}</span>
                            <span className="font-mono text-[#1E3A8A] tabular-nums">
                              {cert.issuer} · {cert.year}
                              {cert.credentialId ? ` · ${cert.credentialId}` : ''}
                            </span>
                          </div>

                          {cert.instructor && (
                            <div className="mb-2 text-xs text-[#666666]">
                              {isId ? 'Instruktur' : 'Instructor'}:{' '}
                              <span className="font-medium text-[#0C0407]">{cert.instructor}</span>
                            </div>
                          )}

                          <p className="text-xs leading-relaxed text-[#4C4C4C] sm:text-sm">
                            {cert.competencies[locale]}
                          </p>

                          {(cert.imageUrl || cert.pdfUrl) && (
                            <div className="mt-4 flex flex-col gap-4 border-t border-[#E5E5E5] pt-4 sm:flex-row sm:items-center sm:justify-between no-print">
                              {cert.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() => setSelectedCert(cert)}
                                  className="group relative aspect-[1.414/1] w-44 shrink-0 overflow-hidden rounded-xl border border-[#E5E5E5] bg-white text-left transition-colors hover:border-[#0C0407] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C0407]"
                                  aria-label={
                                    isId
                                      ? `Lihat sertifikat ${cert.title}`
                                      : `View certificate ${cert.title}`
                                  }
                                >
                                  <img
                                    src={cert.imageUrl}
                                    alt={cert.title}
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                                  />
                                </button>
                              )}

                              <div className="flex flex-wrap items-center gap-2.5">
                                {cert.imageUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCert(cert)}
                                    className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#E5E5E5] bg-white px-4 py-2 text-xs font-semibold text-[#0C0407] transition-colors hover:border-[#0C0407] hover:bg-[#F3F3F3]"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                    <span>{isId ? 'Lihat Sertifikat' : 'View Certificate'}</span>
                                  </button>
                                )}
                                {cert.pdfUrl && (
                                  <a
                                    href={cert.pdfUrl}
                                    download={`${cert.credentialId ?? cert.id}.pdf`}
                                    className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[#0C0407] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#333333]"
                                  >
                                    <Download className="h-3.5 w-3.5" />
                                    <span>{isId ? 'Unduh PDF' : 'Download PDF'}</span>
                                  </a>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Certificate Lightbox Modal */}
      {selectedCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs sm:p-6 no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-modal-title"
          onClick={() => setSelectedCert(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E5E5] px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#666666]">
                  <span>{selectedCert.issuer}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-medium text-[#1E3A8A] tabular-nums">
                    {selectedCert.year}
                  </span>
                  {selectedCert.credentialId && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#4C4C4C] tabular-nums">
                        {selectedCert.credentialId}
                      </span>
                    </>
                  )}
                </div>
                <h3
                  id="certificate-modal-title"
                  className="mt-1 text-base font-semibold tracking-tight text-[#0C0407] sm:text-lg"
                >
                  {selectedCert.title}
                </h3>
                {selectedCert.instructor && (
                  <p className="mt-0.5 text-xs text-[#666666]">
                    {isId ? 'Instruktur' : 'Instructor'}:{' '}
                    <span className="font-medium text-[#0C0407]">{selectedCert.instructor}</span>
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label={isId ? 'Tutup pratinjau sertifikat' : 'Close certificate preview'}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5E5E5] text-[#4C4C4C] transition-colors hover:border-[#0C0407] hover:text-[#0C0407]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto bg-[#F9F9F9] p-4 sm:p-6">
              {selectedCert.imageUrl && (
                <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white">
                  <img
                    src={selectedCert.imageUrl}
                    alt={selectedCert.title}
                    referrerPolicy="no-referrer"
                    className="mx-auto max-h-[60vh] w-auto object-contain"
                  />
                </div>
              )}
              <p className="mt-4 text-xs leading-relaxed text-[#4C4C4C] sm:text-sm">
                {selectedCert.competencies[locale]}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E5E5E5] bg-white px-5 py-3.5 sm:px-6">
              {selectedCert.pdfUrl && (
                <a
                  href={selectedCert.pdfUrl}
                  download={`${selectedCert.credentialId ?? selectedCert.id}.pdf`}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[#0C0407] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#333333]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{isId ? 'Unduh PDF Asli' : 'Download Original PDF'}</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="inline-flex min-h-[38px] items-center rounded-full border border-[#E5E5E5] bg-white px-4 py-2 text-xs font-semibold text-[#0C0407] transition-colors hover:border-[#0C0407]"
              >
                {isId ? 'Tutup' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
