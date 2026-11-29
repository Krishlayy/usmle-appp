import fs from 'fs';
import { parseQbankDocx } from '../src/lib/qbankDocxParser';

async function main() {
  const docxPath = 'C:\\Projects\\MQb-Q\\Autoimmune Disorders\\Autoimmune_Disease_Qbank_Q1-50_Revision.docx';
  const fileBuffer = fs.readFileSync(docxPath);
  console.log(`Read ${fileBuffer.length} bytes from Autoimmune DOCX.`);

  const parsed = await parseQbankDocx(fileBuffer, {
    qbankSlug: 'autoimmune-diseases',
    qbankCode: 'AUTO',
  });

  console.log(`Parsed ${parsed.length} questions successfully!\n`);

  for (let i = 0; i < Math.min(5, parsed.length); i++) {
    const q = parsed[i];
    console.log(`[Q${q.num}] ${q.qid} - ${q.title}`);
    console.log(`  Correct Answer: ${q.correctAnswer}`);
    console.log(`  Options count: ${q.options.length}`);
    console.log(`  Options: ${q.options.map(o => `${o.id}: ${o.text.substring(0, 30)} (correct: ${o.isCorrect})`).join(' | ')}`);
    console.log(`  Vignette HTML length: ${q.questionText.length}`);
    console.log(`  Vignette images count: ${q.vignetteImages.length}`);
    console.log(`  Explanation HTML length: ${q.explanation.length}`);
    console.log(`  Explanation images count: ${q.explanationImages.length}\n`);
  }

  // Check last question
  const last = parsed[parsed.length - 1];
  console.log(`Last parsed question: [Q${last.num}] ${last.qid} - ${last.title} with ${last.options.length} options, correct: ${last.correctAnswer}`);
}

main().catch(console.error);
