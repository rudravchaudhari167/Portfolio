import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CERTIFICATES, type CertificateItem } from '../data/portfolioData';
import { CertificateModal } from './CertificateModal';
import { Spiral3DSlider, type SpiralSlide } from './Spiral3DSlider';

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

  const spiralSlides: SpiralSlide[] = useMemo(
    () =>
      filteredCertificates.map((cert) => ({
        id: cert.id,
        image: cert.thumbUrl,
        alt: `${cert.title} certificate by ${cert.issuer}`,
        title: cert.title,
        issuer: cert.issuer,
        date: cert.date,
        offsetY: 0,
      })),
    [filteredCertificates]
  );

  const handleSlideClick = (slide: SpiralSlide) => {
    const found = CERTIFICATES.find((c) => c.id === slide.id);
    if (found) setSelectedCert(found);
  };

  return (
    <section
      id="certificates"
      className="bg-[var(--bg-alt)] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32 xl:pl-[136px]"
    >
      <div className="mx-auto max-w-[1440px]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Credentials ({CERTIFICATES.length} Verified)
            </p>
            <h2 className="mt-3 text-[clamp(2rem,4.4vw,3.5rem)] font-normal leading-[1.04] tracking-[-0.036em] text-[var(--ink)]">
              Certifications &amp;{' '}
              <span className="font-serif italic font-normal tracking-[-0.02em]">
                learning
              </span>
              .
            </h2>
          </div>

          <p className="max-w-[420px] text-[14.5px] leading-[1.65] text-[var(--ink-secondary)] sm:text-[15.5px]">
            Verified coursework across BITS Pilani, IBM, Microsoft, EY, UIUC, Board Infinity, and DYPIU. Drag the 3D spiral to explore, click the front card to open its PDF, or filter by domain.
          </p>
        </motion.div>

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
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 overflow-hidden rounded-3xl border border-[var(--rule)] bg-[var(--bg-card)] p-3 sm:p-6"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="mb-2 flex items-center justify-between px-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)] sm:px-3">
            <span>
              {activeFilter === 'All'
                ? '3D Credential Helix · All 14'
                : `${activeFilter} Helix · ${filteredCertificates.length}`}
            </span>
            <span className="hidden sm:inline">Drag · Arrows · Click front</span>
            <span className="sm:hidden">Drag · Tap</span>
          </div>

          <Spiral3DSlider
            items={spiralSlides}
            radius={199}
            verticalGap={128}
            cardWidth={239}
            cardHeight={184}
            autoRotate
            autoSpeed={0.13}
            smoothing={0.065}
            blur={1.65}
            fov={44}
            cornerRadius={19}
            background="transparent"
            onCardClick={handleSlideClick}
            className="h-[340px] sm:h-[430px] lg:h-[480px]"
            ariaLabel={`${activeFilter} certificates 3D spiral carousel`}
          />
        </motion.div>
      </div>

      <CertificateModal certificate={selectedCert} onClose={() => setSelectedCert(null)} />
    </section>
  );
}
