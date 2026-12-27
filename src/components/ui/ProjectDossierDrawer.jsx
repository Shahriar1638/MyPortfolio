import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, CheckCircle2, Compass, Layers } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { StatusChip } from './StatusChip';
import { SkillChip } from './SkillChip';

export function ProjectDossierDrawer({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-[80] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Project dossier: ${project.title}`}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/72 backdrop-blur-xs"
          />

          {/* Slide-over Endfield Tactical Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-2xl h-full bg-(--color-bg) border-l border-(--color-border-mid) flex flex-col overflow-hidden"
          >
            {/* Top Header */}
            <div className="px-6 py-4 border-b border-(--color-border) bg-(--color-surface) flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="clip-chamfer-badge bg-(--color-accent) text-(--color-on-accent) font-mono text-[10px] font-bold tracking-[0.18em] px-2.5 py-0.5 uppercase">
                  {project.code}
                </span>
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-(--color-ink-muted)">
                  {project.typeLabel} · {project.period}
                </span>
                <StatusChip status={project.status} />
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project dossier"
                className="w-8 h-8 flex items-center justify-center border border-(--color-border) bg-(--color-bg) hover:border-(--color-accent) text-(--color-ink) transition-colors cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div data-lenis-prevent className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-7">
              <div>
                <h3 className="font-display font-extrabold text-3xl sm:text-4xl uppercase tracking-[0.02em] text-(--color-ink) leading-tight">
                  {project.title}
                </h3>
                <p className="font-body text-[14.5px] text-(--color-ink-secondary) leading-relaxed mt-3">
                  {project.summary}
                </p>
              </div>

              {/* True 16:9 Screenshot Frame */}
              {project.image && (
                <div className="tactical-frame border border-(--color-border) bg-(--color-surface) overflow-hidden w-full aspect-video relative">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              )}

              {/* Metrics Grid */}
              {project.metrics?.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {project.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="border border-(--color-border) bg-(--color-surface) px-3.5 py-2.5"
                    >
                      <span className="block font-mono text-[9px] tracking-[0.18em] uppercase text-(--color-ink-muted)">
                        {m.label}
                      </span>
                      <span
                        className="font-mono text-sm font-bold tracking-[0.08em] uppercase"
                        style={{
                          color:
                            m.tone === 'delta'
                              ? 'var(--color-delta)'
                              : m.tone === 'amber'
                                ? 'var(--color-amber)'
                                : 'var(--color-data)',
                        }}
                      >
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Engineering Achievements */}
              <div>
                <div className="flex items-center gap-2 mb-3.5">
                  <CheckCircle2 size={14} className="text-(--color-accent)" />
                  <h4 className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase text-(--color-ink)">
                    ENGINEERING ARCHITECTURE &amp; ACHIEVEMENTS
                  </h4>
                </div>
                <ul className="space-y-3">
                  {project.achievements.map((point) => (
                    <li
                      key={point}
                      className="border border-(--color-border) bg-(--color-surface)/70 p-3.5 font-body text-[13.5px] text-(--color-ink-secondary) leading-relaxed flex items-start gap-3"
                    >
                      <span className="font-mono text-(--color-accent) text-xs mt-0.5 shrink-0">
                        ▸
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stack Breakdown with Animated Icons + Names */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Layers size={14} className="text-(--color-data)" />
                  <h4 className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase text-(--color-ink)">
                    TECHNOLOGY STACK
                  </h4>
                </div>
                <p className="font-mono text-[11px] text-(--color-ink-muted) mb-3 leading-relaxed">
                  {project.stackSummary}
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.tech.map((t) => (
                    <SkillChip key={t} label={t} size="sm" />
                  ))}
                </div>
              </div>

              {/* Roadmap */}
              {project.roadmap && (
                <div className="border border-(--color-border) bg-(--color-surface) p-4 flex items-start gap-3">
                  <Compass size={16} className="text-(--color-amber) shrink-0 mt-0.5" />
                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-(--color-amber) font-semibold mb-1">
                      NEXT ROADMAP VECTOR
                    </span>
                    <p className="font-body text-[13px] text-(--color-ink-secondary) leading-relaxed">
                      {project.roadmap}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Action Footer */}
            <div className="px-6 py-4 border-t border-(--color-border) bg-(--color-surface) flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="clip-chamfer-sm inline-flex items-center gap-2 px-5 py-2.5 bg-(--color-accent) text-(--color-on-accent) hover:bg-(--color-accent-hover) font-mono text-[11px] font-bold tracking-[0.16em] uppercase transition-colors"
                  >
                    LAUNCH LIVE <ExternalLink size={13} />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 border border-(--color-border-mid) bg-(--color-bg) hover:border-(--color-ink) font-mono text-[11px] tracking-[0.16em] uppercase text-(--color-ink) transition-colors"
                  >
                    <FaGithub size={13} /> SOURCE CODE
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="font-mono text-[10px] tracking-[0.18em] uppercase text-(--color-ink-muted) hover:text-(--color-ink) cursor-pointer"
              >
                ESC // CLOSE
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
