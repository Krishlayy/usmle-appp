import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';
import * as cheerio from 'cheerio';
import { parseQbankDocx } from '../src/lib/qbankDocxParser';
import { replaceOmmlInDocx } from '../src/lib/docxMath';

/**
 * Word-for-word proof. For every question, compares the words of the parsed explanation (and vignette)
 * with the words in the .docx, read independently with mammoth. Multiset equality: nothing missing,
 * nothing duplicated. The only words allowed to differ are the section labels the app restyles:
 *   "Why each option is right or wrong" / "References:" / "Clinical pearl" / "Concept explanation"
 * and the part-divider headings ("II. Epithelium...") that belong to no question.
 */
const ROOT = 'C:/Projects/MQb-Q';
const FOLDERS: Record<string, [string, string]> = {
  'approach-to-histology': ['Approach to Histology', 'HIST'],
  'autoimmune-diseases': ['Autoimmune Disorders', 'AUTO'],
  'biologics-and-their-targets': ['Biologics', 'BIOL'],
  'immunodeficiency-disorders': ['Immunodeficiency', 'IMMUNO'],
  'basic-pharmacology': ['Pharmacology', 'PHARM'],
};

const norm = (s: string) =>
  s.normalize('NFC').replace(/[\u{1F300}-\u{1FAFF}\u2B50\u2600-\u27BF]/gu, ' ').replace(/\u00A0/g, ' ');
const words = (text: string) => norm(text).split(/\s+/).filter(Boolean);

const OUT_LABELS = [
  'Clinical & Pathophysiological Mechanism',
  'Option-by-Option Clinical Rationale',
  'References & Clinical Literature',
  'High-Yield Clinical Pearl',
];
const SRC_LABEL = /^(?:concept\s*explanation|why each option is right or wron\w*|references:|clinical\s*pearl|clinical vignette|answer choices)$/i;

/** Text of an HTML fragment with a space at every tag boundary (so adjacent blocks never glue words). */
const htmlText = (h: string) => cheerio.load(h.replace(/<\/?[a-z][^>]*>/gi, ' ')).root().text();

function multiset(ws: string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const w of ws) m.set(w, (m.get(w) ?? 0) + 1);
  return m;
}
function diff(a: string[], b: string[]) {
  const A = multiset(a), B = multiset(b);
  const missing: string[] = [], extra: string[] = [];
  for (const [w, n] of A) { const d = n - (B.get(w) ?? 0); for (let i = 0; i < d; i++) missing.push(w); }
  for (const [w, n] of B) { const d = n - (A.get(w) ?? 0); for (let i = 0; i < d; i++) extra.push(w); }
  return { missing, extra };
}

(async () => {
  let failed = 0;
  for (const [slug, [folder, code]] of Object.entries(FOLDERS)) {
    const dir = path.join(ROOT, folder);
    const docx = fs.readdirSync(dir).find((f) => f.toLowerCase().endsWith('.docx') && !f.startsWith('~$'))!;
    const buf = fs.readFileSync(path.join(dir, docx));
    const scratch = `scratch-verify-${slug}`;
    const parsed = await parseQbankDocx(buf, { qbankSlug: scratch, qbankCode: code });
    fs.rmSync(path.join('public/uploads/qbank', scratch), { recursive: true, force: true });

    // Independent source read.
    const { value } = await mammoth.convertToHtml(
      { buffer: await replaceOmmlInDocx(buf) },
      { styleMap: ['u => u'], convertImage: mammoth.images.imgElement(async () => ({ src: 'x' })) } as never,
    );
    const $ = cheerio.load(value);
    const blocks = $('body').children().toArray();
    const bySrc = new Map<number, { vignette: string[]; expl: string[] }>();
    let cur: { vignette: string[]; expl: string[] } | null = null;
    let phase: 'vignette' | 'choices' | 'expl' = 'vignette';
    for (const el of blocks) {
      const $el = $(el);
      const text = $el.text().trim();
      const q = $el.is('h1') ? text.match(/^Q(\d+)\./) : null;
      if (q) { cur = { vignette: [], expl: [] }; bySrc.set(Number(q[1]), cur); phase = 'vignette'; continue; }
      if (!cur) continue;
      if ($el.is('h1, h2') && /^[IVX]+\.\s/.test(text)) continue; // part divider
      if (/^answer\s*choices$/i.test(text)) { phase = 'choices'; continue; }
      if (/^concept\s*explanation$/i.test(text)) { phase = 'expl'; continue; }
      if (SRC_LABEL.test(text)) continue;
      const blockWords = words(htmlText($.html(el)));
      if (phase === 'vignette') cur.vignette.push(...blockWords);
      else if (phase === 'expl') cur.expl.push(...blockWords);
    }

    let bad = 0; const examples: string[] = [];
    for (const p of parsed) {
      const src = bySrc.get(p.num);
      if (!src) { bad++; examples.push(`Q${p.num}: not found in source`); continue; }
      let outExpl = htmlText(p.explanation);
      for (const l of OUT_LABELS) outExpl = outExpl.split(l).join(' ');
      const e = diff(src.expl, words(outExpl));
      const v = diff(src.vignette, words(htmlText(p.questionText)));
      if (e.missing.length || e.extra.length || v.missing.length || v.extra.length) {
        bad++;
        if (examples.length < 4) examples.push(`Q${p.num} expl -${e.missing.length}/+${e.extra.length} [${e.missing.slice(0, 5)}|${e.extra.slice(0, 5)}] vignette -${v.missing.length}/+${v.extra.length}`);
      }
    }
    failed += bad;
    console.log(`${slug}: ${parsed.length} questions, ${bad === 0 ? 'ALL words match' : bad + ' with differences'}${examples.length ? '\n   ' + examples.join('\n   ') : ''}`);
  }
  console.log(failed === 0 ? '\nPASS: every word in every question matches the Word files.' : `\nFAIL: ${failed} questions differ.`);
  process.exit(failed === 0 ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
