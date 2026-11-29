import 'dotenv/config';
import { prisma } from '../src/lib/db';

async function verify() {
  const qb = await prisma.qBank.findUnique({
    where: { slug: 'autoimmune-diseases' },
    include: {
      questions: {
        orderBy: { qid: 'asc' },
        select: {
          qid: true,
          videoUrl: true,
          videoMnemonicTitle: true,
          media: true,
        }
      }
    }
  });

  if (!qb) {
    console.log('QBank not found');
    return;
  }

  console.log(`Total questions: ${qb.questions.length}`);
  const withVideos = qb.questions.filter(q => q.videoUrl);
  console.log(`Questions with videos: ${withVideos.length}`);
  for (const q of withVideos) {
    console.log(`- ${q.qid}: ${q.videoMnemonicTitle} -> ${q.videoUrl}`);
  }

  const withoutVideos = qb.questions.filter(q => !q.videoUrl);
  console.log(`Questions without videos: ${withoutVideos.length}`);
}

verify().catch(console.error).finally(() => prisma.$disconnect());
