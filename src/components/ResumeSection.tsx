import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Download, FileText } from 'lucide-react';
import { RESUMES } from '../data/portfolioData';
import { FadeUp, LineReveal } from './TextReveal';
import { WaxEnvelope } from './WaxEnvelope';

type ResumeLang = 'en' | 'jp';

export function ResumeSection() {
  const [lang, setLang] = useState<ResumeLang>('en');
  const active = RESUMES[lang];

  return (
    <section id="resume" className="bg-[var(--bg)] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32 xl:pr-[136px]">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-5">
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
              <p className="mt-5 max-w-[400px] text-[15px] leading-[1.65] text-[var(--ink-secondary)] sm:text-[16px]">
                Tap the wax seal to unseal &amp; unfold — English &amp; Japanese editions.
              </p>
            </FadeUp>

            <FadeUp delay={0.15}>
            <div className="mt-8 inline-flex rounded-full border border-[var(--rule)] bg-[var(--bg-soft)] p-1">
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

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={active.pdfUrl}
                download={active.downloadName}
                className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--accent-btn-bg)] px-6 py-3 text-[14px] font-medium text-[var(--accent-btn-fg)] transition-all duration-300 hover:bg-[var(--accent-btn-bg-hover)] active:scale-[0.98]"
              >
                <Download
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5"
                  strokeWidth={1.75}
                />
                Download PDF
              </a>
              <a
                href={active.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--rule-strong)] bg-[var(--bg-card)] px-6 py-3 text-[14px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--bg-soft)]"
              >
                Open in New Tab
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </a>
            </div>
            </FadeUp>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 'some' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div
              className="overflow-hidden rounded-3xl border border-[var(--rule)] bg-[var(--bg-soft)]"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <div className="flex items-center justify-between border-b border-[var(--rule-subtle)] px-5 py-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                <span>{active.downloadName}</span>
                <span className="hidden sm:inline">Tap to unseal · Drag to turn</span>
                <span className="sm:hidden">Tap · Drag</span>
              </div>
              <WaxEnvelope
                resumeImageUrl={active.thumbUrl}
                letter={{
                  seal: 'RC',
                  outside: lang === 'jp' ? '履歴書' : 'Resume',
                }}
                look="navy"
                background="transparent"
                scale={106}
                speed={5}
                openOn="tap"
                className="min-h-[320px] sm:min-h-[420px] lg:min-h-[480px]"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
