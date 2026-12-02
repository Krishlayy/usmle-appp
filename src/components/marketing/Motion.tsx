'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { EASE } from '@/components/ui/Reveal';

/**
 * Headline whose lines rise out of a mask, one after another, on mount.
 * Each line is its own block so the text wraps exactly as authored.
 */
export function MaskedLines({ lines, delay = 0, className = '' }: { lines: ReactNode[]; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className={`block overflow-hidden pb-[0.12em] -mb-[0.12em] ${className}`}>
          <motion.span
            className="block"
            initial={reduce ? false : { y: '108%' }}
            animate={{ y: 0 }}
            transition={{ duration: 1.1, delay: delay + i * 0.12, ease: EASE }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </>
  );
}

/** Fade-up on mount (hero content that is already in view). */
export function FadeIn({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** A frame that grows from 90% to 100% and sharpens its corners as it travels through the viewport. */
export function ScaleFrame({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 95%', 'start 35%'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [36, 20]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={reduce ? undefined : { scale, borderRadius: radius }} className="overflow-hidden will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
