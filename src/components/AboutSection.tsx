import { motion } from 'framer-motion';
import { ArrowUpRight, GraduationCap, Terminal } from 'lucide-react';
import { LEETCODE_STATS, PROFILE } from '../data/portfolioData';

export function AboutSection() {
  const { totalSolved, easy, medium, hard, topics, profileUrl, username } = LEETCODE_STATS;
  const easyPct = (easy / totalSolved) * 100;
  const mediumPct = (medium / totalSolved) * 100;
  const hardPct = (hard / totalSolved) * 100;

  return (
    <section
      id="about"
      className="bg-[#f6f5f2] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Label */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4"
          >
            <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#71717a]">
              About
            </p>
            <h2 className="mt-3 text-[clamp(2rem,4.2vw,3.35rem)] font-normal leading-[1.06] tracking-[-0.036em] text-[#1d1d1f]">
              Focused on{' '}
              <span className="font-serif italic font-normal tracking-[-0.02em]">
                clarity
              </span>{' '}
              under the hood.
            </h2>
            <p className="mt-5 font-mono text-[12px] text-[#71717a]">
              {PROFILE.fullName}
              <br />
              {PROFILE.location}
            </p>
          </motion.div>

          {/* Right Content */}
          <div className="lg:col-span-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5 text-[16px] leading-[1.72] text-[#27272a] sm:text-[17.5px]"
            >
              {PROFILE.aboutParagraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </motion.div>

            {/* Education & Problem-Solving Cards */}
            <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Education */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f5f7] text-[#1d1d1f]">
                      <GraduationCap className="h-5 w-5" strokeWidth={1.65} />
                    </span>
                    <span className="rounded-full bg-[#f5f5f7] px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#52525b]">
                      {PROFILE.year}
                    </span>
                  </div>
                  <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#71717a]">
                    Education
                  </p>
                  <h3 className="mt-1.5 text-[19px] font-medium leading-[1.28] tracking-[-0.02em] text-[#1d1d1f]">
                    {PROFILE.degree}
                  </h3>
                  <p className="mt-1.5 text-[14.5px] leading-[1.55] text-[#52525b]">
                    {PROFILE.university}
                  </p>
                </div>

                <div className="mt-6 border-t border-black/[0.08] pt-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#71717a]">
                    Core Focus
                  </p>
                  <p className="mt-1 text-[13.5px] text-[#3f3f46]">
                    Java, Data Structures &amp; Algorithms, RDBMS, Operating &amp; Computing Systems, Software Quality Assurance
                  </p>
                </div>
              </motion.div>

              {/* LeetCode / Problem-Solving */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f5f7] text-[#1d1d1f]">
                      <Terminal className="h-5 w-5" strokeWidth={1.65} />
                    </span>
                    <a
                      href={profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#52525b] transition-colors hover:text-[#1d1d1f]"
                    >
                      @{username}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#71717a]">
                    Problem Solving · LeetCode
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-[36px] font-normal leading-none tracking-[-0.04em] text-[#1d1d1f] tabular-nums">
                      {totalSolved}
                    </span>
                    <span className="text-[14px] text-[#52525b]">problems solved</span>
                  </div>

                  {/* Proportional Distribution Bar */}
                  <div
                    className="mt-5 flex h-2 w-full overflow-hidden rounded-full bg-[#f0f0f2]"
                    aria-label={`Difficulty breakdown: ${easy} easy, ${medium} medium, ${hard} hard`}
                  >
                    <div
                      className="h-full bg-emerald-600"
                      style={{ width: `${easyPct}%` }}
                    />
                    <div
                      className="h-full bg-amber-500"
                      style={{ width: `${mediumPct}%` }}
                    />
                    <div
                      className="h-full bg-rose-500"
                      style={{ width: `${hardPct}%` }}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11.5px] text-[#3f3f46] tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-600" />
                      {easy} Easy
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      {medium} Medium
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-rose-500" />
                      {hard} Hard
                    </span>
                  </div>
                </div>

                <div className="mt-6 border-t border-black/[0.08] pt-4">
                  <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#71717a]">
                    Topics Practiced
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full bg-[#f5f5f7] px-2.5 py-0.5 text-[11.5px] text-[#3f3f46]"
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
