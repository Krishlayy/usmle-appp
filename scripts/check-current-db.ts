process.env.DATABASE_URL = 'postgresql://neondb_owner:npg_dqHa0iF8nDVP@ep-cool-wildflower-atokg8fn-pooler.c-9.us-east-1.aws.neon.tech/neondb?sslmode=verify-full&channel_binding=require';

async function main() {
  const { prisma } = await import('../src/lib/db');
  const banks = await prisma.qBank.findMany({
    include: { _count: { select: { questions: true, purchases: true } } },
    orderBy: { createdAt: 'asc' },
  });
  console.log('ep-cool-wildflower QBanks:', JSON.stringify(banks, null, 2));
  const counts = {
    users: await prisma.user.count(),
    questions: await prisma.question.count(),
    sessions: await prisma.testSession.count(),
    progress: await prisma.userProgress.count(),
    purchases: await prisma.purchase.count(),
    flashcards: await prisma.flashcard.count(),
    highlights: await prisma.highlight.count(),
    issues: await prisma.questionIssue.count(),
    withVideo: await prisma.question.count({ where: { videoUrl: { not: null } } }),
    withMnemonicExpl: await prisma.question.count({ where: { videoMnemonicExplanation: { not: null } } }),
  };
  console.log('Counts:', counts);

  const sampleVideoQs = await prisma.question.findMany({
    where: { videoUrl: { not: null } },
    select: { qid: true, videoUrl: true, videoMnemonicTitle: true, videoMnemonicExplanation: true, qbank: { select: { slug: true } } },
    take: 10,
  });
  console.log('Sample video questions:', JSON.stringify(sampleVideoQs.map(q => ({
    ...q,
    explLen: q.videoMnemonicExplanation?.length || 0,
    videoMnemonicExplanation: undefined,
  })), null, 2));
  await prisma.$disconnect();
}
main().catch(console.error);
