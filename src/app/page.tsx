'use client';

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { LandingQBanksSection } from '@/components/LandingQBanksSection';
import { Reveal } from '@/components/ui/Reveal';
import { AutoPlayVideo } from '@/components/ui/AutoPlayVideo';
import { ArrowRight, Volume2, VolumeX, Play, Pause, ShieldCheck, Layers, Sparkles, BookOpen } from 'lucide-react';

const STATS = [
  { value: '200', label: 'Board-style questions' },
  { value: '160+', label: 'HD video mnemonics' },
  { value: '4', label: 'Focused question banks' },
  { value: '∞', label: 'Lifetime access per bank' },
];

const PILLARS = [
  {
    n: 'I',
    title: 'Exam-day interface',
    body: 'Strikethrough, flagging, lab reference values, calculator and a reverse-contrast night mode, built to feel like the real testing software.',
    icon: ShieldCheck,
  },
  {
    n: 'II',
    title: 'Selectable comparison tables',
    body: 'High-yield differentials are real text, not flattened screenshots. Search them, copy them, annotate them.',
    icon: Layers,
  },
  {
    n: 'III',
    title: 'Cinematic memory anchors',
    body: 'Complex pathways and histologic criteria are fixed in memory with short HD video mnemonics attached to every item.',
    icon: Sparkles,
  },
  {
    n: 'IV',
    title: 'Every distractor explained',
    body: 'Each wrong option is unpacked with the exact reasoning that makes it tempting, so mistakes become retention.',
    icon: BookOpen,
  },
];

const ctrl =
  'flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-teal-950/60 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md transition-colors hover:bg-teal-950/85';

export default function Home() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = 1.25;
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-slate-50 text-slate-900 selection:bg-gold-200 selection:text-teal-900">
      {/* ───────── Hero ───────── */}
      <section className="relative isolate overflow-hidden bg-teal-950 px-5 pb-24 pt-20 text-white md:px-10 md:pt-28">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_-10%,rgba(52,80,138,0.55),transparent_70%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold-400/60 to-transparent" />

        <div className="mx-auto w-full max-w-6xl">
          <Reveal>
            <div className="mx-auto max-w-4xl text-center">
              <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-300">
                <span className="h-px w-8 bg-gold-400/60" />
                USMLE Step 1 preparation
                <span className="h-px w-8 bg-gold-400/60" />
              </p>
              <h1 className="mt-6 font-serif text-[2.6rem] font-medium leading-[1.05] tracking-tight !text-white md:text-6xl lg:text-7xl">
                Study with the calm of
                <br className="hidden md:block" />{' '}
                <em className="font-medium not-italic text-gold-300">exam-day precision</em>
              </h1>
              <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-slate-300 md:text-lg">
                Focused question banks with full distractor rationales, selectable comparison tables and HD video
                mnemonics, delivered in an interface that mirrors the real exam.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href="#qbanks"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-gold-400 px-8 py-3.5 text-sm font-semibold text-teal-950 shadow-[0_10px_30px_-8px_rgba(204,168,83,0.55)] transition-all hover:bg-gold-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
                >
                  Explore question banks
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </a>
                <Link
                  href="/signup"
                  className="inline-flex items-center rounded-full border border-white/20 px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:border-gold-300/60 hover:bg-white/5"
                >
                  Create free account
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="relative mx-auto mt-16 max-w-5xl rounded-[1.4rem] bg-gradient-to-b from-gold-400/50 via-white/10 to-white/5 p-px shadow-[0_40px_100px_-30px_rgba(0,0,0,0.8)]">
              <div className="relative aspect-video w-full overflow-hidden rounded-[1.35rem] bg-teal-950">
                <AutoPlayVideo
                  src="/videos/hero-simulator.mp4"
                  muted={isMuted}
                  preload="auto"
                  videoRef={(el) => {
                    videoRef.current = el;
                  }}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-teal-950/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between">
                  <button type="button" onClick={togglePlay} className={ctrl} aria-label={isPlaying ? 'Pause preview' : 'Play preview'}>
                    {isPlaying ? <Pause className="h-3.5 w-3.5 text-gold-300" /> : <Play className="h-3.5 w-3.5 text-gold-300" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button type="button" onClick={() => setIsMuted((m) => !m)} className={ctrl} aria-label={isMuted ? 'Turn sound on' : 'Mute'}>
                    {isMuted ? <VolumeX className="h-3.5 w-3.5 text-slate-300" /> : <Volume2 className="h-3.5 w-3.5 text-gold-300" />}
                    {isMuted ? 'Muted' : 'Sound on'}
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── Stats ───────── */}
      <section className="border-b border-slate-200 bg-white">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-5 py-12 md:grid-cols-4 md:px-10">
          {STATS.map((s, i) => (
            <div key={s.label} className={`text-center ${i > 0 ? 'md:border-l md:border-slate-200' : ''}`}>
              <dd className="font-serif text-4xl font-medium text-teal-900 md:text-5xl">{s.value}</dd>
              <dt className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <div className="flex-1">
        <LandingQBanksSection />

        {/* ───────── Method ───────── */}
        <section className="bg-teal-950 text-white">
          <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-10">
            <Reveal>
              <div className="mb-14 max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-300">The method</p>
                <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight !text-white md:text-5xl">
                  Engineered for recall, built for the boards
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-300">
                  Every vignette, distractor breakdown and comparison table is designed to maximise retention per minute of active recall.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-4">
              {PILLARS.map((p, i) => {
                const Icon = p.icon;
                return (
                  <Reveal key={p.n} delay={i * 0.05} className="h-full">
                    <div className="flex h-full flex-col bg-teal-950 p-7 transition-colors hover:bg-teal-900">
                      <div className="mb-6 flex items-center justify-between">
                        <span className="font-serif text-lg text-gold-300">{p.n}</span>
                        <Icon className="h-5 w-5 text-gold-400/80" />
                      </div>
                      <h3 className="font-serif text-xl font-medium leading-snug !text-white">{p.title}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-slate-300">{p.body}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* ───────── Footer ───────── */}
      <footer className="border-t border-white/10 bg-teal-950 text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-xs md:flex-row md:items-center md:justify-between md:px-10">
          <p>
            <span className="font-serif text-sm font-semibold text-white">MicroQBank</span>
            <span className="ml-3">&copy; {new Date().getFullYear()} All rights reserved. Not affiliated with the NBME or FSMB. USMLE&reg; is a joint programme of the FSMB and NBME.</span>
          </p>
          <nav aria-label="Footer links" className="flex items-center gap-6">
            <Link href="/privacy" className="transition-colors hover:text-gold-300">Privacy</Link>
            <Link href="/terms" className="transition-colors hover:text-gold-300">Terms</Link>
            <Link href="/store" className="transition-colors hover:text-gold-300">Store</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
