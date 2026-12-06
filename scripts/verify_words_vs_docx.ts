import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';
import * as cheerio from 'cheerio';
import { parseQbankDocx } from '../src/lib/qbankDocxParser';
import { formatExplanationHtml } from '../src/lib/formatExplanation';
import { replaceOmmlInDocx } from '../src/lib/docxMath';

/**
 * Word-for-word proof. For every question, compares the words of the parsed AND formatted explanation
 * (and vignette) with the words in the .docx, read independently with mammoth. Multiset equality:
 * nothing missing, nothing duplicated, nothing added.
 * The only skipped markers are the outer structural delimiters ("Concept explanation",
 * "Clinical vignette", "Answer choices") and part-divider headings ("II. Epithelium...") between questions.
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
  s.normalize('NFC').replace(/\u00A0/g, ' ');
const words = (text: string) => norm(text).split(/\s+/).filter(Boolean);

const SRC_DELIM = /^(?:concept\s*explanation|clinical\s*vignette:?|answer\s*choices)$/i;

/** Text of an HTML fragment with spaces at block tag boundaries (inline tags stay joined). */
const htmlText = (h: string) =>
  cheerio.load(h.replace(/<\/?(?:div|p|h[1-6]|li|ul|ol|tr|td|th|br|table|thead|tbody|blockquote)[^>]*>/gi, ' ')).root().text();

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
      if (SRC_DELIM.test(text)) continue;
      const blockWords = words(htmlText($.html(el)));
      if (phase === 'vignette') cur.vignette.push(...blockWords);
      else if (phase === 'expl') cur.expl.push(...blockWords);
    }

    let bad = 0; const examples: string[] = [];
    for (const p of parsed) {
      const src = bySrc.get(p.num);
      if (!src) { bad++; examples.push(`Q${p.num}: not found in source`); continue; }
      const e = diff(src.expl, words(htmlText(p.explanation)));
      const ef = diff(src.expl, words(htmlText(formatExplanationHtml(p.explanation))));
      const v = diff(src.vignette, words(htmlText(p.questionText)));
      if (e.missing.length || e.extra.length || ef.missing.length || ef.extra.length || v.missing.length || v.extra.length) {
        bad++;
        if (examples.length < 4) {
          examples.push(
            `Q${p.num} expl -${e.missing.length}/+${e.extra.length} fmt -${ef.missing.length}/+${ef.extra.length} [${e.missing.slice(0, 5)}|${e.extra.slice(0, 5)}] vignette -${v.missing.length}/+${v.extra.length}`
          );
        }
      }
    }
    failed += bad;
    console.log(`${slug}: ${parsed.length} questions, ${bad === 0 ? 'ALL words match' : bad + ' with differences'}${examples.length ? '\n   ' + examples.join('\n   ') : ''}`);
  }
  console.log(failed === 0 ? '\nPASS: every word in every question matches the Word files.' : `\nFAIL: ${failed} questions differ.`);
  process.exit(failed === 0 ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
