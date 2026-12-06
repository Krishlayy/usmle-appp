'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Clapperboard, Maximize2, Minimize2, Play, X } from 'lucide-react';
import { MnemonicVideo } from '@/components/MnemonicVideo';
import { Button } from '@/components/ui/Button';
import { sanitizeHTML } from '@/lib/sanitize';
import { wrapTablesForScroll } from '@/lib/formatExplanation';
import { videoSrc, fallbackVideoSrc } from '@/lib/videoUrl';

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
  const [full, setFull] = useState(false);
  const [mounted, setMounted] = useState(false);
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (full) {
          setFull(false);
          return;
        }
        setOpen(false);
        openRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    closeRef.current?.focus({ preventScroll: true });
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, full]);

  // Another question's player must not keep a stale panel open.
  useEffect(() => {
    setOpen(false);
    setFull(false);
  }, [videoUrl]);

  // Discovery: a poster frame, the clip length, and a "New" mark until the learner opens a story once.
  const [duration, setDuration] = useState<number | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [posterTry, setPosterTry] = useState(0);
  const previewRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    try {
      setIsNew(!localStorage.getItem('mqb:story-seen'));
    } catch {
      /* storage blocked: skip the badge */
    }
  }, []);
  useEffect(() => {
    setDuration(null);
    setPosterTry(0);
  }, [videoUrl]);
  const posterSrcs = [videoSrc(videoUrl), fallbackVideoSrc(videoUrl)].filter(Boolean);
  const toggleStory = () =>
    setOpen((v) => {
      if (!v) {
        try {
          localStorage.setItem('mqb:story-seen', '1');
        } catch {
          /* ignore */
        }
        setIsNew(false);
      }
      return !v;
    });
  const clock = duration ? `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, '0')}` : null;
  const previewOn = () => void previewRef.current?.play().catch(() => {});
  const previewOff = () => {
    const v = previewRef.current;
    if (v) {
      v.pause();
      v.currentTime = 0.6;
    }
  };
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
          className={`fixed z-[70] flex min-w-0 flex-col overflow-hidden bg-white ${
            full
              ? 'inset-0 w-full'
              : 'inset-y-0 right-0 w-full border-l border-slate-200 shadow-[-24px_0_60px_-24px_rgba(11,36,71,0.45)] sm:w-[min(34rem,46vw)] sm:min-w-[26rem]'
          }`}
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
              type="button"
              variant="ghost"
              size="icon"
              aria-label={full ? 'Exit full screen' : 'Full screen'}
              aria-pressed={full}
              onClick={() => setFull((v) => !v)}
              className="hidden h-9 w-9 shrink-0 text-slate-500 hover:text-slate-900 sm:inline-flex"
            >
              {full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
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

          <div className={`flex min-h-0 min-w-0 flex-1 flex-col ${full ? 'lg:flex-row' : ''}`}>
          <div className={`shrink-0 bg-slate-950 ${full ? 'lg:flex lg:w-[58%] lg:items-center' : ''}`}>
            <MnemonicVideo url={videoUrl} autoPlay className="aspect-video w-full" />
          </div>

          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <p className="flex items-center gap-2 border-b border-slate-100 px-5 py-3 text-sm font-semibold text-teal-900">
              <BookOpen className="h-4 w-4 text-teal-700" aria-hidden />
              Written explanation
            </p>
            <div
              className={`mnemonic-prose min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-5 py-4 ${full ? 'lg:px-8 lg:text-[1.02rem]' : ''}`}
              dangerouslySetInnerHTML={{ __html: sanitizeHTML(wrapTablesForScroll(mnemonicExplanation)) }}
            />
          </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <section className={`panel-midnight rounded-2xl ${className}`} aria-label={`${label}: ${heading}`}>
        <div className="flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:p-5">
          <button
            type="button"
            onClick={toggleStory}
            onMouseEnter={previewOn}
            onMouseLeave={previewOff}
            aria-label={`Watch the video story: ${heading}`}
            className="group/poster relative aspect-video w-full shrink-0 cursor-pointer overflow-hidden rounded-xl bg-teal-950 ring-1 ring-gold-300/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-300 sm:w-56"
          >
            {posterTry < posterSrcs.length ? (
              <video
                ref={previewRef}
                key={posterSrcs[posterTry]}
                src={`${posterSrcs[posterTry]}#t=0.6`}
                muted
                playsInline
                loop
                preload="metadata"
                onLoadedMetadata={(e) => setDuration(Math.round(e.currentTarget.duration) || null)}
                onError={() => setPosterTry((n) => n + 1)}
                className="h-full w-full object-cover transition-transform duration-500 group-hover/poster:scale-[1.04]"
              />
            ) : (
              <span className="grid h-full w-full place-items-center text-gold-300">
                <Clapperboard className="h-8 w-8" aria-hidden />
              </span>
            )}
            <span className="pointer-events-none absolute inset-0 bg-teal-950/30 transition-colors duration-300 group-hover/poster:bg-teal-950/10" />
            <span
              className={`absolute bottom-2 left-2 grid h-10 w-10 place-items-center rounded-full bg-gold-400 text-teal-950 shadow-lg transition-transform duration-300 group-hover/poster:scale-110 ${isNew ? 'halo-gold' : ''}`}
            >
              <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden />
            </span>
            {clock && (
              <span className="absolute bottom-2 right-2 rounded-md bg-teal-950/85 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-white">{clock}</span>
            )}
          </button>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-xs font-semibold text-gold-300">
              <Clapperboard className="h-3.5 w-3.5" aria-hidden />
              Video story
              {isNew && (
                <span className="rounded-full bg-gold-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-950">New</span>
              )}
            </p>
            <h3 className="mt-1.5 font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-white">{heading}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-white/70">
              {duration ? `A ${duration}-second story` : 'A short story'} that makes this concept stick, with the written companion beside it.
            </p>
            <Button
              ref={openRef}
              type="button"
              variant="inverse"
              size="lg"
              aria-expanded={open}
              onClick={toggleStory}
              className="mt-4"
            >
              <BookOpen className="h-4 w-4" aria-hidden />
              {open ? 'Hide the story' : 'Watch the story'}
            </Button>
          </div>
        </div>      </section>
      {mounted ? createPortal(panel, document.body) : null}
    </>
  );
}
