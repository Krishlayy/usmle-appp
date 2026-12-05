import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Reveal } from '@/components/ui/Reveal';
import { AnimatedBars, AnimatedRing } from '@/components/marketing/HeroProduct';

export const authLabelClass = 'mb-2 block text-sm font-semibold text-slate-800';

export const authInputClass =
  'h-12 w-full rounded-lg border border-slate-300 bg-white px-4 text-[15px] text-slate-900 placeholder:text-slate-400 transition-[border-color,box-shadow] duration-200 hover:border-slate-400 focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-100';

export const authErrorClass = 'rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700';

export const authLinkClass = 'font-semibold text-teal-700 underline decoration-teal-700/30 underline-offset-4 transition-colors hover:decoration-teal-700';

const POINTS = ['Every question bank is free to start', 'Full rationales for every answer choice', 'Video mnemonics for the hard concepts'];

/**
 * Split-screen auth layout: a navy panel with animated product graphics on large screens,
 * a single quiet form column everywhere. The root layout owns <main>, so this is a plain div.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="grid min-h-screen flex-1 bg-white text-ink-950 lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative isolate hidden overflow-hidden bg-teal-950 text-white lg:block">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="hero-glow-a absolute -right-20 -top-20 h-[26rem] w-[26rem] rounded-full bg-teal-700/30 blur-3xl" />
          <div className="hero-glow-b absolute -bottom-24 -left-16 h-[22rem] w-[22rem] rounded-full bg-teal-500/20 blur-3xl" />
        </div>
        <div className="flex h-full flex-col justify-between p-12 xl:p-16">
          <Logo className="text-white" />

          <div aria-hidden className="float-slow mx-auto w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur">
            <div className="flex items-center gap-5">
              <AnimatedRing value={78} size="h-24 w-24" track="rgba(255,255,255,0.15)" stroke="#93b0de" text="text-white" />
              <div>
                <p className="text-sm font-medium text-white/60">Overall accuracy</p>
                <p className="mt-1 text-sm text-white/80">Sample figures</p>
              </div>
            </div>
            <AnimatedBars values={[30, 48, 36, 62, 52, 80, 66]} active={5} base="bg-white/20" hot="bg-white" className="mt-6 h-16" />
          </div>

          <div className="max-w-md">
            <p className="font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] xl:text-5xl">Practise like it is the real exam.</p>
            <ul className="mt-6 space-y-3">
              {POINTS.map((p) => (
                <li key={p} className="flex items-center gap-3 text-[15px] text-white/75">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-white/15">
                    <Check className="h-3 w-3" aria-hidden />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <div className="flex flex-col px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between lg:justify-end">
          <Logo className="lg:hidden" />
          <Link href="/" className="inline-flex items-center gap-2 text-[14px] text-slate-600 transition-colors hover:text-teal-900">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Back to home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-12">
          <Reveal y={16} duration={0.6} className="w-full max-w-[400px]">
            <h1 className="font-display text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] text-teal-900">{title}</h1>
            {subtitle && <p className="mt-4 text-[16px] leading-relaxed text-slate-600">{subtitle}</p>}
            <div className="mt-9">{children}</div>
            {footer && <div className="mt-8 text-center text-sm text-slate-600">{footer}</div>}
          </Reveal>
        </div>
      </div>
    </div>
  );
}
