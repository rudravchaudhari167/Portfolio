import { motion } from 'framer-motion';
import { SKILL_GROUPS } from '../data/portfolioData';

export function SkillsSection() {
  return (
    <section id="skills" className="bg-[var(--bg)] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32 xl:pl-[136px]">
      <div className="mx-auto max-w-[1440px]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14 flex flex-col gap-4 sm:mb-16 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Technical Capabilities
            </p>
            <h2 className="mt-3 text-[clamp(2rem,4.4vw,3.5rem)] font-normal leading-[1.04] tracking-[-0.036em] text-[var(--ink)]">
              Verified{' '}
              <span className="font-serif italic font-normal tracking-[-0.02em]">
                stack
              </span>{' '}
              &amp; foundations.
            </h2>
          </div>
          <p className="max-w-[420px] text-[14.5px] leading-[1.65] text-[var(--ink-secondary)] sm:text-[15.5px]">
            Every language, framework, and concept below is backed by shipped source code, coursework, or verified credentials.
          </p>
        </motion.div>

        <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
          {SKILL_GROUPS.map((group, idx) => (
            <motion.div
              key={group.index}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: Math.min(idx * 0.04, 0.2), ease: [0.22, 1, 0.36, 1] }}
              className="group grid grid-cols-1 gap-5 py-7 transition-colors hover:bg-[var(--hover-tint)] sm:px-3 sm:py-8 lg:grid-cols-12 lg:items-center lg:gap-8"
            >
              <div className="flex items-baseline gap-4 lg:col-span-4">
                <span className="font-mono text-[12px] text-[var(--ink-muted)] tabular-nums">
                  {group.index}
                </span>
                <h3 className="text-[19px] font-medium tracking-[-0.025em] text-[var(--ink)] sm:text-[21px]">
                  {group.category}
                </h3>
              </div>

              <p className="text-[14px] leading-[1.6] text-[var(--ink-secondary)] lg:col-span-3">
                {group.summary}
              </p>

              <div className="flex flex-wrap gap-2 lg:col-span-5 lg:justify-end">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-[var(--rule)] bg-[var(--bg-card)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--ink-body)] transition-colors duration-200 group-hover:border-[var(--rule-strong)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
