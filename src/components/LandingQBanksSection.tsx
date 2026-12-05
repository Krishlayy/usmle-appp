'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Volume2, VolumeX, Sparkles, ArrowUpRight, Loader2 } from 'lucide-react';
import { useStartBlock } from '@/hooks/useStartBlock';
import { QBankDetailModal, QBankDetailData } from './QBankDetailModal';
import { SupportModal } from './SupportModal';
import { Reveal } from '@/components/ui/Reveal';
import { AutoPlayVideo } from '@/components/ui/AutoPlayVideo';
import type { LandingQBankItem } from '@/lib/landingCatalog';
import { LogoMark } from '@/components/brand/Logo';

export type { LandingQBankItem };

import { stockFor } from '@/lib/stock';

interface LandingQBanksSectionProps {
  customQBanks?: LandingQBankItem[];
}

export function LandingQBanksSection({ customQBanks }: LandingQBanksSectionProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const { start, pending, error, clearError } = useStartBlock();
  const [selectedDetailQBank, setSelectedDetailQBank] = useState<QBankDetailData | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [supportSubject, setSupportSubject] = useState('');
  const [mutedStates, setMutedStates] = useState<Record<string, boolean>>({});

  const qbanks = customQBanks ?? [];

  const toggleMute = (slug: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setMutedStates((prev) => ({
      ...prev,
      [slug]: !prev[slug],
    }));
  };

  const handleLaunchMode = (qbank: LandingQBankItem, mode: 'tutor' | 'timed') => {
    if (!session) {
      router.push(`/signup?redirect=/dashboard/${qbank.slug}?mode=${mode}`);
      return;
    }

    // Signed in: the clicked mode starts the block directly (the API sends non-owners to purchase).
    start(qbank.slug, mode, qbank.totalQuestions);
  };

  const isPending = (slug: string, mode: 'tutor' | 'timed') => pending?.slug === slug && pending.mode === mode;

  const handleOpenDetail = (qbank: LandingQBankItem) => {
    setSelectedDetailQBank(qbank);
    setIsDetailModalOpen(true);
  };

  if (qbanks.length === 0) return null;

  return (
    <section id="qbanks" className="mx-auto w-full max-w-[1200px] scroll-mt-20 px-6 py-28 md:px-10 md:py-40">
      <Reveal>
        <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
           <h2 className="font-display text-[clamp(2.25rem,4.6vw,3.75rem)] font-bold leading-[1.02] tracking-[-0.03em] text-ink-950">
              Focused sets, one system at a time
            </h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-slate-600">
            Open any bank to preview its video mnemonics, browse the syllabus and begin board-style practice.
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:[&>*:last-child:nth-child(odd)]:col-span-2">
        {qbanks.map((qbank, index) => {
          const isMuted = mutedStates[qbank.slug] ?? true;

          return (
            <Reveal key={qbank.id} delay={index * 0.08}>
              <div
                onClick={() => handleOpenDetail(qbank)}
                className={`group relative flex h-full cursor-pointer flex-col justify-between rounded-2xl p-5 hover-lift ${stockFor(qbank.slug)}`}
              >
                <div>
                  {/* Video Mnemonic Preview Thumbnail */}
                  {qbank.previewVideoUrl ? (
                    <div className="relative mb-5 aspect-video w-full overflow-hidden rounded bg-slate-900">
                      <AutoPlayVideo
                        src={qbank.previewVideoUrl}
                        muted={isMuted}
                        maxDuration={3}
                        preload="none"
                        className="h-full w-full object-cover transition-transform duration-500 "
                      />
                      
                      <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded bg-slate-900/80 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                        <Sparkles className="h-3 w-3 text-teal-300" />
                        Mnemonic preview
                      </span>

                      {/* Video Controls overlay */}
                      <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1 rounded bg-slate-900/80 p-0.5 text-white">
                        <button
                          type="button"
                          onClick={(e) => toggleMute(qbank.slug, e)}
                          aria-label={isMuted ? 'Turn sound on' : 'Mute'}
                          className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-white/10"
                        >
                          {isMuted ? <VolumeX className="h-3.5 w-3.5 text-slate-300" /> : <Volume2 className="h-3.5 w-3.5 text-teal-300" />}
                          <span className="text-[11px] font-mono">{isMuted ? 'Muted' : 'Sound'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mb-5 flex aspect-video w-full flex-col justify-between rounded bg-slate-50 p-6">
                      <LogoMark className="h-6 w-6 text-ink-950/50" />
                      <div>
                        <p className="font-display text-5xl tabular-nums leading-none text-ink-950">{qbank.totalQuestions}</p>
                        <p className="mt-2 text-sm font-medium text-ink-950">Board-style questions</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-teal-700">
                      {qbank.specialtyTag}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenDetail(qbank);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-ink-950 underline-offset-4 hover:text-ink-950 hover:underline transition-colors"
                    >
                      Overview <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>

                  <h3 className="mt-3 font-display text-[1.75rem] font-bold leading-tight tracking-[-0.02em] text-ink-950">
                    {qbank.title}
                  </h3>

                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-ink-950">
                    {qbank.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-200 pt-5">
                  <div className="mb-4 flex items-center justify-between text-xs text-ink-950">
                    <span>{qbank.totalQuestions} questions</span>
                    <span className="font-semibold text-ink-950">Full board simulator</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => handleLaunchMode(qbank, 'tutor')}
                      disabled={pending !== null}
                      aria-busy={isPending(qbank.slug, 'tutor')}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-slate-300 bg-white py-3 text-center text-sm font-semibold text-ink-950 transition-[border-color,background-color,transform] hover:border-teal-900 hover:bg-slate-50 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
                    >
                      {isPending(qbank.slug, 'tutor') && <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden />}
                      Tutor mode
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLaunchMode(qbank, 'timed')}
                      disabled={pending !== null}
                      aria-busy={isPending(qbank.slug, 'timed')}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-teal-900 py-3 text-center text-sm font-semibold text-white transition-[background-color,transform] hover:bg-teal-800 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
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
        <p role="alert" className="mt-6 text-sm text-red-700">
          {error}{' '}
          <button type="button" onClick={clearError} className="underline underline-offset-2">
            Dismiss
          </button>
        </p>
      )}

      {/* Detail & Learning Modal */}
      <QBankDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        qbank={selectedDetailQBank}
        onLaunchMode={(mode) => {
          if (selectedDetailQBank) {
            const matched = qbanks.find((q) => q.id === selectedDetailQBank.id);
            if (matched) {
              setIsDetailModalOpen(false);
              handleLaunchMode(matched, mode);
            }
          }
        }}
        onOpenSupport={(title) => {
          setSupportSubject(title);
          setIsSupportModalOpen(true);
        }}
      />

      <SupportModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
        qbankTitle={supportSubject}
      />
    </section>
  );
}
