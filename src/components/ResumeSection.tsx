import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Download, FileText, ZoomIn, ZoomOut } from 'lucide-react';
import { RESUMES } from '../data/portfolioData';
import { FadeUp, LineReveal } from './TextReveal';
import { WaxEnvelope } from './WaxEnvelope';

type ResumeLang = 'en' | 'jp';

export function ResumeSection() {
  const [lang, setLang] = useState<ResumeLang>('en');
  const [expanded, setExpanded] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const active = RESUMES[lang];

  return (
    <section
      id="resume"
      className="bg-[var(--bg)] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32 xl:pr-[136px]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div
            className={
              expanded
                ? 'lg:col-span-12 lg:flex lg:items-end lg:justify-between lg:gap-8'
                : 'lg:col-span-5'
            }
          >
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
                <p className="mt-5 max-w-[400px] text-[15px] leading-[1.65] text-[var(--ink-secondary)] sm:text-[16px]">
                  {expanded
                    ? 'Scroll or zoom to read every section.'
                    : 'Tap the wax seal to unseal, then click the letter to read.'}
                </p>
              </FadeUp>
            </div>

            <FadeUp
              delay={0.15}
              className={expanded ? 'mt-6 flex flex-wrap items-center gap-3 lg:mt-0' : ''}
            >
              <div
                className={`inline-flex rounded-full border border-[var(--rule)] bg-[var(--bg-soft)] p-1 ${
                  expanded ? '' : 'mt-8'
                }`}
              >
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

              {!expanded && (
                <p className="mt-4 flex items-center gap-2 text-[13.5px] text-[var(--ink-secondary)]">
                  <FileText className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" strokeWidth={1.65} />
                  {active.subtitle}
                </p>
              )}

              <div className={`flex flex-wrap items-center gap-3 ${expanded ? '' : 'mt-8'}`}>
                {expanded && (
                  <>
                    <button
                      type="button"
                      onClick={() => setZoomed((z) => !z)}
                      aria-label={zoomed ? 'Fit resume to width' : 'Zoom in on resume'}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--rule-strong)] bg-[var(--bg-card)] px-5 py-3 text-[14px] font-medium text-[var(--ink)] transition-colors cursor-pointer"
                    >
                      {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                      {zoomed ? 'Fit' : 'Zoom'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExpanded(false);
                        setZoomed(false);
                      }}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--accent-btn-bg)] px-6 py-3 text-[14px] font-medium text-[var(--accent-btn-fg)] transition-all duration-300 cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                      Back to Envelope
                    </button>
                  </>
                )}
                <a
                  href={active.pdfUrl}
                  download={active.downloadName}
                  className={`inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 py-3 text-[14px] font-medium transition-all duration-300 ${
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
            className={expanded ? 'lg:col-span-12' : 'lg:col-span-7'}
          >
            {/* Pure frameless 3D Wax Envelope floating directly on page canvas */}
            <div className={expanded ? 'hidden' : 'block'}>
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

            {/* Smoothly opened full-width readable resume sheet (no extra outer box) */}
            <AnimatePresence>
              {expanded && (
                <motion.div
                  data-native-scroll
                  initial={{ opacity: 0, y: 28, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 18, scale: 0.94 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="max-h-[84svh] w-full overflow-auto py-2"
                >
                  <img
                    key={active.id}
                    src={active.thumbUrl}
                    alt={`Rudra Chaudhari ${active.label} Resume — full readable view`}
                    className={`mx-auto block rounded-xl border border-black/10 bg-white shadow-[0_24px_70px_rgba(0,0,0,0.28)] transition-all duration-300 ${
                      zoomed ? 'w-[1380px] max-w-none' : 'w-full max-w-[1040px]'
                    }`}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
