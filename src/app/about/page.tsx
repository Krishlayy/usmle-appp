import type { Metadata } from 'next';
import Link from 'next/link';
import { Target, Layers, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/marketing/PageHeader';
import { SiteFooter } from '@/components/marketing/SiteFooter';

export const metadata: Metadata = {
  title: 'About | MicroQBank',
  description: 'Why MicroQBank builds focused, system-by-system USMLE Step 1 question banks.',
};

const PRINCIPLES = [
  {
    icon: Target,
    title: 'Depth over volume',
    body: 'A smaller set that is explained thoroughly teaches more than a vast set that is only scored. Each bank is built around one system.',
  },
  {
    icon: Layers,
    title: 'Explain the distractors',
    body: 'Mistakes are most instructive when you see exactly why the wrong option looked right. Every choice gets a rationale.',
  },
  {
    icon: ShieldCheck,
    title: 'Honest and independent',
    body: 'MicroQBank is an independent study tool. It is not the official exam software and makes no claim to predict your score.',
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PageHeader
        eyebrow="About"
        title="Focused practice for a high-stakes exam"
        lead="MicroQBank exists for students who want to close specific gaps without paying for a bank they will not finish."
      />

      <section className="mx-auto w-full max-w-6xl px-5 py-20 md:px-10">
        <div className="grid gap-5 md:grid-cols-3">
          {PRINCIPLES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-lg border border-slate-200 p-6">
              <span className="grid h-10 w-10 place-items-center rounded-md bg-teal-50 text-teal-700">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">{title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 max-w-3xl space-y-4 text-base leading-relaxed text-slate-700">
          <h2 className="text-2xl font-semibold text-slate-900">How the content is built</h2>
          <p>
            Questions are written as clinical vignettes in the style of Step 1. Each one carries a full explanation, a
            breakdown of every distractor and, where it helps, a comparison table or a short video mnemonic.
          </p>
          <p>
            Banks are sold individually with lifetime access, so you can start with the system you find hardest and add
            others as your preparation moves on.
          </p>
        </div>

        <Link href="/store" className="mt-10 inline-flex rounded-md bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800">
          Browse question banks
        </Link>
      </section>

      <SiteFooter />
    </div>
  );
}
