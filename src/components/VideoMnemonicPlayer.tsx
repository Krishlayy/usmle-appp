'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Clapperboard, X } from 'lucide-react';
import { MnemonicVideo } from '@/components/MnemonicVideo';
import { sanitizeHTML } from '@/lib/sanitize';

interface VideoMnemonicPlayerProps {
  videoUrl: string;
  title?: string;
  /** Accepted for caller compatibility; the player no longer uses it. */
  userEmail?: string;
  className?: string;
  mnemonicTitle?: string;
  /** Sanitised-on-render HTML of the written companion. When absent the button is hidden. */
  mnemonicExplanation?: string;
  questionRange?: string;
}

/** Video with native controls plus one button that opens the written explanation in a dialog. */
export function VideoMnemonicPlayer({
  videoUrl,
  title = 'Video mnemonic',
  className = '',
  mnemonicTitle,
  mnemonicExplanation,
  questionRange,
}: VideoMnemonicPlayerProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const heading = mnemonicTitle || title;

  return (
    <section className={`overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>
      <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Clapperboard className="h-4 w-4 shrink-0 text-teal-700" aria-hidden />
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-teal-700">
              Video mnemonic{questionRange ? ` · ${questionRange}` : ''}
            </p>
            <h3 className="truncate text-sm font-semibold text-slate-900">{heading}</h3>
          </div>
        </div>
        {mnemonicExplanation && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 transition-colors hover:bg-teal-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            Read explanation
          </button>
        )}
      </header>

      <MnemonicVideo url={videoUrl} className="aspect-video w-full" />

      {open && mnemonicExplanation && typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
            onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${heading} explanation`}
              className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-teal-700">Written explanation</p>
                  <h2 className="mt-0.5 text-lg font-semibold text-slate-900">{heading}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close explanation"
                  className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div
                className="mnemonic-prose overflow-y-auto px-5 py-5 sm:px-6"
                dangerouslySetInnerHTML={{ __html: sanitizeHTML(mnemonicExplanation) }}
              />
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
