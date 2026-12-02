import fs from 'fs';
import path from 'path';

process.env.DATABASE_URL =
  'postgresql://neondb_owner:npg_dqHa0iF8nDVP@ep-cool-wildflower-atokg8fn-pooler.c-9.us-east-1.aws.neon.tech/neondb?sslmode=verify-full&channel_binding=require';

async function main() {
  const { prisma } = await import('../src/lib/db');
  const banks = await prisma.qBank.findMany({
    include: {
      questions: {
        include: { media: true, explanationImages: true },
        orderBy: { qid: 'asc' },
      },
      _count: { select: { purchases: true } },
    },
    orderBy: { createdAt: 'asc' },
  });

  const publicDir = path.join(process.cwd(), 'public');
  let missingFiles = 0;

  for (const b of banks) {
    const withVideo = b.questions.filter((q) => q.videoUrl);
    const withExpl = b.questions.filter((q) => q.videoMnemonicExplanation);
    const exhibits = b.questions.reduce((s, q) => s + q.media.length, 0);
    const explImgs = b.questions.reduce((s, q) => s + q.explanationImages.length, 0);

    for (const q of b.questions) {
      for (const m of q.media) {
        if (!fs.existsSync(path.join(publicDir, m.url.replace(/^\//, '')))) {
          missingFiles++;
          console.error('Missing media file:', m.url);
        }
      }
      for (const e of q.explanationImages) {
        if (!fs.existsSync(path.join(publicDir, e.url.replace(/^\//, '')))) {
          missingFiles++;
          console.error('Missing expl image:', e.url);
        }
      }
      if (q.videoUrl && !fs.existsSync(path.join(publicDir, q.videoUrl.replace(/^\//, '')))) {
        missingFiles++;
        console.error('Missing video file:', q.videoUrl);
      }
    }

    console.log(
      `[${b.qbankCode}] ${b.title} (${b.slug}) | Qs=${b.questions.length} | Videos=${withVideo.length} | Companions=${withExpl.length} | Exhibits=${exhibits} | ExplImgs=${explImgs} | Purchases=${b._count.purchases}`
    );
    console.log(
      '   Video Qs:',
      withVideo.map((q) => `${q.qid}: ${q.videoMnemonicTitle}`).join(' | ')
    );
  }

  console.log('Total missing local files:', missingFiles);
  await prisma.$disconnect();
  process.exit(missingFiles > 0 ? 1 : 0);
}

main().catch(console.error);
