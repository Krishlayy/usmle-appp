'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, X } from 'lucide-react';
import { EASE } from '@/components/ui/Reveal';

export interface SampleOption {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation: string | null;
}

export interface SampleQuestion {
  stem: string;
  options: SampleOption[];
  bank: { slug: string; title: string };
  number: number;
  mnemonicId: string | null;
}

/** A real question from the bank, answerable in place, with the real rationale for the chosen option. */
export function InteractiveSample({ q }: { q: SampleQuestion }) {
  const [picked, setPicked] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const chosen = q.options.find((o) => o.id === picked);
  const correct = q.options.find((o) => o.isCorrect);

  const state = (o: SampleOption) => {
    if (!picked) return 'idle';
    if (o.isCorrect) return 'correct';
    if (o.id === picked) return 'wrong';
    return 'dim';
  };
  const styles = {
    idle: 'border-ink-950/25 bg-white hover:border-ink-950 hover:bg-stock-canary/25',
    correct: 'border-stock-mint-deep bg-[#e3f4ec]',
    wrong: 'border-stock-coral-deep bg-[#fbe6de]',
    dim: 'border-ink-950/10 bg-white opacity-55',
  } as const;

  return (
    <div className="card-face p-6 md:p-10">
      <div className="font-stamp flex items-center justify-between text-[13px] text-slate-600">
        <span>{q.bank.title}</span>
        <span className="tabular-nums">Question {q.number}</span>
      </div>

      <div
        className="mt-6 text-[16px] leading-[1.75] text-ink-950 [&_p+p]:mt-3"
        dangerouslySetInnerHTML={{ __html: q.stem }}
      />

      <ul className="mt-8 space-y-3" role="radiogroup" aria-label="Answer choices">
        {q.options.map((o) => {
          const s = state(o);
          return (
            <li key={o.id}>
              <button
                type="button"
                role="radio"
                aria-checked={picked === o.id}
                disabled={Boolean(picked)}
                onClick={() => setPicked(o.id)}
                className={`btn-press flex w-full items-start gap-4 rounded-md border px-4 py-3.5 text-left text-[15px] leading-relaxed transition-[border-color,background-color,opacity] duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-950 disabled:cursor-default ${styles[s]}`}
              >
                <span
                  className={`mt-px grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[11px] font-semibold ${
                    s === 'correct' ? 'border-stock-mint-deep bg-stock-mint-deep text-white' : s === 'wrong' ? 'border-stock-coral-deep bg-stock-coral-deep text-white' : 'border-ink-950/25 text-slate-600'
                  }`}
                >
                  {s === 'correct' ? <Check className="h-3.5 w-3.5" aria-hidden /> : s === 'wrong' ? <X className="h-3.5 w-3.5" aria-hidden /> : o.id}
                </span>
                <span dangerouslySetInnerHTML={{ __html: o.text }} />
              </button>
            </li>
          );
        })}
      </ul>

      <AnimatePresence initial={false}>
        {chosen && (
          <motion.div
            key="rationale"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="mt-8 border-t border-ink-950/10 pt-8"
            aria-live="polite"
          >
            <p className={`font-display text-xl font-semibold ${chosen.isCorrect ? 'text-stock-mint-deep' : 'text-stock-coral-deep'}`}>
              {chosen.isCorrect ? 'Correct' : `Not quite. The answer is ${correct?.id}`}
            </p>
            {chosen.explanation && <p className="mt-3 text-[15px] leading-relaxed text-slate-700">{chosen.explanation}</p>}
            {!chosen.isCorrect && correct?.explanation && (
              <p className="mt-3 text-[15px] leading-relaxed text-slate-700">
                <strong className="font-semibold text-ink-950">Why {correct.id} is right: </strong>
                {correct.explanation}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
              {q.mnemonicId && (
                <Link href={`/mnemonics/${q.mnemonicId}`} className="group inline-flex items-center gap-1.5 font-medium text-ink-950 underline decoration-ink-950/30 underline-offset-4 hover:decoration-ink-950">
                  This question has a video mnemonic
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
                </Link>
              )}
              <Link href={`/qbanks/${q.bank.slug}`} className="text-slate-500 transition-colors hover:text-ink-950">
                Explore {q.bank.title}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
