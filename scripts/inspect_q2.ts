import 'dotenv/config';
import { prisma } from '../src/lib/db';

async function check() {
  const q = await prisma.question.findUnique({
    where: { qid: 'HIST-002' },
  });
  console.log('HIST-002:');
  console.log('videoUrl:', q?.videoUrl);
  console.log('videoMnemonicTitle:', q?.videoMnemonicTitle);
  console.log('videoMnemonicExplanation:', q?.videoMnemonicExplanation ? q.videoMnemonicExplanation.slice(0, 200) : null);
}

check().catch(console.error).finally(() => prisma.$disconnect());
