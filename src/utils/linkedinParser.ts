import { CVData, ExperienceItem, Locale } from '../types/cv';

/**
 * Deterministic parser for copied LinkedIn profile text or plain-text resume content.
 * Updates headline, summary, experiences, and skills in the active locale while keeping
 * existing structured fields intact when sections are omitted.
 */
export function parseLinkedInTextIntoCV(
  rawText: string,
  current: CVData,
  locale: Locale
): CVData {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return current;
  }

  const next: CVData = structuredClone(current);

  const sectionMarkers = [
    { key: 'about', patterns: [/^about$/i, /^tentang$/i, /^summary$/i, /^ringkasan$/i] },
    { key: 'experience', patterns: [/^experience$/i, /^pengalaman$/i] },
    { key: 'education', patterns: [/^education$/i, /^pendidikan$/i] },
    { key: 'skills', patterns: [/^skills$/i, /^keahlian$/i, /^top skills$/i] },
  ] as const;

  type SectionKey = 'header' | 'about' | 'experience' | 'education' | 'skills';
  const buckets: Record<SectionKey, string[]> = {
    header: [],
    about: [],
    experience: [],
    education: [],
    skills: [],
  };

  let activeSection: SectionKey = 'header';
  for (const line of lines) {
    const matched = sectionMarkers.find((marker) =>
      marker.patterns.some((pattern) => pattern.test(line))
    );
    if (matched) {
      activeSection = matched.key;
      continue;
    }
    buckets[activeSection].push(line);
  }

  if (buckets.header.length > 0) {
    const candidateName = buckets.header[0];
    if (candidateName.length >= 3 && candidateName.length <= 60 && !candidateName.includes('@')) {
      next.fullName = candidateName;
      const parts = candidateName.split(/\s+/).filter(Boolean);
      if (parts.length >= 2) {
        next.initials = `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
      }
    }
    if (buckets.header.length > 1) {
      next.headline[locale] = buckets.header[1];
    }
    const locationLine = buckets.header.find(
      (l, idx) =>
        idx > 1 &&
        l.length < 60 &&
        (l.includes(',') || /indonesia|jakarta|bandung|surabaya|singapore|remote/i.test(l))
    );
    if (locationLine) {
      next.location = locationLine;
    }
  }

  if (buckets.about.length > 0) {
    next.summary[locale] = buckets.about.join(' ');
  }

  if (buckets.experience.length >= 2) {
    const parsedExperiences: ExperienceItem[] = [];
    const dateRegex =
      /(\b(?:Jan|Feb|Mar|Apr|May|Mei|Jun|Jul|Aug|Agu|Sep|Oct|Okt|Nov|Dec|Des)?\s*\d{4}\s*[-–—]\s*(?:Present|Sekarang|Current|(?:Jan|Feb|Mar|Apr|May|Mei|Jun|Jul|Aug|Agu|Sep|Oct|Okt|Nov|Dec|Des)?\s*\d{4}))/i;

    let i = 0;
    while (i < buckets.experience.length) {
      const titleLine = buckets.experience[i];
      const companyLine = buckets.experience[i + 1] || '';
      const maybeDateLine = buckets.experience[i + 2] || '';

      const dateMatch =
        maybeDateLine.match(dateRegex) ||
        companyLine.match(dateRegex) ||
        titleLine.match(dateRegex);

      if (dateMatch && i + 1 < buckets.experience.length) {
        const bullets: string[] = [];
        let cursor = maybeDateLine.match(dateRegex) ? i + 3 : i + 2;
        while (
          cursor < buckets.experience.length &&
          !(buckets.experience[cursor + 2]?.match(dateRegex) ||
            buckets.experience[cursor + 1]?.match(dateRegex))
        ) {
          const itemLine = buckets.experience[cursor].replace(/^[•\-*]\s*/, '').trim();
          if (itemLine.length > 4 && !/^\d+\s*(yr|mos|thn|bln)/i.test(itemLine)) {
            bullets.push(itemLine);
          }
          cursor += 1;
          if (bullets.length >= 4) break;
        }

        const companyClean = companyLine.split('·')[0].trim() || 'Perusahaan';
        parsedExperiences.push({
          id: `exp-imp-${parsedExperiences.length + 1}`,
          track: 'both',
          role: {
            id: titleLine,
            en: titleLine,
          },
          company: companyClean,
          employmentType: {
            id: 'Penuh Waktu',
            en: 'Full-Time',
          },
          location: next.location,
          period: dateMatch[1],
          highlights: {
            id: bullets.length > 0 ? bullets : [companyLine],
            en: bullets.length > 0 ? bullets : [companyLine],
          },
        });
        i = cursor;
      } else {
        i += 1;
      }
    }

    if (parsedExperiences.length > 0) {
      next.experiences = parsedExperiences;
    }
  }

  if (buckets.skills.length > 0) {
    const cleanedSkills = buckets.skills
      .flatMap((line) => line.split(/[·,|•]/))
      .map((item) => item.trim())
      .filter((item) => item.length > 1 && item.length < 40 && !/endorsement/i.test(item));

    if (cleanedSkills.length > 0) {
      next.skills = [
        {
          id: 'skill-imported',
          category: {
            id: 'Keahlian Utama (Impor LinkedIn)',
            en: 'Core Skills (LinkedIn Import)',
          },
          items: Array.from(new Set(cleanedSkills)).slice(0, 18),
        },
      ];
    }
  }

  return next;
}
