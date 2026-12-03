import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';
import * as cheerio from 'cheerio';
import { parseQbankDocx } from '../src/lib/qbankDocxParser';

// Target database comes ONLY from DATABASE_URL (never hardcode credentials).
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set.');
}
// This script DELETES all qbanks, purchases, sessions, progress and highlights before re-inserting.
if (process.env.ALLOW_DESTRUCTIVE_REINGEST !== '1') {
  throw new Error('Refusing to wipe the database. Set ALLOW_DESTRUCTIVE_REINGEST=1 to confirm, or use scripts/sync_explanations_from_mqbq.ts for a non-destructive update.');
}

const MQBQ_ROOT = 'C:\\Projects\\MQb-Q';

interface BankConfig {
  folder: string;
  subbank: string;
  slug: string;
  code: string;
  title: string;
  specialtyTag: string;
  description: string;
  price: number;
  highYieldScore: number;
  tags: string[];
  videoSlugs: Record<number, string>;
}

const BANKS: BankConfig[] = [
  {
    folder: 'Approach to Histology',
    subbank: 'histology',
    slug: 'approach-to-histology',
    code: 'HIST',
    title: 'Approach to Histology',
    specialtyTag: 'Pathology & Histology',
    description:
      'Master high-yield USMLE Step 1 light & electron microscopy, tissue preparation artifacts, and organ-level microarchitecture with integrated video mnemonics.',
    price: 4900,
    highYieldScore: 9.4,
    tags: ['Histology', 'Pathology', 'Microscopy', 'USMLE Step 1'],
    videoSlugs: {
      1: 'colour-room',
      15: 'read-books',
      20: 'three-muscles',
      26: 'down-gut-tube',
      34: 'endocrine-cabinet',
      37: 'seven-up',
    },
  },
  {
    folder: 'Autoimmune Disorders',
    subbank: 'autoimmune',
    slug: 'autoimmune-diseases',
    code: 'AUTO',
    title: 'Autoimmune Diseases Q-Bank',
    specialtyTag: 'Immunology & Rheumatology',
    description:
      'Master SLE, Rheumatoid Arthritis, Scleroderma, Vasculitides, and HLA associations with high-yield distractor analysis and integrated video mnemonics.',
    price: 4900,
    highYieldScore: 9.6,
    tags: ['Autoimmune', 'Immunology', 'Rheumatology', 'USMLE Step 1'],
    videoSlugs: {
      3: 'boardroom',
      8: 'renovation',
      9: 'motor-pool',
      12: 'bamboo-stairwell',
      16: 'cable-run',
      21: 'wall-sockets',
      26: 'thermostat',
      29: 'supply-pipes',
      33: 'filtration-plant',
      39: 'control-room',
      43: 'the-walls',
      47: 'water-plant',
      50: 'blood-bank',
    },
  },
  {
    folder: 'Biologics',
    subbank: 'biologics',
    slug: 'biologics-and-their-targets',
    code: 'BIOL',
    title: 'Biologics & Targeted Therapeutics',
    specialtyTag: 'Pharmacology / Oncology',
    description:
      'Monoclonal antibodies, cytokine blockers, TNF inhibitors, checkpoint inhibitors, and receptor antagonists with precise clinical mechanism mnemonics.',
    price: 4900,
    highYieldScore: 9.5,
    tags: ['Biologics', 'Pharmacology', 'Oncology', 'Immunology', 'USMLE Step 1'],
    videoSlugs: {
      5: 'step-up-ladder',
      12: 'hot-t-bone',
      18: 'two-signals',
      23: 'badge-scanner',
      48: 'name-on-vial',
    },
  },
  {
    folder: 'Immunodeficiency',
    subbank: 'immunodeficiency',
    slug: 'immunodeficiency-disorders',
    code: 'IMMUNO',
    title: 'Immunodeficiency Disorders Q-Bank',
    specialtyTag: 'Immunology / Genetics',
    description:
      'SCID, Bruton Agammaglobulinemia, CVID, DiGeorge Syndrome, phagocyte and complement defects, HIV, transplant immunology, and immunosuppressants.',
    price: 4900,
    highYieldScore: 9.5,
    tags: ['Immunodeficiency', 'Immunology', 'Genetics', 'USMLE Step 1'],
    videoSlugs: {
      5: 'empty-nicu',
      7: 'thymus-school',
      9: 'eczema-clinic',
      12: 'bubble-ward',
      17: 'locked-doors',
      20: 'unregulated-wing',
      23: 'fire-hall',
      28: 'empty-roster',
      33: 'utilities-room',
      36: 'sabotaged-watch',
      41: 'transplant-wing',
      46: 'pharmacy-floor-1',
      50: 'pharmacy-floor-2',
    },
  },
  {
    folder: 'Pharmacology',
    subbank: 'pharmacology',
    slug: 'basic-pharmacology',
    code: 'PHARM',
    title: 'Basic Pharmacology Q-Bank',
    specialtyTag: 'Pharmacology',
    description:
      'Pharmacokinetics, ion trapping, volume of distribution, CYP450 metabolism, clearance, dose-response curves, therapeutic index, and autonomic pharmacology.',
    price: 4900,
    highYieldScore: 9.5,
    tags: ['Pharmacology', 'Pharmacokinetics', 'Autonomic', 'USMLE Step 1'],
    videoSlugs: {
      3: 'arrivals-and-fuel-tanks',
      10: 'docking-ring',
      29: 'pressure-deck',
      40: 'engineering-licensing-bay',
      49: 'mission-control',
    },
  },
];

