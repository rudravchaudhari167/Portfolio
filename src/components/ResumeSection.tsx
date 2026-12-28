import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Download, FileText, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { RESUMES } from '../data/portfolioData';
import { FadeUp, LineReveal } from './TextReveal';
import { WaxEnvelope } from './WaxEnvelope';

type ResumeLang = 'en' | 'jp';

export function ResumeSection() {
  const [lang, setLang] = useState<ResumeLang>('en');
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const active = RESUMES[lang];

  useEffect(() => {
    if (!readerOpen) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReaderOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [readerOpen]);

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
                Tap the wax seal to unseal, then click the letter to read full size.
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
              <button
                type="button"
                onClick={() => setReaderOpen(true)}
                className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--accent-btn-bg)] px-6 py-3 text-[14px] font-medium text-[var(--accent-btn-fg)] transition-all duration-300 cursor-pointer"
              >
                <Maximize2 className="h-4 w-4" strokeWidth={1.75} />
                Read Resume
              </button>
              <a
                href={active.pdfUrl}
                download={active.downloadName}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--rule-strong)] bg-[var(--bg-card)] px-6 py-3 text-[14px] font-medium text-[var(--ink)] transition-colors"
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
            className="lg:col-span-7"
          >
            <div
              className="overflow-hidden rounded-3xl border border-[var(--rule)] bg-[var(--bg-soft)]"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <div className="flex items-center justify-between gap-2 border-b border-[var(--rule-subtle)] px-5 py-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                <span className="truncate">{active.downloadName}</span>
                {envelopeOpen ? (
                  <button
                    type="button"
                    onClick={() => setReaderOpen(true)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--accent-btn-bg)] px-3 py-1 font-sans text-[11px] font-medium normal-case tracking-normal text-[var(--accent-btn-fg)] cursor-pointer"
                  >
                    <Maximize2 className="h-3 w-3" strokeWidth={2} />
                    Read Full Size
                  </button>
                ) : (
                  <span className="hidden shrink-0 sm:inline">Tap to unseal · Drag to turn</span>
                )}
              </div>
              <WaxEnvelope
                resumeImageUrl={active.thumbUrl}
                letter={{
                  seal: 'RC',
                  outside: lang === 'jp' ? '履歴書' : 'Resume',
                }}
                look="navy"
                background="transparent"
                scale={108}
                speed={5}
                openOn="tap"
                onOpenChange={setEnvelopeOpen}
                onInspectResume={() => setReaderOpen(true)}
                className="min-h-[320px] sm:min-h-[420px] lg:min-h-[480px]"
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Crystal-Clear Full-Screen Resume Reader Modal */}
      <AnimatePresence>
        {readerOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${active.label} resume reader`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-2 sm:p-5"
          >
            <div
              onClick={() => setReaderOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-[3px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex max-h-[94svh] w-full max-w-[980px] flex-col overflow-hidden rounded-2xl border border-[var(--rule)] bg-[var(--bg-card)] shadow-2xl sm:rounded-3xl"
            >
              {/* Modal Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2">
                  <div className="inline-flex rounded-full border border-[var(--rule)] bg-[var(--bg-soft)] p-0.5">
                    {(['en', 'jp'] as const).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setLang(code)}
                        className={`min-h-[32px] rounded-full px-3 py-1 text-[12px] font-medium cursor-pointer ${
                          lang === code
                            ? 'bg-[var(--bg-card)] text-[var(--ink)] shadow-sm'
                            : 'text-[var(--ink-secondary)]'
                        }`}
                      >
                        {RESUMES[code].label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setZoomed((z) => !z)}
                    aria-label={zoomed ? 'Fit resume to width' : 'Zoom in on resume'}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--rule-strong)] px-3 py-1 text-[12px] font-medium text-[var(--ink)] cursor-pointer"
                  >
                    {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{zoomed ? 'Fit' : 'Zoom'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={active.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden min-h-[34px] items-center gap-1 rounded-full border border-[var(--rule-strong)] px-3 py-1 text-[12px] font-medium text-[var(--ink)] sm:inline-flex"
                  >
                    Open PDF
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={active.pdfUrl}
                    download={active.downloadName}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[var(--accent-btn-bg)] px-3.5 py-1 text-[12px] font-medium text-[var(--accent-btn-fg)]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </a>
                  <button
                    type="button"
                    onClick={() => setReaderOpen(false)}
                    aria-label="Close resume reader"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--rule)] text-[var(--ink)] cursor-pointer"
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>

              {/* Scrollable High-Resolution A4 Resume Sheet */}
              <div className="overflow-auto bg-[var(--bg-soft)] p-3 sm:p-6">
                <img
                  key={active.id}
                  src={active.thumbUrl}
                  alt={`Rudra Chaudhari ${active.label} Resume — full readable view`}
                  className={`mx-auto block rounded-lg border border-black/10 bg-white shadow-lg transition-all duration-300 ${
                    zoomed ? 'w-[1250px] max-w-none' : 'w-full max-w-[820px]'
                  }`}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
