import { LandingQBanksSection } from '@/components/LandingQBanksSection';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { ScaleFrame } from '@/components/marketing/Motion';
import { LinkButton } from '@/components/marketing/LinkButton';
import { CtaBand } from '@/components/marketing/CtaBand';
import { Reveal } from '@/components/ui/Reveal';
import { HeroProduct } from '@/components/marketing/HeroProduct';
import { CountUp } from '@/components/ui/CountUp';
import { HeroBackdrop } from '@/components/marketing/HeroBackdrop';
import { ScrollStory } from '@/components/marketing/ScrollStory';
import { AutoPlayVideo } from '@/components/ui/AutoPlayVideo';
import { prisma } from '@/lib/db';
import DOMPurify from 'isomorphic-dompurify';
import { InteractiveSample, type SampleQuestion } from '@/components/marketing/InteractiveSample';
import { CURATED_BANKS, type LandingQBankItem } from '@/lib/landingCatalog';
import { getBankStats } from '@/lib/catalog';

export const revalidate = 60;

/** Live catalog with curated presentation (topics, preview clip) layered on by slug. */
async function getCatalog(): Promise<LandingQBankItem[]> {
  const banks = await getBankStats();
  return banks.map((b) => ({
    topics: [],
    ...CURATED_BANKS.find((c) => c.slug === b.slug),
    id: b.id,
    slug: b.slug,
    title: b.title,
    description: b.description,
    specialtyTag: b.specialtyTag.toUpperCase(),
    totalQuestions: b.questionCount,
    mnemonicCount: b.mnemonicCount,
    exhibitCount: b.exhibitCount,
  }));
}
/** One real, self-contained question (no exhibits) from the earliest bank that has a video mnemonic. */
async function getSample(): Promise<SampleQuestion | null> {
  try {
    const q = await prisma.question.findFirst({
      where: { status: 'PUBLISHED', videoUrl: { not: null }, media: { none: {} }, qbank: { isActive: true } },
      orderBy: [{ qbank: { createdAt: 'asc' } }, { qid: 'asc' }],
      select: { id: true, qid: true, questionText: true, options: true, qbank: { select: { slug: true, title: true } } },
    });
    if (!q || !Array.isArray(q.options)) return null;
    const clean = (html: string) => DOMPurify.sanitize(html, { ALLOWED_TAGS: ['p', 'em', 'strong', 'sub', 'sup', 'br'], ALLOWED_ATTR: [] });
    const options = (q.options as Array<{ id: string; text: string; isCorrect?: boolean; explanation?: string | null }>).map((o) => ({
      id: o.id,
      text: clean(o.text),
      isCorrect: Boolean(o.isCorrect),
      explanation: o.explanation ? clean(o.explanation).replace(/<[^>]+>/g, '') : null,
    }));
    if (options.length < 2 || !options.some((o) => o.isCorrect)) return null;
    return {
      stem: clean(q.questionText),
      options,
      bank: q.qbank,
      number: Number(q.qid.match(/(\d+)$/)?.[1] ?? 0),
      mnemonicId: q.id,
    };
  } catch {
    return null;
  }
}

const IDEAS = [
  {
    title: 'Questions written for the exam',
    body: 'Clinical vignettes built to the structure of the real test, in a focused interface with a navigator, lab values, calculator and flagging.',
  },
  {
    title: 'Every option, reasoned through',
    body: 'The correct answer and each distractor are explained in full, including the trap that makes a wrong choice tempting.',
  },
  {
    title: 'A video for every hard concept',
    body: 'Short video mnemonics anchor the highest-yield pathways to something visual, so the answer comes back when the vignette does not help.',
  },
];

const container = 'mx-auto w-full max-w-[1200px] px-6 md:px-10';

