export type Locale = 'id' | 'en';

export type ExperienceTrack = 'all' | 'ga' | 'hr';

export interface BilingualText {
  id: string;
  en: string;
}

export interface CVMetric {
  value: BilingualText;
  label: BilingualText;
}

export interface ExperienceItem {
  id: string;
  track: 'ga' | 'hr' | 'both';
  role: BilingualText;
  company: string;
  logoUrl?: string;
  employmentType: BilingualText;
  location: string;
  period: string;
  highlights: {
    id: string[];
    en: string[];
  };
}

export interface ProjectItem {
  id: string;
  title: string;
  category: BilingualText;
  year: string;
  role: BilingualText;
  summary: BilingualText;
  impact: BilingualText;
  stack: string[];
  imageUrl?: string;
  link?: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  logoUrl?: string;
  degree: BilingualText;
  field: BilingualText;
  period: string;
  location: string;
  notes?: BilingualText;
}

export interface SkillGroup {
  id: string;
  category: BilingualText;
  items: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  credentialId?: string;
  instructor?: string;
  imageUrl?: string;
  pdfUrl?: string;
  competencies: BilingualText;
}

export interface LanguageItem {
  name: BilingualText;
  proficiency: BilingualText;
}

export interface CVData {
  fullName: string;
  initials: string;
  headline: BilingualText;
  availability: BilingualText;
  location: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  githubUrl: string;
  websiteUrl: string;
  portraitUrl: string;
  summary: BilingualText;
  metrics: CVMetric[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
}
