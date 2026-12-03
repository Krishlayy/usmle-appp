import { Fragment } from 'react';
import { LandingQBanksSection } from '@/components/LandingQBanksSection';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { HeroScene } from '@/components/marketing/HeroScene';
import { MaskedLines, FadeIn, ScaleFrame } from '@/components/marketing/Motion';
import { LinkButton, Eyebrow } from '@/components/marketing/LinkButton';
import { CtaBand } from '@/components/marketing/CtaBand';
import { Reveal } from '@/components/ui/Reveal';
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

const PRINCIPLES = [
  {
    n: '01',
    title: 'Questions written for the exam',
    body: 'Clinical vignettes built to the structure of the real test, delivered in a focused interface with a navigator, lab values, calculator and flagging.',
  },
  {
    n: '02',
    title: 'Every option, reasoned through',
    body: 'The correct answer and each distractor are explained in full, including the trap that makes a wrong choice tempting.',
  },
  {
    n: '03',
    title: 'A story for every concept',
    body: 'Short video mnemonics anchor the highest-yield pathways to something visual, so the answer comes back when the vignette does not help.',
  },
];

const container = 'mx-auto w-full max-w-[1200px] px-6 md:px-10';

export default async function Home() {
  const [qbanks, sample] = await Promise.all([getCatalog(), getSample()]);
  const stats = [
    { value: qbanks.reduce((n, b) => n + b.totalQuestions, 0), label: 'Board-style questions' },
    { value: qbanks.length, label: qbanks.length === 1 ? 'Focused question bank' : 'Focused question banks' },
    { value: qbanks.reduce((n, b) => n + b.mnemonicCount, 0), label: 'Video mnemonics' },
  ];
  const showcase = qbanks.find((b) => b.previewVideoUrl);

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink-950">
      {/* Hero */}
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink-950 text-white">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              'radial-gradient(60% 55% at 72% 46%, rgba(42,129,155,0.22), transparent 70%), radial-gradient(40% 40% at 12% 100%, rgba(27,103,131,0.16), transparent 70%)',
          }}
        />
        <HeroScene variant="showcase" className="absolute inset-0 -z-10" />

        <div className={`${container} flex flex-1 items-center pb-12 pt-36`}>
          <div className="max-w-[44rem]">
            <FadeIn delay={0.1}>
              <Eyebrow tone="dark">USMLE Step 1 · Video-mnemonic question banks</Eyebrow>
            </FadeIn>
            <h1 className="mt-8 font-display text-white text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[1.06] tracking-[-0.015em]">
              <MaskedLines
                delay={0.25}
                lines={[
                  'Board preparation,',
                  <Fragment key="l2">
                    made <em className="text-teal-200">memorable.</em>
                  </Fragment>,
                ]}
              />
            </h1>
            <FadeIn delay={0.85}>
              <p className="mt-8 max-w-md text-[17px] leading-relaxed text-white/65">
                Board-style questions with complete rationales, and a short video mnemonic that anchors each high-yield concept.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <LinkButton href="/store" tone="primary-dark" arrow>
                  Explore question banks
                </LinkButton>
                <LinkButton href="#method" tone="secondary-dark">
                  How it works
                </LinkButton>
              </div>
            </FadeIn>
          </div>
        </div>

        {qbanks.length > 0 && (
        <FadeIn delay={1.2}>
          <div className={`${container} pb-10`}><dl className="grid grid-cols-3 border-t border-white/10 pt-8">
            {stats.map((s) => (
              <div key={s.label} className="pr-4">
                <dd className="font-display text-3xl tabular-nums tracking-[-0.01em] md:text-4xl">{s.value}</dd>
                <dt className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white/50">{s.label}</dt>
              </div>
            ))}
          </dl></div>
        </FadeIn>
        )}
      </section>

      {/* Try a question */}
      {sample && (
        <section className="bg-white">
          <div className={`${container} grid gap-14 py-24 md:py-32 lg:grid-cols-12 lg:gap-20`}>
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-32">
                <Reveal y={24} duration={0.9}>
                  <Eyebrow>Try one</Eyebrow>
                  <h2 className="mt-6 font-display text-3xl leading-[1.1] tracking-[-0.015em] text-ink-950 md:text-[2.75rem]">
                    This is the <em className="text-teal-700">real thing.</em>
                  </h2>
                  <p className="mt-6 max-w-sm text-[17px] leading-relaxed text-slate-600">
                    A question taken directly from {sample.bank.title}. Choose an answer to see the rationale for it, exactly as you would in a block.
                  </p>
                </Reveal>
              </div>
            </div>
            <Reveal y={32} duration={1} className="lg:col-span-8">
              <InteractiveSample q={sample} />
            </Reveal>
          </div>
        </section>
      )}

      {/* Method */}
      <section id="method" className="scroll-mt-0 border-t border-ink-950/10 bg-bone">
        <div className={`${container} grid gap-14 py-24 md:py-32 lg:grid-cols-12 lg:gap-20`}>
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <Reveal y={24} duration={0.9}>
                <Eyebrow>The method</Eyebrow>
                <h2 className="mt-6 font-display text-3xl leading-[1.1] tracking-[-0.015em] md:text-[2.75rem]">
                  Three ideas, applied consistently.
                </h2>
              </Reveal>
            </div>
          </div>
          <ol className="divide-y divide-ink-950/10 border-y border-ink-950/10 lg:col-span-8">
            {PRINCIPLES.map((p, i) => (
              <li key={p.n}>
                <Reveal y={24} duration={0.9} delay={i * 0.08} className="grid gap-4 py-10 md:grid-cols-[96px_1fr] md:gap-8 md:py-14">
                  <span className="font-display text-3xl tabular-nums text-teal-700/70">{p.n}</span>
                  <div>
                    <h3 className="font-display text-2xl leading-tight tracking-[-0.01em] md:text-[1.75rem]">{p.title}</h3>
                    <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-slate-600">{p.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Mnemonic showcase */}
      {showcase?.previewVideoUrl && (
        <section className="bg-ink-950 text-white">
          <div className={`${container} py-24 md:py-32`}>
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <Reveal y={24} duration={0.9} className="lg:col-span-7">
                <Eyebrow tone="dark">Video mnemonics</Eyebrow>
                <h2 className="mt-6 font-display text-3xl leading-[1.1] tracking-[-0.015em] text-white md:text-[2.75rem]">
                  See the concept.
                  <br />
                  <em className="text-teal-200">Keep the concept.</em>
                </h2>
              </Reveal>
              <Reveal y={24} duration={0.9} delay={0.1} className="lg:col-span-4 lg:col-start-9">
                <p className="text-[17px] leading-relaxed text-white/60">
                  After each question, watch the idea unfold as a short scene, then open the written explanation whenever you want the detail.
                </p>
                <div className="mt-8">
                  <LinkButton href="/mnemonics" tone="secondary-dark" arrow>
                    Browse the library
                  </LinkButton>
                </div>
              </Reveal>
            </div>

            <ScaleFrame className="mt-16 md:mt-20">
              <div className="relative aspect-video w-full bg-ink-800">
                <AutoPlayVideo
                  src={showcase.previewVideoUrl}
                  label={`Video mnemonic preview from ${showcase.title}`}
                  preload="auto"
                  className="h-full w-full object-cover"
                />
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 md:p-10">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/60">Preview</p>
                    <p className="mt-2 font-display text-2xl md:text-3xl">{showcase.title}</p>
                  </div>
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

      {/* Closing */}
      <CtaBand
        title={
          <>
            Begin with the system you need <em className="text-teal-200">most.</em>
          </>
        }
        body="Create a free account, then unlock a bank whenever you are ready."
        primary={{ href: '/signup', label: 'Create account' }}
        secondary={{ href: '/store', label: 'Browse question banks' }}
      />

      <SiteFooter />
    </div>
  );
}
