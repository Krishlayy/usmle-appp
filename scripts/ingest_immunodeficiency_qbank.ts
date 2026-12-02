import fs from 'fs';
import path from 'path';
import 'dotenv/config';
import mammoth from 'mammoth';
import { prisma } from '../src/lib/db';
import { parseQbankDocx } from '../src/lib/qbankDocxParser';

/**
 * Ingests C:\Projects\MQb-Q\Immunodeficiency into the `immunodeficiency-disorders` Q-Bank.
 * Videos are staged first with `python scripts/stage_immunodeficiency_videos.py`
 * (public/videos/mnemonics/immunodeficiency/<slug>.mp4, resolved at runtime by src/lib/videoUrl.ts).
 */
const ROOT = 'C:\\Projects\\MQb-Q\\Immunodeficiency';
const SLUG = 'immunodeficiency-disorders';
const CODE = 'IMMUNO';
const TITLE = 'Immunodeficiency Disorders Q-Bank';
const DESCRIPTION =
  'High-yield USMLE Step 1 & Step 2 CK immunodeficiency: B-cell, T-cell and combined defects, phagocyte and complement disorders, HIV, transplant immunology and immunosuppressants, taught through 13 video mnemonics with full written companions.';

// Question number -> video slug. Keep in sync with scripts/stage_immunodeficiency_videos.py.
const VIDEO_SLUGS: Record<number, string> = {
  5: 'empty-nicu', 7: 'thymus-school', 9: 'eczema-clinic', 12: 'bubble-ward',
  17: 'locked-doors', 20: 'unregulated-wing', 23: 'fire-hall', 28: 'empty-roster',
  33: 'utilities-room', 36: 'sabotaged-watch', 41: 'transplant-wing',
  46: 'pharmacy-floor-1', 50: 'pharmacy-floor-2',
};

const SKIP_HEADINGS = new Set(['what this page is for']);

