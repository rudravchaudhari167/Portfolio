import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import { RESUMES } from '../data/portfolioData';
import { FadeUp, LineReveal } from './TextReveal';
import { WaxEnvelope } from './WaxEnvelope';
import { ResumeCard } from './ResumeCard';

type ResumeLang = 'en' | 'jp';

export function ResumeSection() {
  const [lang, setLang] = useState<ResumeLang>('en');
  const [expanded, setExpanded] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const active = RESUMES[lang];

  useEffect(() => {
    if (!expanded) return;
    const el = sectionRef.current;
    if (el) {
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 56);
      window.scrollTo({ top, behavior: 'smooth' });
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded]);

  return (
    <section
      ref={sectionRef}
      id="resume"
      className="flex min-h-[calc(100svh-56px)] scroll-mt-[56px] items-center bg-[var(--bg)] px-4 py-10 sm:px-6 sm:py-12 lg:px-10 lg:py-5 xl:pr-[136px]"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className={expanded ? 'lg:col-span-4' : 'lg:col-span-5'}>
            <div>
              <FadeUp>
                <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  Resume
                </p>
              </FadeUp>
              <h2 className="mt-3 text-[clamp(2rem,4.4vw,3.5rem)] font-normal leading-[1.04] tracking-[-0.036em] text-[var(--ink)]">
                <LineReveal delay={0.05}>
                  Grab my{' '}
                  <span className="font-serif italic font-normal tracking-[-0.02em]">
                    CV
                  </span>
                  .
                </LineReveal>
              </h2>
              <FadeUp delay={0.1}>
                <p className="mt-4 max-w-[360px] text-[15px] leading-[1.65] text-[var(--ink-secondary)] sm:text-[16px]">
                  {expanded
                    ? 'Crisp two-column summary. Download PDF for the A4 sheet.'
                    : 'Tap the wax seal to unseal, then click the letter to read.'}
                </p>
              </FadeUp>
            </div>

            <FadeUp delay={0.15}>
              <div className="mt-7 inline-flex rounded-full border border-[var(--rule)] bg-[var(--bg-soft)] p-1">
                {(['en', 'jp'] as const).map((code) => {
                  const isSelected = lang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`min-h-[40px] rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--bg-card)] text-[var(--ink)] shadow-sm'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {RESUMES[code].label}
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 flex items-center gap-2 text-[13.5px] text-[var(--ink-secondary)]">
                <FileText className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" strokeWidth={1.65} />
                {active.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {expanded && (
                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--accent-btn-bg)] px-5 py-2.5 text-[14px] font-medium text-[var(--accent-btn-fg)] transition-all duration-300 cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                    Back to Envelope
                  </button>
                )}
                <a
                  href={active.pdfUrl}
                  download={active.downloadName}
                  className={`inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-medium transition-all duration-300 ${
                    expanded
                      ? 'border border-[var(--rule-strong)] bg-[var(--bg-card)] text-[var(--ink)]'
                      : 'bg-[var(--accent-btn-bg)] text-[var(--accent-btn-fg)]'
                  }`}
                >
                  <Download className="h-4 w-4" strokeWidth={1.75} />
                  Download PDF
                </a>
              </div>
            </FadeUp>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 'some' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className={`flex items-center justify-center ${expanded ? 'lg:col-span-8' : 'lg:col-span-7'}`}
          >
            {/* Pure frameless 3D Wax Envelope floating directly on page canvas */}
            <div className={expanded ? 'hidden' : 'w-full'}>
              <WaxEnvelope
                resumeImageUrl={active.thumbUrl}
                letter={{
                  seal: 'RC',
                  outside: lang === 'jp' ? '履歴書' : 'Resume',
                }}
                look="navy"
                background="transparent"
                scale={112}
                speed={5}
                openOn="tap"
                onInspectResume={() => setExpanded(true)}
                className="min-h-[380px] sm:min-h-[490px] lg:min-h-[560px]"
              />
            </div>

            {/* Crisp two-column HTML resume card sized to fit 100% on one screen with zero scroll */}
            <AnimatePresence mode="wait">
              {expanded && (
                <motion.div
                  key={lang}
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.97 }}
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full"
                >
                  <ResumeCard lang={lang} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
