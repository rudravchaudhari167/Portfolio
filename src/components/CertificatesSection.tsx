import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CERTIFICATES, type CertificateItem } from '../data/portfolioData';
import { CertificateModal } from './CertificateModal';
import { CertificateWheel } from './CertificateWheel';
import { FadeUp, LineReveal } from './TextReveal';

type FilterCategory = 'All' | CertificateItem['category'];

const FILTER_OPTIONS: FilterCategory[] = [
  'All',
  'CS & Java',
  'AI & Data',
  'Database',
  'Testing & QA',
  'Community',
];

export function CertificatesSection() {
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('All');
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);

  const filteredCertificates = useMemo(() => {
    if (activeFilter === 'All') return CERTIFICATES;
    return CERTIFICATES.filter((c) => c.category === activeFilter);
  }, [activeFilter]);

  return (
    <section
      id="certificates"
      className="bg-[var(--bg-alt)] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32 xl:pr-[136px]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <FadeUp>
              <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Credentials ({CERTIFICATES.length} Verified)
              </p>
            </FadeUp>
            <h2 className="mt-3 text-[clamp(2rem,4.4vw,3.5rem)] font-normal leading-[1.04] tracking-[-0.036em] text-[var(--ink)]">
              <LineReveal delay={0.05}>
                Certifications &amp;{' '}
                <span className="font-serif italic font-normal tracking-[-0.02em]">
                  learning
                </span>
                .
              </LineReveal>
            </h2>
          </div>

          <FadeUp delay={0.1}>
            <p className="max-w-[340px] text-[14.5px] leading-[1.6] text-[var(--ink-secondary)]">
              Drag the wheel · click any card to inspect its PDF.
            </p>
          </FadeUp>
        </div>

        <div className="relative mt-10">
          <div
            className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-2 pr-10 sm:mx-0 sm:flex-wrap sm:px-0 sm:pr-0"
            role="tablist"
            aria-label="Filter certificates by category"
          >
            {FILTER_OPTIONS.map((category) => {
              const count =
                category === 'All'
                  ? CERTIFICATES.length
                  : CERTIFICATES.filter((c) => c.category === category).length;
              const isActive = activeFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(category)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'border-[var(--accent-btn-bg)] bg-[var(--accent-btn-bg)] text-[var(--accent-btn-fg)]'
                      : 'border-[var(--rule)] bg-[var(--bg-card)] text-[var(--ink-soft-body)] hover:border-[var(--rule-strong)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'opacity-65' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -right-4 w-10 bg-gradient-to-l from-[var(--bg-alt)] to-transparent sm:hidden"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 'some' }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 overflow-hidden rounded-3xl border border-[var(--rule)] bg-[var(--bg-card)] p-3 sm:p-6"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="mb-2 flex items-center justify-between gap-2 px-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)] sm:px-3">
            <span className="truncate whitespace-nowrap">
              <span className="hidden sm:inline">
                {activeFilter === 'All'
                  ? '34-Card Credential Wheel · All 14'
                  : `${activeFilter} Wheel · ${filteredCertificates.length}`}
              </span>
              <span className="sm:hidden">
                {activeFilter === 'All'
                  ? 'Wheel · 14 Certs'
                  : `${activeFilter} · ${filteredCertificates.length}`}
              </span>
            </span>
            <span className="hidden shrink-0 sm:inline whitespace-nowrap">Drag · Swipe · Click card</span>
            <span className="shrink-0 sm:hidden whitespace-nowrap">Swipe · Tap</span>
          </div>

          <CertificateWheel
            certificates={filteredCertificates}
            filterKey={activeFilter}
            onSelect={setSelectedCert}
            className="h-[460px] sm:h-[540px] lg:h-[600px]"
          />
        </motion.div>
      </div>

      <CertificateModal certificate={selectedCert} onClose={() => setSelectedCert(null)} />
    </section>
  );
}
