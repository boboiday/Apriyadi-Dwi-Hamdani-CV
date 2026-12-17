import React, { useState } from 'react';
import { X, Plus, Trash2, Download, Upload, RotateCcw, Sparkles } from 'lucide-react';
import { CVData, Locale } from '../types/cv';
import { parseLinkedInTextIntoCV } from '../utils/linkedinParser';

interface CVEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  cv: CVData;
  locale: Locale;
  onSave: (updated: CVData) => void;
  onReset: () => void;
}

type EditorTab = 'profile' | 'experience' | 'projects' | 'education' | 'import';

export const CVEditorModal: React.FC<CVEditorModalProps> = ({
  isOpen,
  onClose,
  cv,
  locale,
  onSave,
  onReset,
}) => {
  const [draft, setDraft] = useState<CVData>(() => structuredClone(cv));
  const [activeTab, setActiveTab] = useState<EditorTab>('profile');
  const [linkedInPaste, setLinkedInPaste] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const isId = locale === 'id';

  const handleSave = () => {
    onSave(draft);
    onClose();
  };

  const handleParseLinkedIn = () => {
    if (!linkedInPaste.trim()) return;
    const parsed = parseLinkedInTextIntoCV(linkedInPaste, draft, locale);
    setDraft(parsed);
    setActiveTab('profile');
    setStatusMessage(
      isId
        ? 'Teks LinkedIn berhasil diparsing ke draf CV. Periksa lalu simpan perubahan.'
        : 'LinkedIn text parsed into CV draft. Review and save your changes.'
    );
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cv-apriyadi-hamdani.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as CVData;
        if (parsed && parsed.fullName && Array.isArray(parsed.experiences)) {
          setDraft(parsed);
          setStatusMessage(
            isId ? 'Berkas JSON CV berhasil dimuat.' : 'CV JSON file loaded successfully.'
          );
        }
      } catch {
        setStatusMessage(isId ? 'Format JSON tidak valid.' : 'Invalid JSON file format.');
      }
    };
    reader.readAsText(file);
  };

  const addExperience = () => {
    setDraft((prev) => ({
      ...prev,
      experiences: [
        {
          id: `exp-${Date.now()}`,
          track: 'both',
          role: { id: 'Posisi Baru', en: 'New Role' },
          company: 'Nama Perusahaan',
          employmentType: { id: 'Penuh Waktu', en: 'Full-Time' },
          location: prev.location,
          period: '2025 — Sekarang',
          highlights: {
            id: ['Jelaskan pencapaian utama dan dampak terukur Anda di sini.'],
            en: ['Describe your key achievement and measurable impact here.'],
          },
        },
        ...prev.experiences,
      ],
    }));
  };

  const addProject = () => {
    setDraft((prev) => ({
      ...prev,
      projects: [
        {
          id: `proj-${Date.now()}`,
          title: 'Proyek Baru',
          category: { id: 'Rekayasa Perangkat Lunak', en: 'Software Engineering' },
          year: '2026',
          role: { id: 'Lead Engineer', en: 'Lead Engineer' },
          summary: {
            id: 'Ringkasan singkat arsitektur dan tujuan proyek.',
            en: 'Brief summary of project architecture and goals.',
          },
          impact: {
            id: 'Dampak utama proyek terhadap pengguna atau bisnis.',
            en: 'Primary impact on users or business outcomes.',
          },
          stack: ['TypeScript', 'React', 'Cloudflare Workers'],
        },
        ...prev.projects,
      ],
    }));
  };

  const tabs: { key: EditorTab; label: string }[] = [
    { key: 'profile', label: isId ? 'Profil & Kontak' : 'Profile & Contact' },
    { key: 'experience', label: isId ? 'Pengalaman' : 'Experience' },
    { key: 'projects', label: isId ? 'Proyek' : 'Projects' },
    { key: 'education', label: isId ? 'Pendidikan & Keahlian' : 'Education & Skills' },
    { key: 'import', label: isId ? 'Impor LinkedIn / JSON' : 'Import LinkedIn / JSON' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/60 p-4 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-editor-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#E2DDD3] bg-[#FBF9F5] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E2DDD3] bg-white px-6 py-4">
          <div>
            <h2 id="cv-editor-title" className="font-serif text-xl font-semibold text-[#18181B]">
              {isId ? 'Sunting Isi Curriculum Vitae' : 'Edit Curriculum Vitae Content'}
            </h2>
            <p className="mt-0.5 text-xs text-[#57534E]">
              {isId
                ? 'Perubahan tersimpan otomatis di browser Anda dan dapat diekspor ke JSON sebelum deploy.'
                : 'Changes are saved locally in your browser and can be exported to JSON before deploying.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#57534E] transition-colors hover:bg-[#F3EFE6] hover:text-[#18181B]"
            aria-label={isId ? 'Tutup editor' : 'Close editor'}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1 border-b border-[#E2DDD3] bg-[#F3EFE6]/60 px-6 py-2.5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-[#18181B] text-white'
                  : 'text-[#57534E] hover:bg-white/80 hover:text-[#18181B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {statusMessage && (
          <div className="border-b border-[#1E3A8A]/20 bg-[#1E3A8A]/5 px-6 py-2.5 text-xs font-medium text-[#1E3A8A]">
            {statusMessage}
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  {isId ? 'Nama Lengkap' : 'Full Name'}
                </label>
                <input
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#D6CEBE] bg-white px-3.5 py-2 text-sm text-[#18181B] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  {isId ? 'Lokasi' : 'Location'}
                </label>
                <input
                  type="text"
                  value={draft.location}
                  onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#D6CEBE] bg-white px-3.5 py-2 text-sm text-[#18181B] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#18181B]">
                  {isId ? `Jabatan / Headline (${locale.toUpperCase()})` : `Role / Headline (${locale.toUpperCase()})`}
                </label>
                <input
                  type="text"
                  value={draft.headline[locale]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      headline: { ...draft.headline, [locale]: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#D6CEBE] bg-white px-3.5 py-2 text-sm text-[#18181B] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#18181B]">
                  {isId ? `Ringkasan Profil (${locale.toUpperCase()})` : `Profile Summary (${locale.toUpperCase()})`}
                </label>
                <textarea
                  rows={4}
                  value={draft.summary[locale]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      summary: { ...draft.summary, [locale]: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#D6CEBE] bg-white px-3.5 py-2 text-sm leading-relaxed text-[#18181B] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">Email</label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#D6CEBE] bg-white px-3.5 py-2 text-sm text-[#18181B] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  {isId ? 'Nomor Telepon / WhatsApp' : 'Phone / WhatsApp'}
                </label>
                <input
                  type="text"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#D6CEBE] bg-white px-3.5 py-2 text-sm text-[#18181B] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">LinkedIn URL</label>
                <input
                  type="url"
                  value={draft.linkedinUrl}
                  onChange={(e) => setDraft({ ...draft, linkedinUrl: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#D6CEBE] bg-white px-3.5 py-2 text-sm text-[#18181B] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  {isId ? 'Domain Target (Cloudflare)' : 'Target Domain (Cloudflare)'}
                </label>
                <input
                  type="url"
                  value={draft.websiteUrl}
                  onChange={(e) => setDraft({ ...draft, websiteUrl: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#D6CEBE] bg-white px-3.5 py-2 text-sm text-[#18181B] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'experience' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#57534E]">
                  {isId
                    ? 'Kelola riwayat pengalaman profesional Anda.'
                    : 'Manage your professional work experience.'}
                </p>
                <button
                  type="button"
                  onClick={addExperience}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E3A8A]/90"
                >
                  <Plus className="h-4 w-4" />
                  {isId ? 'Tambah Pengalaman' : 'Add Experience'}
                </button>
              </div>

              {draft.experiences.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="rounded-lg border border-[#E2DDD3] bg-white p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#E2DDD3] pb-3">
                    <span className="font-mono text-xs text-[#57534E] tabular-nums">
                      0{idx + 1}. {exp.company}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          experiences: draft.experiences.filter((item) => item.id !== exp.id),
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {isId ? 'Hapus' : 'Remove'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? `Posisi (${locale.toUpperCase()})` : `Role (${locale.toUpperCase()})`}
                      </label>
                      <input
                        type="text"
                        value={exp.role[locale]}
                        onChange={(e) => {
                          const updated = [...draft.experiences];
                          updated[idx] = {
                            ...exp,
                            role: { ...exp.role, [locale]: e.target.value },
                          };
                          setDraft({ ...draft, experiences: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'Perusahaan' : 'Company'}
                      </label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => {
                          const updated = [...draft.experiences];
                          updated[idx] = { ...exp, company: e.target.value };
                          setDraft({ ...draft, experiences: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'Periode' : 'Period'}
                      </label>
                      <input
                        type="text"
                        value={exp.period}
                        onChange={(e) => {
                          const updated = [...draft.experiences];
                          updated[idx] = { ...exp, period: e.target.value };
                          setDraft({ ...draft, experiences: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'Lokasi' : 'Location'}
                      </label>
                      <input
                        type="text"
                        value={exp.location}
                        onChange={(e) => {
                          const updated = [...draft.experiences];
                          updated[idx] = { ...exp, location: e.target.value };
                          setDraft({ ...draft, experiences: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'URL Logo Perusahaan (opsional)' : 'Company Logo URL (optional)'}
                      </label>
                      <input
                        type="url"
                        value={exp.logoUrl || ''}
                        placeholder="https://..."
                        onChange={(e) => {
                          const updated = [...draft.experiences];
                          updated[idx] = { ...exp, logoUrl: e.target.value || undefined };
                          setDraft({ ...draft, experiences: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId
                          ? 'Poin Pencapaian (satu poin per baris)'
                          : 'Key Highlights (one bullet per line)'}
                      </label>
                      <textarea
                        rows={3}
                        value={exp.highlights[locale].join('\n')}
                        onChange={(e) => {
                          const updated = [...draft.experiences];
                          updated[idx] = {
                            ...exp,
                            highlights: {
                              ...exp.highlights,
                              [locale]: e.target.value.split('\n').filter((line) => line.trim()),
                            },
                          };
                          setDraft({ ...draft, experiences: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm leading-relaxed focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#57534E]">
                  {isId ? 'Proyek atau studi kasus unggulan.' : 'Featured projects and case studies.'}
                </p>
                <button
                  type="button"
                  onClick={addProject}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E3A8A]/90"
                >
                  <Plus className="h-4 w-4" />
                  {isId ? 'Tambah Proyek' : 'Add Project'}
                </button>
              </div>

              {draft.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="rounded-lg border border-[#E2DDD3] bg-white p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#E2DDD3] pb-3">
                    <span className="font-mono text-xs text-[#57534E] tabular-nums">
                      0{idx + 1}. {proj.title}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          projects: draft.projects.filter((item) => item.id !== proj.id),
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {isId ? 'Hapus' : 'Remove'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'Nama Proyek' : 'Project Title'}
                      </label>
                      <input
                        type="text"
                        value={proj.title}
                        onChange={(e) => {
                          const updated = [...draft.projects];
                          updated[idx] = { ...proj, title: e.target.value };
                          setDraft({ ...draft, projects: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'Tahun' : 'Year'}
                      </label>
                      <input
                        type="text"
                        value={proj.year}
                        onChange={(e) => {
                          const updated = [...draft.projects];
                          updated[idx] = { ...proj, year: e.target.value };
                          setDraft({ ...draft, projects: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'Ringkasan' : 'Summary'}
                      </label>
                      <textarea
                        rows={2}
                        value={proj.summary[locale]}
                        onChange={(e) => {
                          const updated = [...draft.projects];
                          updated[idx] = {
                            ...proj,
                            summary: { ...proj.summary, [locale]: e.target.value },
                          };
                          setDraft({ ...draft, projects: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'Dampak / Hasil' : 'Impact / Outcome'}
                      </label>
                      <input
                        type="text"
                        value={proj.impact[locale]}
                        onChange={(e) => {
                          const updated = [...draft.projects];
                          updated[idx] = {
                            ...proj,
                            impact: { ...proj.impact, [locale]: e.target.value },
                          };
                          setDraft({ ...draft, projects: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'Teknologi (pisahkan dengan koma)' : 'Tech Stack (comma-separated)'}
                      </label>
                      <input
                        type="text"
                        value={proj.stack.join(', ')}
                        onChange={(e) => {
                          const updated = [...draft.projects];
                          updated[idx] = {
                            ...proj,
                            stack: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          setDraft({ ...draft, projects: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'education' && (
            <div className="space-y-6">
              {draft.education.map((edu, idx) => (
                <div
                  key={edu.id}
                  className="rounded-lg border border-[#E2DDD3] bg-white p-5 space-y-4"
                >
                  <h3 className="text-sm font-semibold text-[#18181B]">
                    {isId ? 'Pendidikan' : 'Education'} #{idx + 1}
                  </h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'Institusi / Kampus' : 'Institution'}
                      </label>
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) => {
                          const updated = [...draft.education];
                          updated[idx] = { ...edu, institution: e.target.value };
                          setDraft({ ...draft, education: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'Periode' : 'Period'}
                      </label>
                      <input
                        type="text"
                        value={edu.period}
                        onChange={(e) => {
                          const updated = [...draft.education];
                          updated[idx] = { ...edu, period: e.target.value };
                          setDraft({ ...draft, education: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'Gelar' : 'Degree'}
                      </label>
                      <input
                        type="text"
                        value={edu.degree[locale]}
                        onChange={(e) => {
                          const updated = [...draft.education];
                          updated[idx] = {
                            ...edu,
                            degree: { ...edu.degree, [locale]: e.target.value },
                          };
                          setDraft({ ...draft, education: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#18181B]">
                        {isId ? 'Program Studi / Bidang' : 'Field of Study'}
                      </label>
                      <input
                        type="text"
                        value={edu.field[locale]}
                        onChange={(e) => {
                          const updated = [...draft.education];
                          updated[idx] = {
                            ...edu,
                            field: { ...edu.field, [locale]: e.target.value },
                          };
                          setDraft({ ...draft, education: updated });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <div className="rounded-lg border border-[#E2DDD3] bg-white p-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#18181B]">
                  {isId ? 'Kelompok Keahlian' : 'Skill Groups'}
                </h3>
                {draft.skills.map((group, idx) => (
                  <div key={group.id} className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <input
                      type="text"
                      value={group.category[locale]}
                      onChange={(e) => {
                        const updated = [...draft.skills];
                        updated[idx] = {
                          ...group,
                          category: { ...group.category, [locale]: e.target.value },
                        };
                        setDraft({ ...draft, skills: updated });
                      }}
                      className="rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm font-medium focus:border-[#1E3A8A] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={group.items.join(', ')}
                      onChange={(e) => {
                        const updated = [...draft.skills];
                        updated[idx] = {
                          ...group,
                          items: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        setDraft({ ...draft, skills: updated });
                      }}
                      className="md:col-span-2 rounded-lg border border-[#D6CEBE] px-3 py-2 text-sm focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'import' && (
            <div className="space-y-6">
              <div className="rounded-lg border border-[#E2DDD3] bg-white p-5">
                <h3 className="font-serif text-lg font-medium text-[#18181B]">
                  {isId
                    ? 'Tempel Teks Profil LinkedIn Anda'
                    : 'Paste Your LinkedIn Profile Text'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                  {isId
                    ? 'Buka linkedin.com/in/apriyadi/, salin teks dari bagian Nama, About/Tentang, Experience/Pengalaman, dan Skills, lalu tempel di bawah untuk mengisi CV secara otomatis.'
                    : 'Open linkedin.com/in/apriyadi/, copy the text from your Name, About, Experience, and Skills sections, and paste below to auto-populate the CV.'}
                </p>
                <textarea
                  rows={8}
                  value={linkedInPaste}
                  onChange={(e) => setLinkedInPaste(e.target.value)}
                  placeholder={
                    isId
                      ? 'Contoh:\nApriyadi Hamdani\nSenior Full-Stack Engineer\nJakarta, Indonesia\n\nAbout\nRingkasan pengalaman Anda...\n\nExperience\nLead Engineer\nPerusahaan XYZ\n2023 - Present\n- Membangun sistem...'
                      : 'Example:\nApriyadi Hamdani\nSenior Full-Stack Engineer\nJakarta, Indonesia\n\nAbout\nYour summary...\n\nExperience\nLead Engineer\nCompany XYZ\n2023 - Present\n- Built systems...'
                  }
                  className="mt-3 w-full rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] p-3.5 font-mono text-xs leading-relaxed text-[#18181B] focus:border-[#1E3A8A] focus:outline-none"
                />
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={handleParseLinkedIn}
                    className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E3A8A]/90"
                  >
                    <Sparkles className="h-4 w-4" />
                    {isId ? 'Proses Teks ke Draf CV' : 'Parse Text into Draft'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-[#E2DDD3] bg-white p-5">
                  <h4 className="text-sm font-semibold text-[#18181B]">
                    {isId ? 'Ekspor Data CV (JSON)' : 'Export CV Data (JSON)'}
                  </h4>
                  <p className="mt-1 text-xs text-[#57534E]">
                    {isId
                      ? 'Simpan cadangan atau salin ke proyek sebelum deploy.'
                      : 'Download a backup or commit before deploying.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleExportJSON}
                    className="mt-4 inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#D6CEBE] bg-white px-4 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F3EFE6]"
                  >
                    <Download className="h-4 w-4" />
                    {isId ? 'Unduh JSON' : 'Download JSON'}
                  </button>
                </div>

                <div className="rounded-lg border border-[#E2DDD3] bg-white p-5">
                  <h4 className="text-sm font-semibold text-[#18181B]">
                    {isId ? 'Impor Data CV (JSON)' : 'Import CV Data (JSON)'}
                  </h4>
                  <p className="mt-1 text-xs text-[#57534E]">
                    {isId
                      ? 'Muat ulang file cv-apriyadi-hamdani.json Anda.'
                      : 'Load your saved cv-apriyadi-hamdani.json file.'}
                  </p>
                  <label className="mt-4 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#D6CEBE] bg-white px-4 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F3EFE6]">
                    <Upload className="h-4 w-4" />
                    {isId ? 'Pilih Berkas JSON' : 'Choose JSON File'}
                    <input
                      type="file"
                      accept="application/json"
                      onChange={handleImportJSON}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DDD3] bg-white px-6 py-4">
          <button
            type="button"
            onClick={() => {
              onReset();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-[#57534E] transition-colors hover:bg-[#F3EFE6] hover:text-[#18181B]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isId ? 'Reset ke Bawaan' : 'Reset Default'}
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="whitespace-nowrap shrink-0 rounded-lg border border-[#D6CEBE] px-4 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F3EFE6]"
            >
              {isId ? 'Batal' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="whitespace-nowrap shrink-0 rounded-lg bg-[#1E3A8A] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E3A8A]/90"
            >
              {isId ? 'Simpan Perubahan' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
