import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface PreloaderProps {
  onComplete?: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.location.hash) return false;
    return !window.sessionStorage.getItem('rudra_portfolio_loaded');
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return;
    }

    if (prefersReducedMotion) {
      window.sessionStorage.setItem('rudra_portfolio_loaded', '1');
      setVisible(false);
      onComplete?.();
      return;
    }

    document.body.style.overflow = 'hidden';
    const start = performance.now();
    const duration = 620;
    let rafId = 0;
    let timeoutId = 0;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      setProgress(100);
      window.sessionStorage.setItem('rudra_portfolio_loaded', '1');
      setVisible(false);
      document.body.style.overflow = '';
      onComplete?.();
    };

    // Hard safety timer so preloader can never hang in backgrounded tabs
    const safetyId = window.setTimeout(finish, 1400);

    const tick = (now: number) => {
      if (finished) return;
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(eased * 100);
      setProgress(next);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        timeoutId = window.setTimeout(finish, 100);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      window.clearTimeout(safetyId);
      document.body.style.overflow = '';
    };
  }, [visible, prefersReducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0a0a0a] select-none"
        >
          <div className="flex w-[min(320px,84vw)] flex-col items-center gap-6">
            <div className="flex w-full items-baseline justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/45">
                Rudra Chaudhari
              </span>
              <span className="font-sans text-[clamp(2.25rem,7vw,3.5rem)] font-light leading-none tracking-[-0.04em] text-white tabular-nums">
                {String(progress).padStart(2, '0')}
              </span>
            </div>
            <div className="h-[1.5px] w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full w-full origin-left rounded-full bg-white will-change-transform"
                style={{ transform: `scaleX(${progress / 100})` }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