export default async function Home() {
  const [qbanks, sample] = await Promise.all([getCatalog(), getSample()]);
  const totalQuestions = qbanks.reduce((n, b) => n + b.totalQuestions, 0);
  const totalMnemonics = qbanks.reduce((n, b) => n + b.mnemonicCount, 0);
  const showcase = qbanks.find((b) => b.previewVideoUrl);
  const proof = [
    { value: totalQuestions, label: 'Board-style questions' },
    { value: qbanks.length, label: 'Focused question banks' },
    { value: totalMnemonics, label: 'Video mnemonics' },
  ].filter((p) => p.value > 0);

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink-950">
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-slate-200 bg-white">
        <HeroBackdrop />
        <div className={`${container} grid items-center gap-14 pb-20 pt-16 md:pt-24 lg:grid-cols-12 lg:gap-10 lg:pb-28`}>
          <div className="lg:col-span-6">
            <Reveal y={10} duration={0.6}>
              <p className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-semibold text-teal-700 backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-500 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-600" />
                </span>
                USMLE Step 1 question banks, free to start
              </p>
            </Reveal>
            <Reveal y={22} duration={0.8} delay={0.05}><h1 className="mt-6 font-display text-[clamp(2.5rem,4.4vw,4rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-teal-900 [text-wrap:balance]">
              Board practice that stays with you.
            </h1></Reveal>
            <Reveal y={14} duration={0.7} delay={0.15}>
              <p className="mt-6 max-w-md text-[18px] leading-relaxed text-slate-600">
                Exam-style questions with complete rationales, and a short video mnemonic attached to the concepts that are hardest to hold.
              </p>
            </Reveal>
            <Reveal y={14} duration={0.7} delay={0.25}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <LinkButton href="/signup" tone="primary-light" arrow>
                  Start free
                </LinkButton>
                <LinkButton href="/store" tone="secondary-light">
                  Browse question banks
                </LinkButton>
              </div>
            </Reveal>
            {proof.length > 0 && (
              <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-slate-200 pt-8">
                {proof.map((p) => (
                  <div key={p.label}>
                    <dd className="text-3xl font-semibold tabular-nums tracking-tight text-teal-900"><CountUp to={p.value} /></dd>
                    <dt className="mt-1 text-xs leading-snug text-slate-500">{p.label}</dt>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="lg:col-span-6">
            <HeroProduct />
          </div>
        </div>
      </section>

      {/* The method: pinned scroll story */}
      <ScrollStory heading="Built to turn practice into recall." steps={IDEAS} />

      {/* Try a question */}
      {sample && (
        <section className="border-y border-slate-200 bg-slate-50">
          <div className={`${container} grid gap-12 py-24 md:py-32 lg:grid-cols-12 lg:gap-16`}>
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-32">
                <Reveal y={16} duration={0.6}>
                  <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-teal-900">
                    This is the real thing.
                  </h2>
                  <p className="mt-6 max-w-sm text-[17px] leading-relaxed text-slate-600">
                    A question taken directly from {sample.bank.title}. Choose an answer to see the rationale for it, exactly as you would in a block.
                  </p>
                </Reveal>
              </div>
            </div>
            <Reveal y={24} duration={0.7} className="lg:col-span-8">
              <InteractiveSample q={sample} />
            </Reveal>
          </div>
        </section>
      )}

      {/* Mnemonic showcase */}
      {showcase?.previewVideoUrl && (
        <section className="bg-teal-950 text-white">
          <div className={`${container} py-24 md:py-32`}>
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <Reveal y={16} duration={0.6} className="lg:col-span-7">
                <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-white">
                  See the concept. Keep the concept.
                </h2>
              </Reveal>
              <Reveal y={16} duration={0.6} delay={0.08} className="lg:col-span-4 lg:col-start-9">
                <p className="text-[17px] leading-relaxed text-white/70">
                  After each question, watch the idea unfold as a short scene, then open the written explanation whenever you want the detail.
                </p>
                <div className="mt-8">
                  <LinkButton href="/mnemonics" tone="secondary-dark" arrow>
                    Browse the library
                  </LinkButton>
                </div>
              </Reveal>
            </div>

            <ScaleFrame className="mt-14 md:mt-16">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-teal-900">
                <AutoPlayVideo
                  src={showcase.previewVideoUrl}
                  label={`Video mnemonic preview from ${showcase.title}`}
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-teal-950/70 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 md:p-10">
                  <p className="font-display text-2xl font-semibold md:text-3xl">{showcase.title}</p>
                </div>
              </div>
            </ScaleFrame>
          </div>
        </section>
      )}

      {/* Question banks */}
      <div className="bg-white">
        <LandingQBanksSection customQBanks={qbanks} />
      </div>

      <CtaBand
        title="Start your first block today."
        body="Create an account and open any bank whenever you are ready."
        primary={{ href: '/signup', label: 'Create account' }}
        secondary={{ href: '/store', label: 'Browse question banks' }}
      />

      <SiteFooter />
    </div>
  );
}