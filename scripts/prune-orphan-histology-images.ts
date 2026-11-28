import fs from 'fs';
import path from 'path';
import 'dotenv/config';
import { prisma } from '../src/lib/db';

async function main() {
  console.log('Identifying active referenced images in Approach to Histology...');
  const qbank = await prisma.qBank.findUnique({
    where: { slug: 'approach-to-histology' },
    include: {
      questions: {
        include: {
          media: true,
          explanationImages: true,
        },
      },
    },
  });

  if (!qbank) throw new Error('QBank not found');

  const referencedFilenames = new Set<string>();

  for (const q of qbank.questions) {
    // 1. questionText
    const matches = q.questionText.matchAll(/src="([^"]+)"/g);
    for (const m of matches) {
      referencedFilenames.add(path.basename(m[1]));
    }
    // 2. media
    for (const m of q.media) {
      referencedFilenames.add(path.basename(m.url));
    }
    // 3. explanationImages
    for (const img of q.explanationImages) {
      referencedFilenames.add(path.basename(img.url));
    }
    // 4. explanation
    if (q.explanation) {
      const expMatches = q.explanation.matchAll(/src="([^"]+)"/g);
      for (const m of expMatches) {
        referencedFilenames.add(path.basename(m[1]));
      }
    }
  }

  console.log(`Active referenced images: ${referencedFilenames.size}`);

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'qbank', 'approach-to-histology');
  if (!fs.existsSync(uploadDir)) {
    throw new Error(`Directory ${uploadDir} does not exist`);
  }

  const allFiles = fs.readdirSync(uploadDir);
  console.log(`Total files on disk: ${allFiles.length}`);

  let deletedCount = 0;
  let keptCount = 0;

  for (const file of allFiles) {
    if (!referencedFilenames.has(file)) {
      fs.unlinkSync(path.join(uploadDir, file));
      deletedCount++;
    } else {
      keptCount++;
    }
  }

  console.log(`Pruned ${deletedCount} unreferenced files.`);
  console.log(`Kept ${keptCount} active images (${referencedFilenames.size} required).`);
  await prisma.$disconnect();
}

main().catch(console.error);
