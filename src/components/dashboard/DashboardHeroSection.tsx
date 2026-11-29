'use client';

import React from 'react';
import Link from 'next/link';
import { Reveal } from '@/components/ui/Reveal';
import { ArrowRight, ShieldCheck } from 'lucide-react';

interface DashboardHeroSectionProps {
  displayName?: string;
}

export function DashboardHeroSection({ displayName }: DashboardHeroSectionProps) {
  const first = displayName?.trim().split(/\s+/)[0];

  return (
    <Reveal>
      <section className="relative isolate overflow-hidden rounded-3xl bg-teal-950 px-7 py-10 text-white shadow-[0_30px_70px_-30px_rgba(9,20,40,0.7)] md:px-12 md:py-14">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_90%_at_100%_0%,rgba(52,80,138,0.6),transparent_70%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-400/60 to-transparent" />

        <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-300">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
          Candidate portal
        </p>
        <h1 className="mt-4 font-serif text-4xl font-medium leading-tight tracking-tight !text-white md:text-5xl">
          {first ? (
            <>
              Welcome back, <span className="text-gold-300">{first}</span>.
            </>
          ) : (
            'Welcome back.'
          )}
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
          Pick up where you left off, or build a fresh block in tutor or timed mode.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/create-test"
            className="group inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-semibold text-teal-950 shadow-[0_10px_30px_-8px_rgba(204,168,83,0.55)] transition-colors hover:bg-gold-300"
          >
            Create a custom block
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
          <Link
            href="/dashboard/performance"
            className="inline-flex items-center rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-gold-300/60 hover:bg-white/5"
          >
            View performance
          </Link>
        </div>
      </section>
    </Reveal>
  );
}
