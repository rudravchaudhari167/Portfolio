import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

const SILK_EASE = [0.16, 1, 0.3, 1] as const;

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}

/**
 * Masked editorial baseline reveal for headlines — glides smoothly upward
 * out of a clean clipping edge every time it enters the viewport.
 */
export function LineReveal({ children, delay = 0, className = '' }: RevealProps) {
  return (
    <span className={`block overflow-hidden pb-[0.12em] -mb-[0.12em] ${className}`}>
      <motion.span
        className="block will-change-transform"
        initial={{ y: '108%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: false, amount: 'some' }}
        transition={{ duration: 0.88, delay, ease: SILK_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Ultra-smooth scroll-triggered lift & fade for eyebrows, body lines, and controls.
 * Replays smoothly whenever the element re-enters the viewport.
 */
export function FadeUp({ children, delay = 0, className = '' }: RevealProps) {
  return (
    <motion.div
      className={`will-change-transform ${className}`}
      initial={{ y: 18, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: false, amount: 'some' }}
      transition={{ duration: 0.78, delay, ease: SILK_EASE }}
    >
      {children}
    </motion.div>
  );
}
