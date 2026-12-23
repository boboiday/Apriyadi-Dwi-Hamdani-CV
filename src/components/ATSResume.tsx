import React from 'react';
import { CVData, Locale } from '../types/cv';

interface ATSResumeProps {
  cv: CVData;
  locale: Locale;
}

/**
 * Dedicated print-only, single-column, ATS-friendly executive resume layout.
 * - No photo, no logos, no multi-column tables, no background fills.
 * - Uses standard semantic headings and native list-disc bullets so text
 *   parses cleanly in Workday, Greenhouse, Lever, JobStreet, and Glints,
 *   and prints crisp bullets even with "Background graphics" disabled.
 */
export const ATSResume: React.FC<ATSResumeProps> = ({ cv, locale }) => {
  const isId = locale === 'id';
  const linkedinDisplay = cv.linkedinUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

  const labels = {
    summary: isId ? 'RINGKASAN PROFESIONAL' : 'PROFESSIONAL SUMMARY',
    skills: isId ? 'KOMPETENSI UTAMA' : 'CORE COMPETENCIES',
    experience: isId ? 'PENGALAMAN PROFESIONAL' : 'PROFESSIONAL EXPERIENCE',
    education: isId ? 'PENDIDIKAN' : 'EDUCATION',
    certifications: isId ? 'SERTIFIKASI' : 'CERTIFICATIONS',
    languages: isId ? 'BAHASA' : 'LANGUAGES',
    instructor: isId ? 'Instruktur' : 'Instructor',
  };

  return (
    <article
      aria-label={isId ? 'Versi cetak CV ATS-friendly' : 'Printable ATS-friendly resume'}
      className="hidden print:block ats-resume mx-auto w-full bg-white text-[#111111]"
    >
      {/* Header — Pure Text, Zero Photo, Single Clean Contact Line */}
      <header className="border-b-[1.5px] border-[#111111] pb-2.5">
        <h1 className="text-[19pt] font-bold leading-tight tracking-[-0.02em] text-[#000000]">
          {cv.fullName}
        </h1>
        <p className="mt-0.5 text-[9.8pt] font-semibold tracking-[0.01em] text-[#222222]">
          {cv.headline[locale]}
        </p>
        <p className="mt-1.5 text-[8.6pt] leading-snug text-[#333333]">
          <span>{cv.location}</span>
          <span className="mx-1.5 text-[#777777]">|</span>
          <a href={`tel:${cv.phone.replace(/\s+/g, '')}`} className="tabular-nums text-[#111111]">
            {cv.phone}
          </a>
          <span className="mx-1.5 text-[#777777]">|</span>
          <a href={`mailto:${cv.email}`} className="text-[#111111]">
            {cv.email}
          </a>
          <span className="mx-1.5 text-[#777777]">|</span>
          <a href={cv.linkedinUrl} className="text-[#111111]">
            {linkedinDisplay}
          </a>
        </p>
      </header>

      {/* 1. Professional Summary */}
      <section className="mt-3.5">
        <h2 className="ats-section-heading">{labels.summary}</h2>
        <p className="mt-1.5 text-[8.9pt] leading-[1.42] text-[#222222] text-left">
          {cv.summary[locale]}
        </p>
      </section>

      {/* 2. Core Competencies (high-signal ATS keyword section) */}
      <section className="mt-3.5">
        <h2 className="ats-section-heading">{labels.skills}</h2>
        <div className="mt-1.5 space-y-1 text-[8.7pt] leading-[1.38] text-[#222222]">
          {cv.skills.map((group) => (
            <p key={group.id}>
              <strong className="font-semibold text-[#000000]">
                {group.category[locale]}:{' '}
              </strong>
              <span>{group.items.join(', ')}</span>
            </p>
          ))}
        </div>
      </section>

      {/* 3. Professional Experience — Strictly Single Column */}
      <section className="mt-3.5">
        <h2 className="ats-section-heading">{labels.experience}</h2>
        <div className="mt-2 space-y-3">
          {cv.experiences.map((exp) => (
            <div key={exp.id} className="print-break-inside-avoid">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[9.6pt] font-bold leading-snug text-[#000000]">
                  {exp.role[locale]}
                </h3>
                <span className="shrink-0 whitespace-nowrap text-[8.6pt] font-semibold text-[#222222] tabular-nums">
                  {exp.period}
                </span>
              </div>
              <p className="mt-0.5 text-[8.6pt] leading-snug text-[#333333]">
                <span className="font-medium text-[#111111]">{exp.company}</span>
                <span className="mx-1.5 text-[#777777]">·</span>
                <span>{exp.employmentType[locale]}</span>
                <span className="mx-1.5 text-[#777777]">·</span>
                <span>{exp.location}</span>
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[8.7pt] leading-[1.38] text-[#222222]">
                {exp.highlights[locale].map((point, idx) => (
                  <li key={idx} className="pl-0.5">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Education */}
      <section className="mt-3.5 print-break-inside-avoid">
        <h2 className="ats-section-heading">{labels.education}</h2>
        <div className="mt-1.5 space-y-2">
          {cv.education.map((edu) => (
            <div key={edu.id}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[9.4pt] font-bold text-[#000000]">
                  {edu.degree[locale]} — {edu.field[locale]}
                </h3>
                <span className="shrink-0 whitespace-nowrap text-[8.6pt] font-semibold text-[#222222] tabular-nums">
                  {edu.period}
                </span>
              </div>
              <p className="mt-0.5 text-[8.6pt] text-[#333333]">
                <span className="font-medium text-[#111111]">{edu.institution}</span>
                <span className="mx-1.5 text-[#777777]">·</span>
                <span>{edu.location}</span>
              </p>
              {edu.notes && (
                <p className="mt-0.5 text-[8.5pt] leading-[1.36] text-[#333333]">
                  {edu.notes[locale]}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 5. Certifications */}
      <section className="mt-3.5">
        <h2 className="ats-section-heading">{labels.certifications}</h2>
        <div className="mt-1.5 space-y-2">
          {cv.certifications.map((cert) => (
            <div key={cert.id} className="print-break-inside-avoid">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[9pt] font-bold leading-snug text-[#000000]">
                  {cert.title}
                </h3>
                <span className="shrink-0 whitespace-nowrap text-[8.3pt] font-semibold text-[#222222] tabular-nums">
                  {cert.issuer} · {cert.year}
                </span>
              </div>
              <p className="text-[8.3pt] leading-snug text-[#444444]">
                {cert.credentialId && (
                  <span>
                    ID: <span className="tabular-nums font-medium text-[#222222]">{cert.credentialId}</span>
                  </span>
                )}
                {cert.credentialId && cert.instructor && (
                  <span className="mx-1.5 text-[#777777]">·</span>
                )}
                {cert.instructor && (
                  <span>
                    {labels.instructor}: {cert.instructor}
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-[8.4pt] leading-[1.36] text-[#222222]">
                {cert.competencies[locale]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Languages */}
      <section className="mt-3.5 print-break-inside-avoid">
        <h2 className="ats-section-heading">{labels.languages}</h2>
        <p className="mt-1.5 text-[8.7pt] text-[#222222]">
          {cv.languages.map((lang, idx) => (
            <React.Fragment key={lang.name.en}>
              {idx > 0 && <span className="mx-2 text-[#777777]">|</span>}
              <strong className="font-semibold text-[#000000]">{lang.name[locale]}</strong>
              <span> ({lang.proficiency[locale]})</span>
            </React.Fragment>
          ))}
        </p>
      </section>
    </article>
  );
};
