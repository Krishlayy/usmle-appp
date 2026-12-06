import type { Metadata } from 'next';
import Link from 'next/link';
import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import { ArrowRight, Play } from 'lucide-react';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getUserGate } from '@/lib/userGate';
import { canOpenAllBanks } from '@/lib/access';
import { getCachedOrFetch } from '@/lib/redis';
import { memoTtl } from '@/lib/memo';
import { CheckoutButton } from '@/components/CheckoutButton';
import { DashboardQBanksGrid } from '@/components/DashboardQBanksGrid';
import { DashboardHeroSection } from '@/components/dashboard/DashboardHeroSection';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { LinkButton } from '@/components/marketing/LinkButton';
import { DashboardOverview } from '@/components/dashboard/DashboardOverview';
import { Reveal } from '@/components/ui/Reveal';

export const metadata: Metadata = { title: 'Dashboard | MicroQBank' };

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    redirect('/login');
  }
  const userId = session.user.id;

  const unlockAll = canOpenAllBanks(session.user.role);
  const [allActiveQbanks, userProfile, purchases] = await Promise.all([
    memoTtl('qbanks:active', 5 * 60_000, () => getCachedOrFetch('qbanks:active', () => prisma.qBank.findMany({ where: { isActive: true }, orderBy: { title: 'asc' } }), 3600)),
    getUserGate(userId),
    unlockAll ? Promise.resolve([]) : prisma.purchase.findMany({ where: { userId, status: 'active' }, include: { qbank: true } }),
  ]);

  const isStaff = ['ADMIN', 'SUPERADMIN'].includes(session.user.role);

  if (!isStaff && userProfile && !userProfile.onboardingCompleted) {
    redirect('/onboarding');
  }

  // Every bank is open to everyone while ALL_BANKS_UNLOCKED is on; otherwise staff plus purchasers.
  const purchasedQbankIds = unlockAll ? allActiveQbanks.map((q) => q.id) : purchases.map((p) => p.qbankId);
  const displayPurchases = unlockAll
    ? allActiveQbanks.map((qbank) => ({ qbankId: qbank.id, qbank }))
    : purchases.map((p) => ({ qbankId: p.qbankId, qbank: p.qbank }));
  const availableQbanks = allActiveQbanks.filter((qb) => !purchasedQbankIds.includes(qb.id));

  const [userProgress, resume, mnemonicRows, topicRows] = await Promise.all([
    prisma.userProgress.findMany({
      where: { userId, qbankId: { in: purchasedQbankIds }, selectedAnswer: { not: null } },
      select: { qbankId: true, questionId: true, isCorrect: true, timeTakenSec: true, attemptedAt: true, testSessionId: true },
    }),
    purchasedQbankIds.length
      ? prisma.testSession.findFirst({
          where: { userId, status: 'in_progress', qbankId: { in: purchasedQbankIds } },
          orderBy: { startedAt: 'desc' },
          select: { id: true, mode: true, qbankId: true },
        })
      : null,
    memoTtl(`mnemonic-counts:${purchasedQbankIds.join(',')}`, 5 * 60_000, () =>
      prisma.question.groupBy({
        by: ['qbankId'],
        where: { qbankId: { in: purchasedQbankIds }, status: 'PUBLISHED', videoUrl: { not: null } },
        _count: { _all: true },
      }),
    ),
    memoTtl(`topics:${purchasedQbankIds.join(',')}`, 5 * 60_000, () =>
      prisma.question.findMany({
        where: { qbankId: { in: purchasedQbankIds }, status: 'PUBLISHED', subtopic: { not: null } },
        select: { qbankId: true, subtopic: true },
        distinct: ['qbankId', 'subtopic'],
      }),
    ),
  ]);

  // Answers already loaded above: no extra count query for the resume card.
  const resumeAnswered = resume ? userProgress.filter((p) => p.testSessionId === resume.id).length : 0;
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

  // Project-wide results: totals, pace, and answers per day for the last 14 days.
  // A single answer is capped at 10 minutes so an abandoned tab cannot inflate study time and pace.
  const studySec = userProgress.reduce((n, p) => n + Math.min(p.timeTakenSec ?? 0, 600), 0);
  const answeredEvents = userProgress.length;
  const avgPaceSec = answeredEvents > 0 ? Math.round(studySec / answeredEvents) : null;
  const dayKey = (d: Date) => d.toISOString().slice(0, 10);
  const activity: { day: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    activity.push({ day: dayKey(d), count: 0 });
  }
  userProgress.forEach((p) => {
    const slot = activity.find((a) => a.day === dayKey(p.attemptedAt));
    if (slot) slot.count += 1;
  });
  const bankRows = displayPurchases.map(({ qbank }) => {
    const a = analytics[qbank.id];
    const attempted = a.attempted.size;
    return {
      id: qbank.id,
      title: qbank.title,
      total: qbank.totalQuestions,
      attempted,
      accuracy: attempted > 0 ? Math.round((a.correct.size / attempted) * 100) : null,
    };
  });

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-ink-950">
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 pb-24 pt-10 md:px-10 md:pt-14">
        <DashboardHeroSection displayName={displayName} answered={totalAnswered} accuracy={overallAccuracy} />

        {resume && resumeBank && (
          <Reveal y={12} duration={0.5} className="mt-8">
            <div className="panel-midnight flex flex-col gap-5 rounded-2xl p-6 text-white md:flex-row md:items-center md:justify-between md:p-7">
              <div>
                <p className="text-xs font-semibold tracking-normal text-gold-300">Continue where you left off</p>
                <p className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em]">{resumeBank.title}</p>
                <p className="mt-1 text-sm text-white/65">
                  <span className="capitalize">{resume.mode}</span> mode &middot; {resumeAnswered} answered
                </p>
              </div>
              <LinkButton href={`/dashboard/${resumeBank.slug}/test/${resume.id}`} tone="primary-dark" arrow>
                Resume block
              </LinkButton>
            </div>
          </Reveal>
        )}

        <DashboardOverview
          answered={totalAnswered}
          accuracy={overallAccuracy}
          studySec={studySec}
          avgPaceSec={avgPaceSec}
          banksUnlocked={displayPurchases.length}
          banksTotal={allActiveQbanks.length}
          activity={activity}
          banks={bankRows}
        />

        <section className="mt-14" aria-labelledby="your-banks">
          <Reveal y={12} duration={0.5}>
            <div className="flex items-end justify-between gap-4">
              <h2 id="your-banks" className="font-display text-2xl font-semibold tracking-[-0.02em] text-teal-900 md:text-3xl">
                Your question banks
              </h2>
              <Link href="/dashboard/create-test" className="text-sm font-semibold text-teal-700 hover:text-teal-900">
                Create custom block
              </Link>
            </div>
          </Reveal>
          <div className="mt-6">
            {displayPurchases.length === 0 ? (
              <p className="max-w-md text-[16px] leading-relaxed text-slate-600">
                You have not unlocked a question bank yet. Choose one below to begin.
              </p>
            ) : (
              <DashboardQBanksGrid purchases={displayPurchases} analyticsMap={serializedAnalytics} meta={meta} />
            )}
          </div>
        </section>

        {unlockedMnemonics > 0 && (
          <Reveal y={12} duration={0.5} className="mt-10">
            <Link
              href="/mnemonics"
              className="panel-midnight group flex items-center justify-between gap-6 rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-1 md:p-8"
            >
              <div className="flex items-center gap-5">
                <span className="halo-gold grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold-400 text-teal-950">
                  <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden />
                </span>
                <div>
                  <p className="font-display text-xl font-semibold tracking-[-0.02em] text-white">{unlockedMnemonics} video stories</p>
                  <p className="mt-1 max-w-xl text-[15px] text-white/70">
                    Short, memorable stories for the hardest concepts. Rewatch any of them and read the written companion, outside a block.
                  </p>
                </div>
              </div>
              <ArrowRight className="icon-slide h-5 w-5 shrink-0 text-gold-300" aria-hidden />
            </Link>
          </Reveal>
        )}

        {availableQbanks.length > 0 && (
          <section className="mt-14">
            <Reveal y={12} duration={0.5}>
              <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-teal-900 md:text-3xl">Available to unlock</h2>
            </Reveal>
            <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {availableQbanks.map((qbank, i) => (
                <Reveal key={qbank.id} y={12} duration={0.5} delay={Math.min(i, 5) * 0.05}>
                  <article className="flex h-full flex-col justify-between gap-8 rounded-2xl border border-slate-200 bg-white p-6">
                    <div>
                      <span className="text-xs font-semibold tracking-normal text-teal-700">{qbank.specialtyTag}</span>
                      <h3 className="mt-3 font-display text-xl font-semibold tracking-[-0.02em] text-teal-900">{qbank.title}</h3>
                      <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-slate-600">{qbank.description}</p>
                    </div>
                    <div>
                      <div className="flex items-baseline justify-between border-t border-slate-200 pt-5">
                        <span className="text-2xl font-semibold tabular-nums text-teal-900">${(qbank.price / 100).toFixed(2)}</span>
                        <Link href={`/qbanks/${qbank.slug}`} className="text-sm font-semibold text-teal-700 hover:text-teal-900">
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