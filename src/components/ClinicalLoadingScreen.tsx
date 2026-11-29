'use client';

import React from 'react';

/** Full-screen, indeterminate loader. No simulated progress: it only says what is actually happening. */
export function ClinicalLoadingScreen({ text }: { text?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[99999] flex select-none flex-col items-center justify-center bg-teal-950 px-5 text-white"
    >
      <div className="relative grid h-20 w-20 place-items-center">
        <span className="absolute inset-0 rounded-full border border-gold-400/30" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-gold-300 motion-reduce:animate-none" />
        <span className="font-serif text-3xl font-semibold text-gold-300">M</span>
      </div>
      <p className="mt-8 font-serif text-xl tracking-tight">MicroQBank</p>
      <p className="mt-2 text-sm text-slate-300">{text || 'Loading…'}</p>
    </div>
  );
}
