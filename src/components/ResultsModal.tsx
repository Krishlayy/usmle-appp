'use client';

import React from 'react';
import { X, BarChart3, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export interface UserOverview {
  answered: number;
  accuracy: number | null;
  timeSec: number;
  banks: { id: string; title: string; slug: string; total: number; answered: number; accuracy: number | null }[];
}

interface ResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  overview: UserOverview | null;
  loading?: boolean;
}

export function formatStudyTime(sec: number) {
  if (sec < 60) return sec ? `${sec}s` : '0m';
  const m = Math.round(sec / 60);
  return m < 60 ? `${m}m` : `${(m / 60).toFixed(1)}h`;
}

export function ResultsModal({ isOpen, onClose, overview, loading = false }: ResultsModalProps) {
  if (!isOpen) return null;

  const stat = (label: string, value: string, tone = 'text-slate-900') => (
    <div className="px-3 py-4 text-center">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className={`mt-1.5 font-serif text-3xl font-medium ${tone}`}>{value}</p>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-teal-950/50 p-4 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="Your exam analytics"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_30px_80px_-20px_rgba(9,20,40,0.45)]">
        <div className="h-1 bg-gradient-to-r from-gold-300 via-gold-500 to-gold-300" />
        <div className="p-6 md:p-8">
          <button
            onClick={onClose}
            className="absolute right-5 top-6 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close results modal"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3.5 border-b border-slate-200 pb-5">
            <div className="grid h-11 w-11 place-items-center rounded-full bg-teal-900 text-gold-300">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-medium text-teal-900">Your performance</h2>
              <p className="text-xs text-slate-500">Cumulative across your question banks</p>
            </div>
          </div>

          {loading || !overview ? (
            <div className="my-6 h-40 animate-pulse rounded-xl bg-slate-100" />
          ) : (
            <div className="my-6 space-y-5">
              <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-slate-50">
                {stat('Accuracy', overview.accuracy === null ? '—' : `${overview.accuracy}%`, 'text-teal-800')}
                {stat('Answered', String(overview.answered))}
                {stat('Study time', formatStudyTime(overview.timeSec))}
              </div>

              <div>
                <h3 className="mb-3 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Mastery by bank
                </h3>
                {overview.banks.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                    No question banks unlocked yet. Browse the store to get started.
                  </p>
                ) : (
                  <ul className="space-y-3.5">
                    {overview.banks.map((b) => (
                      <li key={b.id}>
                        <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                          <span className="truncate font-medium text-slate-800">{b.title}</span>
                          <span className="shrink-0 text-xs text-slate-500">
                            {b.answered ? `${b.accuracy}% · ${b.answered}/${b.total}` : 'Not started'}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-teal-700 to-teal-500 transition-[width] duration-700"
                            style={{ width: `${b.total ? Math.min(100, (b.answered / b.total) * 100) : 0}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100"
            >
              Close
            </button>
            <Link
              href="/dashboard"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full bg-teal-900 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-teal-800"
            >
              Resume practice <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
