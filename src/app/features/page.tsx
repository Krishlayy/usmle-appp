import type { Metadata } from 'next';
import { PageHeader } from '@/components/marketing/PageHeader';
import { SplitSection } from '@/components/marketing/SplitSection';
import { CtaBand } from '@/components/marketing/CtaBand';
import { SiteFooter } from '@/components/marketing/SiteFooter';

export const metadata: Metadata = {
  title: 'How it works | MicroQBank',
  description: 'The exam-style interface, full rationales, video mnemonics, study tools and analytics inside every MicroQBank question bank.',
};

const GROUPS = [
  {
    title: 'Practice',
    intro: 'Work in blocks, the way the exam is delivered.',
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
    intro: 'A calm layout where nothing competes with the vignette.',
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
    intro: 'Explanations built to repair the reasoning behind a mistake.',
    items: [
      'An explanation for the correct answer and for every distractor',
      'Selectable comparison tables you can search, copy and highlight',
      'A short video mnemonic on selected questions, with its written companion one tap away',
      'A mnemonic library to rewatch any video outside a block',
      'Flashcards from questions you want to retain',
    ],
  },
  {
    title: 'Progress',
    intro: 'Measured from your own blocks, never estimated.',
    items: [
      'Accuracy and pace calculated from your blocks',
      'Coverage tracked per question bank',
      'Item-level breakdown with correct, incorrect and marked filters',
      'Previous blocks and notes in one place',
      'Review any completed block item by item',
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bone text-ink-950">
      <PageHeader
        eyebrow="How it works"
        title={
          <>
            Everything inside the block, <em className="text-teal-700">and after it.</em>
          </>
        }
        lead="An exam-style practice environment, paired with explanations and video mnemonics designed to fix the reasoning behind a wrong answer."
      />

      {GROUPS.map((g, i) => (
        <SplitSection key={g.title} eyebrow={String(i + 1).padStart(2, '0')} title={g.title} intro={g.intro}>
          <ul className="divide-y divide-ink-950/10 border-y border-ink-950/10">
            {g.items.map((item) => (
              <li key={item} className="py-5 text-[17px] leading-relaxed text-ink-950">
                {item}
              </li>
            ))}
          </ul>
        </SplitSection>
      ))}

      <div className="mt-20 md:mt-28">
        <CtaBand
          title={
            <>
              See it in a <em className="text-teal-200">real question.</em>
            </>
          }
          body="Browse the question banks, or watch a few mnemonics in the library."
          primary={{ href: '/store', label: 'Browse question banks' }}
          secondary={{ href: '/mnemonics', label: 'Mnemonic library' }}
        />
      </div>
      <SiteFooter />
    </div>
  );
}
