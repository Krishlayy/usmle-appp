'use client';

import React, { useEffect, useRef, useState } from 'react';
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

/**
 * Video with native controls plus one toggle that slides the written explanation in over the
 * right side of the player. The panel is non-modal: the video keeps playing and stays usable.
 * Close with the X, the toggle, or Escape.
 */
export function VideoMnemonicPlayer({
  videoUrl,
  title = 'Video mnemonic',
  className = '',
  mnemonicTitle,
  mnemonicExplanation,
  questionRange,
}: VideoMnemonicPlayerProps) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    closeRef.current?.focus({ preventScroll: true });
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);

  const heading = mnemonicTitle || title;
  const hasExplanation = Boolean(mnemonicExplanation);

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
        {hasExplanation && (
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="mnemonic-explanation-panel"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 transition-colors hover:bg-teal-100 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            {open ? 'Hide explanation' : 'Read explanation'}
          </button>
        )}
      </header>

      <div className="relative">
        <MnemonicVideo url={videoUrl} className="aspect-video w-full" />

        {hasExplanation && (
          <aside
            id="mnemonic-explanation-panel"
            role="dialog"
            aria-modal="false"
            aria-label={`${heading} explanation`}
            aria-hidden={!open}
            inert={!open}
            className={`absolute inset-y-0 right-0 z-10 flex w-full max-w-full flex-col border-l border-slate-200 bg-white shadow-[-12px_0_32px_-12px_rgba(15,23,42,0.28)] transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none sm:w-[min(26rem,58%)] ${
              open ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-4 opacity-0'
            }`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-teal-700">
                  Written explanation
                </p>
                <h4 className="mt-0.5 text-sm font-semibold leading-snug text-slate-900">{heading}</h4>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => {
                  setOpen(false);
                  toggleRef.current?.focus();
                }}
                aria-label="Close explanation"
                className="shrink-0 rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div
              className="mnemonic-prose min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4"
              dangerouslySetInnerHTML={{ __html: sanitizeHTML(mnemonicExplanation ?? '') }}
            />
          </aside>
        )}
      </div>
    </section>
  );
}
