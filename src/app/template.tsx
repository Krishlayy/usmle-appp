'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE } from '@/components/ui/Reveal';

// Set by the browser's Back/Forward buttons. A page restored from history must appear at once:
// replaying the fade-in from blank made every Back press feel like a full reload.
let arrivedByHistory = false;
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => { arrivedByHistory = true; });
}

/** Re-mounts on every navigation, so each page eases in instead of snapping (except on Back/Forward). */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [skipIntro] = useState(() => {
    const skip = arrivedByHistory;
    arrivedByHistory = false;
    return skip;
  });
  return (
    <motion.div
      initial={reduce || skipIntro ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="flex flex-1 flex-col"
    >
      {children}
    </motion.div>
  );
}
