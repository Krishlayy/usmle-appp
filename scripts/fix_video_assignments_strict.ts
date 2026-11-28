import fs from 'fs';
import path from 'path';
import 'dotenv/config';
import { prisma } from '../src/lib/db';

async function main() {
  console.log('=== Enforcing Strict Folder-Based Video Mnemonic Assignments ===');

  // Load Extracted Text Companions
  const mnemonicsJsonPath = path.join(__dirname, 'extracted_histology_mnemonics.json');
  if (!fs.existsSync(mnemonicsJsonPath)) {
    throw new Error('extracted_histology_mnemonics.json not found!');
  }
  const mnemonicsData = JSON.parse(fs.readFileSync(mnemonicsJsonPath, 'utf-8'));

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
            ${(typeof b.content === 'string' ? b.content.split('\n\n') : []).map((para: string) => {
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

  // Cloudflare R2 Base URL for Histology Videos
  const CF_BASE = 'https://pub-c41d355e448b44148957890140c7165a.r2.dev/videos/histology';

  // Strict folder-based video mapping matching C:\Projects\MQb-Q\Approach to Histology\Video Mnemonics\
  // ONLY Question 1, 15, 20, 26, 34, 37 have folders!
  const STRICT_MAPPING: Record<string, { videoNum: number; url: string }> = {
    'HIST-001': { videoNum: 1, url: `${CF_BASE}/video_1_the_colour_room.mp4` },
    'HIST-015': { videoNum: 2, url: `${CF_BASE}/video_2_be_so_totally_cool_read_books.mp4` },
    'HIST-020': { videoNum: 3, url: `${CF_BASE}/video_3_three_muscles_and_a_wire.mp4` },
    'HIST-026': { videoNum: 4, url: `${CF_BASE}/video_4_down_the_gut_tube.mp4` },
    'HIST-034': { videoNum: 5, url: `${CF_BASE}/video_5_the_endocrine_cabinet.mp4` },
    'HIST-037': { videoNum: 6, url: `${CF_BASE}/video_6_seven_up.mp4` },
  };

  const qbank = await prisma.qBank.findUnique({
    where: { slug: 'approach-to-histology' },
    select: { id: true },
  });

  if (!qbank) {
    throw new Error('QBank approach-to-histology not found');
  }

  const allQuestions = await prisma.question.findMany({
    where: { qbankId: qbank.id },
    select: { id: true, qid: true, videoUrl: true, videoMnemonicTitle: true },
  });

  console.log(`Found ${allQuestions.length} questions in Approach to Histology.`);

  let clearedCount = 0;
  let assignedCount = 0;

  for (const q of allQuestions) {
    const strictAssignment = STRICT_MAPPING[q.qid];

    if (strictAssignment) {
      const { title, html } = formatMnemonicHtml(strictAssignment.videoNum);
      await prisma.question.update({
        where: { id: q.id },
        data: {
          videoUrl: strictAssignment.url,
          videoMnemonicTitle: title,
          videoMnemonicExplanation: html,
        },
      });
      console.log(`[ASSIGNED] ${q.qid} -> Video ${strictAssignment.videoNum} (${title}) -> ${strictAssignment.url}`);
      assignedCount++;
    } else {
      // CLEAR video fields completely
      if (q.videoUrl || q.videoMnemonicTitle) {
        await prisma.question.update({
          where: { id: q.id },
          data: {
            videoUrl: null,
            videoMnemonicTitle: null,
            videoMnemonicExplanation: null,
          },
        });
        clearedCount++;
      }
    }
  }

  console.log(`\n=== STRICT ASSIGNMENT SUMMARY ===`);
  console.log(`Assigned Video Mnemonics: ${assignedCount} questions (HIST-001, 015, 020, 026, 034, 037)`);
  console.log(`Cleared Video Mnemonics: ${clearedCount} questions (including HIST-002)`);
}

main()
  .catch((err) => {
    console.error('Error executing script:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
