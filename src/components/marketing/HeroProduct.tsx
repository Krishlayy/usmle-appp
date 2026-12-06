'use client';

import { useEffect } from 'react';

import { animate, motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { CheckCircle2, Flame, Play, Sparkles, Check } from 'lucide-react';
import { EASE } from '@/components/ui/Reveal';

const BANKS = [
  { name: 'Autoimmune Diseases', done: 38, total: 50, acc: 82 },
  { name: 'Basic Pharmacology', done: 24, total: 50, acc: 74 },
  { name: 'Immunodeficiency Disorders', done: 12, total: 50, acc: 68 },
];
const WEEK = [34, 52, 28, 64, 46, 78, 58];

/** Ring that draws itself while the number counts up. Static when motion is reduced. */
export function AnimatedRing({ value, size = 'h-24 w-24', delay = 0.5, track = '#e1eaf7', stroke = '#1f4a8f', text = 'text-teal-900' }: { value: number; size?: string; delay?: number; track?: string; stroke?: string; text?: string }) {
  const reduce = useReducedMotion();
  const r = 42;
  const c = 2 * Math.PI * r;
  const n = useMotionValue(reduce ? value : 0);
  const offset = useTransform(n, (v) => c * (1 - v / 100));
  const label = useTransform(n, (v) => `${Math.round(v)}%`);
  useEffect(() => {
    if (reduce) return;
    const controls = animate(n, value, { duration: 1.6, delay, ease: EASE });
    return () => controls.stop();
  }, [n, value, delay, reduce]);
  return (
    <div className={`relative shrink-0 ${size}`}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke={track} strokeWidth="9" />
        <motion.circle cx="50" cy="50" r={r} fill="none" stroke={stroke} strokeWidth="9" strokeLinecap="round" strokeDasharray={c} style={{ strokeDashoffset: offset }} />
      </svg>
      <motion.span className={`absolute inset-0 grid place-items-center text-2xl font-semibold tabular-nums ${text}`}>{label}</motion.span>
    </div>
  );
}

/** Bars that grow from the baseline in sequence. */
export function AnimatedBars({ values, active, base = 'bg-teal-100', hot = 'bg-teal-700', className = 'h-20' }: { values: number[]; active: number; base?: string; hot?: string; className?: string }) {
  return (
    <div className={`flex items-end gap-1.5 ${className}`} aria-hidden>
      {values.map((h, i) => (
        <motion.span
          key={i}
          className={`flex-1 origin-bottom rounded-sm ${i === active ? hot : base}`}
          style={{ height: `${h}%` }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.7, delay: 0.7 + i * 0.07, ease: EASE }}
        />
      ))}
    </div>
  );
}

const glass = 'rounded-2xl border border-slate-200/80 bg-white/90 shadow-[0_24px_60px_-30px_rgba(11,36,71,0.55)] backdrop-blur-md';

function Float({ className, delay, children, drift = 'float-slow', depth = 40 }: { className: string; delay: number; children: React.ReactNode; drift?: string; depth?: number }) {
  // Cards at different depths drift apart as the page scrolls out of the hero.
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 700], [0, -depth]);
  return (
    <motion.div style={{ y }} className={className}>
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay, ease: EASE }}
      >
        <div className={drift}>{children}</div>
      </motion.div>
    </motion.div>
  );
}

/**
 * Hero stage: a three.js double helix with the learner's dashboard floating around it as separate
 * cards. Figures are illustrative sample data, labelled as such. Stacks as plain cards on small screens.
 */
export function HeroProduct() {
  return (
    <figure className="relative">
      <div className="relative flex flex-col gap-4 lg:block lg:h-[620px]">
        <Float delay={0.5} depth={30} className="lg:absolute lg:left-0 lg:top-6 lg:z-10 lg:w-[19rem]">
          <div className={`flex items-center gap-4 p-4 ${glass}`}>
            <AnimatedRing value={78} />
            <div>
              <p className="text-sm font-medium text-slate-500">Overall accuracy</p>
              <p className="mt-1 text-sm text-slate-600">74 questions answered</p>
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700">
                <Flame className="h-3.5 w-3.5" aria-hidden /> 6 day streak
              </p>
            </div>
          </div>
        </Float>

        <Float delay={0.8} depth={90} drift="float-slower" className="lg:absolute lg:right-0 lg:top-24 lg:z-10 lg:w-56">
          <div className={`p-5 ${glass}`}>
            <p className="text-sm font-medium text-slate-500">This week</p>
            <AnimatedBars values={WEEK} active={5} className="mt-4 h-20" />
          </div>
        </Float>

        <Float delay={1.1} depth={60} className="lg:absolute lg:bottom-0 lg:left-6 lg:right-2 lg:z-10">
          <div className={glass}>
            <p className="border-b border-slate-200/80 px-5 py-3 text-sm font-semibold text-teal-900">Your question banks</p>
            <ul className="divide-y divide-slate-100">
              {BANKS.map((b, i) => (
                <li key={b.name} className="flex items-center gap-4 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">{b.name}</p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <motion.div
                        className="h-full origin-left rounded-full bg-teal-700"
                        style={{ width: `${(b.done / b.total) * 100}%` }}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 1.1, delay: 1.4 + i * 0.12, ease: EASE }}
                      />
                    </div>
                  </div>
                  <span className="hidden w-14 text-right text-xs tabular-nums text-slate-500 sm:block">
                    {b.done}/{b.total}
                  </span>
                  <span className="flex w-14 items-center justify-end gap-1 text-sm font-semibold tabular-nums text-teal-900">
                    <CheckCircle2 className="h-3.5 w-3.5 text-teal-500" aria-hidden />
                    {b.acc}%
                  </span>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-900 text-white">
                    <Play className="h-3 w-3" aria-hidden />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Float>

        <Float delay={1.5} drift="float-slower" className="hidden lg:absolute lg:left-2 lg:top-[44%] lg:z-10 lg:block">
          <div className={`flex items-center gap-3 px-4 py-3 ${glass}`}>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-50 text-emerald-700">
              <Check className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-semibold text-slate-800">Correct answer</p>
              <p className="text-[11px] text-slate-500">Full rationale unlocked</p>
            </div>
          </div>
        </Float>

        <Float delay={1.8} className="hidden lg:absolute lg:right-6 lg:top-0 lg:z-10 lg:block">
          <div className={`flex items-center gap-3 px-4 py-3 ${glass}`}>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-50 text-teal-700">
              <Sparkles className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-semibold text-slate-800">Video mnemonic</p>
              <p className="text-[11px] text-slate-500">Watch it once, keep it</p>
            </div>
          </div>
        </Float>
      </div>
      <figcaption className="mt-3 text-right text-xs text-slate-500">
        <span className="inline-block rounded bg-white/85 px-2 py-0.5">Illustration of the learner dashboard. Sample figures.</span>
      </figcaption>
    </figure>
  );
}