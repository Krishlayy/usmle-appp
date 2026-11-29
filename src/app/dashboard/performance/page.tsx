'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, Target, Play, CheckCircle2, ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { formatStudyTime, type UserOverview } from '@/components/ResultsModal';

export default function PerformanceDashboardPage() {
  const [data, setData] = useState<UserOverview | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    fetch('/api/user/overview', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: UserOverview) => live && setData(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);

  const avgPace = data && data.answered ? Math.round(data.timeSec / data.answered) : null;
  const kpis = data
    ? [
        { label: 'Cumulative accuracy', value: data.accuracy === null ? '—' : `${data.accuracy}%`, sub: 'Across all answered questions', Icon: CheckCircle2 },
        { label: 'Questions answered', value: String(data.answered), sub: `Across ${data.banks.length} unlocked bank${data.banks.length === 1 ? '' : 's'}`, Icon: Target },
        { label: 'Average pace', value: avgPace === null ? '—' : `${avgPace}s`, sub: 'Seconds per question', Icon: Clock },
        { label: 'Study time', value: formatStudyTime(data.timeSec), sub: 'Time on questions', Icon: Clock },
      ]
    : [];

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-12 text-slate-900 md:px-10 md:py-16">
      <div className="mx-auto max-w-6xl space-y-12">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end">
            <div>
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-600">Performance</p>
              <h1 className="font-serif text-4xl font-medium leading-[1.1] tracking-tight text-teal-900 md:text-5xl">
                Your progress, <span className="text-gold-600">at a glance</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                Accuracy, pace and coverage calculated from the blocks you have completed.
              </p>
            </div>
            <Link
              href="/create-test"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-teal-900 px-6 py-3 text-sm font-semibold text-white ring-1 ring-gold-400/30 transition-colors hover:bg-teal-800"
            >
              <Play className="h-4 w-4" aria-hidden />
              Generate new block
            </Link>
          </div>
        </Reveal>

        {failed && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            Could not load your performance data. Please refresh and try again.
          </p>
        )}

        {!data && !failed && <div className="h-40 animate-pulse rounded-2xl bg-slate-200/60" />}

        {data && (
          <>
            <Reveal delay={0.05}>
              <dl className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-slate-200 lg:grid-cols-4">
                {kpis.map(({ label, value, sub, Icon }) => (
                  <div key={label} className="px-6 py-7">
                    <dt className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                      <span>{label}</span>
                      <Icon className="h-4 w-4 text-gold-500" aria-hidden />
                    </dt>
                    <dd className="mt-3 font-serif text-4xl font-medium tabular-nums text-teal-900">{value}</dd>
                    <p className="mt-2 text-xs text-slate-500">{sub}</p>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal>
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,31,61,0.04)] sm:p-8">
                <h2 className="border-b border-slate-200 pb-5 font-serif text-xl font-medium text-teal-900">Mastery by question bank</h2>
                {data.banks.length === 0 ? (
                  <p className="pt-6 text-sm text-slate-500">
                    No question banks unlocked yet.{' '}
                    <Link href="/store" className="font-semibold text-teal-700 underline underline-offset-4">Browse the store</Link>.
                  </p>
                ) : (
                  <ul className="space-y-7 pt-6">
                    {data.banks.map((b) => (
                      <li key={b.id} className="space-y-3">
                        <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                          <span className="text-sm font-medium text-slate-800">{b.title}</span>
                          <span className="flex items-center gap-4 text-xs tabular-nums text-slate-500">
                            {b.answered ? `${b.answered}/${b.total} answered · ${b.accuracy}% accuracy` : 'Not started'}
                            <Link href={`/dashboard/${b.slug}/performance`} className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-900">
                              Details <ArrowRight className="h-3 w-3" aria-hidden />
                            </Link>
                          </span>
                        </div>
                        <div
                          className="h-1.5 overflow-hidden rounded-full bg-slate-100"
                          role="progressbar"
                          aria-valuenow={b.answered}
                          aria-valuemin={0}
                          aria-valuemax={b.total}
                          aria-label={`${b.title} coverage`}
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-teal-700 to-teal-500"
                            style={{ width: `${b.total ? Math.min(100, (b.answered / b.total) * 100) : 0}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </Reveal>
          </>
        )}
      </div>
    </div>
  );
}
