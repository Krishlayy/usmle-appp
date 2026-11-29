import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Cumulative performance for the signed-in user, per question bank they own. */
export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const [grouped, purchases] = await Promise.all([
    prisma.userProgress.groupBy({
      by: ['qbankId', 'isCorrect'],
      where: { userId, selectedAnswer: { not: null } },
      _count: { _all: true },
      _sum: { timeTakenSec: true },
    }),
    prisma.purchase.findMany({
      where: { userId, status: 'active' },
      select: { qbank: { select: { id: true, title: true, slug: true, totalQuestions: true } } },
    }),
  ]);

  const banks = purchases.map(({ qbank }) => {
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
  const timeSec = grouped.reduce((n, r) => n + (r._sum.timeTakenSec ?? 0), 0);

  return NextResponse.json({
    answered,
    accuracy: answered ? Math.round((correct / answered) * 100) : null,
    timeSec,
    banks,
  });
}
