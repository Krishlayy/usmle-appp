import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/marketing/PageHeader';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { QuestionPreview, ExplanationPreview } from '@/components/marketing/ProductPreview';

export const metadata: Metadata = {
  title: 'Features | MicroQBank',
  description: 'The exam-style interface, full rationales, reference tools and analytics inside every MicroQBank question bank.',
};

const GROUPS = [
  {
    title: 'Practice',
    items: [
      'Tutor mode with immediate explanations',
      'Timed mode with an exam-style countdown',
      'Custom blocks of 10 to 50 questions',
      'Draw from unused, incorrect, flagged or the entire pool',
      'Pause and resume a block',
    ],
  },
  {
    title: 'During a question',
    items: [
      'Question navigator with answered and flagged states',
      'Flagging and answer strikethrough',
      'Normal lab values panel and calculator',
      'Highlighting and personal notes',
      'Adjustable font size and split-screen layout',
    ],
  },
  {
    title: 'Learning',
    items: [
      'Explanation for the correct answer and every distractor',
      'Selectable comparison tables',
      'Video mnemonics on selected questions',
      'Flashcards from questions you want to retain',
      'Review any completed block item by item',
    ],
  },
  {
    title: 'Progress',
    items: [
      'Accuracy and pace calculated from your blocks',
      'Coverage tracked per question bank',
      'Item-level breakdown with correct, incorrect and marked filters',
      'Previous blocks and notes in one place',
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PageHeader
        eyebrow="Features"
        title="Everything you need inside the block, and after it"
        lead="MicroQBank pairs an exam-style practice environment with explanations designed to fix the reasoning behind a wrong answer."
      />

      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-20 md:px-10 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 md:text-3xl">An interface that stays out of your way</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            The layout follows the working pattern of the real exam: a navigator on the left, one question at a time, and the
            tools you expect in the toolbar. Nothing competes with the vignette.
          </p>
        </div>
        <QuestionPreview />
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-20 md:px-10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <ExplanationPreview />
          </div>
          <div className="order-1 lg:order-2">
            <h2 className="text-2xl font-semibold text-slate-900 md:text-3xl">Explanations that teach the distractors too</h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Each option is explained, so a single question reinforces several diagnoses. Selectable comparison tables and
              short video mnemonics sit alongside the written rationale.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-20 md:px-10">
        <h2 className="text-2xl font-semibold text-slate-900 md:text-3xl">The full feature list</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {GROUPS.map((g) => (
            <div key={g.title} className="rounded-lg border border-slate-200 p-6">
              <h3 className="text-base font-semibold text-teal-800">{g.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {g.items.map((i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[15px] text-slate-700">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-teal-700" aria-hidden />
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/store" className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800">
            Browse question banks <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link href="/faq" className="rounded-md border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 hover:border-teal-600 hover:text-teal-800">
            Read the FAQ
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
