import 'dotenv/config';
import { prisma } from '../src/lib/db';

async function main() {
  const qb = await prisma.qBank.findUnique({
    where: { slug: 'approach-to-histology' },
    include: {
      questions: {
        orderBy: { qid: 'asc' },
        include: {
          media: true,
        }
      }
    }
  });

  if (!qb) {
    console.log('QBank approach-to-histology not found');
    return;
  }

  console.log(`Total questions: ${qb.questions.length}`);
  for (const q of qb.questions) {
    if (q.videoUrl || q.videoMnemonicTitle) {
      console.log(`[VIDEO] ${q.qid} (id: ${q.id}) -> title: ${q.videoMnemonicTitle}, url: ${q.videoUrl}`);
    }
    if (q.media.length > 0) {
      console.log(`[MEDIA] ${q.qid} -> count: ${q.media.length}, urls: ${q.media.map(m => m.url).join(', ')}`);
    }
  }

  // Print HIST-001 details
  const q1 = qb.questions.find(q => q.qid === 'HIST-001');
  if (q1) {
    console.log('\n--- HIST-001 ---');
    console.log('questionText:');
    console.log(q1.questionText);
    console.log('Media:', JSON.stringify(q1.media, null, 2));
  }

  // Print HIST-002 details
  const q2 = qb.questions.find(q => q.qid === 'HIST-002');
  if (q2) {
    console.log('\n--- HIST-002 ---');
    console.log('VideoUrl:', q2.videoUrl);
    console.log('VideoMnemonicTitle:', q2.videoMnemonicTitle);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
