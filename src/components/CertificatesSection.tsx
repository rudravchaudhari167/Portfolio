import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BadgeCheck } from 'lucide-react';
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
      className="bg-[#f6f5f2] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#71717a]">
              Credentials ({CERTIFICATES.length} Verified)
            </p>
            <h2 className="mt-3 text-[clamp(2rem,4.4vw,3.5rem)] font-normal leading-[1.04] tracking-[-0.036em] text-[#1d1d1f]">
              Certifications &amp;{' '}
              <span className="font-serif italic font-normal tracking-[-0.02em]">
                learning
              </span>
              .
            </h2>
          </div>

          <p className="max-w-[420px] text-[14.5px] leading-[1.65] text-[#52525b] sm:text-[15.5px]">
            Verified coursework across BITS Pilani, IBM, Microsoft, EY, UIUC, Board Infinity, and DYPIU. Drag the 3D spiral to explore, click the front card to open its PDF, or filter by domain below.
          </p>
        </motion.div>

        {/* Scrollable Filter Pills on Mobile */}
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
                      ? 'border-[#1d1d1f] bg-[#1d1d1f] text-white'
                      : 'border-black/10 bg-white text-[#3f3f46] hover:border-black/25 hover:text-[#1d1d1f]'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'text-white/65' : 'text-[#71717a]'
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
            className="pointer-events-none absolute inset-y-0 -right-4 w-10 bg-gradient-to-l from-[#f6f5f2] to-transparent sm:hidden"
          />
        </div>

        {/* Interactive Spiral 3D Slider Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 overflow-hidden rounded-3xl border border-black/[0.08] bg-white p-3 shadow-[0_12px_40px_rgba(0,0,0,0.03)] sm:p-6"
        >
          <div className="mb-2 flex items-center justify-between px-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#71717a] sm:px-3">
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

        {/* Complete Clean Editorial Index of Filtered Certificates */}
        <div className="mt-10">
          <div className="mb-3 flex items-center justify-between px-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#71717a]">
            <span>All {activeFilter === 'All' ? 'Verified' : activeFilter} Credentials</span>
            <span className="tabular-nums">{filteredCertificates.length} Total</span>
          </div>

          <div className="divide-y divide-black/10 border-y border-black/10">
            {filteredCertificates.map((cert, idx) => (
              <button
                key={cert.id}
                type="button"
                onClick={() => setSelectedCert(cert)}
                className="group grid w-full grid-cols-1 gap-3 px-2 py-4 text-left transition-colors hover:bg-white sm:grid-cols-12 sm:items-center sm:gap-4 sm:px-4 sm:py-5 cursor-pointer"
              >
                <div className="flex items-center gap-4 sm:col-span-6">
                  <span className="w-6 shrink-0 font-mono text-[11.5px] text-[#71717a] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="hidden h-10 w-13 shrink-0 overflow-hidden rounded-md border border-black/10 bg-white sm:block">
                    <img
                      src={cert.thumbUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-[15px] font-medium tracking-[-0.015em] text-[#1d1d1f] sm:text-[15.5px]">
                      {cert.title}
                    </h3>
                    <p className="truncate text-[12.5px] text-[#52525b]">
                      {cert.subject}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pl-10 text-[12.5px] text-[#52525b] sm:col-span-3 sm:justify-start sm:pl-0">
                  <span className="truncate">{cert.issuer}</span>
                  <span className="font-mono text-[11px] text-[#71717a] tabular-nums sm:hidden">
                    {cert.date}
                  </span>
                </div>

                <div className="hidden font-mono text-[11.5px] text-[#71717a] tabular-nums sm:col-span-2 sm:block">
                  {cert.date}
                </div>

                <div className="hidden items-center justify-end gap-2 sm:col-span-1 sm:flex">
                  {cert.verifyUrl && (
                    <BadgeCheck className="h-4 w-4 text-emerald-600" aria-label="Verified" />
                  )}
                  <ArrowUpRight
                    className="h-4 w-4 text-[#71717a] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1d1d1f]"
                    strokeWidth={1.75}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <CertificateModal certificate={selectedCert} onClose={() => setSelectedCert(null)} />
    </section>
  );
}
