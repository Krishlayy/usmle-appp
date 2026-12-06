'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, X } from 'lucide-react';

interface ExplanationExpandProps {
  /** Already formatted and sanitised explanation HTML. */
  html: string;
  title?: string;
  isCorrect?: boolean | null;
  onImageClick?: (src: string) => void;
}

/** Header button that opens the explanation as a full-screen reading view. Escape or X closes it. */
export function ExplanationExpand({ html, title = 'Explanation', isCorrect = null, onImageClick }: ExplanationExpandProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Read explanation full screen"
        title="Full screen"
        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
      >
        <Maximize2 className="h-4 w-4" aria-hidden />
      </button>
      {open &&
        createPortal(
          <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[90] flex flex-col bg-white">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 md:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <h2 className="truncate text-base font-semibold text-slate-900">{title}</h2>
                {isCorrect !== null && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
                      isCorrect ? 'bg-emerald-50 text-emerald-800 ring-emerald-200' : 'bg-rose-50 text-rose-800 ring-rose-200'
                    }`}
                  >
                    {isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close full screen"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div
                className="qbank-explanation-body mx-auto w-full min-w-0 max-w-3xl select-text px-5 py-8 text-[1.0625rem] leading-relaxed text-slate-800 md:py-12"
                onClick={(e) => {
                  const t = e.target as HTMLElement;
                  if (t.tagName === 'IMG' && onImageClick) onImageClick((t as HTMLImageElement).src);
                }}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
