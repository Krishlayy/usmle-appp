'use client';

import { useState } from 'react';
import { ArrowUpRight, Loader2 } from 'lucide-react';
import { useStartBlock } from '@/hooks/useStartBlock';
import { QBankDetailModal, QBankDetailData } from './QBankDetailModal';
import { SupportModal } from './SupportModal';
import { Reveal } from '@/components/ui/Reveal';

import { QBANK_PREVIEWS } from '@/lib/qbankPreviews';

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

          return (
            <Reveal key={qbank.id} y={20} duration={0.7} delay={Math.min(index, 3) * 0.06}>
              <div
                onClick={() => openDetail(qbank)}
                className="group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 hover-lift"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2.5">
                      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-teal-700">{qbank.specialtyTag}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                          s.pct >= 100
                            ? 'bg-emerald-50 text-emerald-700'
                            : s.attempted > 0
                              ? 'bg-teal-50 text-teal-700'
                              : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {s.pct >= 100 ? 'Complete' : s.attempted > 0 ? 'In progress' : 'New'}
                      </span>
                    </span>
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
                  <h3 className="mt-3 font-display text-xl font-semibold leading-tight tracking-[-0.02em] text-teal-900">{qbank.title}</h3>
                </div>

                <div className="mt-6 border-t border-slate-200 pt-5">
                  <div className="mb-3 flex items-baseline justify-between text-[13px] tabular-nums text-slate-500">
                    <span>
                      {s.attempted} of {s.total} answered
                    </span>
                    <span>{s.attempted > 0 ? `${s.accuracy}% accuracy` : 'Not started'}</span>
                  </div>
                  <div className="mb-5 h-1 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={s.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Bank completion">
                    <div className="bar-x h-full rounded-full bg-teal-700" style={{ width: `${s.pct}%` }} />
                  </div>
                  <div className="grid grid-cols-2 gap-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => launch(qbank, 'tutor')}
                      disabled={pending !== null}
                      aria-busy={isPending(qbank.slug, 'tutor')}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white py-3 text-center text-sm font-semibold text-teal-900 transition-[border-color,transform] hover:border-teal-900 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
                    >
                      {isPending(qbank.slug, 'tutor') && <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden />}
                      Tutor mode
                    </button>
                    <button
                      type="button"
                      onClick={() => launch(qbank, 'timed')}
                      disabled={pending !== null}
                      aria-busy={isPending(qbank.slug, 'timed')}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal-900 py-3 text-center text-sm font-semibold text-white transition-[background-color,transform] hover:bg-teal-800 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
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
