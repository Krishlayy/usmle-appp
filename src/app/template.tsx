'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { EASE } from '@/components/ui/Reveal';

/** Re-mounts on every navigation, so each page eases in instead of snapping. */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="flex flex-1 flex-col"
    >
      {children}
    </motion.div>
  );
}
