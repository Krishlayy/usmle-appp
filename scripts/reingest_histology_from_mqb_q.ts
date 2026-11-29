import fs from 'fs';
import path from 'path';
import 'dotenv/config';
import { prisma } from '../src/lib/db';
import { parseQbankDocx } from '../src/lib/qbankDocxParser';

async function main() {
  console.log('=== Ingesting Approach to Histology from C:\\Projects\\MQb-Q ===');

  // 1. Load Extracted Text Companions
  const mnemonicsJsonPath = path.join(__dirname, 'extracted_histology_mnemonics.json');
  if (!fs.existsSync(mnemonicsJsonPath)) {
    throw new Error('extracted_histology_mnemonics.json not found! Run extract_text_companions.py first.');
  }
  const mnemonicsData = JSON.parse(fs.readFileSync(mnemonicsJsonPath, 'utf-8'));

  // Helper to format beats into clean, premium clinical HTML
  function formatMnemonicHtml(videoNum: number): { title: string; html: string } {
    const data = mnemonicsData[String(videoNum)];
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
      const timeTag = match ? match[1] : '';
      const cleanTitle = b.title.replace(/\([^)]+\)/, '').trim();

      html += `
        <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-teal-300 transition-colors">
          <div class="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-100">
            <span class="font-bold text-xs text-slate-900">${cleanTitle}</span>
            ${timeTag ? `<span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">${timeTag}</span>` : ''}
          </div>
          <div class="text-xs text-slate-700 leading-relaxed space-y-2 select-text font-sans">
            ${b.content.split('\n\n').map((para: string) => {
              if (para.startsWith('On screen:')) {
                return `<p><strong class="text-teal-900">On screen:</strong> <span class="text-slate-800">${para.replace('On screen:', '').trim()}</span></p>`;
              }
              if (para.startsWith('Audio:')) {
                return `<p><strong class="text-indigo-900">Audio / Narration:</strong> <em class="text-slate-700">${para.replace('Audio:', '').trim()}</em></p>`;
              }
              if (para.startsWith('Why it is there:')) {
                return `<p class="p-2.5 rounded-lg bg-teal-50/50 border border-teal-100/80"><strong class="text-teal-950 font-bold">🎯 First Aid Board Link:</strong> ${para.replace('Why it is there:', '').trim()}</p>`;
              }
              return `<p>${para}</p>`;
            }).join('')}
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

  // 2. Official Video Mapping strictly matching C:\Projects\MQb-Q\Approach to Histology\Video Mnemonics\
  const CF_BASE = 'https://pub-c41d355e448b44148957890140c7165a.r2.dev/videos/histology';
  const VIDEO_CONFIG: Record<number, { num: number; url: string }> = {
    1: { num: 1, url: `${CF_BASE}/video_1_the_colour_room.mp4` },
    2: { num: 2, url: `${CF_BASE}/video_2_be_so_totally_cool_read_books.mp4` },
    3: { num: 3, url: `${CF_BASE}/video_3_three_muscles_and_a_wire.mp4` },
    4: { num: 4, url: `${CF_BASE}/video_4_down_the_gut_tube.mp4` },
    5: { num: 5, url: `${CF_BASE}/video_5_the_endocrine_cabinet.mp4` },
    6: { num: 6, url: `${CF_BASE}/video_6_seven_up.mp4` },
  };

  // Build per-question video and explanation mapping strictly for folder-listed questions
  const questionVideoMapping: Record<number, { title: string; url: string; mnemonicTitle: string; mnemonicExplanation: string }> = {};

  // ONLY Question 1, 15, 20, 26, 34, 37 have dedicated folders in Video Mnemonics/
  const STRICT_FOLDER_ASSIGNMENTS: Record<number, number> = {
    1: 1,   // Question 1 -> Video 1
    15: 2,  // Question 15 -> Video 2
    20: 3,  // Question 20 -> Video 3
    26: 4,  // Question 26 -> Video 4
    34: 5,  // Question 34 -> Video 5
    37: 6,  // Question 37 -> Video 6
  };

  for (const [qNumStr, vIdx] of Object.entries(STRICT_FOLDER_ASSIGNMENTS)) {
    const qNum = Number(qNumStr);
    const { title, html } = formatMnemonicHtml(vIdx);
    const cfg = VIDEO_CONFIG[vIdx];
    questionVideoMapping[qNum] = {
      title,
      url: cfg.url,
      mnemonicTitle: title,
      mnemonicExplanation: html,
    };
  }

  console.log(`Mapped strictly ${Object.keys(questionVideoMapping).length} questions to video mnemonics (Q1, Q15, Q20, Q26, Q34, Q37). All other 44 questions have no video.`);

  // 3. Read authoring DOCX
  const docxPath = 'C:\\Projects\\MQb-Q\\Approach to Histology\\2026-10-09_Approach_to_Histology_Qbank_Q1-50_Poojan_Draft_V5 (2).docx';
  if (!fs.existsSync(docxPath)) {
    throw new Error(`Authoring DOCX not found at ${docxPath}`);
  }

  const fileBuffer = fs.readFileSync(docxPath);
  console.log(`Read ${fileBuffer.length} bytes from authoring DOCX.`);

  // 4. Parse Questions with Mammoth
  const questions = await parseQbankDocx(fileBuffer, {
    qbankSlug: 'approach-to-histology',
    qbankCode: 'HIST',
    videoMapping: questionVideoMapping,
  });

  console.log(`Parsed ${questions.length} questions from DOCX.`);

  // 5. Upsert QBank in Database
  let qbank = await prisma.qBank.findUnique({ where: { slug: 'approach-to-histology' } });
  if (qbank) {
    qbank = await prisma.qBank.update({
      where: { id: qbank.id },
      data: {
        title: 'Approach to Histology',
        totalQuestions: questions.length,
        specialtyTag: 'Pathology & Histology',
        description: 'Master high-yield USMLE Step 1 light & electron microscopy, tissue preparation artifacts, and microarchitecture with integrated 4K video mnemonics.',
        lastEditedAt: new Date(),
      },
    });
  } else {
    qbank = await prisma.qBank.create({
      data: {
        title: 'Approach to Histology',
        slug: 'approach-to-histology',
        qbankCode: 'HIST',
        price: 4900,
        currency: 'USD',
        specialtyTag: 'Pathology & Histology',
        description: 'Master high-yield USMLE Step 1 light & electron microscopy, tissue preparation artifacts, and microarchitecture with integrated 4K video mnemonics.',
        totalQuestions: questions.length,
        difficulty: 'Intermediate',
        highYieldScore: 9.4,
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
        videoUrl: vInfo?.url || q.videoUrl || null,
        videoMnemonicTitle: vInfo?.mnemonicTitle || q.videoMnemonicTitle || null,
        videoMnemonicExplanation: vInfo?.mnemonicExplanation || q.videoMnemonicExplanation || null,
        options: q.options,
        status: 'PUBLISHED',
        difficulty: 'medium',
        subtopic: q.title,
        tags: ['Histology', 'Pathology', 'Microscopy', 'USMLE Step 1'],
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
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error('Fatal ingestion error:', err);
  process.exit(1);
});
