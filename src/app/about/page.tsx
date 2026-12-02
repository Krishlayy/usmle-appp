import type { Metadata } from 'next';
import { PageHeader } from '@/components/marketing/PageHeader';
import { SplitSection } from '@/components/marketing/SplitSection';
import { CtaBand } from '@/components/marketing/CtaBand';
import { SiteFooter } from '@/components/marketing/SiteFooter';

export const metadata: Metadata = {
  title: 'About | MicroQBank',
  description: 'Why MicroQBank builds focused, system-by-system USMLE Step 1 question banks.',
};

const PRINCIPLES = [
  {
    title: 'Depth over volume',
    body: 'A smaller set that is explained thoroughly teaches more than a vast set that is only scored. Each bank is built around one system.',
  },
  {
    title: 'Explain the distractors',
    body: 'Mistakes are most instructive when you see exactly why the wrong option looked right. Every choice gets a rationale.',
  },
  {
    title: 'Memory, not just recall',
    body: 'High-yield pathways are taught as short visual stories, because a scene you can picture is a fact you can retrieve under pressure.',
  },
  {
    title: 'Honest and independent',
    body: 'MicroQBank is an independent study tool. It is not the official exam software and makes no claim to predict your score.',
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bone text-ink-950">
      <PageHeader
        eyebrow="About"
        title={
          <>
            Focused practice for a <em className="text-teal-700">high-stakes exam.</em>
          </>
        }
        lead="MicroQBank exists for students who want to close specific gaps without paying for a bank they will not finish."
      />

      <SplitSection eyebrow="Principles" title="What we hold to" intro="Four commitments that shape every bank.">
        <ol className="divide-y divide-ink-950/10 border-y border-ink-950/10">
          {PRINCIPLES.map((p, i) => (
            <li key={p.title} className="grid gap-3 py-9 md:grid-cols-[72px_1fr] md:gap-6">
              <span className="font-display text-2xl tabular-nums text-teal-700/70">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="font-display text-3xl leading-tight tracking-[-0.01em]">{p.title}</h3>
                <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-slate-600">{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </SplitSection>

      <SplitSection eyebrow="Content" title="How a bank is built">
        <div className="max-w-xl space-y-5 text-[17px] leading-relaxed text-slate-600">
          <p>
            Questions are written as clinical vignettes in the style of Step 1. Each one carries a full explanation, a breakdown of every
            distractor and, where it helps, a comparison table or a short video mnemonic.
          </p>
          <p>
            Banks are sold individually with lifetime access, so you can start with the system you find hardest and add others as your
            preparation moves on.
          </p>
        </div>
      </SplitSection>

      <div className="mt-20 md:mt-28">
        <CtaBand
          title={
            <>
              Start with the system you need <em className="text-teal-200">most.</em>
            </>
          }
          body="Create a free account, then unlock a bank whenever you are ready."
          primary={{ href: '/signup', label: 'Create account' }}
          secondary={{ href: '/store', label: 'Browse question banks' }}
        />
      </div>
      <SiteFooter />
    </div>
  );
}
