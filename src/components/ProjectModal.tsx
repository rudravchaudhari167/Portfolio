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
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
          />

          {/* Dialog Panel */}
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[92svh] w-full max-w-[920px] flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-black/10 px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-[12px] text-[#71717a] tabular-nums">
                  {project.index}
                </span>
                <span className="truncate font-mono text-[11.5px] uppercase tracking-[0.12em] text-[#71717a]">
                  {project.category}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-black/10 text-[#1d1d1f] transition-colors hover:bg-[#f5f5f7] cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-5 py-6 sm:px-7 sm:py-8">
              <div className="mb-6">
                <h3
                  id="project-modal-title"
                  className="text-[clamp(1.75rem,4vw,2.6rem)] font-medium leading-[1.08] tracking-[-0.035em] text-[#1d1d1f]"
                >
                  {project.title}
                </h3>
                <p className="mt-1.5 text-[15px] text-[#52525b] sm:text-[16.5px]">
                  {project.subtitle}
                </p>
              </div>

              {/* Screenshot Preview */}
              <div
                className="overflow-hidden rounded-2xl border border-black/[0.08] p-2 sm:p-3"
                style={{ backgroundColor: project.imageSurface }}
              >
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  className="aspect-[16/10] w-full rounded-xl object-cover object-top shadow-sm"
                />
              </div>

              {/* Metrics Strip */}
              <div className="mt-6 grid grid-cols-3 gap-4 border-y border-black/10 py-4">
                {project.metrics.map((metric) => (
                  <div key={metric.label}>
                    <p className="text-[15px] font-medium tracking-[-0.02em] text-[#1d1d1f] sm:text-[17px] tabular-nums">
                      {metric.value}
                    </p>
                    <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#71717a]">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Problem & Architecture */}
              <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#71717a]">
                    Problem
                  </h4>
                  <p className="mt-2.5 text-[14.5px] leading-[1.68] text-[#3f3f46]">
                    {project.problem}
                  </p>
                </div>
                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#71717a]">
                    Architecture
                  </h4>
                  <p className="mt-2.5 text-[14.5px] leading-[1.68] text-[#3f3f46]">
                    {project.architecture}
                  </p>
                </div>
              </div>

              {/* Features */}
              <div className="mt-7">
                <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#71717a]">
                  Key Engineering Features
                </h4>
                <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {project.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 rounded-xl bg-[#f5f5f7]/80 px-3.5 py-3 text-[13.5px] leading-[1.52] text-[#27272a]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#1d1d1f]/70"
                        strokeWidth={1.75}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stack */}
              <div className="mt-7">
                <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#71717a]">
                  Technologies Used
                </h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-black/10 bg-white px-3 py-1 font-mono text-[11.5px] text-[#3f3f46]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 bg-[#fafafa] px-5 py-4 sm:px-7">
              <span className="font-mono text-[11.5px] text-[#71717a]">
                Built &amp; maintained by Rudra Chaudhari · {project.year}
              </span>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1d1d1f] px-5 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#323236]"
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
