import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}

/**
 * Minimal masked baseline reveal for headlines — glides subtly upward
 * out of a clean clipping edge as it enters the viewport.
 */
export function LineReveal({ children, delay = 0, className = '', immediate = false }: RevealProps) {
  return (
    <span className={`block overflow-hidden pb-[0.1em] -mb-[0.1em] ${className}`}>
      <motion.span
        className="block will-change-transform"
        initial={{ y: '105%', opacity: 0 }}
        {...(immediate
          ? { animate: { y: '0%', opacity: 1 } }
          : {
              whileInView: { y: '0%', opacity: 1 },
              viewport: { once: true, amount: 'some' },
            })}
        transition={{ duration: 0.62, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Ultra-subtle scroll-triggered lift & fade for eyebrows, body lines, and controls.
 */
export function FadeUp({ children, delay = 0, className = '', immediate = false }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ y: 14, opacity: 0 }}
      {...(immediate
        ? { animate: { y: 0, opacity: 1 } }
        : {
            whileInView: { y: 0, opacity: 1 },
            viewport: { once: true, amount: 'some' },
          })}
      transition={{ duration: 0.52, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
