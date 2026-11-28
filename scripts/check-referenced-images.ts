import 'dotenv/config';
import { prisma } from '../src/lib/db';

async function main() {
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

  if (!qbank) {
    console.log('QBank not found');
    return;
  }

  const referencedUrls = new Set<string>();

  for (const q of qbank.questions) {
    // Extract from questionText
    const matches = q.questionText.matchAll(/src="([^"]+)"/g);
    for (const m of matches) {
      referencedUrls.add(m[1]);
    }
    // Extract from media
    for (const m of q.media) {
      referencedUrls.add(m.url);
    }
    // Extract from explanationImages
    for (const img of q.explanationImages) {
      referencedUrls.add(img.url);
    }
    // Extract from explanation text
    if (q.explanation) {
      const expMatches = q.explanation.matchAll(/src="([^"]+)"/g);
      for (const m of expMatches) {
        referencedUrls.add(m[1]);
      }
    }
  }

  console.log(`Total questions: ${qbank.questions.length}`);
  console.log(`Total unique image URLs referenced: ${referencedUrls.size}`);
  const list = Array.from(referencedUrls);
  console.log('Sample URLs:', list.slice(0, 5));
}

main().catch(console.error);
