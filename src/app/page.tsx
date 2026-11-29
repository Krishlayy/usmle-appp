import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ClipboardList,
  PlayCircle,
  LineChart,
  ShieldCheck,
  Table2,
  Sparkles,
  ListChecks,
  FlaskConical,
} from 'lucide-react';
import { LandingQBanksSection } from '@/components/LandingQBanksSection';
import { QuestionPreview, ExplanationPreview } from '@/components/marketing/ProductPreview';
import { FaqList } from '@/components/marketing/FaqList';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { FAQ } from '@/lib/faq';

const STATS = [
  { value: '200', label: 'Board-style questions' },
  { value: '4', label: 'Focused question banks' },
  { value: '160+', label: 'Video mnemonics' },
  { value: 'Lifetime', label: 'Access per bank' },
];

const STEPS = [
  { n: '1', title: 'Choose a bank', body: 'Pick the system you need to strengthen. Each bank is a self-contained, high-yield set.' },
  { n: '2', title: 'Practise in exam conditions', body: 'Work through blocks in tutor or timed mode with the navigator, flags, lab values and calculator.' },
  { n: '3', title: 'Review and track', body: 'Read the full rationale for every option, then watch accuracy and pace build over time.' },
];

const FEATURES = [
  { icon: ShieldCheck, title: 'Exam-style interface', body: 'Navigator, flagging, strikethrough, lab values, calculator and high-contrast mode.' },
  { icon: ListChecks, title: 'Every option explained', body: 'Rationale for the correct answer and for each distractor, including the trap behind it.' },
  { icon: Table2, title: 'Selectable comparison tables', body: 'Differentials as real text you can search, copy and highlight.' },
  { icon: PlayCircle, title: 'Video mnemonics', body: 'Short HD videos that anchor complex pathways and diagnostic criteria.' },
  { icon: FlaskConical, title: 'Reference tools', body: 'Normal lab values and a calculator, always one click away during a block.' },
  { icon: LineChart, title: 'Performance tracking', body: 'Accuracy, pace and coverage by question bank, calculated from your own blocks.' },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#eef2f5_1px,transparent_1px),linear-gradient(to_bottom,#eef2f5_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-teal-800">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              USMLE Step 1 question banks
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.1] text-slate-900 md:text-5xl lg:text-[3.4rem]">
              Clinical reasoning, practised the way the exam tests it.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              Focused question banks with a full rationale for every answer choice, selectable comparison tables and video
              mnemonics, in an exam-style interface.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/store"
                className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                Browse question banks
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/features"
                className="inline-flex items-center rounded-md border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-teal-600 hover:text-teal-800"
              >
                See how it works
              </Link>
            </div>
            <ul className="mt-8 grid gap-2.5 text-sm text-slate-700 sm:grid-cols-2">
              {['Full rationale for every option', 'Tutor and timed modes', 'One-time payment', 'Lifetime access to each bank'].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-teal-700" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <QuestionPreview />
        </div>
      </section>

      {/* Stats */}
      <section aria-label="At a glance" className="border-b border-slate-200 bg-slate-50">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 md:grid-cols-4">
          {STATS.map((s, i) => (
            <div key={s.label} className={`px-5 py-8 md:px-10 ${i > 0 ? 'md:border-l md:border-slate-200' : ''} ${i % 2 === 1 ? 'border-l border-slate-200 md:border-l' : ''}`}>
              <dd className="text-3xl font-semibold tabular-nums text-teal-800 md:text-4xl">{s.value}</dd>
              <dt className="mt-1 text-sm text-slate-600">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* How it works */}
      <section className="mx-auto w-full max-w-6xl px-5 py-20 md:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">How it works</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold text-slate-900 md:text-4xl">From first block to exam day in three steps</h2>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="bg-white p-7">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-teal-700 text-sm font-semibold text-white">{s.n}</span>
              <h3 className="mt-5 text-lg font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 md:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Features</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold text-slate-900 md:text-4xl">Built for deliberate, high-yield practice</h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-lg border border-slate-200 bg-white p-6">
                <span className="grid h-10 w-10 place-items-center rounded-md bg-teal-50 text-teal-700">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">{body}</p>
              </div>
            ))}
          </div>
          <Link href="/features" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900">
            All features <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      {/* Question banks */}
      <LandingQBanksSection />

      {/* Rationale */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:px-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Rationale</p>
            <h2 className="mt-3 text-3xl font-semibold text-slate-900 md:text-4xl">Learn from every answer choice, not just the right one</h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              A wrong answer is only useful if you understand why it was tempting. Each explanation walks through the correct
              reasoning and then dismantles every distractor, so one question teaches several diagnoses.
            </p>
            <ul className="mt-6 space-y-3 text-[15px] text-slate-700">
              {['Why the correct answer is correct', 'Why each distractor is wrong', 'High-yield pearls and comparison tables'].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <ExplanationPreview />
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto w-full max-w-3xl px-5 py-20 md:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">FAQ</p>
        <h2 className="mt-3 text-3xl font-semibold text-slate-900 md:text-4xl">Common questions</h2>
        <div className="mt-8">
          <FaqList items={FAQ.slice(0, 5)} />
        </div>
        <Link href="/faq" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900">
          More questions <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </section>

      {/* CTA */}
      <section className="bg-teal-800">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-14 md:flex-row md:items-center md:px-10">
          <div>
            <h2 className="text-2xl font-semibold !text-white md:text-3xl">Start with the system you need most</h2>
            <p className="mt-2 text-teal-100">Create a free account, then unlock a bank whenever you are ready.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/signup" className="rounded-md bg-white px-6 py-3 text-sm font-semibold text-teal-900 transition-colors hover:bg-teal-50">
              Create account
            </Link>
            <Link href="/store" className="rounded-md border border-teal-300/50 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10">
              Browse banks
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
