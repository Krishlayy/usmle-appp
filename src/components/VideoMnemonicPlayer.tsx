'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Clapperboard, Play, X } from 'lucide-react';
import { MnemonicVideo } from '@/components/MnemonicVideo';
import { Button } from '@/components/ui/Button';
import { sanitizeHTML } from '@/lib/sanitize';

interface VideoMnemonicPlayerProps {
  videoUrl: string;
  title?: string;
  /** Accepted for caller compatibility; the player no longer uses it. */
  userEmail?: string;
  className?: string;
  mnemonicTitle?: string;
  /** Sanitised-on-render HTML of the written companion. When absent the video plays inline. */
  mnemonicExplanation?: string;
  questionRange?: string;
}

/**
 * Without a written companion: a plain inline video.
 * With one: a compact card that opens a docked panel on the right of the screen. The panel shows the
 * whole video on top and the explanation below it, so the learner watches and reads at the same time.
 * The panel is non-modal (the question stays visible and usable). Close with X, the card button or Escape.
 */
export function VideoMnemonicPlayer({
  videoUrl,
  title = 'Video mnemonic',
  className = '',
  mnemonicTitle,
  mnemonicExplanation,
  questionRange,
}: VideoMnemonicPlayerProps) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        openRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    closeRef.current?.focus({ preventScroll: true });
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);

  // Another question's player must not keep a stale panel open.
  useEffect(() => setOpen(false), [videoUrl]);

  const heading = mnemonicTitle || title;
  const label = `Video mnemonic${questionRange ? ` · ${questionRange}` : ''}`;

  if (!mnemonicExplanation) {
    return (
      <section className={`overflow-hidden rounded-2xl border border-slate-200 bg-white ${className}`}>
        <header className="flex items-center gap-2.5 border-b border-slate-200 px-4 py-3">
          <Clapperboard className="h-4 w-4 shrink-0 text-teal-700" aria-hidden />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-teal-700">{label}</p>
            <h3 className="truncate text-sm font-semibold text-slate-900">{heading}</h3>
          </div>
        </header>
        <MnemonicVideo url={videoUrl} className="aspect-video w-full" />
      </section>
    );
  }

  const panel = (
    <AnimatePresence>
      {open && (
        <motion.aside
          key="mnemonic-panel"
          role="dialog"
          aria-modal="false"
          aria-label={`${heading}: video and explanation`}
          initial={reduce ? { opacity: 0 } : { x: '100%', opacity: 0.6 }}
          animate={reduce ? { opacity: 1 } : { x: 0, opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { x: '100%', opacity: 0.6 }}
          transition={{ type: 'spring', stiffness: 380, damping: 40, mass: 0.9 }}
          className="fixed inset-y-0 right-0 z-[70] flex w-full flex-col border-l border-slate-200 bg-white shadow-[-24px_0_60px_-24px_rgba(11,36,71,0.45)] sm:w-[min(34rem,46vw)] sm:min-w-[26rem]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700">
                <Clapperboard className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-teal-700">{label}</p>
                <h3 className="truncate text-sm font-semibold text-slate-900">{heading}</h3>
              </div>
            </div>
            <Button
              ref={closeRef}
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Close video and explanation"
              onClick={() => {
                setOpen(false);
                openRef.current?.focus();
              }}
              className="h-9 w-9 shrink-0 text-slate-500 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="shrink-0 bg-slate-950">
            <MnemonicVideo url={videoUrl} autoPlay className="aspect-video w-full" />
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            <p className="flex items-center gap-2 border-b border-slate-100 px-5 py-3 text-sm font-semibold text-teal-900">
              <BookOpen className="h-4 w-4 text-teal-700" aria-hidden />
              Written explanation
            </p>
            <div
              className="mnemonic-prose min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4"
              dangerouslySetInnerHTML={{ __html: sanitizeHTML(mnemonicExplanation) }}
            />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <section className={`overflow-hidden rounded-2xl border border-slate-200 bg-white ${className}`}>
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-teal-900 text-white">
              <Play className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-teal-700">{label}</p>
              <h3 className="mt-0.5 text-base font-semibold text-slate-900">{heading}</h3>
              <p className="mt-0.5 text-sm text-slate-500">Watch the video and read the explanation side by side.</p>
            </div>
          </div>
          <Button
            ref={openRef}
            type="button"
            variant="primary"
            size="lg"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="shrink-0"
          >
            <BookOpen className="h-4 w-4" aria-hidden />
            {open ? 'Hide video and explanation' : 'Watch and read'}
          </Button>
        </div>
      </section>
      {mounted ? createPortal(panel, document.body) : null}
    </>
  );
}