/** Mammoth HTML of a text-companion docx, minus the boilerplate "What this page is for" section. */
async function companionHtml(qNum: number): Promise<{ title: string; html: string }> {
  const dir = path.join(ROOT, 'video mnemonics', `Question ${qNum}`);
  const file = fs.readdirSync(dir).find((f) => f.toLowerCase().endsWith('.docx') && !f.startsWith('~$'));
  if (!file) throw new Error(`No companion docx in ${dir}`);
  const { value } = await mammoth.convertToHtml({ path: path.join(dir, file) });

  // Split into top-level blocks, drop skipped sections, lift the first paragraph out as the title.
  const blocks = value.match(/<(?:h[1-6]|p|ul|ol|table)[\s\S]*?<\/(?:h[1-6]|p|ul|ol|table)>/g) ?? [];
  const kept: string[] = [];
  let skipping = false;
  let title = '';
  for (const b of blocks) {
    const text = b.replace(/<[^>]+>/g, '').trim();
    if (!title && /^<p>/.test(b) && /^(?:Mnemonic|Video)\s*\d+/i.test(text)) {
      title = text.replace(/^(?:Mnemonic|Video)\s*\d+\s*[—–-]\s*/i, '').replace(/[“”"]/g, '').trim();
      continue;
    }
    if (/^<h[1-6]/.test(b)) skipping = SKIP_HEADINGS.has(text.toLowerCase());
    if (!skipping && !/^Text companion for the video-mnemonic$/i.test(text)) kept.push(b);
  }
  return { title: title || `Video Mnemonic ${qNum}`, html: `<div class="mnemonic-doc">${kept.join('')}</div>` };
}

async function main() {
  const docx = fs.readdirSync(ROOT).find((f) => f.toLowerCase().endsWith('.docx') && !f.startsWith('~$'));
  if (!docx) throw new Error(`No question-bank docx in ${ROOT}`);

  const videoMapping: Record<number, { title: string; url: string; mnemonicTitle: string; mnemonicExplanation: string }> = {};
  for (const [q, slug] of Object.entries(VIDEO_SLUGS)) {
    const { title, html } = await companionHtml(Number(q));
    videoMapping[Number(q)] = {
      title,
      url: `/videos/mnemonics/immunodeficiency/${slug}.mp4`,
      mnemonicTitle: title,
      mnemonicExplanation: html,
    };
  }
  console.log(`Prepared ${Object.keys(videoMapping).length} video mnemonics.`);

  // Fresh image dir: the parser writes timestamped files, so stale ones would only accumulate.
  const imgDir = path.join(process.cwd(), 'public', 'uploads', 'qbank', SLUG);
  fs.rmSync(imgDir, { recursive: true, force: true });

  const questions = await parseQbankDocx(fs.readFileSync(path.join(ROOT, docx)), {
    qbankSlug: SLUG,
    qbankCode: CODE,
    videoMapping,
  });
  console.log(`Parsed ${questions.length} questions from ${docx}.`);
  if (questions.length === 0) throw new Error('Parsed 0 questions; aborting before touching the database.');

  const meta = {
    title: TITLE,
    totalQuestions: questions.length,
    specialtyTag: 'Immunology / Genetics',
    description: DESCRIPTION,
    isActive: true,
  };
  const existing = await prisma.qBank.findUnique({ where: { slug: SLUG } });
  const qbank = existing
    ? await prisma.qBank.update({ where: { id: existing.id }, data: { ...meta, lastEditedAt: new Date() } })
    : await prisma.qBank.create({
        data: {
          ...meta,
          slug: SLUG,
          qbankCode: CODE,
          price: 4900,
          currency: 'USD',
          difficulty: 'Intermediate',
          highYieldScore: 9.5,
          boardCoverage: 'USMLE Step 1 & Step 2 CK',
        },
      });

  await prisma.$transaction(async (tx) => {
    const oldIds = (await tx.question.findMany({ where: { qbankId: qbank.id }, select: { id: true } })).map((q) => q.id);
    if (oldIds.length) {
      const where = { questionId: { in: oldIds } };
      await tx.userProgress.deleteMany({ where });
      await tx.questionMedia.deleteMany({ where });
      await tx.questionImage.deleteMany({ where });
      await tx.questionIssue.deleteMany({ where });
      await tx.flashcard.deleteMany({ where });
      await tx.highlight.deleteMany({ where });
      await tx.question.deleteMany({ where: { qbankId: qbank.id } });
      console.log(`Cleared ${oldIds.length} old questions.`);
    }
    for (const q of questions) {
      const v = videoMapping[q.num];
      const created = await tx.question.create({
        data: {
          qbankId: qbank.id,
          qid: q.qid,
          questionText: q.questionText,
          explanation: q.explanation,
          correctAnswer: q.correctAnswer,
          acceptableAnswers: [],
          videoUrl: v?.url ?? null,
          videoMnemonicTitle: v?.mnemonicTitle ?? null,
          videoMnemonicExplanation: v?.mnemonicExplanation ?? null,
          options: q.options,
          status: 'PUBLISHED',
          difficulty: 'medium',
          subtopic: q.title || 'Immunodeficiency',
          tags: ['Immunodeficiency', 'Immunology', 'USMLE Step 1'],
        },
      });
      if (q.vignetteImages.length) {
        await tx.questionMedia.createMany({
          data: q.vignetteImages.map((url, i) => ({ questionId: created.id, url, type: 'IMAGE', caption: `Clinical Exhibit ${i + 1}`, order: i + 1 })),
        });
      }
      if (q.explanationImages.length) {
        await tx.questionImage.createMany({
          data: q.explanationImages.map((url, i) => ({ questionId: created.id, url, caption: `Figure ${q.num}.${i + 1}`, order: i + 1 })),
        });
      }
    }
  }, { timeout: 120_000 });
  console.log(`Ingested ${questions.length} questions (${Object.keys(videoMapping).length} with video).`);

  // Unlock for demo/admin accounts (same as the autoimmune ingest).
  const users = await prisma.user.findMany({
    where: { email: { in: ['student@mqb.demo', 'superadmin@mqb.demo', 'hellokrishlay7@gmail.com'] } },
    select: { id: true, email: true },
  });
  for (const u of users) {
    await prisma.purchase.upsert({
      where: { userId_qbankId: { userId: u.id, qbankId: qbank.id } },
      create: { userId: u.id, qbankId: qbank.id, amountPaidCents: 4900, status: 'active' },
      update: { status: 'active' },
    });
    console.log(`Unlocked for ${u.email}`);
  }
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error('Fatal ingestion error:', err);
  await prisma.$disconnect();
  process.exit(1);
});
