import { motion } from 'framer-motion';
import { FadeUp, LineReveal } from './TextReveal';
import { AboutBook } from './AboutBook';

export function AboutSection() {
  return (
    <section
      id="about"
      className="bg-[var(--bg-alt)] px-2.5 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32 xl:pr-[136px]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col items-center text-center">
          <FadeUp>
            <p className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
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
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 'some' }}
          transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 sm:mt-14"
        >
          <AboutBook />
        </motion.div>
      </div>
    </section>
  );
}
