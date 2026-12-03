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
import { Eyebrow } from '@/components/marketing/LinkButton';
import { LogoMark } from '@/components/brand/Logo';

export type { LandingQBankItem };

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
            <div className="mb-5"><Eyebrow>Question banks</Eyebrow></div>
            <h2 className="font-display text-3xl leading-[1.1] tracking-[-0.015em] text-ink-950 md:text-[2.75rem]">
              Focused sets, one system at a time
            </h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-slate-600">
            Open any bank to preview its video mnemonics, browse the syllabus and begin board-style practice.
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {qbanks.map((qbank, index) => {
          const isMuted = mutedStates[qbank.slug] ?? true;

          return (
            <Reveal key={qbank.id} delay={index * 0.08}>
              <div
                onClick={() => handleOpenDetail(qbank)}
                className="group relative flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-ink-950/10 bg-white p-5 transition-[border-color,box-shadow,transform] duration-500 ease-out-expo hover:-translate-y-0.5 hover:border-ink-950/25 hover:shadow-[0_28px_48px_-30px_rgba(5,8,12,0.4)]"
              >
                <div>
                  {/* Video Mnemonic Preview Thumbnail */}
                  {qbank.previewVideoUrl ? (
                    <div className="relative mb-5 aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
                      <AutoPlayVideo
                        src={qbank.previewVideoUrl}
                        muted={isMuted}
                        maxDuration={3}
                        preload="auto"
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
                    <div className="mb-5 flex aspect-video w-full flex-col justify-between rounded-xl bg-bone p-6">
                      <LogoMark className="h-6 w-6 text-ink-950/30" />
                      <div>
                        <p className="font-display text-5xl tabular-nums leading-none text-ink-950">{qbank.totalQuestions}</p>
                        <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">Board-style questions</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-700">
                      {qbank.specialtyTag}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenDetail(qbank);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-teal-700 transition-colors font-medium"
                    >
                      Overview <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>

                  <h3 className="mt-3 font-display text-[1.65rem] leading-tight text-ink-950">
                    {qbank.title}
                  </h3>

                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {qbank.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-5">
                  <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
                    <span>{qbank.totalQuestions} questions</span>
                    <span className="font-semibold text-teal-700">Full board simulator</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => handleLaunchMode(qbank, 'tutor')}
                      disabled={pending !== null}
                      aria-busy={isPending(qbank.slug, 'tutor')}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-ink-950/20 bg-white py-3 text-center text-sm font-medium text-ink-950 transition-[border-color,transform] hover:border-ink-950/50 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
                    >
                      {isPending(qbank.slug, 'tutor') && <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden />}
                      Tutor mode
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLaunchMode(qbank, 'timed')}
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
