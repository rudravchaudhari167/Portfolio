import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { SKILL_GROUPS } from '../data/portfolioData';

const ROW_ONE = [
  'Java 21',
  'C',
  'TypeScript',
  'JavaScript',
  'SQL',
  'Spring Boot 4',
  'JPA / Hibernate',
  'REST APIs',
  'Multithreading',
  'DSA',
  'Graph Coloring',
  'Dynamic Programming',
  'OOP',
];

const ROW_TWO = [
  'React 18/19',
  'Tailwind CSS',
  'Vite',
  'Framer Motion',
  'Three.js',
  'Fabric.js',
  'MySQL',
  'SQLite',
  'RDBMS',
  'IndexedDB',
  'Spring AI 2.0',
  'JUnit 5',
  'Mockito',
  'Git / GitHub',
  'Maven',
  'GitHub Copilot',
];

function MarqueePill({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--rule)] bg-[var(--bg-card)] px-6 py-3 text-[13.5px] font-normal uppercase tracking-[0.06em] text-[var(--ink)] transition-colors duration-200 hover:border-[var(--ink)] hover:bg-[var(--bg-soft)] sm:px-9 sm:py-4 sm:text-[17px]">
      {label}
    </span>
  );
}

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Gentle scroll-linked lateral drift matching the reference feel
  const shiftLeft = useTransform(scrollYProgress, [0, 1], ['2%', '-4%']);
  const shiftRight = useTransform(scrollYProgress, [0, 1], ['-4%', '2%']);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[var(--bg)] py-20 sm:py-28 lg:py-36"
    >
      {/* Centered minimal heading */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-[1440px] px-4 text-center sm:px-6 lg:px-10 xl:pl-[136px]"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          Skills
        </p>
        <h2 className="mt-3 text-[clamp(2.4rem,5.8vw,4.75rem)] font-normal leading-[0.98] tracking-[-0.04em] text-[var(--ink)] uppercase">
          Tooling &amp;{' '}
          <span className="block font-serif italic font-normal normal-case tracking-[-0.02em] text-[var(--ink-secondary)]">
            stack.
          </span>
        </h2>
      </motion.div>

      {/* Dual tilted full-bleed infinite pill marquee */}
      <div className="marquee-track relative mt-14 overflow-x-clip py-6 sm:mt-20 sm:py-10">
        <div
          className="flex flex-col gap-4 sm:gap-5"
          style={{
            transform: 'rotate(-2.2deg)',
            width: '108%',
            marginLeft: '-4%',
          }}
        >
          {/* Row 1 — right to left */}
          <motion.div style={{ x: shiftLeft }} className="flex w-max">
            <div className="marquee-left flex items-center gap-3 pr-3 sm:gap-4 sm:pr-4">
              {ROW_ONE.map((item, i) => (
                <MarqueePill key={`r1a-${i}`} label={item} />
              ))}
              {ROW_ONE.map((item, i) => (
                <MarqueePill key={`r1b-${i}`} label={item} />
              ))}
            </div>
          </motion.div>

          {/* Row 2 — left to right */}
          <motion.div style={{ x: shiftRight }} className="flex w-max">
            <div className="marquee-right flex items-center gap-3 pr-3 sm:gap-4 sm:pr-4">
              {ROW_TWO.map((item, i) => (
                <MarqueePill key={`r2a-${i}`} label={item} />
              ))}
              {ROW_TWO.map((item, i) => (
                <MarqueePill key={`r2b-${i}`} label={item} />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Soft horizontal edge fades into page background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[var(--bg)] to-transparent sm:w-32 xl:w-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[var(--bg)] to-transparent sm:w-32 xl:w-40"
        />
      </div>

      {/* Subtle screen-reader / SEO category list (zero visual clutter) */}
      <ul className="sr-only">
        {SKILL_GROUPS.map((g) => (
          <li key={g.index}>
            {g.category}: {g.items.join(', ')}
          </li>
        ))}
      </ul>
    </section>
  );
}
