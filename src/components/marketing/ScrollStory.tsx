'use client';

import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { BookOpenCheck, ClipboardList, Clapperboard } from 'lucide-react';
import { sceneProgress } from '@/lib/sceneProgress';
import { EASE } from '@/components/ui/Reveal';

const StoryScene = dynamic(() => import('@/components/marketing/StoryScene').then((m) => m.StoryScene), { ssr: false });
const ICONS = [ClipboardList, BookOpenCheck, Clapperboard];

export type StoryStep = { title: string; body: string };

const h2Class = 'max-w-lg font-display text-[clamp(2rem,3.8vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-teal-900';

/** A pinned, scroll-driven section: the 3D nodes morph as three steps take turns. Without motion it is a plain list. */
export function ScrollStory({ heading, steps }: { heading: string; steps: StoryStep[] }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    sceneProgress.story = Math.min(1, Math.max(0, v));
    setActive(Math.min(steps.length - 1, Math.floor(v * steps.length)));
  });

  if (reduce) {
    return (
      <section id="method" className="bg-white">
        <div className="mx-auto w-full max-w-[1200px] px-6 py-24 md:px-10">
          <h2 className={h2Class}>{heading}</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <article key={s.title} className="rounded-2xl border border-slate-200 p-8">
                <h3 className="font-display text-xl font-semibold text-teal-900">{s.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{s.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const Icon = ICONS[active] ?? ICONS[0];
  return (
    <section id="method" ref={ref} className="relative h-[300vh] bg-white">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="relative mx-auto grid w-full max-w-[1200px] items-center gap-6 px-6 md:px-10 lg:grid-cols-2">
          <div>
            <h2 className={h2Class}>{heading}</h2>
            <div className="relative mt-10 min-h-[11rem] max-w-md">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-teal-900 text-white">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-teal-900">{steps[active].title}</h3>
                  <p className="mt-3 text-[16px] leading-relaxed text-slate-600">{steps[active].body}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-8 flex max-w-md items-center gap-4">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-200">
                <motion.div style={{ width: bar }} className="h-full rounded-full bg-teal-700" />
              </div>
              <span className="text-xs font-semibold tabular-nums text-slate-500">
                {active + 1} / {steps.length}
              </span>
            </div>
          </div>
          <div className="relative h-[46vh] lg:h-[70vh]">
            <StoryScene />
          </div>
        </div>
      </div>
    </section>
  );
}
