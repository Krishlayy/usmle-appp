import 'dotenv/config';
import { prisma } from '../src/lib/db';

async function check() {
  const session = await prisma.testSession.findUnique({
    where: { id: 'cmx11ci4j000008l79snm3hys' },
    include: {
      progress: {
        include: {
          question: {
            select: {
              id: true,
              qid: true,
              videoUrl: true,
              videoMnemonicTitle: true,
              options: true,
              correctAnswer: true
            }
          }
        },
        orderBy: { id: 'asc' }
      }
    }
  });

  if (!session) {
    console.log('Session not found!');
    return;
  }

  console.log('Session status:', session.status, 'mode:', session.mode);
  for (let i = 0; i < 5; i++) {
    const p = session.progress[i];
    console.log(`Item ${i + 1}: progressId=${p.id}, selectedAnswer=${p.selectedAnswer}, isCorrect=${p.isCorrect}`);
    console.log(`   Question qid=${p.question.qid}, videoUrl=${p.question.videoUrl}`);
  }
}

check().catch(console.error).finally(() => prisma.$disconnect());
