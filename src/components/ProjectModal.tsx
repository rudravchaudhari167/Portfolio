import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Github, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.975 }}
            transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[92svh] w-full max-w-[920px] flex-col overflow-hidden rounded-t-3xl border border-[var(--rule)] bg-[var(--bg-card)] shadow-2xl will-change-transform sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--rule)] px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-[12px] text-[var(--ink-muted)] tabular-nums">
                  {project.index}
                </span>
                <span className="truncate font-mono text-[11.5px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  {project.category}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[var(--rule)] text-[var(--ink)] transition-colors hover:bg-[var(--bg-soft)] cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div data-native-scroll className="overflow-y-auto px-5 py-6 sm:px-7 sm:py-8">
              <div className="mb-6">
                <h3
                  id="project-modal-title"
                  className="text-[clamp(1.75rem,4vw,2.6rem)] font-medium leading-[1.08] tracking-[-0.035em] text-[var(--ink)]"
                >
                  {project.title}
                </h3>
                <p className="mt-1.5 text-[15px] text-[var(--ink-secondary)] sm:text-[16.5px]">
                  {project.subtitle}
                </p>
              </div>

              <div
                className="overflow-hidden rounded-2xl border border-[var(--rule)] p-2 sm:p-3"
                style={{ backgroundColor: project.imageSurface }}
              >
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  className="aspect-[16/10] w-full rounded-xl object-cover object-top shadow-sm"
                />
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[var(--rule)] py-4">
                {project.metrics.map((metric) => (
                  <div key={metric.label}>
                    <p className="text-[15px] font-medium tracking-[-0.02em] text-[var(--ink)] sm:text-[17px] tabular-nums">
                      {metric.value}
                    </p>
                    <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Problem
                  </h4>
                  <p className="mt-2.5 text-[14.5px] leading-[1.68] text-[var(--ink-soft-body)]">
                    {project.problem}
                  </p>
                </div>
                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Architecture
                  </h4>
                  <p className="mt-2.5 text-[14.5px] leading-[1.68] text-[var(--ink-soft-body)]">
                    {project.architecture}
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Key Engineering Features
                </h4>
                <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {project.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 rounded-xl bg-[var(--bg-soft)] px-3.5 py-3 text-[13.5px] leading-[1.52] text-[var(--ink-body)]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-secondary)]"
                        strokeWidth={1.75}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7">
                <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Technologies Used
                </h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[var(--rule)] bg-[var(--bg-elevated)] px-3 py-1 font-mono text-[11.5px] text-[var(--ink-soft-body)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] bg-[var(--bg-elevated)] px-5 py-4 sm:px-7">
              <span className="font-mono text-[11.5px] text-[var(--ink-muted)]">
                Built &amp; maintained by Rudra Chaudhari · {project.year}
              </span>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent-btn-bg)] px-5 py-2.5 text-[13.5px] font-medium text-[var(--accent-btn-fg)] transition-colors hover:bg-[var(--accent-btn-bg-hover)]"
              >
                <Github className="h-4 w-4" strokeWidth={1.75} />
                View Source on GitHub
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
