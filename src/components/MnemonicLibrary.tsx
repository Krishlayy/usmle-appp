'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Lock, Search, Play } from 'lucide-react';
import { videoSrc } from '@/lib/videoUrl';
import { Reveal } from '@/components/ui/Reveal';
import type { MnemonicSummary } from '@/lib/mnemonics';

const PREVIEW_SECONDS = 3;

function MnemonicCard({ m, index }: { m: MnemonicSummary; index: number }) {
  const ref = useRef<HTMLVideoElement>(null);

  const start = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    void v.play().catch(() => {});
  };
  const stop = () => {
    const v = ref.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0.5;
  };

  return (
    <Reveal y={20} duration={0.7} delay={Math.min(index % 3, 2) * 0.07}>
      <Link
        href={`/mnemonics/${m.id}`}
        onMouseEnter={start}
        onMouseLeave={stop}
        onFocus={start}
        onBlur={stop}
        className="group block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-950"
      >
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink-900">
          <video
            ref={ref}
            src={`${videoSrc(m.videoUrl)}#t=0.5`}
            muted
            playsInline
            preload="metadata"
            aria-hidden
            tabIndex={-1}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.currentTime > PREVIEW_SECONDS) v.currentTime = 0.5;
            }}
            className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/55 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 rounded-full bg-ink-950/70 px-2.5 py-1 text-[11px] font-medium tabular-nums text-white backdrop-blur">
            Question {m.number}
          </span>
          {m.owned ? (
            <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-ink-950 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <Play className="h-3.5 w-3.5 translate-x-px fill-current" aria-hidden />
            </span>
          ) : (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ink-950/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
              <Lock className="h-3 w-3" aria-hidden /> Locked
            </span>
          )}
        </div>
        <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.16em] text-teal-700">{m.bank.title}</p>
        <h3 className="mt-1.5 font-display text-2xl leading-snug text-ink-950">{m.title}</h3>
      </Link>
    </Reveal>
  );
}

export function MnemonicLibrary({ items }: { items: MnemonicSummary[] }) {
  const banks = useMemo(() => {
    const seen = new Map<string, { slug: string; title: string; count: number }>();
    items.forEach((m) => {
      const b = seen.get(m.bank.slug) ?? { slug: m.bank.slug, title: m.bank.title, count: 0 };
      b.count++;
      seen.set(m.bank.slug, b);
    });
    return [...seen.values()];
  }, [items]);

  const [bank, setBank] = useState<string>('all');
  const [query, setQuery] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((m) => (bank === 'all' || m.bank.slug === bank) && (!q || m.title.toLowerCase().includes(q) || m.bank.title.toLowerCase().includes(q)));
  }, [items, bank, query]);

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-[13px] font-medium transition-colors duration-200 ${
      active ? 'border-ink-950 bg-ink-950 text-white' : 'border-ink-950/15 text-slate-600 hover:border-ink-950/40 hover:text-ink-950'
    }`;

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-ink-950/10 pb-8 md:flex-row md:items-center md:justify-between">
        {banks.length > 1 ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by question bank">
            <button type="button" onClick={() => setBank('all')} className={chip(bank === 'all')} aria-pressed={bank === 'all'}>
              All ({items.length})
            </button>
            {banks.map((b) => (
              <button key={b.slug} type="button" onClick={() => setBank(b.slug)} className={chip(bank === b.slug)} aria-pressed={bank === b.slug}>
                {b.title.replace(/ Q-?Bank$/i, '')} ({b.count})
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <label className="relative block w-full md:w-72">
          <span className="sr-only">Search mnemonics</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search mnemonics"
            className="h-11 w-full rounded-full border border-ink-950/15 bg-white pl-11 pr-4 text-sm text-ink-950 placeholder:text-slate-400 transition-[border-color,box-shadow] hover:border-ink-950/30 focus:border-ink-950 focus:outline-none focus:ring-4 focus:ring-ink-950/[0.06]"
          />
        </label>
      </div>

      {shown.length === 0 ? (
        <p className="py-24 text-center text-slate-500">No mnemonics match your search.</p>
      ) : (
        <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((m, i) => (
            <MnemonicCard key={m.id} m={m} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
