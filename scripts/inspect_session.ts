import 'dotenv/config';
import { prisma } from '../src/lib/db';

async function check() {
  const qs = await prisma.question.findMany({
    where: {
      qbank: { slug: 'approach-to-histology' }
    },
    select: { qid: true, options: true, videoUrl: true, videoMnemonicTitle: true }
  });

  for (const q of qs) {
    const str = JSON.stringify(q.options);
    if (str.includes('Purkinje')) {
      console.log('Found Purkinje in question:', q.qid, 'videoUrl:', q.videoUrl, 'mnemonicTitle:', q.videoMnemonicTitle);
    }
  }
}

check().catch(console.error).finally(() => prisma.$disconnect());
