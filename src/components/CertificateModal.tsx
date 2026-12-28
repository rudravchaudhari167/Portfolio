import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, BadgeCheck, Download, X } from 'lucide-react';
import type { CertificateItem } from '../data/portfolioData';

interface CertificateModalProps {
  certificate: CertificateItem | null;
  onClose: () => void;
}

export function CertificateModal({ certificate, onClose }: CertificateModalProps) {
  useEffect(() => {
    if (!certificate) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [certificate, onClose]);

  return (
    <AnimatePresence>
      {certificate && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.975 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[92svh] w-full max-w-[880px] flex-col overflow-hidden rounded-t-3xl border border-[var(--rule)] bg-[var(--bg-card)] shadow-2xl will-change-transform sm:rounded-3xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--rule)] px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  <span>{certificate.issuer}</span>
                  {certificate.platform && (
                    <>
                      <span>·</span>
                      <span>{certificate.platform}</span>
                    </>
                  )}
                  <span>·</span>
                  <span>{certificate.date}</span>
                </div>
                <h3
                  id="cert-modal-title"
                  className="mt-1 text-[18px] font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink)] sm:text-[21px]"
                >
                  {certificate.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close certificate preview"
                className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-full border border-[var(--rule)] text-[var(--ink)] transition-colors hover:bg-[var(--bg-soft)] cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div data-native-scroll className="overflow-y-auto bg-[var(--bg-soft)] p-4 sm:p-6">
              <div className="mx-auto w-fit max-w-full overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                <img
                  src={certificate.thumbUrl}
                  alt={`${certificate.title} certificate issued by ${certificate.issuer}`}
                  className="max-h-[58svh] w-auto max-w-full object-contain block mx-auto"
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[var(--ink-secondary)]">
                <span>{certificate.subject}</span>
                {certificate.credentialId && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[var(--ink-soft-body)]">
                    <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                    ID: {certificate.credentialId}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--rule)] bg-[var(--bg-card)] px-5 py-4 sm:px-6">
              <a
                href={certificate.pdfUrl}
                download
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--rule-strong)] px-4 py-2 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--bg-soft)]"
              >
                <Download className="h-4 w-4" strokeWidth={1.75} />
                Download PDF
              </a>
              <a
                href={certificate.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--rule-strong)] px-4 py-2 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--bg-soft)]"
              >
                Open PDF
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </a>
              {certificate.verifyUrl && (
                <a
                  href={certificate.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--accent-btn-bg)] px-5 py-2 text-[13px] font-medium text-[var(--accent-btn-fg)] transition-colors hover:bg-[var(--accent-btn-bg-hover)]"
                >
                  Verify on Coursera
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </a>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