function findVideoMnemonicsDir(bankDir: string): string {
  const match = fs
    .readdirSync(bankDir)
    .find((d) => d.toLowerCase().includes('video mnemonic') && fs.statSync(path.join(bankDir, d)).isDirectory());
  if (!match) throw new Error(`Missing Video Mnemonics folder inside ${bankDir}`);
  return path.join(bankDir, match);
}

/** Converts a Text-Companion .docx to clean semantic HTML for `.mnemonic-prose` using cheerio (preserving tables). */
async function parseCompanionDocx(docxPath: string, qNum: number): Promise<{ title: string; html: string }> {
  const { value } = await mammoth.convertToHtml({ path: docxPath });
  const $ = cheerio.load(value);
  const children = $('body').children().toArray();

  let title = '';
  let skipping = false;
  const keptHtml: string[] = [];

  for (let i = 0; i < children.length; i++) {
    const el = $(children[i]);
    const tag = (children[i] as any).tagName?.toLowerCase() || '';
    const text = el.text().replace(/\s+/g, ' ').trim();

    if (!text && !el.find('table').length && tag !== 'table') continue;

    // Block 0: Lift episode/mnemonic title
    if (!title && i === 0 && (tag === 'p' || /^h[1-6]$/.test(tag))) {
      title = text
        .replace(/^(?:Mnemonic|Video)\s*\d+\s*[—–-]\s*/i, '')
        .replace(/[“”"]/g, '')
        .trim();
      continue;
    }

    // Subtitle line immediately after title
    if (/^text companion\b/i.test(text) && i <= 2) {
      continue;
    }

    // Skip "What this page is for" section completely
    if (/^h[1-6]$/.test(tag)) {
      skipping = text.toLowerCase() === 'what this page is for';
    }
    if (skipping) continue;

    keptHtml.push($.html(el));
  }

  return {
    title: title || `Video Mnemonic ${qNum}`,
    html: `<div class="mnemonic-doc">${keptHtml.join('')}</div>`,
  };
}

async function main() {
  const { prisma } = await import('../src/lib/db');
  console.log('=== Step 1: Parsing all 5 QBanks + 42 Video Mnemonics from C:\\Projects\\MQb-Q ===');

  const parsedBanks: Array<{
    config: BankConfig;
    questions: Awaited<ReturnType<typeof parseQbankDocx>>;
    mnemonicCount: number;
  }> = [];

  for (const bank of BANKS) {
    const bankDir = path.join(MQBQ_ROOT, bank.folder);
    const qbankDocx = fs
      .readdirSync(bankDir)
      .find((f) => f.toLowerCase().endsWith('.docx') && !f.startsWith('~$'));
    if (!qbankDocx) throw new Error(`No QBank DOCX found in ${bankDir}`);

    const vmDir = findVideoMnemonicsDir(bankDir);

    // Build strict folder-driven videoMapping
    const diskQuestionNums = fs
      .readdirSync(vmDir)
      .filter((d) => /^question\s+\d+$/i.test(d) && fs.statSync(path.join(vmDir, d)).isDirectory())
      .map((d) => parseInt(d.replace(/\D/g, ''), 10))
      .sort((a, b) => a - b);

    const expectedNums = Object.keys(bank.videoSlugs).map(Number).sort((a, b) => a - b);
    if (JSON.stringify(diskQuestionNums) !== JSON.stringify(expectedNums)) {
      throw new Error(
        `Folder mismatch in ${bank.folder}: disk=${diskQuestionNums.join(',')} vs config=${expectedNums.join(',')}`
      );
    }

    const videoMapping: Record<
      number,
      { title: string; url: string; mnemonicTitle: string; mnemonicExplanation: string }
    > = {};

    for (const qNum of diskQuestionNums) {
      const qDir = path.join(vmDir, `Question ${qNum}`);
      const docFile = fs
        .readdirSync(qDir)
        .find((f) => f.toLowerCase().endsWith('.docx') && !f.startsWith('~$'));
      if (!docFile) throw new Error(`Missing Text-Companion .docx in ${qDir}`);

      const slugFile = bank.videoSlugs[qNum];
      const videoUrl = `/videos/mnemonics/${bank.subbank}/${slugFile}.mp4`;
      const localMp4 = path.join(process.cwd(), 'public', videoUrl.replace(/^\//, ''));
      if (!fs.existsSync(localMp4)) {
        throw new Error(`Missing transcoded MP4 at ${localMp4}. Run scripts/stage_all_mqbq_videos.py first.`);
      }

      const { title, html } = await parseCompanionDocx(path.join(qDir, docFile), qNum);
      videoMapping[qNum] = {
        title,
        url: videoUrl,
        mnemonicTitle: title,
        mnemonicExplanation: html,
      };
    }

    // Clear old extracted images for this QBank slug so no stale images remain
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'qbank', bank.slug);
    fs.rmSync(uploadDir, { recursive: true, force: true });

    const docxBuffer = fs.readFileSync(path.join(bankDir, qbankDocx));
    const questions = await parseQbankDocx(docxBuffer, {
      qbankSlug: bank.slug,
      qbankCode: bank.code,
      videoMapping,
    });

    if (questions.length !== 50) {
      throw new Error(`Expected 50 questions in ${bank.folder}, parsed ${questions.length}`);
    }

    // Verify every single question parsed cleanly
    for (const q of questions) {
      if (q.options.length < 4) throw new Error(`${q.qid} has only ${q.options.length} options`);
      if (!q.explanation || q.explanation.length < 50) throw new Error(`${q.qid} missing explanation`);
      if (!q.options.some((o) => o.id === q.correctAnswer)) {
        throw new Error(`${q.qid} correctAnswer "${q.correctAnswer}" not in options`);
      }
    }

    parsedBanks.push({
      config: bank,
      questions,
      mnemonicCount: diskQuestionNums.length,
    });

    console.log(
      `  [${bank.code}] ${bank.title}: 50 Qs | ${diskQuestionNums.length} Video Mnemonics (Qs: ${diskQuestionNums.join(', ')})`
    );
  }

  console.log('\n=== Step 2: Deleting ALL existing QBanks and dependent records from DB ===');

  // Warm up Neon pooler connection first so interactive transactions never hit maxWait
  await prisma.$queryRaw`SELECT 1`;

  await prisma.$transaction(
    async (tx) => {
      const delProgress = await tx.userProgress.deleteMany({});
      const delMedia = await tx.questionMedia.deleteMany({});
      const delImages = await tx.questionImage.deleteMany({});
      const delIssues = await tx.questionIssue.deleteMany({});
      const delFlashcards = await tx.flashcard.deleteMany({});
      const delHighlights = await tx.highlight.deleteMany({});
      const delSessions = await tx.testSession.deleteMany({});
      const delPurchases = await tx.purchase.deleteMany({});
      const delQuestions = await tx.question.deleteMany({});
      const delQbanks = await tx.qBank.deleteMany({});

      console.log('  Deleted:', {
        qbanks: delQbanks.count,
        questions: delQuestions.count,
        purchases: delPurchases.count,
        sessions: delSessions.count,
        progress: delProgress.count,
        media: delMedia.count,
        images: delImages.count,
        issues: delIssues.count,
        flashcards: delFlashcards.count,
        highlights: delHighlights.count,
      });
    },
    { maxWait: 30_000, timeout: 60_000 }
  );

  console.log('\n=== Step 3: Inserting fresh 5 QBanks & 250 Questions ===');

  for (const { config, questions, mnemonicCount } of parsedBanks) {
    await prisma.$transaction(
      async (tx) => {
        const qbank = await tx.qBank.create({
          data: {
            title: config.title,
            slug: config.slug,
            qbankCode: config.code,
            description: config.description,
            specialtyTag: config.specialtyTag,
            price: config.price,
            currency: 'USD',
            totalQuestions: questions.length,
            difficulty: 'Intermediate',
            highYieldScore: config.highYieldScore,
            boardCoverage: 'USMLE Step 1 & Step 2 CK',
            isActive: true,
            lastEditedAt: new Date(),
          },
        });

        const createdQuestions = await tx.question.createManyAndReturn({
          data: questions.map((q) => ({
            qbankId: qbank.id,
            qid: q.qid,
            questionText: q.questionText,
            explanation: q.explanation,
            correctAnswer: q.correctAnswer,
            acceptableAnswers: [],
            videoUrl: q.videoUrl ?? null,
            videoMnemonicTitle: q.videoMnemonicTitle ?? null,
            videoMnemonicExplanation: q.videoMnemonicExplanation ?? null,
            options: q.options,
            status: 'PUBLISHED',
            difficulty: 'medium',
            subtopic: q.title,
            tags: config.tags,
          })),
          select: { id: true, qid: true },
        });

        const idByQid = new Map(createdQuestions.map((row) => [row.qid, row.id]));
        const mediaRows: Array<{ questionId: string; url: string; type: 'IMAGE'; caption: string; order: number }> = [];
        const imageRows: Array<{ questionId: string; url: string; caption: string; order: number }> = [];

        for (const q of questions) {
          const qId = idByQid.get(q.qid)!;
          q.vignetteImages.forEach((url, idx) => {
            mediaRows.push({
              questionId: qId,
              url,
              type: 'IMAGE',
              caption: `Clinical Exhibit ${idx + 1}`,
              order: idx + 1,
            });
          });
          q.explanationImages.forEach((url, idx) => {
            imageRows.push({
              questionId: qId,
              url,
              caption: `Figure ${q.num}.${idx + 1}`,
              order: idx + 1,
            });
          });
        }

        if (mediaRows.length > 0) {
          await tx.questionMedia.createMany({ data: mediaRows });
        }
        if (imageRows.length > 0) {
          await tx.questionImage.createMany({ data: imageRows });
        }

        console.log(
          `  Uploaded ${config.title} (${qbank.slug}): 50 questions, ${mediaRows.length} exhibits, ${imageRows.length} expl figures, ${mnemonicCount} video mnemonics`
        );
      },
      { maxWait: 30_000, timeout: 60_000 }
    );
  }

  // Also clear any Redis cached bank keys if configured
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      const { redis } = await import('../src/lib/redis');
      await redis.del('qbanks:active', 'qbanks:storefront:active');
      for (const b of BANKS) {
        await redis.del(`qbank:slug:${b.slug}`);
      }
      console.log('  Cleared Upstash Redis QBank cache keys.');
    } catch (e) {
      console.warn('  Redis cache clear skipped:', e);
    }
  }

  console.log('\n=== COMPLETE: All 5 QBanks (250 questions, 42 video mnemonics) uploaded cleanly & locked! ===');
  await prisma.$disconnect();
  process.exit(0);
}

main().catch(async (err) => {
  console.error('Fatal ingestion error:', err);
  process.exit(1);
});
