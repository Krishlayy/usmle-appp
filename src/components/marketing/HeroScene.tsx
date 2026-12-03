'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** Emil Kowalski ease-out: fast start, long soft settle. */
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_CSS = 'cubic-bezier(0.23,1,0.32,1)';

/**
 * Pointer parallax: translate-only (2D), rAF-throttled, writes straight to the DOM so React
 * never re-renders on pointer move. Each layer drifts by `depth` px at full deflection.
 */
function useParallax(enabled: boolean) {
  const layers = useRef<Array<{ el: HTMLElement; depth: number }>>([]);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    let nx = 0;
    let ny = 0;
    const apply = () => {
      frame = 0;
      for (const { el, depth } of layers.current) {
        el.style.transform = `translate(${(nx * depth).toFixed(2)}px, ${(ny * depth).toFixed(2)}px)`;
      }
    };
    const onMove = (e: PointerEvent) => {
      nx = (e.clientX / window.innerWidth) * 2 - 1;
      ny = (e.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  return (depth: number) => (el: HTMLElement | null) => {
    if (!el) return;
    if (!layers.current.some((l) => l.el === el)) layers.current.push({ el, depth });
  };
}

interface Case {
  tab: string;
  /** `*word*` marks the finding that carries the diagnosis. */
  clues: string[];
  scene: string;
  answer: string;
  detail: string;
  tile: string;
}

const CASES: Case[] = [
  {
    tab: 'Immunology',
    clues: ['4-month-old with *tetany*', 'Harsh *cardiac murmur*', 'Recurrent *oral candidiasis*', '*No thymic shadow* on chest film'],
    scene: 'The thymus school',
    answer: 'DiGeorge syndrome',
    detail: '22q11.2 deletion · failed third and fourth pharyngeal pouch development',
    tile: 'from-teal-400/45 via-teal-700/45 to-ink-900',
  },
  {
    tab: 'Autoimmune',
    clues: ['Young woman with *malar rash*', 'Photosensitive *arthralgia*', 'New-onset *proteinuria*', '*Anti-dsDNA* antibodies'],
    scene: 'The boardroom',
    answer: 'Systemic lupus erythematosus',
    detail: 'Type III hypersensitivity · immune-complex deposition',
    tile: 'from-sky-400/40 via-indigo-700/45 to-ink-900',
  },
  {
    tab: 'Biologics',
    clues: ['Rheumatoid arthritis on a *biologic*', 'New *cough and night sweats*', 'Positive *interferon-gamma release assay*', '*Granuloma* integrity lost'],
    scene: 'The granuloma',
    answer: 'TNF-α inhibitor',
    detail: 'Infliximab, adalimumab · screen for latent tuberculosis',
    tile: 'from-emerald-400/35 via-teal-800/50 to-ink-900',
  },
];

// Row geometry (px). Everything sits on one vertical rail so no measuring is needed.
const CLUE_H = 52;
const SCENE_TOP = CLUE_H * 4;
const ANSWER_TOP = SCENE_TOP + 140;
const DOT_Y = [26, 78, 130, 182, SCENE_TOP + 22, ANSWER_TOP + 22];
const RAIL_H = DOT_Y[5] - DOT_Y[0];
// Time (ms) at which each step lights up: 1-4 clues, 5 scene, 6 answer.
const STEP_AT = [350, 1000, 1650, 2300, 3050, 3900];
const HOLD_MS = 3800;

function Emphasis({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*(.+?)\*/).map((part, i) =>
        i % 2 ? (
          <span key={i} className="text-teal-200 underline decoration-teal-300/40 decoration-1 underline-offset-[5px]">
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

/**
 * "Clinical thread": a vignette's findings light up one by one down a rail, converge on the
 * video-mnemonic scene, and resolve to the diagnosis. Cycles through three real banks; the tabs
 * jump to a case. Decorative otherwise. DOM + CSS transforms only, no canvas or 3D.
 */
function Showcase({ className = '' }: { className?: string }) {
  const reduce = !!useReducedMotion();
  const register = useParallax(!reduce);
  const [caseIdx, setCaseIdx] = useState(0);
  const [step, setStep] = useState(reduce ? 6 : 0);
  const hold = useRef(false);

  useEffect(() => {
    if (reduce) {
      setStep(6);
      return;
    }
    setStep(0);
    const timers: ReturnType<typeof setTimeout>[] = STEP_AT.map((t, i) => setTimeout(() => setStep(i + 1), t));
    const advance = () => {
      if (hold.current) {
        timers.push(setTimeout(advance, 700));
        return;
      }
      setCaseIdx((c) => (c + 1) % CASES.length);
    };
    timers.push(setTimeout(advance, STEP_AT[STEP_AT.length - 1] + HOLD_MS));
    return () => timers.forEach(clearTimeout);
  }, [caseIdx, reduce]);

  const pick = useCallback((i: number) => setCaseIdx(i), []);
  const c = CASES[caseIdx];
  const railScale = step === 0 ? 0 : (DOT_Y[Math.min(step, 6) - 1] - DOT_Y[0]) / RAIL_H;
  const t = (prop: string, ms = 520) => `${prop} ${ms}ms ${EASE_CSS}`;

  return (
    <div className={className}>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.5, ease: EASE_OUT }}
        onPointerEnter={() => (hold.current = true)}
        onPointerLeave={() => (hold.current = false)}
      >
        <div ref={register(7)} className="relative h-[35rem] w-[28rem] will-change-transform">
          <div className="absolute inset-0 rounded-[28px] border border-white/[0.09] bg-gradient-to-b from-white/[0.075] to-white/[0.02] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] backdrop-blur-md" />

          {/* Header */}
          <div className="absolute inset-x-6 top-5 flex items-center justify-between">
            <span className="text-[13px] font-medium tracking-[-0.005em] text-white/70">Clinical thread</span>
            <div role="tablist" aria-label="Sample cases" className="flex items-center gap-1 rounded-full bg-white/[0.06] p-1">
              {CASES.map((k, i) => (
                <button
                  key={k.tab}
                  type="button"
                  role="tab"
                  aria-selected={i === caseIdx}
                  onClick={() => pick(i)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-[background-color,color,transform] duration-200 active:scale-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 ${
                    i === caseIdx ? 'bg-white text-ink-950' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {k.tab}
                </button>
              ))}
            </div>
          </div>

          {/* Thread */}
          <div className="absolute inset-x-6 top-[4.5rem]" style={{ height: ANSWER_TOP + 100 }}>
            <div aria-hidden className="absolute left-[11px] w-px bg-white/[0.14]" style={{ top: DOT_Y[0], height: RAIL_H }} />
            <div
              aria-hidden
              className="absolute left-[10px] w-[3px] origin-top rounded-full bg-gradient-to-b from-teal-200 to-teal-400"
              style={{ top: DOT_Y[0], height: RAIL_H, transform: `scaleY(${railScale})`, transition: t('transform', 600) }}
            />

            {c.clues.map((clue, i) => {
              const on = step >= i + 1;
              return (
                <div key={`${caseIdx}-${i}`}>
                  <span
                    aria-hidden
                    className="absolute left-[7px] h-[9px] w-[9px] rounded-full border"
                    style={{
                      top: DOT_Y[i] - 4.5,
                      borderColor: on ? '#85c0d0' : 'rgba(255,255,255,0.28)',
                      background: on ? '#b8dbe5' : 'transparent',
                      transform: on ? 'scale(1)' : 'scale(0.8)',
                      boxShadow: on ? '0 0 0 5px rgba(133,192,208,0.16)' : 'none',
                      transition: t('all', 420),
                    }}
                  />
                  <p
                    className="absolute left-11 right-0 flex items-center text-[15px] leading-snug tracking-[-0.005em] text-white/90"
                    style={{
                      top: CLUE_H * i,
                      height: CLUE_H,
                      opacity: on ? 1 : 0.2,
                      transform: on ? 'translateX(0)' : 'translateX(10px)',
                      transition: t('opacity, transform'),
                    }}
                  >
                    <span>
                      <Emphasis text={clue} />
                    </span>
                  </p>
                </div>
              );
            })}

            {/* Scene */}
            <span
              aria-hidden
              className="absolute left-[7px] h-[9px] w-[9px] rounded-full border"
              style={{
                top: DOT_Y[4] - 4.5,
                borderColor: step >= 5 ? '#85c0d0' : 'rgba(255,255,255,0.28)',
                background: step >= 5 ? '#b8dbe5' : 'transparent',
                boxShadow: step >= 5 ? '0 0 0 5px rgba(133,192,208,0.16)' : 'none',
                transition: t('all', 420),
              }}
            />
            <div
              className="absolute left-11 right-0"
              style={{
                top: SCENE_TOP,
                height: 124,
                opacity: step >= 5 ? 1 : 0.2,
                transform: step >= 5 ? 'translateY(0) scale(1)' : 'translateY(8px) scale(0.985)',
                transition: t('opacity, transform', 640),
              }}
            >
              <div className={`relative h-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${c.tile}`}>
                <motion.span
                  aria-hidden
                  className="absolute -right-6 -top-8 h-32 w-32 rounded-full bg-white/10"
                  animate={reduce ? undefined : { y: [0, 10, 0], x: [0, -6, 0] }}
                  transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.span
                  aria-hidden
                  className="absolute -bottom-10 left-10 h-24 w-40 rounded-[40%] bg-white/[0.07]"
                  animate={reduce ? undefined : { x: [0, 14, 0] }}
                  transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
                />
                <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-950 shadow-lg">
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden>
                    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
                  </svg>
                </span>
                <div className="absolute inset-x-4 bottom-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/70">Video mnemonic</p>
                  <p className="mt-0.5 text-[15px] font-medium text-white">{c.scene}</p>
                  <div className="mt-2.5 h-[3px] overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full origin-left rounded-full bg-white"
                      style={{
                        transform: step >= 5 ? 'scaleX(1)' : 'scaleX(0)',
                        transition: step >= 5 ? 'transform 3400ms linear' : 'none',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Answer */}
            <span
              aria-hidden
              className="absolute left-[5px] h-[13px] w-[13px] rounded-full border"
              style={{
                top: DOT_Y[5] - 6.5,
                borderColor: step >= 6 ? '#b8dbe5' : 'rgba(255,255,255,0.28)',
                background: step >= 6 ? '#ffffff' : 'transparent',
                boxShadow: step >= 6 ? '0 0 0 6px rgba(184,219,229,0.2)' : 'none',
                transform: step >= 6 ? 'scale(1)' : 'scale(0.75)',
                transition: t('all', 500),
              }}
            />
            <div
              className="absolute left-11 right-0"
              style={{
                top: ANSWER_TOP,
                opacity: step >= 6 ? 1 : 0.2,
                transform: step >= 6 ? 'translateY(0)' : 'translateY(10px)',
                transition: t('opacity, transform', 640),
              }}
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-teal-300">Diagnosis</p>
              <p className="mt-1.5 font-display text-[1.7rem] leading-[1.12] tracking-[-0.01em] text-white">{c.answer}</p>
              <p className="mt-1.5 text-[13px] leading-snug text-white/60">{c.detail}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/** Quiet ambient backdrop (CSS grid + two slow glows). Transform/opacity only. */
function Ambient({ className = '' }: { className?: string }) {
  const reduce = !!useReducedMotion();
  return (
    <div aria-hidden className={`pointer-events-none overflow-hidden ${className}`}>
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right,#fff 1px,transparent 1px),linear-gradient(to bottom,#fff 1px,transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(70% 60% at 62% 42%,#000,transparent)',
          WebkitMaskImage: 'radial-gradient(70% 60% at 62% 42%,#000,transparent)',
        }}
      />
      <motion.div
        className="absolute right-[8%] top-[18%] h-[26rem] w-[26rem] rounded-full bg-teal-500/20 blur-3xl will-change-transform"
        animate={reduce ? undefined : { x: [0, 24, 0], y: [0, -16, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-[-6rem] left-[6%] h-[22rem] w-[22rem] rounded-full bg-teal-700/20 blur-3xl will-change-transform"
        animate={reduce ? undefined : { x: [0, -20, 0], y: [0, 14, 0] }}
        transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

/**
 * Hero visual. `ambient` (default) is a quiet backdrop; `showcase` adds the clinical-thread
 * composition on xl screens and up. `points` and `offsetRight` are accepted for backwards
 * compatibility and ignored.
 */
export function HeroScene({
  className = '',
  variant = 'ambient',
}: {
  className?: string;
  variant?: 'ambient' | 'showcase';
  points?: number;
  offsetRight?: boolean;
}) {
  return (
    <>
      <Ambient className={className} />
      {variant === 'showcase' && (
        <div className="pointer-events-none absolute inset-0 z-10 hidden xl:block">
          <div className="relative mx-auto h-full w-full max-w-[1200px] px-6 md:px-10">
            <Showcase className="pointer-events-auto absolute right-10 top-1/2 -translate-y-[52%]" />
          </div>
        </div>
      )}
    </>
  );
}
