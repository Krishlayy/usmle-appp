import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canOpenAllBanks } from '@/lib/access';

export const dynamic = 'force-dynamic';

/** Cumulative performance for the signed-in user, per question bank they own. */
export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const [grouped, owned] = await Promise.all([
    prisma.userProgress.groupBy({
      by: ['qbankId', 'isCorrect'],
      where: { userId, selectedAnswer: { not: null } },
      _count: { _all: true },
    }),
    canOpenAllBanks(session.user.role)
      ? prisma.qBank.findMany({
          where: { isActive: true },
          select: { id: true, title: true, slug: true, totalQuestions: true },
          orderBy: { title: 'asc' },
        })
      : prisma.purchase
          .findMany({
            where: { userId, status: 'active' },
            select: { qbank: { select: { id: true, title: true, slug: true, totalQuestions: true } } },
          })
          .then((rows) => rows.map((r) => r.qbank)),
  ]);

  const banks = owned.map((qbank) => {
    const rows = grouped.filter((g) => g.qbankId === qbank.id);
    const answered = rows.reduce((n, r) => n + r._count._all, 0);
    const correct = rows.filter((r) => r.isCorrect).reduce((n, r) => n + r._count._all, 0);
    return {
      id: qbank.id,
      title: qbank.title,
      slug: qbank.slug,
      total: qbank.totalQuestions,
      answered,
      accuracy: answered ? Math.round((correct / answered) * 100) : null,
    };
  });

  const answered = grouped.reduce((n, r) => n + r._count._all, 0);
  const correct = grouped.filter((r) => r.isCorrect).reduce((n, r) => n + r._count._all, 0);
  // Each answer counts for at most 10 minutes so an abandoned tab cannot inflate study time and pace.
  const timings = await prisma.userProgress.findMany({
    where: { userId, selectedAnswer: { not: null }, timeTakenSec: { not: null } },
    select: { timeTakenSec: true },
  });
  const timeSec = timings.reduce((n, r) => n + Math.min(r.timeTakenSec ?? 0, 600), 0);

  return NextResponse.json({
    answered,
    accuracy: answered ? Math.round((correct / answered) * 100) : null,
    timeSec,
    banks,
  });
}
