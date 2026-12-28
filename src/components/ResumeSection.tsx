import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Download, FileText } from 'lucide-react';
import { RESUMES } from '../data/portfolioData';

type ResumeLang = 'en' | 'jp';

export function ResumeSection() {
  const [lang, setLang] = useState<ResumeLang>('en');
  const active = RESUMES[lang];

  return (
    <section id="resume" className="bg-[var(--bg)] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32 xl:pl-[136px]">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Curriculum Vitae
            </p>
            <h2 className="mt-3 text-[clamp(2rem,4.4vw,3.5rem)] font-normal leading-[1.04] tracking-[-0.036em] text-[var(--ink)]">
              One-page{' '}
              <span className="font-serif italic font-normal tracking-[-0.02em]">
                resume
              </span>
              , ready to share.
            </h2>
            <p className="mt-5 max-w-[500px] text-[15px] leading-[1.68] text-[var(--ink-secondary)] sm:text-[16px]">
              Clean, ATS-friendly single-page A4 format covering education, technical stack, engineering projects, and LeetCode problem-solving — available in both English and Japanese technical editions.
            </p>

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
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <a
              href={active.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${active.label} resume PDF`}
              className="group mx-auto block max-w-[460px] rounded-3xl border border-[var(--rule)] bg-[var(--bg-soft)] p-4 transition-colors duration-300 hover:border-[var(--rule-strong)] sm:p-6"
            >
              <div className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_14px_40px_rgba(0,0,0,0.12)]">
                <img
                  key={active.id}
                  src={active.thumbUrl}
                  alt={`Preview of Rudra Chaudhari ${active.label} Resume`}
                  width={706}
                  height={1000}
                  loading="lazy"
                  className="aspect-[706/1000] w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                />
              </div>
              <div className="mt-4 flex items-center justify-between px-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                <span>{active.downloadName}</span>
                <span className="inline-flex items-center gap-1 text-[var(--ink)]">
                  PDF <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
