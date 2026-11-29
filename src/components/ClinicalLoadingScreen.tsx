'use client';

import React from 'react';

/** Full-screen, indeterminate loader. No simulated progress: it only says what is actually happening. */
export function ClinicalLoadingScreen({ text }: { text?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[99999] flex select-none flex-col items-center justify-center bg-white px-5 text-slate-900"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-md bg-teal-800 text-lg font-bold text-white">M</span>
        <span className="text-xl font-semibold tracking-tight text-teal-900">MicroQBank</span>
      </div>
      <div className="mt-8 h-0.5 w-48 overflow-hidden rounded bg-slate-200">
        <div className="h-full w-1/3 rounded bg-teal-600 motion-safe:animate-[sweep_1.4s_ease-in-out_infinite]" />
      </div>
      <p className="mt-4 text-sm text-slate-500">{text || 'Loading…'}</p>
    </div>
  );
}
