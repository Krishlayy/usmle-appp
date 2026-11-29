'use client';

import React from 'react';
import Link from 'next/link';
import { Reveal } from '@/components/ui/Reveal';
import { ArrowRight, LineChart } from 'lucide-react';

interface DashboardHeroSectionProps {
  displayName?: string;
}

export function DashboardHeroSection({ displayName }: DashboardHeroSectionProps) {
  const first = displayName?.trim().split(/\s+/)[0];

  return (
    <Reveal>
      <section className="flex flex-col gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 md:text-4xl">
            {first ? `Welcome back, ${first}` : 'Welcome back'}
          </h1>
          <p className="mt-2 max-w-xl text-base text-slate-600">
            Resume a bank below, or build a custom block in tutor or timed mode.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/dashboard/create-test"
            className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
          >
            Create custom block
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/dashboard/performance"
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-teal-600 hover:text-teal-800"
          >
            <LineChart className="h-4 w-4" aria-hidden />
            Performance
          </Link>
        </div>
      </section>
    </Reveal>
  );
}
