'use client';

import React, { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { GraduationCap, Clock, Loader2 } from 'lucide-react';
import { useStartBlock, type BlockMode } from '@/hooks/useStartBlock';

interface QuickPracticeButtonsProps {
  qbank: { slug: string; totalQuestions?: number; [key: string]: unknown };
}

const isMode = (v: string | null): v is BlockMode => v === 'tutor' || v === 'timed';

/** Tutor / Timed launch buttons: each starts a full block in that mode on the first click. */
export function QuickPracticeButtons({ qbank }: QuickPracticeButtonsProps) {
  const searchParams = useSearchParams();
  const { start, pending, error, clearError } = useStartBlock();
  const totalQuestions = qbank.totalQuestions || 50;
  const autoLaunched = useRef(false);

  // Links from signup / the legacy setup route carry the learner's chosen mode: honour it once.
  const requested = searchParams.get('openPractice') ?? searchParams.get('mode');
  useEffect(() => {
    if (autoLaunched.current || !isMode(requested)) return;
    autoLaunched.current = true;
    void start(qbank.slug, requested, totalQuestions);
  }, [requested, qbank.slug, totalQuestions, start]);

  const busy = pending !== null;

  return (
    <div className="flex shrink-0 flex-col items-end gap-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => start(qbank.slug, 'tutor', totalQuestions)}
          disabled={busy}
          aria-busy={pending?.mode === 'tutor'}
          className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-800 transition-[color,border-color,transform] hover:border-slate-300 hover:text-slate-900 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600 disabled:pointer-events-none disabled:opacity-60"
        >
          {pending?.mode === 'tutor' ? (
            <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden />
          ) : (
            <GraduationCap className="h-4 w-4" aria-hidden />
          )}
          <span>Tutor Mode</span>
        </button>

        <button
          type="button"
          onClick={() => start(qbank.slug, 'timed', totalQuestions)}
          disabled={busy}
          aria-busy={pending?.mode === 'timed'}
          className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] hover:bg-teal-800 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600 disabled:pointer-events-none disabled:opacity-60"
        >
          {pending?.mode === 'timed' ? (
            <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden />
          ) : (
            <Clock className="h-4 w-4" aria-hidden />
          )}
          <span>Timed Mode</span>
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}{' '}
          <button type="button" onClick={clearError} className="underline underline-offset-2">
            Dismiss
          </button>
        </p>
      )}
    </div>
  );
}
