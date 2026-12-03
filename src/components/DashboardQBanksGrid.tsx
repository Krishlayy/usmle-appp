'use client';

import { useState } from 'react';
import { ArrowUpRight, Loader2 } from 'lucide-react';
import { useStartBlock } from '@/hooks/useStartBlock';
import { QBankDetailModal, QBankDetailData } from './QBankDetailModal';
import { SupportModal } from './SupportModal';
import { Reveal } from '@/components/ui/Reveal';
import { AutoPlayVideo } from '@/components/ui/AutoPlayVideo';
import { LogoMark } from '@/components/brand/Logo';

/** Curated preview clips by slug; counts and topics come from the database via `meta`. */
const QBANK_PREVIEWS: Record<string, string> = {
  'autoimmune-diseases': '/videos/mnemonics/autoimmune/bamboo-stairwell.mp4',
  'biologics-and-their-targets': '/videos/mnemonics/biologics/badge-scanner.mp4',
  'immunodeficiency-disorders': '/videos/mnemonics/immunodeficiency/eczema-clinic.mp4',
  'approach-to-histology': '/videos/mnemonics/histology/colour-room.mp4',
  'basic-pharmacology': '/videos/mnemonics/pharmacology/arrivals-and-fuel-tanks.mp4',
};

type Bank = {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  totalQuestions: number;
  specialtyTag: string;
};

interface DashboardQBanksGridProps {
  purchases: Array<{ qbankId: string; qbank: Bank }>;
  analyticsMap: Record<string, { attempted: string[]; correct: string[] }>;
  /** Live per-bank facts for the overview modal. */
  meta: Record<string, { mnemonicCount: number; topics: string[] }>;
}

export function DashboardQBanksGrid({ purchases, analyticsMap, meta }: DashboardQBanksGridProps) {
  const { start, pending, error, clearError } = useStartBlock();
  const [detail, setDetail] = useState<QBankDetailData | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportSubject, setSupportSubject] = useState('');

  const stats = (qbank: Bank) => {
    const attempted = analyticsMap[qbank.id]?.attempted?.length ?? 0;
    const correct = analyticsMap[qbank.id]?.correct?.length ?? 0;
    const total = Math.max(1, qbank.totalQuestions);
    return {
      attempted,
      total,
      accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
      pct: Math.min(100, Math.round((attempted / total) * 100)),
    };
  };

  // One click = one block in the clicked mode; no second mode picker.
  const launch = (qbank: Bank, mode: 'tutor' | 'timed') => start(qbank.slug, mode, stats(qbank).total);
  const isPending = (slug: string, mode: 'tutor' | 'timed') => pending?.slug === slug && pending.mode === mode;

  const openDetail = (qbank: Bank) => {
    setDetail({
      id: qbank.id,
      title: qbank.title,
      slug: qbank.slug,
      description: qbank.description || '',
      totalQuestions: qbank.totalQuestions,
      specialtyTag: qbank.specialtyTag,
      previewVideoUrl: QBANK_PREVIEWS[qbank.slug],
      topics: meta[qbank.id]?.topics ?? [],
      mnemonicCount: meta[qbank.id]?.mnemonicCount ?? 0,
    });
    setDetailOpen(true);
  };

  return (
    <div id="qbanks" className="scroll-mt-20">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {purchases.map(({ qbank }, index) => {
          const s = stats(qbank);
          const preview = QBANK_PREVIEWS[qbank.slug];
          return (
            <Reveal key={qbank.id} y={20} duration={0.7} delay={Math.min(index, 3) * 0.06}>
              <div
                onClick={() => openDetail(qbank)}
                className="group flex h-full cursor-pointer flex-col justify-between rounded-3xl border border-ink-950/10 bg-white p-6 transition-[border-color,box-shadow,transform] duration-500 ease-out-expo hover:-translate-y-0.5 hover:border-ink-950/25 hover:shadow-[0_28px_48px_-30px_rgba(5,8,12,0.4)]"
              >
                <div>
                  {preview ? (
                    <div className="relative mb-6 aspect-video w-full overflow-hidden rounded-2xl bg-ink-900">
                      <AutoPlayVideo
                        src={preview}
                        label={`${qbank.title} mnemonic preview`}
                        maxDuration={3}
                        preload="auto"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : (
                    <div className="mb-6 flex aspect-video w-full flex-col justify-between rounded-2xl bg-bone p-6">
                      <LogoMark className="h-6 w-6 text-ink-950/30" />
                      <div>
                        <p className="font-display text-5xl tabular-nums leading-none text-ink-950">{qbank.totalQuestions}</p>
                        <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">Board-style questions</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-teal-700">{qbank.specialtyTag}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDetail(qbank);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition-colors hover:text-ink-950"
                    >
                      Overview <ArrowUpRight className="h-3 w-3" aria-hidden />
                    </button>
                  </div>
                  <h3 className="mt-3 font-display text-[1.65rem] leading-tight text-ink-950">{qbank.title}</h3>
                </div>

                <div className="mt-8 border-t border-ink-950/10 pt-5">
                  <div className="mb-3 flex items-baseline justify-between text-[13px] tabular-nums text-slate-500">
                    <span>
                      {s.attempted} of {s.total} answered
                    </span>
                    <span>{s.attempted > 0 ? `${s.accuracy}% accuracy` : 'Not started'}</span>
                  </div>
                  <div className="mb-5 h-1 w-full overflow-hidden rounded-full bg-ink-950/10" role="progressbar" aria-valuenow={s.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Bank completion">
                    <div className="h-full rounded-full bg-ink-950 transition-[width] duration-700 ease-out-expo" style={{ width: `${s.pct}%` }} />
                  </div>
                  <div className="grid grid-cols-2 gap-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => launch(qbank, 'tutor')}
                      disabled={pending !== null}
                      aria-busy={isPending(qbank.slug, 'tutor')}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-ink-950/20 bg-white py-3 text-center text-sm font-medium text-ink-950 transition-[border-color,transform] hover:border-ink-950/50 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
                    >
                      {isPending(qbank.slug, 'tutor') && <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden />}
                      Tutor mode
                    </button>
                    <button
                      type="button"
                      onClick={() => launch(qbank, 'timed')}
                      disabled={pending !== null}
                      aria-busy={isPending(qbank.slug, 'timed')}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-ink-950 py-3 text-center text-sm font-medium text-white transition-[background-color,transform] hover:bg-ink-800 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
                    >
                      {isPending(qbank.slug, 'timed') && <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden />}
                      Timed mode
                    </button>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}{' '}
          <button type="button" onClick={clearError} className="underline underline-offset-2">
            Dismiss
          </button>
        </p>
      )}

      <QBankDetailModal
        isOpen={detailOpen}
        onClose={() => setDetailOpen(false)}
        qbank={detail}
        onLaunchMode={(mode) => {
          const matched = purchases.find((p) => p.qbank.id === detail?.id)?.qbank;
          if (matched) {
            setDetailOpen(false);
            launch(matched, mode);
          }
        }}
        onOpenSupport={(title) => {
          setSupportSubject(title);
          setSupportOpen(true);
        }}
      />

      <SupportModal isOpen={supportOpen} onClose={() => setSupportOpen(false)} qbankTitle={supportSubject} />
    </div>
  );
}
