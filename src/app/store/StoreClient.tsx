'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { Reveal } from '@/components/ui/Reveal';
import type { BankStats } from '@/lib/catalog';

import { stockFor } from '@/lib/stock';

export default function StoreClient({ banks }: { banks: BankStats[] }) {
  const specialties = useMemo(() => [...new Set(banks.map((b) => b.specialtyTag).filter(Boolean))].sort(), [banks]);
  const [specialty, setSpecialty] = useState<string>('all');
  const shown = specialty === 'all' ? banks : banks.filter((b) => b.specialtyTag === specialty);

  // Filters are divider tabs: the active one is lifted and inked.
  const tab = (active: boolean) =>
    `divider-tab cursor-pointer ${active ? 'bg-teal-900 text-white' : 'bg-white text-teal-900 ring-1 ring-inset ring-slate-300 hover:ring-teal-900'}`;

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink-950">
      <header className="stock-canary">
        <div className="mx-auto w-full max-w-[1200px] px-6 pb-14 pt-28 md:px-10 md:pb-20 md:pt-36">
          <Reveal y={16} duration={0.6}>
            <h1 className="max-w-3xl font-display text-[clamp(2.5rem,5.2vw,4.5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-teal-900">
              One system at a time. All unlocked.
            </h1>
            <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-ink-950/80">
              Study the systems you need. Every bank has complete rationales for every answer choice and the video mnemonics that go with it.
            </p>
          </Reveal>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 pb-28 md:px-10">
        {specialties.length > 1 && (
          <div role="group" aria-label="Filter by specialty" className="flex flex-wrap items-end gap-1.5 pt-8">
            <button type="button" onClick={() => setSpecialty('all')} aria-pressed={specialty === 'all'} className={tab(specialty === 'all')}>
              All ({banks.length})
            </button>
            {specialties.map((s) => (
              <button key={s} type="button" onClick={() => setSpecialty(s)} aria-pressed={specialty === s} className={tab(specialty === s)}>
                {s}
              </button>
            ))}
          </div>
        )}

        {shown.length === 0 ? (
          <p className="mt-20 max-w-md text-[17px] leading-relaxed text-slate-600">
            New question banks are being prepared. Please check back soon.
          </p>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((b, i) => (
              <Reveal key={b.id} y={16} duration={0.5} delay={Math.min(i % 3, 2) * 0.06}>
                <Link
                  href={`/qbanks/${b.slug}`}
                  className={`group flex h-full flex-col justify-between rounded-2xl p-7 hover-lift ${stockFor(b.slug)}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span className="font-stamp text-[13px] text-ink-950/80">{b.specialtyTag}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-950/60 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                    </div>
                    <h2 className="mt-6 font-display text-[2rem] font-bold leading-[1.05] tracking-[-0.025em]">{b.title}</h2>
                    <p className="mt-4 line-clamp-4 text-[15px] leading-relaxed text-ink-950/80">{b.description}</p>
                  </div>
                  <div className="mt-10">
                    <p className="text-[14px] tabular-nums text-ink-950/80">
                      {b.questionCount} questions{b.mnemonicCount > 0 ? `, ${b.mnemonicCount} video mnemonics` : ''}
                    </p>
                    <div className="mt-4 flex items-end justify-between border-t border-ink-950/25 pt-5">
                      <span className="text-sm text-ink-950/75">Included</span>
                      <span className="text-sm font-semibold underline decoration-ink-950/40 underline-offset-4 group-hover:decoration-ink-950">View bank</span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
