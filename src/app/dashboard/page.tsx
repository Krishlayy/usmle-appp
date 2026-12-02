import type { Metadata } from 'next';
import Link from 'next/link';
import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getCachedOrFetch } from '@/lib/redis';
import { CheckoutButton } from '@/components/CheckoutButton';
import { DashboardQBanksGrid } from '@/components/DashboardQBanksGrid';
import { DashboardHeroSection } from '@/components/dashboard/DashboardHeroSection';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { Eyebrow, LinkButton } from '@/components/marketing/LinkButton';
import { Reveal } from '@/components/ui/Reveal';

export const metadata: Metadata = { title: 'Dashboard | MicroQBank' };

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    redirect('/login');
  }
  const userId = session.user.id;

  const allActiveQbanks = await getCachedOrFetch(
    'qbanks:active',
    () => prisma.qBank.findMany({ where: { isActive: true }, orderBy: { title: 'asc' } }),
    3600,
  );

  const isStaff = ['ADMIN', 'SUPERADMIN'].includes(session.user.role);

  const userProfile = await prisma.user.findUnique({
    where: { id: userId },
    select: { onboardingCompleted: true, preferredName: true, role: true },
  });

  if (!isStaff && userProfile && !userProfile.onboardingCompleted) {
    redirect('/onboarding');
  }

  const purchases = await prisma.purchase.findMany({
    where: { userId, status: 'active' },
    include: { qbank: true },
  });

  // Staff can open every bank for quality checks; students only banks with an active purchase.
  const purchasedQbankIds = isStaff ? allActiveQbanks.map((q) => q.id) : purchases.map((p) => p.qbankId);
  const displayPurchases = isStaff
    ? allActiveQbanks.map((qbank) => ({ qbankId: qbank.id, qbank }))
    : purchases.map((p) => ({ qbankId: p.qbankId, qbank: p.qbank }));
  const availableQbanks = allActiveQbanks.filter((qb) => !purchasedQbankIds.includes(qb.id));

  const [userProgress, resume, mnemonicRows, topicRows] = await Promise.all([
    prisma.userProgress.findMany({
      where: { userId, qbankId: { in: purchasedQbankIds }, selectedAnswer: { not: null } },
      select: { qbankId: true, questionId: true, isCorrect: true },
    }),
    purchasedQbankIds.length
      ? prisma.testSession.findFirst({
          where: { userId, status: 'in_progress', qbankId: { in: purchasedQbankIds } },
          orderBy: { startedAt: 'desc' },
          select: { id: true, mode: true, qbankId: true },
        })
      : null,
    prisma.question.groupBy({
      by: ['qbankId'],
      where: { qbankId: { in: purchasedQbankIds }, status: 'PUBLISHED', videoUrl: { not: null } },
      _count: { _all: true },
    }),
    prisma.question.findMany({
      where: { qbankId: { in: purchasedQbankIds }, status: 'PUBLISHED', subtopic: { not: null } },
      select: { qbankId: true, subtopic: true },
      distinct: ['qbankId', 'subtopic'],
    }),
  ]);

  const resumeAnswered = resume
    ? await prisma.userProgress.count({ where: { testSessionId: resume.id, selectedAnswer: { not: null } } })
    : 0;
  const resumeBank = resume ? displayPurchases.find((p) => p.qbankId === resume.qbankId)?.qbank : undefined;

  const analytics: Record<string, { attempted: Set<string>; correct: Set<string> }> = {};
  purchasedQbankIds.forEach((id) => (analytics[id] = { attempted: new Set(), correct: new Set() }));
  userProgress.forEach((p) => {
    analytics[p.qbankId]?.attempted.add(p.questionId);
    if (p.isCorrect) analytics[p.qbankId]?.correct.add(p.questionId);
  });
  const serializedAnalytics: Record<string, { attempted: string[]; correct: string[] }> = {};
  purchasedQbankIds.forEach((id) => {
    serializedAnalytics[id] = { attempted: [...analytics[id].attempted], correct: [...analytics[id].correct] };
  });

  const meta: Record<string, { mnemonicCount: number; topics: string[] }> = {};
  purchasedQbankIds.forEach((id) => (meta[id] = { mnemonicCount: 0, topics: [] }));
  mnemonicRows.forEach((r) => (meta[r.qbankId].mnemonicCount = r._count._all));
  topicRows.forEach((r) => r.subtopic && meta[r.qbankId].topics.length < 5 && meta[r.qbankId].topics.push(r.subtopic));
  const unlockedMnemonics = Object.values(meta).reduce((n, m) => n + m.mnemonicCount, 0);

  const displayName = userProfile?.preferredName || session.user.name || session.user.email?.split('@')[0] || 'there';
  const totalAnswered = purchasedQbankIds.reduce((n, id) => n + analytics[id].attempted.size, 0);
  const totalCorrect = purchasedQbankIds.reduce((n, id) => n + analytics[id].correct.size, 0);
  const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : null;

  const stats = [
    { label: 'Questions answered', value: totalAnswered.toLocaleString() },
    { label: 'Accuracy', value: overallAccuracy === null ? '–' : `${overallAccuracy}%` },
    { label: 'Banks unlocked', value: `${displayPurchases.length} of ${allActiveQbanks.length}` },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-bone text-ink-950">
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 pb-28 pt-12 md:px-10 md:pt-16">
        <DashboardHeroSection displayName={displayName} />

        {resume && resumeBank && (
          <Reveal y={20} duration={0.8} className="mt-12">
            <div className="flex flex-col gap-8 rounded-3xl bg-ink-950 p-8 text-white md:flex-row md:items-center md:justify-between md:p-10">
              <div>
                <Eyebrow tone="dark">Continue where you left off</Eyebrow>
                <p className="mt-5 font-display text-3xl leading-tight md:text-4xl">{resumeBank.title}</p>
                <p className="mt-2 text-sm text-white/55">
                  <span className="capitalize">{resume.mode}</span> mode · {resumeAnswered} answered
                </p>
              </div>
              <LinkButton href={`/dashboard/${resumeBank.slug}/test/${resume.id}`} tone="primary-dark" arrow>
                Resume block
              </LinkButton>
            </div>
          </Reveal>
        )}

        <Reveal y={20} duration={0.8} delay={0.05} className="mt-12">
          <dl className="grid grid-cols-1 border-y border-ink-950/10 sm:grid-cols-3 sm:divide-x sm:divide-ink-950/10">
            {stats.map((s) => (
              <div key={s.label} className="py-7 sm:px-8 sm:first:pl-0">
                <dd className="font-display text-5xl tabular-nums leading-none">{s.value}</dd>
                <dt className="mt-3 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">{s.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>

        <section className="mt-24">
          <Reveal y={20} duration={0.8}>
            <h2 className="font-display text-4xl font-normal leading-[1.05] tracking-[-0.015em] md:text-5xl">Your question banks</h2>
          </Reveal>
          <div className="mt-10">
            {displayPurchases.length === 0 ? (
              <p className="max-w-md text-[17px] leading-relaxed text-slate-600">
                You have not unlocked a question bank yet. Choose one below to begin.
              </p>
            ) : (
              <DashboardQBanksGrid purchases={displayPurchases} analyticsMap={serializedAnalytics} meta={meta} />
            )}
          </div>
        </section>

        {unlockedMnemonics > 0 && (
          <Reveal y={20} duration={0.8} className="mt-16">
            <Link
              href="/mnemonics"
              className="group flex items-center justify-between gap-6 rounded-3xl border border-ink-950/10 bg-white p-8 transition-[border-color,box-shadow] duration-500 hover:border-ink-950/25 hover:shadow-[0_28px_48px_-30px_rgba(5,8,12,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-950"
            >
              <div>
                <p className="font-display text-3xl">Mnemonic library</p>
                <p className="mt-2 text-[15px] text-slate-600">
                  Rewatch any of your {unlockedMnemonics} video mnemonics and read the written companions, outside a block.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-slate-400 transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-ink-950" aria-hidden />
            </Link>
          </Reveal>
        )}

        {availableQbanks.length > 0 && (
          <section className="mt-24">
            <Reveal y={20} duration={0.8}>
              <h2 className="font-display text-4xl font-normal leading-[1.05] tracking-[-0.015em] md:text-5xl">Available to unlock</h2>
            </Reveal>
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {availableQbanks.map((qbank, i) => (
                <Reveal key={qbank.id} y={20} duration={0.7} delay={Math.min(i, 5) * 0.05}>
                  <article className="flex h-full flex-col justify-between gap-8 rounded-3xl border border-ink-950/10 bg-white p-8">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-teal-700">{qbank.specialtyTag}</span>
                      <h3 className="mt-5 font-display text-[1.75rem] leading-tight">{qbank.title}</h3>
                      <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-slate-600">{qbank.description}</p>
                    </div>
                    <div>
                      <div className="flex items-baseline justify-between border-t border-ink-950/10 pt-5">
                        <span className="font-display text-3xl tabular-nums">${(qbank.price / 100).toFixed(2)}</span>
                        <Link href={`/qbanks/${qbank.slug}`} className="text-sm font-medium text-ink-950 underline decoration-ink-950/30 underline-offset-4 hover:decoration-ink-950">
                          View bank
                        </Link>
                      </div>
                      <div className="mt-5">
                        <CheckoutButton qbankId={qbank.id} />
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
