import { motion } from 'framer-motion';
import { ArrowDownRight, Download } from 'lucide-react';
import { HERO_STATS, PROFILE, RESUMES } from '../data/portfolioData';

export function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-between bg-[var(--bg)] px-4 pb-6 pt-20 sm:px-6 sm:pb-12 sm:pt-28 lg:px-10 xl:pl-[136px]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center py-4 sm:py-12">
        {/* Eyebrow row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 sm:mb-9"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--rule)] bg-[var(--bg-elevated)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {PROFILE.availability}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)] sm:text-[11.5px]">
            B.Tech CSE · DYPIU Pune
          </span>
        </motion.div>

        {/* Primary Display Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[1120px] font-sans text-[clamp(2.2rem,7.2vw,6.25rem)] font-normal leading-[1.0] tracking-[-0.042em] text-[var(--ink)] sm:leading-[0.98]"
        >
          Engineering software that stays{' '}
          <span className="font-serif italic font-normal tracking-[-0.02em] text-[var(--ink)]">
            dependable
          </span>{' '}
          from algorithms to interfaces.
        </motion.h1>

        {/* Sub-copy + Actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 grid grid-cols-1 gap-6 border-t border-[var(--rule)] pt-6 sm:mt-12 sm:gap-8 sm:pt-8 lg:grid-cols-12 lg:items-end"
        >
          <p className="max-w-[580px] text-[15px] leading-[1.64] text-[var(--ink-secondary)] sm:text-[17px] sm:leading-[1.68] lg:col-span-6">
            {PROFILE.heroSummary}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 lg:col-span-6 lg:justify-end">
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
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto grid w-full max-w-[1440px] grid-cols-2 gap-x-6 gap-y-4 border-t border-[var(--rule)] pt-5 sm:grid-cols-4 sm:gap-y-5 sm:pt-6"
      >
        {HERO_STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col gap-1">
            <span className="font-sans text-[clamp(1.25rem,2.4vw,1.65rem)] font-medium tracking-[-0.03em] text-[var(--ink)] tabular-nums">
              {stat.value}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              {stat.label}
            </span>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
