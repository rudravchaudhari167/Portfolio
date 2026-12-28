import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Github } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolioData';
import { ProjectModal } from './ProjectModal';
import { ProjectRoadmap } from './ProjectRoadmap';
import { FadeUp, LineReveal } from './TextReveal';

export function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  return (
    <section
      id="work"
      className="overflow-x-clip bg-[var(--bg)] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32 xl:pr-[136px]"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Heading */}
        <div className="mb-14 flex flex-col gap-4 sm:mb-20 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <FadeUp>
              <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Selected Works
              </p>
            </FadeUp>
            <h2 className="mt-3 text-[clamp(2rem,4.6vw,3.75rem)] font-normal leading-[1.04] tracking-[-0.038em] text-[var(--ink)]">
              <LineReveal delay={0.05}>
                Featured{' '}
                <span className="font-serif italic font-normal tracking-[-0.02em]">
                  projects
                </span>
                .
              </LineReveal>
            </h2>
          </div>
        </div>

        {/* Numbered Project Rows + Scroll-Drawn Minimal Map */}
        <div
          ref={listRef}
          className="relative divide-y divide-[var(--rule)] border-y border-[var(--rule)]"
        >
          <ProjectRoadmap containerRef={listRef} />
          {PROJECTS.map((project, idx) => {
            const reverseDesktop = idx % 2 === 1;
            const imageFromX = reverseDesktop ? 76 : -76;
            const textFromX = reverseDesktop ? 56 : -56;
            const textEase = [0.16, 1, 0.3, 1] as const;
            const slideProps = (delay: number) => ({
              initial: { opacity: 0, x: textFromX },
              whileInView: { opacity: 1, x: 0 },
              viewport: { once: false, amount: 'some' as const },
              transition: { duration: 0.92, delay, ease: textEase },
            });
            return (
              <article
                key={project.id}
                className="relative z-10 grid grid-cols-1 gap-8 py-12 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-20"
              >
                {/* Preview Image — glides in from left or right on every scroll */}
                <motion.div
                  initial={{ opacity: 0, x: imageFromX, scale: 0.965 }}
                  whileInView={{ opacity: 1, x: 0, scale: 1 }}
                  viewport={{ once: false, amount: 0.15 }}
                  transition={{ duration: 1.05, ease: textEase }}
                  className={`lg:col-span-7 will-change-transform ${
                    reverseDesktop ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <button
                    type="button"
                    data-no-ripple
                    onClick={() => setSelectedProject(project)}
                    aria-label={`Inspect ${project.title} case study`}
                    className="group relative block w-full overflow-hidden rounded-2xl border border-[var(--rule)] p-3 text-left transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[var(--rule-strong)] sm:rounded-3xl sm:p-5 cursor-pointer"
                    style={{ backgroundColor: project.imageSurface }}
                  >
                    <div className="overflow-hidden rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] sm:rounded-2xl">
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        width={1280}
                        height={800}
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        decoding={idx === 0 ? 'sync' : 'async'}
                        className="aspect-[16/10] w-full object-cover object-top transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-3.5 flex items-center justify-between px-1">
                      <span
                        className={`font-mono text-[11px] uppercase tracking-[0.14em] ${
                          project.id === 'frost' ? 'text-white/65' : 'text-[#52525b]'
                        }`}
                      >
                        {project.index} / {project.title}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[12px] font-medium transition-transform duration-300 group-hover:translate-x-0.5 ${
                          project.id === 'frost' ? 'text-white/90' : 'text-[#1d1d1f]'
                        }`}
                      >
                        Case Study
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </span>
                    </div>
                  </button>
                </motion.div>

                {/* Metadata & Narrative — slides in from the same side as its image */}
                <div
                  className={`flex flex-col lg:col-span-5 ${
                    reverseDesktop ? 'lg:order-1 lg:pr-4' : 'lg:order-2 lg:pl-4'
                  }`}
                >
                  <motion.div
                    {...slideProps(0.04)}
                    className="flex items-center justify-between gap-4 will-change-transform"
                  >
                    <span className="font-mono text-[12px] font-medium text-[var(--ink)] tabular-nums">
                      {project.index}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                      {project.category} · {project.year}
                    </span>
                  </motion.div>

                  <motion.h3
                    {...slideProps(0.09)}
                    className="mt-4 text-[clamp(1.85rem,3.6vw,2.85rem)] font-normal leading-[1.06] tracking-[-0.035em] text-[var(--ink)] will-change-transform"
                  >
                    <LineReveal delay={0.08}>{project.title}</LineReveal>
                  </motion.h3>
                  <motion.p
                    {...slideProps(0.14)}
                    className="mt-1.5 text-[14.5px] font-medium text-[var(--ink-secondary)] will-change-transform"
                  >
                    {project.subtitle}
                  </motion.p>

                  <motion.p
                    {...slideProps(0.19)}
                    className="mt-5 text-[15px] leading-[1.68] text-[var(--ink-soft-body)] will-change-transform"
                  >
                    {project.summary}
                  </motion.p>

                  {/* Metrics mini row */}
                  <motion.div
                    {...slideProps(0.24)}
                    className="mt-6 grid grid-cols-3 gap-3 border-y border-[var(--rule-subtle)] py-4 will-change-transform"
                  >
                    {project.metrics.map((metric) => (
                      <div key={metric.label}>
                        <p className="text-[13.5px] font-medium tracking-[-0.02em] text-[var(--ink)] sm:text-[14.5px] tabular-nums">
                          {metric.value}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                          {metric.label}
                        </p>
                      </div>
                    ))}
                  </motion.div>

                  {/* Stack Pills */}
                  <motion.div
                    {...slideProps(0.29)}
                    className="mt-5 flex flex-wrap gap-1.5 will-change-transform"
                  >
                    {project.stack.slice(0, 6).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-[var(--bg-soft)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-soft-body)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </motion.div>

                  {/* Actions */}
                  <motion.div
                    {...slideProps(0.34)}
                    className="mt-7 flex flex-wrap items-center gap-3 will-change-transform"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--accent-btn-bg)] px-5 py-2.5 text-[13.5px] font-medium text-[var(--accent-btn-fg)] transition-all duration-300 hover:bg-[var(--accent-btn-bg-hover)] active:scale-[0.98] cursor-pointer"
                    >
                      Read Case Study
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--rule-strong)] px-5 py-2.5 text-[13.5px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--bg-soft)]"
                    >
                      <Github className="h-4 w-4" strokeWidth={1.75} />
                      GitHub
                    </a>
                  </motion.div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
