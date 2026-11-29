import fs from 'fs';
import path from 'path';
import 'dotenv/config';
import { prisma } from '../src/lib/db';
import { parseQbankDocx } from '../src/lib/qbankDocxParser';

async function main() {
  console.log('=== Ingesting Autoimmune Disorders Q-Bank from C:\\Projects\\MQb-Q\\Autoimmune Disorders ===');

  // 1. Load Extracted Text Companions
  const mnemonicsJsonPath = path.join(__dirname, 'extracted_autoimmune_mnemonics.json');
  if (!fs.existsSync(mnemonicsJsonPath)) {
    throw new Error('extracted_autoimmune_mnemonics.json not found! Run extract_autoimmune_mnemonics.py first.');
  }
  const mnemonicsData = JSON.parse(fs.readFileSync(mnemonicsJsonPath, 'utf-8'));

  // Helper to format beats into clean, premium clinical HTML
  function formatMnemonicHtml(qNum: number): { title: string; html: string } {
    const data = mnemonicsData[String(qNum)];
    if (!data) return { title: 'High-Yield Video Mnemonic', html: '' };

    let html = `
      <div class="mnemonic-text-companion space-y-5">
        <div class="rounded-xl border border-teal-200 bg-teal-50/70 p-4">
          <div class="flex items-center gap-2 mb-1.5">
            <span class="inline-block h-2 w-2 rounded-full bg-teal-600 animate-pulse"></span>
            <span class="font-mono text-[11px] font-bold uppercase tracking-wider text-teal-900">High-Yield Video Companion · First Aid Standard</span>
          </div>
          <p class="text-xs font-semibold text-teal-950">${data.topics || ''}</p>
          ${data.idea ? `<p class="text-xs text-slate-700 mt-2 leading-relaxed pt-2 border-t border-teal-200/60">${data.idea}</p>` : ''}
        </div>

        <div class="space-y-4">
          <h4 class="font-mono text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <span>⏱️</span> Beat-by-Beat Clinical Walkthrough
          </h4>
    `;

    for (const b of data.beats || []) {
      const match = b.title.match(/\(([^)]+)\)/);
      const timeTag = match ? match[1] : (b.timeTag || '');
      const cleanTitle = b.title.replace(/\([^)]+\)/, '').trim();

      html += `
        <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-teal-300 transition-colors">
          <div class="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-100">
            <span class="font-bold text-xs text-slate-900">${cleanTitle}</span>
            ${timeTag ? `<span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">${timeTag}</span>` : ''}
          </div>
          <div class="text-xs text-slate-700 leading-relaxed space-y-2 select-text font-sans">
            ${b.onScreen ? `<p><strong class="text-teal-900">On screen:</strong> <span class="text-slate-800">${b.onScreen}</span></p>` : ''}
            ${b.narration ? `<p><strong class="text-indigo-900">Audio / Narration:</strong> <em class="text-slate-700">${b.narration}</em></p>` : ''}
            ${b.paragraphs ? b.paragraphs.map((para: string) => {
              if (para.startsWith('Why it is there:')) {
                return `<p class="p-2.5 rounded-lg bg-teal-50/50 border border-teal-100/80"><strong class="text-teal-950 font-bold">🎯 First Aid Board Link:</strong> ${para.replace('Why it is there:', '').trim()}</p>`;
              }
              return `<p>${para}</p>`;
            }).join('') : ''}
          </div>
        </div>
      `;
    }

    html += `
        </div>
      </div>
    `;

    return { title: data.title, html };
  }

  // 2. Official Video Mapping strictly matching C:\Projects\MQb-Q\Autoimmune Disorders\Video Mnemonics\
  const CF_BASE = 'https://pub-c41d355e448b44148957890140c7165a.r2.dev/videos/mnemonics/autoimmune';
  const STRICT_FOLDER_ASSIGNMENTS: Record<number, { filename: string; slug: string }> = {
    3: { filename: 'boardroom.mp4', slug: 'boardroom' },
    8: { filename: 'renovation.mp4', slug: 'renovation' },
    9: { filename: 'motor-pool.mp4', slug: 'motor-pool' },
    12: { filename: 'bamboo-stairwell.mp4', slug: 'bamboo-stairwell' },
    16: { filename: 'cable-run.mp4', slug: 'cable-run' },
    21: { filename: 'wall-sockets.mp4', slug: 'wall-sockets' },
    26: { filename: 'thermostat.mp4', slug: 'thermostat' },
    29: { filename: 'supply-pipes.mp4', slug: 'supply-pipes' },
    33: { filename: 'filtration-plant.mp4', slug: 'filtration-plant' },
    39: { filename: 'control-room.mp4', slug: 'control-room' },
    43: { filename: 'the-walls.mp4', slug: 'the-walls' },
    47: { filename: 'water-plant.mp4', slug: 'water-plant' },
    50: { filename: 'blood-bank.mp4', slug: 'blood-bank' },
  };

  const questionVideoMapping: Record<number, { title: string; url: string; mnemonicTitle: string; mnemonicExplanation: string }> = {};

  for (const [qNumStr, info] of Object.entries(STRICT_FOLDER_ASSIGNMENTS)) {
    const qNum = Number(qNumStr);
    const { title, html } = formatMnemonicHtml(qNum);
    questionVideoMapping[qNum] = {
      title,
      url: `${CF_BASE}/${info.filename}`,
      mnemonicTitle: title,
      mnemonicExplanation: html,
    };
  }

  console.log(`Mapped strictly ${Object.keys(questionVideoMapping).length} questions to video mnemonics (Q3, Q8, Q9, Q12, Q16, Q21, Q26, Q29, Q33, Q39, Q43, Q47, Q50). All other 37 questions have no video.`);

  // 3. Read authoring DOCX
  const docxPath = 'C:\\Projects\\MQb-Q\\Autoimmune Disorders\\Autoimmune_Disease_Qbank_Q1-50_Revision.docx';
  if (!fs.existsSync(docxPath)) {
    throw new Error(`Authoring DOCX not found at ${docxPath}`);
  }

  const fileBuffer = fs.readFileSync(docxPath);
  console.log(`Read ${fileBuffer.length} bytes from authoring DOCX.`);

  // 4. Parse Questions with Mammoth
  const questions = await parseQbankDocx(fileBuffer, {
    qbankSlug: 'autoimmune-diseases',
    qbankCode: 'AUTO',
    videoMapping: questionVideoMapping,
  });

  console.log(`Parsed ${questions.length} questions from DOCX.`);

  // 5. Upsert QBank in Database
  let qbank = await prisma.qBank.findUnique({ where: { slug: 'autoimmune-diseases' } });
  if (qbank) {
    qbank = await prisma.qBank.update({
      where: { id: qbank.id },
      data: {
        title: 'Autoimmune Diseases Q-Bank',
        totalQuestions: questions.length,
        specialtyTag: 'Immunology & Rheumatology',
        description: 'Master high-yield USMLE Step 1 & Step 2 CK autoimmune pathology, systemic rheumatologic disorders, vasculitides, autoantibody profiles, and targeted biologic therapeutics with integrated 4K video mnemonics.',
        lastEditedAt: new Date(),
        isActive: true,
      },
    });
  } else {
    qbank = await prisma.qBank.create({
      data: {
        title: 'Autoimmune Diseases Q-Bank',
        slug: 'autoimmune-diseases',
        qbankCode: 'AUTO',
        price: 4900,
        currency: 'USD',
        specialtyTag: 'Immunology & Rheumatology',
        description: 'Master high-yield USMLE Step 1 & Step 2 CK autoimmune pathology, systemic rheumatologic disorders, vasculitides, autoantibody profiles, and targeted biologic therapeutics with integrated 4K video mnemonics.',
        totalQuestions: questions.length,
        difficulty: 'Intermediate',
        highYieldScore: 9.6,
        boardCoverage: 'USMLE Step 1 & Step 2 CK',
        isActive: true,
      },
    });
  }

  console.log(`QBank ID: ${qbank.id} (${qbank.title})`);

  // 6. Delete old questions & dependent data
  const oldQuestions = await prisma.question.findMany({
    where: { qbankId: qbank.id },
    select: { id: true },
  });
  const oldIds = oldQuestions.map((q) => q.id);

  if (oldIds.length > 0) {
    console.log(`Clearing ${oldIds.length} old questions...`);
    await prisma.userProgress.deleteMany({ where: { questionId: { in: oldIds } } });
    await prisma.questionMedia.deleteMany({ where: { questionId: { in: oldIds } } });
    await prisma.questionImage.deleteMany({ where: { questionId: { in: oldIds } } });
    await prisma.questionIssue.deleteMany({ where: { questionId: { in: oldIds } } });
    await prisma.flashcard.deleteMany({ where: { questionId: { in: oldIds } } });
    await prisma.highlight.deleteMany({ where: { questionId: { in: oldIds } } });
    await prisma.question.deleteMany({ where: { qbankId: qbank.id } });
  }

  // 7. Insert all 50 updated questions with rich video mnemonics & explanations
  console.log('Inserting 50 updated questions with rich text-companion explanations...');
  let inserted = 0;
  for (const q of questions) {
    const vInfo = questionVideoMapping[q.num];

    const created = await prisma.question.create({
      data: {
        qbankId: qbank.id,
        qid: q.qid,
        questionText: q.questionText,
        explanation: q.explanation,
        correctAnswer: q.correctAnswer,
        acceptableAnswers: [],
        videoUrl: vInfo?.url || null,
        videoMnemonicTitle: vInfo?.mnemonicTitle || null,
        videoMnemonicExplanation: vInfo?.mnemonicExplanation || null,
        options: q.options,
        status: 'PUBLISHED',
        difficulty: 'medium',
        subtopic: q.title || 'Autoimmune Pathology',
        tags: ['Autoimmune', 'Immunology', 'Rheumatology', 'USMLE Step 1'],
      },
    });

    if (q.vignetteImages.length > 0) {
      await prisma.questionMedia.createMany({
        data: q.vignetteImages.map((url, idx) => ({
          questionId: created.id,
          url,
          type: 'IMAGE',
          caption: `Clinical Exhibit ${idx + 1}`,
          order: idx + 1,
        })),
      });
    }

    if (q.explanationImages.length > 0) {
      await prisma.questionImage.createMany({
        data: q.explanationImages.map((url, idx) => ({
          questionId: created.id,
          url,
          caption: `Figure ${q.num}.${idx + 1}`,
          order: idx + 1,
        })),
      });
    }

    inserted++;
  }

  console.log(`Successfully ingested and published ${inserted} questions!`);

  // 8. Auto-unlock for demo users and superadmin
  const users = await prisma.user.findMany({
    where: {
      email: { in: ['student@mqb.demo', 'superadmin@mqb.demo', 'hellokrishlay7@gmail.com'] }
    },
    select: { id: true, email: true }
  });

  for (const u of users) {
    await prisma.purchase.upsert({
      where: {
        userId_qbankId: {
          userId: u.id,
          qbankId: qbank.id,
        }
      },
      create: {
        userId: u.id,
        qbankId: qbank.id,
        amountPaidCents: 4900,
        status: 'active',
      },
      update: {
        status: 'active',
      }
    });
    console.log(`Unlocked QBank for ${u.email}`);
  }

  await prisma.$disconnect();
  console.log('=== All Done Successfully! ===');
}

main().catch((err) => {
  console.error('Fatal ingestion error:', err);
  process.exit(1);
});
