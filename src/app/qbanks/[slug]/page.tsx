import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { ArrowLeft, Lock, Play } from 'lucide-react';
import { prisma } from '@/lib/db';
import { authOptions } from '@/lib/auth';
import { canOpenAllBanks } from '@/lib/access';
import { listMnemonics } from '@/lib/mnemonics';
import { CheckoutButton } from '@/components/CheckoutButton';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';

export const dynamic = 'force-dynamic';

const TOPIC_PREVIEW = 14;

type Topic = { subtopic: string | null; _count: { _all: number } };

function topicItems(topics: Topic[], showCounts: boolean) {
  return topics.map((s) => (
    <li key={s.subtopic ?? 'other'} className="flex items-baseline justify-between gap-6 border-b border-ink-950/10 py-3.5 text-[15px]">
      <span>{s.subtopic || 'General'}</span>
      {showCounts && <span className="tabular-nums text-slate-400">{s._count._all}</span>}
    </li>
  ));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const bank = await prisma.qBank.findUnique({ where: { slug: (await props.params).slug }, select: { title: true, description: true, isActive: true } });
  if (!bank?.isActive) return { title: 'Question bank | MicroQBank' };
  return { title: `${bank.title} | MicroQBank`, description: bank.description.slice(0, 160) };
}

export default async function QBankDetailPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const session = await getServerSession(authOptions);

  const qbank = await prisma.qBank.findUnique({ where: { slug } });
  if (!qbank || !qbank.isActive) notFound();

  const isAdmin = Boolean(session?.user) && canOpenAllBanks(session?.user?.role);
  const [purchase, questionCount, exhibitCount, subtopics, { items: mnemonics }] = await Promise.all([
    session?.user?.id
      ? prisma.purchase.findUnique({ where: { userId_qbankId: { userId: session.user.id, qbankId: qbank.id } } })
      : null,
    prisma.question.count({ where: { qbankId: qbank.id, status: 'PUBLISHED' } }),
    prisma.questionMedia.count({ where: { question: { qbankId: qbank.id } } }),
    prisma.question.groupBy({
      by: ['subtopic'],
      where: { qbankId: qbank.id, status: 'PUBLISHED' },
      _count: { _all: true },
      orderBy: [{ _count: { subtopic: 'desc' } }, { subtopic: 'asc' }],
    }),
    listMnemonics(slug),
  ]);
  const isOwned = isAdmin || purchase?.status === 'active';
  const showCounts = subtopics.some((s) => s._count._all > 1);

  const stats = [
    { value: questionCount, label: 'Questions' },
    { value: mnemonics.length, label: 'Video mnemonics' },
    { value: exhibitCount, label: 'Clinical exhibits' },
  ].filter((s) => s.value > 0);

  const signedIn = Boolean(session?.user);
  const cta = (
    <ButtonLink href={signedIn ? `/dashboard/${qbank.slug}` : '/signup'} variant="primary" size="lg" arrow className="w-full">
      {signedIn ? 'Open in dashboard' : 'Start free'}
    </ButtonLink>
  );

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink-950">
      {/* Header band */}
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto grid w-full max-w-[1200px] gap-14 px-6 pb-20 pt-10 md:px-10 md:pb-28 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Link
              href="/store"
              className="inline-flex items-center gap-2 text-[14px] font-medium text-ink-950/75 transition-colors hover:text-ink-950"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> All question banks
            </Link>
            <Reveal y={24} duration={0.9} className="mt-14">
              <h1 className="font-display text-[clamp(2.5rem,5vw,4.25rem)] font-bold leading-[1.02] tracking-[-0.03em]">{qbank.title}</h1>
              <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-ink-950/80">{qbank.description}</p>
            </Reveal>
            <p className="mt-10 text-[16px] tabular-nums text-ink-950/85">
              {stats.map((s) => `${s.value} ${s.label.toLowerCase()}`).join(', ')}.
            </p>
          </div>

          <div className="lg:col-span-5">
            <Reveal y={24} duration={0.9} delay={0.1}>
              <div className="card-face p-8 text-ink-950 shadow-[0_2px_0_rgba(0,0,0,0.12),0_30px_50px_-20px_rgba(23,32,42,0.55)] lg:sticky lg:top-24">
                <p className="font-stamp text-[14px] text-ink-950/75">Included with your account</p>
                <div className="mt-6">{cta}</div>
                <ul className="mt-8 space-y-3 border-t border-ink-950/10 pt-6 text-[14px] text-slate-600">
                  <li>Complete rationale for every answer choice</li>
                  <li>Tutor and timed modes, with notes, highlights and flashcards</li>
                  <li>{mnemonics.length > 0 ? `${mnemonics.length} video mnemonics with written companions` : 'Performance analytics by topic'}</li>
                  <li>Updates and errata included</li>
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 md:px-10">
        {/* Syllabus */}
        {subtopics.length > 0 && (
          <section className="grid gap-12 border-b border-ink-950/10 py-24 md:py-32 lg:grid-cols-12 lg:gap-20">
            <Reveal y={24} duration={0.9} className="lg:col-span-4">
              <h2 className="font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] md:text-5xl">What the bank covers</h2>
              <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-slate-600">
                {subtopics.length} topics{showCounts ? ', with the number of questions on each' : ''}.
              </p>
            </Reveal>
            <Reveal y={24} duration={0.9} delay={0.08} className="lg:col-span-8">
              <ul className="grid gap-x-12 sm:grid-cols-2">{topicItems(subtopics.slice(0, TOPIC_PREVIEW), showCounts)}</ul>
              {subtopics.length > TOPIC_PREVIEW && (
                <details className="group mt-2">
                  <summary className="cursor-pointer list-none py-4 text-sm font-medium text-ink-950 underline decoration-ink-950/30 underline-offset-4 hover:decoration-ink-950 group-open:hidden [&::-webkit-details-marker]:hidden">
                    Show all {subtopics.length} topics
                  </summary>
                  <ul className="grid gap-x-12 sm:grid-cols-2">{topicItems(subtopics.slice(TOPIC_PREVIEW), showCounts)}</ul>
                </details>
              )}
            </Reveal>
          </section>
        )}

        {/* Mnemonics */}
        {mnemonics.length > 0 && (
          <section className="py-24 md:py-32">
            <Reveal y={24} duration={0.9} className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <h2 className="font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] md:text-5xl">A story for each concept</h2>
              </div>
              <Link href="/mnemonics" className="text-sm font-medium underline decoration-ink-950/30 underline-offset-4 hover:decoration-ink-950">
                Open the full library
              </Link>
            </Reveal>
            <Reveal y={24} duration={0.9} delay={0.08}>
              <ul className="mt-14 grid gap-x-12 sm:grid-cols-2">
                {mnemonics.map((m) => (
                  <li key={m.id}>
                    <Link
                      href={`/mnemonics/${m.id}`}
                      className="group flex items-center gap-4 border-b border-ink-950/10 py-4 transition-colors hover:border-ink-950/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink-950"
                    >
                      <span className="font-stamp w-16 shrink-0 text-[14px] tabular-nums text-slate-600">Q{m.number}</span>
                      <span className="flex-1 font-display text-xl">{m.title}</span>
                      {m.owned ? (
                        <Play className="h-3.5 w-3.5 fill-current text-ink-950 opacity-0 transition-opacity group-hover:opacity-100" aria-label="Watch" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-slate-300" aria-label="Locked" />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </section>
        )}
      </div>

      <SiteFooter />
    </div>
  );
}
