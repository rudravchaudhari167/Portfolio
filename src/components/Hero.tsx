import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, Download } from 'lucide-react';
import { HERO_STATS, PROFILE, RESUMES } from '../data/portfolioData';
import { CountUpNumber } from './CountUpNumber';

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Spring-damped scroll progress for buttery inertial split parting
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.45,
    restDelta: 0.0005,
  });

  // Live scroll-driven split parting (sharp text at all times, reverses smoothly on scroll up)
  const topWordX = useTransform(smoothScroll, [0, 0.85], reduced ? ['0%', '0%'] : ['0%', '-22%']);
  const bottomWordX = useTransform(smoothScroll, [0, 0.85], reduced ? ['0%', '0%'] : ['0%', '22%']);
  const wordOpacity = useTransform(smoothScroll, [0, 0.72], reduced ? [1, 1] : [1, 0]);
  const cardY = useTransform(smoothScroll, [0, 0.8], reduced ? [0, 0] : [0, -48]);
  const metaOpacity = useTransform(smoothScroll, [0, 0.55], reduced ? [1, 1] : [1, 0]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-[var(--bg)] px-4 pb-5 pt-16 sm:px-6 sm:pb-6 sm:pt-20 lg:px-10"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center py-2 sm:py-4">
        {/* Editorial Split Intro Composition */}
        <h1 className="sr-only">Rudra Chaudhari — Developer</h1>

        <div className="relative flex w-full flex-col items-center justify-center">
          {/* Upper row: Flanking label + Name */}
          <motion.div
            style={{ opacity: metaOpacity, y: cardY }}
            className="mb-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:mb-5 sm:gap-x-4"
          >
            <motion.span
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.95, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--ink-secondary)] sm:text-[11.5px] lg:text-[12.5px]"
            >
              I&apos;m a
            </motion.span>
            <span aria-hidden="true" className="h-px w-6 bg-[var(--rule-strong)] sm:w-8" />
            <motion.span
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.95, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--ink)] sm:text-[11.5px] lg:text-[12.5px]"
            >
              Rudra Chaudhari{' '}
              <span className="hidden text-[var(--ink-muted)] sm:inline">// DYPIU</span>
            </motion.span>
          </motion.div>

          {/* Giant Split Display Typography (razor-sharp, zero blur) */}
          <div className="flex w-full flex-col items-center justify-center font-sans font-normal uppercase tracking-[-0.045em] text-[var(--ink)]">
            <motion.div
              initial={{ opacity: 0, x: -48 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.95, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="w-full text-center"
            >
              <motion.div
                style={{ x: topWordX, opacity: wordOpacity }}
                className="inline-block select-none pr-[14vw] text-[clamp(3.15rem,11.8vw,9rem)] leading-[0.86] sm:pr-[16vw]"
              >
                DEVEL
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 48 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.95, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="-mt-[0.06em] w-full text-center"
            >
              <motion.div
                style={{ x: bottomWordX, opacity: wordOpacity }}
                className="inline-block select-none pl-[18vw] text-[clamp(3.15rem,11.8vw,9rem)] leading-[0.86] sm:pl-[22vw]"
              >
                OPER
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Sub-copy + Actions */}
        <motion.div
          style={{ opacity: metaOpacity }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 flex w-full flex-col items-center gap-4 sm:mt-7 sm:gap-5"
        >
          <p className="max-w-[560px] text-center font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink-secondary)] sm:text-[12px]">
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
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 'some' }}
        transition={{ duration: 0.78, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto grid w-full max-w-[1440px] grid-cols-2 gap-x-6 gap-y-4 border-t border-[var(--rule)] pt-4 sm:grid-cols-4 sm:gap-y-4 sm:pt-5"
      >
        {HERO_STATS.map((stat, idx) => {
          const isSlowStat = stat.label === 'Projects' || stat.label === 'Certificates';
          const duration =
            stat.label === 'Projects'
              ? 2400
              : stat.label === 'Certificates'
                ? 2600
                : 1350 + idx * 140;
          return (
            <div key={stat.label} className="flex flex-col items-center gap-1 text-center">
              <CountUpNumber
                value={stat.value}
                duration={duration}
                delay={60 + idx * 60}
                easePower={isSlowStat ? 1.8 : 3.6}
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
