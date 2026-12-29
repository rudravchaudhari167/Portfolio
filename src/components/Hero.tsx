import { motion } from 'framer-motion';
import { ArrowDownRight, Download } from 'lucide-react';
import { HERO_STATS, PROFILE, RESUMES } from '../data/portfolioData';
import { FadeUp, LineReveal } from './TextReveal';
import { CountUpNumber } from './CountUpNumber';

export function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-between bg-[var(--bg)] px-4 pb-6 pt-20 sm:px-6 sm:pb-12 sm:pt-28 lg:px-10"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center py-4 text-center sm:py-12">
        {/* Eyebrow row */}
        <FadeUp
          immediate
          className="mb-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:mb-6"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)] sm:text-[11.5px]">
            B.Tech CSE · DYPIU Pune
          </span>
        </FadeUp>

        {/* Primary Display Headline with minimal baseline reveal */}
        <h1 className="mx-auto max-w-[820px] font-sans text-[clamp(2rem,5.2vw,4.5rem)] font-normal leading-[1.02] tracking-[-0.04em] text-[var(--ink)]">
          <LineReveal immediate delay={0.04}>
            Software that
          </LineReveal>
          <LineReveal immediate delay={0.12}>
            stays{' '}
            <span className="font-serif italic font-normal tracking-[-0.02em] text-[var(--ink)]">
              dependable.
            </span>
          </LineReveal>
        </h1>

        {/* Sub-copy + Actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 'some' }}
          transition={{ duration: 0.68, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 flex w-full flex-col items-center gap-5 border-t border-[var(--rule)] pt-6 sm:mt-10 sm:gap-6 sm:pt-8"
        >
          <p className="max-w-[540px] text-[15px] leading-[1.64] text-[var(--ink-secondary)] sm:text-[16.5px] sm:leading-[1.68]">
            {PROFILE.heroSummary}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <a
              href="#work"
              className="group inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--accent-btn-bg)] px-5 py-2.5 text-[13.5px] font-medium text-[var(--accent-btn-fg)] transition-all duration-300 hover:bg-[var(--accent-btn-bg-hover)] active:scale-[0.98] sm:min-h-[48px] sm:px-6 sm:py-3 sm:text-[14px]"
            >
              View Projects
              <ArrowDownRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                strokeWidth={1.75}
              />
            </a>
            <a
              href={RESUMES.en.pdfUrl}
              download={RESUMES.en.downloadName}
              className="group inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--rule-strong)] bg-[var(--bg-card)] px-5 py-2.5 text-[13.5px] font-medium text-[var(--ink)] transition-all duration-300 hover:border-[var(--ink)] hover:bg-[var(--bg-soft)] active:scale-[0.98] sm:min-h-[48px] sm:px-6 sm:py-3 sm:text-[14px]"
            >
              <Download
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5"
                strokeWidth={1.75}
              />
              Resume
            </a>
          </div>
        </motion.div>
      </div>

      {/* Bottom Hairline Stats Strip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 'some' }}
        transition={{ duration: 0.68, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto grid w-full max-w-[1440px] grid-cols-2 gap-x-6 gap-y-4 border-t border-[var(--rule)] pt-5 sm:grid-cols-4 sm:gap-y-5 sm:pt-6"
      >
        {HERO_STATS.map((stat, idx) => {
          const durationByLabel: Record<string, number> = {
            Projects: 3800,
            Certificates: 4200,
            LeetCode: 3600,
            'Core Stack': 3200,
          };
          const easeByLabel: Record<string, number> = {
            Projects: 1.35,
            Certificates: 1.5,
            LeetCode: 2.0,
            'Core Stack': 2.0,
          };
          return (
            <div key={stat.label} className="flex flex-col items-center gap-1 text-center">
              <CountUpNumber
                value={stat.value}
                duration={durationByLabel[stat.label] ?? 3400}
                delay={120 + idx * 80}
                easePower={easeByLabel[stat.label] ?? 2.0}
                className="font-sans text-[clamp(1.25rem,2.4vw,1.65rem)] font-medium tracking-[-0.03em] text-[var(--ink)]"
              />
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                {stat.label}
              </span>
            </div>
          );
        })}
      </motion.div>
    </section>
  );
}
