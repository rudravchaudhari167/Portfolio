import { motion } from 'framer-motion';
import { ArrowUpRight, GraduationCap, Terminal } from 'lucide-react';
import { LEETCODE_STATS, PROFILE } from '../data/portfolioData';
import { FadeUp, LineReveal } from './TextReveal';
import { CountUpNumber } from './CountUpNumber';

export function AboutSection() {
  const { totalSolved, easy, medium, hard, topics, profileUrl, username } = LEETCODE_STATS;
  const easyPct = (easy / totalSolved) * 100;
  const mediumPct = (medium / totalSolved) * 100;
  const hardPct = (hard / totalSolved) * 100;

  return (
    <section
      id="about"
      className="bg-[var(--bg-alt)] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32 xl:pr-[136px]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <FadeUp>
              <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                About
              </p>
            </FadeUp>
            <h2 className="mt-3 text-[clamp(2rem,4.2vw,3.35rem)] font-normal leading-[1.06] tracking-[-0.036em] text-[var(--ink)]">
              <LineReveal delay={0.05}>
                Code with{' '}
                <span className="font-serif italic font-normal tracking-[-0.02em]">
                  clarity
                </span>
                .
              </LineReveal>
            </h2>
            <FadeUp delay={0.1}>
              <p className="mt-5 font-mono text-[12px] text-[var(--ink-muted)]">
                {PROFILE.fullName}
                <br />
                {PROFILE.location}
              </p>
            </FadeUp>
          </div>

          <div className="lg:col-span-8">
            <div className="space-y-5 text-[16px] leading-[1.72] text-[var(--ink-body)] sm:text-[17.5px]">
              {PROFILE.aboutParagraphs.map((paragraph, i) => (
                <FadeUp key={i} delay={0.06 + i * 0.08}>
                  <p>{paragraph}</p>
                </FadeUp>
              ))}
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 'some' }}
                transition={{ duration: 0.86, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between rounded-2xl border border-[var(--rule)] bg-[var(--bg-card)] p-6 will-change-transform sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--ink)]">
                      <GraduationCap className="h-5 w-5" strokeWidth={1.65} />
                    </span>
                    <span className="rounded-full bg-[var(--bg-soft)] px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                      {PROFILE.year}
                    </span>
                  </div>
                  <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Education
                  </p>
                  <h3 className="mt-1.5 text-[19px] font-medium leading-[1.28] tracking-[-0.02em] text-[var(--ink)]">
                    {PROFILE.degree}
                  </h3>
                  <p className="mt-1.5 text-[14.5px] leading-[1.55] text-[var(--ink-secondary)]">
                    {PROFILE.university}
                  </p>
                </div>

                <div className="mt-6 border-t border-[var(--rule-subtle)] pt-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  <span>DYPIU Akurdi</span>
                  <span>B.Tech CSE</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 'some' }}
                transition={{ duration: 0.86, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between rounded-2xl border border-[var(--rule)] bg-[var(--bg-card)] p-6 will-change-transform sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--ink)]">
                      <Terminal className="h-5 w-5" strokeWidth={1.65} />
                    </span>
                    <a
                      href={profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)]"
                    >
                      @{username}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Problem Solving · LeetCode
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <CountUpNumber
                      value={String(totalSolved)}
                      duration={1400}
                      delay={80}
                      className="text-[36px] font-normal leading-none tracking-[-0.04em] text-[var(--ink)]"
                    />
                    <span className="text-[14px] text-[var(--ink-secondary)]">problems solved</span>
                  </div>

                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: false, amount: 'some' }}
                    transition={{ duration: 1.05, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-5 flex h-2 w-full origin-left overflow-hidden rounded-full bg-[var(--bg-soft)] will-change-transform"
                    aria-label={`Difficulty breakdown: ${easy} easy, ${medium} medium, ${hard} hard`}
                  >
                    <div className="h-full bg-emerald-500" style={{ width: `${easyPct}%` }} />
                    <div className="h-full bg-amber-500" style={{ width: `${mediumPct}%` }} />
                    <div className="h-full bg-rose-500" style={{ width: `${hardPct}%` }} />
                  </motion.div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11.5px] text-[var(--ink-soft-body)] tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      <CountUpNumber value={`${easy} Easy`} duration={1100} delay={120} />
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      <CountUpNumber value={`${medium} Medium`} duration={1250} delay={160} />
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-rose-500" />
                      <CountUpNumber value={`${hard} Hard`} duration={900} delay={200} />
                    </span>
                  </div>
                </div>

                <div className="mt-6 border-t border-[var(--rule-subtle)] pt-4">
                  <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                    Topics Practiced
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full bg-[var(--bg-soft)] px-2.5 py-0.5 text-[11.5px] text-[var(--ink-soft-body)]"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
