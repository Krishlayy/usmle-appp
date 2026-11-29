import 'dotenv/config';
import { prisma } from '../src/lib/db';

async function main() {
  const q = await prisma.question.findFirst({
    where: { qid: 'HIST-001' },
    include: { media: true, explanationImages: true },
  });
  console.log('Question QID:', q?.qid);
  console.log('questionText:', q?.questionText);
  console.log('media:', JSON.stringify(q?.media, null, 2));
  console.log('explanationImages:', JSON.stringify(q?.explanationImages, null, 2));
  await prisma.$disconnect();
}

main().catch(console.error);
