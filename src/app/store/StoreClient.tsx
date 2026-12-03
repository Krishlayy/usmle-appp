'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { Eyebrow } from '@/components/marketing/LinkButton';
import { Reveal } from '@/components/ui/Reveal';
import type { BankStats } from '@/lib/catalog';

export default function StoreClient({ banks }: { banks: BankStats[] }) {
  const specialties = useMemo(() => [...new Set(banks.map((b) => b.specialtyTag).filter(Boolean))].sort(), [banks]);
  const [specialty, setSpecialty] = useState<string>('all');
  const shown = specialty === 'all' ? banks : banks.filter((b) => b.specialtyTag === specialty);

  const chip = (active: boolean) =>
    `cursor-pointer rounded-full border px-4 py-2 text-[13px] font-medium transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-950 ${
      active ? 'border-ink-950 bg-ink-950 text-white' : 'border-ink-950/15 text-slate-600 hover:border-ink-950/40 hover:text-ink-950'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-bone text-ink-950">
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 pb-28 pt-16 md:px-10 md:pt-24">
        <Reveal y={24} duration={0.9}>
          <Eyebrow>Question banks</Eyebrow>
          <h1 className="mt-6 max-w-3xl font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.015em] text-ink-950">
            One system at a time, <em className="text-teal-700">owned for life.</em>
          </h1>
          <p className="mt-7 max-w-xl text-[17px] leading-relaxed text-slate-600">
            Buy only the systems you need. Each bank is a single payment with complete rationales for every answer choice and the video mnemonics that go with it.
          </p>
        </Reveal>

        {specialties.length > 1 && (
          <div role="group" aria-label="Filter by specialty" className="mt-14 flex flex-wrap gap-2 border-b border-ink-950/10 pb-8">
            <button type="button" onClick={() => setSpecialty('all')} aria-pressed={specialty === 'all'} className={chip(specialty === 'all')}>
              All ({banks.length})
            </button>
            {specialties.map((s) => (
              <button key={s} type="button" onClick={() => setSpecialty(s)} aria-pressed={specialty === s} className={chip(specialty === s)}>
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
              <Reveal key={b.id} y={20} duration={0.7} delay={Math.min(i % 3, 2) * 0.07}>
                <Link
                  href={`/qbanks/${b.slug}`}
                  className="group flex h-full flex-col justify-between rounded-3xl border border-ink-950/10 bg-white p-8 transition-[border-color,box-shadow,transform] duration-500 ease-out-expo hover:-translate-y-0.5 hover:border-ink-950/25 hover:shadow-[0_32px_56px_-34px_rgba(5,8,12,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-950"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-teal-700">{b.specialtyTag}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-300 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink-950" aria-hidden />
                    </div>
                    <h2 className="mt-6 font-display text-[2rem] leading-[1.1] tracking-[-0.01em]">{b.title}</h2>
                    <p className="mt-4 line-clamp-4 text-[15px] leading-relaxed text-slate-600">{b.description}</p>
                  </div>
                  <div className="mt-10">
                    <p className="text-[13px] tabular-nums text-slate-500">
                      {b.questionCount} questions{b.mnemonicCount > 0 ? ` · ${b.mnemonicCount} video mnemonics` : ''}
                    </p>
                    <div className="mt-4 flex items-end justify-between border-t border-ink-950/10 pt-5">
                      <div>
                        <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-slate-400">Lifetime access</p>
                        <p className="font-display text-3xl tabular-nums">${(b.price / 100).toFixed(2)}</p>
                      </div>
                      <span className="text-sm font-medium text-ink-950 underline decoration-ink-950/30 underline-offset-4 group-hover:decoration-ink-950">View bank</span>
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
