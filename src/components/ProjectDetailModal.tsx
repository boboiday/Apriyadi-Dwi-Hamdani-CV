import React, { useEffect } from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import { Locale, ProjectItem } from '../types/cv';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  locale: Locale;
  onClose: () => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  locale,
  onClose,
}) => {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose]);

  if (!project) return null;

  const isId = locale === 'id';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/75 p-4 backdrop-blur-xs no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#E2DDD3] bg-[#FBF9F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[#E2DDD3] bg-white px-6 py-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
              <span>{project.category[locale]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
              <span aria-hidden="true">·</span>
              <span>{project.role[locale]}</span>
            </div>
            <h2 id="project-modal-title" className="mt-1 font-serif text-2xl font-semibold text-[#18181B]">
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#57534E] transition-colors hover:bg-[#F3EFE6] hover:text-[#18181B]"
            aria-label={isId ? 'Tutup detail proyek' : 'Close project details'}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {project.imageUrl && (
          <div className="border-b border-[#E2DDD3] bg-[#EBE6DF]">
            <img
              src={project.imageUrl}
              alt={project.title}
              referrerPolicy="no-referrer"
              className="aspect-4/3 max-h-[380px] w-full object-cover"
            />
          </div>
        )}

        <div className="space-y-6 p-6 md:p-8">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#57534E]">
              {isId ? 'Ringkasan Mandat' : 'Scope Overview'}
            </h3>
            <p className="mt-2 text-base leading-relaxed text-[#18181B]">
              {project.summary[locale]}
            </p>
          </div>

          <div className="border-t border-[#E2DDD3] pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#57534E]">
              {isId ? 'Hasil Operasional' : 'Operational Outcome'}
            </h3>
            <p className="mt-2 font-serif text-lg italic leading-relaxed text-[#18181B]">
              {project.impact[locale]}
            </p>
          </div>

          <div className="border-t border-[#E2DDD3] pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#57534E]">
              {isId ? 'Lokasi & Fokus Utama' : 'Sites & Core Focus'}
            </h3>
            <p className="mt-2 font-mono text-xs text-[#18181B]">
              {project.stack.join(' · ')}
            </p>
          </div>

          {project.link && (
            <div className="flex justify-end border-t border-[#E2DDD3] pt-5">
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#1E3A8A] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#1E3A8A]/90"
              >
                {isId ? 'Buka Tautan Proyek' : 'Visit Project Link'}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
