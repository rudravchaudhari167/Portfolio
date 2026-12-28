import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, BadgeCheck } from 'lucide-react';
import { CERTIFICATES, type CertificateItem } from '../data/portfolioData';
import { CertificateModal } from './CertificateModal';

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
            Verified coursework across BITS Pilani, IBM, Microsoft, EY, UIUC, Board Infinity, and DYPIU. Click any credential to inspect the full PDF or verify online.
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

        {/* Certificate Grid */}
        <motion.div
          layout
          className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredCertificates.map((cert) => (
              <motion.button
                key={cert.id}
                layout
                type="button"
                onClick={() => setSelectedCert(cert)}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white p-3 text-left transition-all duration-300 hover:border-black/20 hover:shadow-[0_12px_36px_rgba(0,0,0,0.06)] cursor-pointer"
              >
                <div className="overflow-hidden rounded-xl border border-black/[0.06] bg-[#fafafa]">
                  <img
                    src={cert.thumbUrl}
                    alt={`${cert.title} certificate by ${cert.issuer}`}
                    loading="lazy"
                    decoding="async"
                    className={`${cert.aspectClass} w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]`}
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between px-1.5 pb-1.5 pt-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#71717a]">
                      <span className="truncate">{cert.issuer}</span>
                      <span className="shrink-0 tabular-nums">{cert.date}</span>
                    </div>
                    <h3 className="mt-2 text-[15.5px] font-medium leading-[1.32] tracking-[-0.015em] text-[#1d1d1f]">
                      {cert.title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-[1.5] text-[#52525b]">
                      {cert.subject}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-black/[0.07] pt-3">
                    <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#52525b]">
                      {cert.verifyUrl ? (
                        <>
                          <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                          Verified
                        </>
                      ) : (
                        cert.category
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1d1d1f] transition-transform duration-200 group-hover:translate-x-0.5">
                      Preview
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <CertificateModal certificate={selectedCert} onClose={() => setSelectedCert(null)} />
    </section>
  );
}
