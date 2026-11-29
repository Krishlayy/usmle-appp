import fs from 'fs';
import path from 'path';
import 'dotenv/config';
import { prisma } from '../src/lib/db';

async function prune() {
  const qb = await prisma.qBank.findUnique({
    where: { slug: 'autoimmune-diseases' },
    include: {
      questions: {
        include: {
          media: true,
          explanationImages: true,
        }
      }
    }
  });

  if (!qb) {
    console.log('QBank not found');
    return;
  }

  const activeFiles = new Set<string>();
  for (const q of qb.questions) {
    for (const m of q.media) {
      activeFiles.add(path.basename(m.url));
    }
    for (const img of q.explanationImages) {
      activeFiles.add(path.basename(img.url));
    }
    // Also check questionText and explanation HTML for inline images
    const textMatches = (q.questionText + (q.explanation || '')).match(/\/uploads\/qbank\/autoimmune-diseases\/([a-zA-Z0-9_\.]+)/g) || [];
    for (const m of textMatches) {
      activeFiles.add(path.basename(m));
    }
  }

  console.log(`Active files referenced in DB: ${activeFiles.size}`);

  const dir = path.join(process.cwd(), 'public', 'uploads', 'qbank', 'autoimmune-diseases');
  const diskFiles = fs.readdirSync(dir);
  let removed = 0;
  for (const f of diskFiles) {
    if (!activeFiles.has(f)) {
      fs.unlinkSync(path.join(dir, f));
      removed++;
    }
  }
  console.log(`Removed ${removed} orphan files. Remaining on disk: ${diskFiles.length - removed}`);
}

prune().catch(console.error).finally(() => prisma.$disconnect());
