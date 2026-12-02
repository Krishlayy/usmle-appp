import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { HeroScene } from '@/components/marketing/HeroScene';
import { Reveal } from '@/components/ui/Reveal';

export const authLabelClass =
  'mb-2 block text-[11px] font-medium uppercase tracking-[0.18em] text-slate-600';

export const authInputClass =
  'h-12 w-full rounded-lg border border-ink-950/15 bg-white px-4 text-[15px] text-ink-950 placeholder:text-slate-400 transition-[border-color,box-shadow] duration-200 hover:border-ink-950/30 focus:border-ink-950 focus:outline-none focus:ring-4 focus:ring-ink-950/[0.06]';

export const authErrorClass =
  'rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700';

export const authLinkClass =
  'font-medium text-ink-950 underline decoration-ink-950/30 underline-offset-4 transition-colors hover:decoration-ink-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink-950';

/**
 * Split-screen auth layout: a dark brand panel with the ambient scene on large screens,
 * a single quiet form column everywhere. The root layout owns <main>, so this is a plain div.
 */
export function AuthShell({
  eyebrow,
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
      <aside className="relative isolate hidden overflow-hidden bg-ink-950 text-white lg:block">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{ background: 'radial-gradient(70% 60% at 50% 45%, rgba(42,129,155,0.22), transparent 70%)' }}
        />
        <HeroScene className="absolute inset-0 -z-10" points={12000} offsetRight={false} />
        <div className="flex h-full flex-col justify-between p-12 xl:p-16">
          <Logo className="text-white" />
          <div className="max-w-md">
            <p className="font-display text-4xl leading-[1.08] tracking-[-0.015em] xl:text-5xl">
              Every concept, anchored to a story you will <em className="text-teal-200">remember.</em>
            </p>
            <p className="mt-6 text-sm leading-relaxed text-white/50">USMLE Step 1 question banks with video mnemonics.</p>
          </div>
        </div>
      </aside>

      <div className="flex flex-col px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between lg:justify-end">
          <Logo className="lg:hidden" />
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[13px] text-slate-500 transition-colors hover:text-ink-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Back to home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-12">
          <Reveal y={20} duration={0.8} className="w-full max-w-[400px]">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-teal-700">{eyebrow ?? 'MicroQBank'}</p>
            <h1 className="mt-4 font-display text-[2.6rem] leading-[1.05] tracking-[-0.015em]">{title}</h1>
            {subtitle && <p className="mt-4 text-[15px] leading-relaxed text-slate-600">{subtitle}</p>}
            <div className="mt-10">{children}</div>
            {footer && <div className="mt-8 text-center text-sm text-slate-600">{footer}</div>}
          </Reveal>
        </div>
      </div>
    </div>
  );
}
