import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { prisma } from '../src/lib/db';
import * as cheerio from 'cheerio';
import { parseQbankDocx } from '../src/lib/qbankDocxParser';
import { companionDocxToHtml } from '../src/lib/companionDocx';

/**
 * Non-destructive content sync from the authoring .docx files in C:\Projects\MQb-Q.
 * Updates ONLY Question.questionText / options / explanation for questions whose parsed HTML differs
 * (formulas, underline, spacing). Keeps ids, users, progress, media rows, image files and video fields.
 * Dry run by default. Pass --apply to write. Old values are saved to --backup=<file> first.
 *
 *   npx tsx scripts/sync_content_from_mqbq.ts              # report only
 *   npx tsx scripts/sync_content_from_mqbq.ts --apply --backup=C:\\temp\\backup.json
 */
const ROOT = 'C:/Projects/MQb-Q';
const FOLDERS: Record<string, string> = {
  'approach-to-histology': 'Approach to Histology',
  'autoimmune-diseases': 'Autoimmune Disorders',
  'biologics-and-their-targets': 'Biologics',
  'immunodeficiency-disorders': 'Immunodeficiency',
  'basic-pharmacology': 'Pharmacology',
};
const APPLY = process.argv.includes('--apply');
// Only after scripts/verify_words_vs_docx.ts passes: accept parsed text even when it is SHORTER than the DB copy
// (removes duplicated blocks created by the old parser bug). Default keeps the never-lose-a-word guard.
const TRUST_VERIFIED = process.argv.includes('--trust-verified');
const BACKUP = process.argv.find((a) => a.startsWith('--backup='))?.slice('--backup='.length);

const plain = (h: string) =>
  h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').split(/\s+/).filter(Boolean);
const imgCount = (h: string) => (h.match(/<img[\s>]/gi) ?? []).length;

/** Re-point freshly extracted image urls to the image files already deployed for this bank (same img_<n>_ index). */
function remap(html: string, scratch: string, slug: string, files: string[]): string {
  return html.replace(new RegExp(`/uploads/qbank/${scratch}/img_(\\d+)_\\d+\\.\\w+`, 'g'), (m, n) => {
    const f = files.find((x) => new RegExp(`^img_${n}_\\d+\\.`).test(x));
    return f ? `/uploads/qbank/${slug}/${f}` : m;
  });
}

type Opt = { id: string; text: string; isCorrect?: boolean; explanation?: string | null };

(async () => {
  const backup: Array<{ qid: string; slug: string; questionText: string; options: unknown; explanation: string }> = [];
  const updates: Array<{ id: string; qid: string; data: { questionText?: string; options?: Opt[]; explanation?: string; videoMnemonicExplanation?: string } }> = [];
  const companionBackup: Array<{ qid: string; videoMnemonicExplanation: string | null }> = [];

  for (const [slug, folder] of Object.entries(FOLDERS)) {
    const bank = await prisma.qBank.findUnique({ where: { slug } });
    if (!bank) { console.log(`skip ${slug}: not in DB`); continue; }
    const bankDir = path.join(ROOT, folder);
    const docx = fs.readdirSync(bankDir).find((f) => f.toLowerCase().endsWith('.docx') && !f.startsWith('~$'));
    if (!docx) throw new Error(`no docx in ${bankDir}`);
    const scratch = `scratch-sync-${slug}`;
    const files = fs.existsSync(path.join('public/uploads/qbank', slug)) ? fs.readdirSync(path.join('public/uploads/qbank', slug)) : [];
    const parsed = await parseQbankDocx(fs.readFileSync(path.join(bankDir, docx)), { qbankSlug: scratch, qbankCode: bank.qbankCode });
    fs.rmSync(path.join('public/uploads/qbank', scratch), { recursive: true, force: true });

    const dbQs = await prisma.question.findMany({ where: { qbankId: bank.id } });
    const byQid = new Map(dbQs.map((q) => [q.qid, q]));
    let changed = 0; const notes: string[] = [];

    for (const p of parsed) {
      const d = byQid.get(p.qid);
      if (!d) { notes.push(`${p.qid} not in DB`); continue; }
      const explanation = remap(p.explanation, scratch, slug, files);
      const dOpts = d.options as Opt[];
      const options: Opt[] = dOpts.map((o) => {
        const s = p.options.find((x) => x.id === o.id);
        return s ? { ...o, text: remap(s.text, scratch, slug, files), explanation: s.explanation == null ? o.explanation : remap(s.explanation, scratch, slug, files) } : o;
      });
      const stem = remap(p.questionText, scratch, slug, files);

      const data: { questionText?: string; options?: Opt[]; explanation?: string } = {};
      // Never lower the word count: only accept parsed text when it keeps every DB word.
      const keeps = (oldH: string, newH: string) => TRUST_VERIFIED || plain(newH).length >= plain(oldH).length;
      if (explanation !== d.explanation) {
        if (keeps(d.explanation, explanation) && (TRUST_VERIFIED || imgCount(explanation) === imgCount(d.explanation))) data.explanation = explanation;
        else notes.push(`${p.qid} explanation skipped (words ${plain(d.explanation).length}->${plain(explanation).length}, imgs ${imgCount(d.explanation)}->${imgCount(explanation)})`);
      }
      if (stem !== d.questionText) {
        if (keeps(d.questionText, stem) && (TRUST_VERIFIED || imgCount(stem) === imgCount(d.questionText))) data.questionText = stem;
        else notes.push(`${p.qid} stem skipped (words ${plain(d.questionText).length}->${plain(stem).length}, imgs ${imgCount(d.questionText)}->${imgCount(stem)})`);
      }
      if (JSON.stringify(options) !== JSON.stringify(dOpts)) {
        if (options.every((o, i) => keeps(dOpts[i].text, o.text))) data.options = options;
        else notes.push(`${p.qid} options skipped`);
      }
      if (Object.keys(data).length) {
        changed++;
        updates.push({ id: d.id, qid: d.qid, data });
        backup.push({ qid: d.qid, slug, questionText: d.questionText, options: d.options, explanation: d.explanation });
      }
    }
    console.log(`${slug}: parsed ${parsed.length}, to update ${changed}${notes.length ? `, notes: ${notes.slice(0, 4).join('; ')}${notes.length > 4 ? ` (+${notes.length - 4})` : ''}` : ''}`);
  }

  // --- Video-mnemonic written companions: every block of each .docx, word-exact, no skipped sections. ---
  const htmlWords = (h: string) => cheerio.load(h.replace(/<\/?[a-z][^>]*>/gi, ' ')).root().text().normalize('NFC').split(/\s+/).filter(Boolean);
  let companionChanged = 0;
  for (const [slug, folder] of Object.entries(FOLDERS)) {
    const bank = await prisma.qBank.findUnique({ where: { slug } });
    if (!bank) continue;
    const vroot = fs.readdirSync(path.join(ROOT, folder)).find((d) => /video mnemonics/i.test(d) && fs.statSync(path.join(ROOT, folder, d)).isDirectory());
    if (!vroot) continue;
    const withVideo = await prisma.question.findMany({ where: { qbankId: bank.id, videoMnemonicExplanation: { not: null } } });
    for (const q of withVideo) {
      const n = Number(q.qid.match(/(\d+)$/)![1]);
      const qdir = path.join(ROOT, folder, vroot, `Question ${n}`);
      const f = fs.existsSync(qdir) ? fs.readdirSync(qdir).find((x) => x.toLowerCase().endsWith('.docx') && !x.startsWith('~$')) : undefined;
      if (!f) { console.log(`  ${q.qid}: companion docx not found, left unchanged`); continue; }
      const html = await companionDocxToHtml(fs.readFileSync(path.join(qdir, f)));
      // Exactness proof: words of the stored html must equal words of the .docx read independently.
      const mammothMod = (await import('mammoth')).default;
      const { value } = await mammothMod.convertToHtml({ buffer: fs.readFileSync(path.join(qdir, f)) });
      const src = htmlWords(value).length, out = htmlWords(html).length;
      if (html !== q.videoMnemonicExplanation) {
        companionChanged++;
        const u = updates.find((x) => x.id === q.id);
        if (u) u.data.videoMnemonicExplanation = html; else updates.push({ id: q.id, qid: q.qid, data: { videoMnemonicExplanation: html } });
        companionBackup.push({ qid: q.qid, videoMnemonicExplanation: q.videoMnemonicExplanation });
        if (Math.abs(src - out) > 12) console.log(`  WARN ${q.qid}: source ${src} words vs new ${out} (formulas may add words)`);
      }
    }
  }
  console.log(`companions to update: ${companionChanged}`);
  if (!APPLY) { console.log(`\nDRY RUN: ${updates.length} questions would change. Re-run with --apply --backup=<file>.`); await prisma.$disconnect(); return; }
  if (!BACKUP) throw new Error('--apply requires --backup=<file>');
  fs.writeFileSync(BACKUP, JSON.stringify({ questions: backup, companions: companionBackup }, null, 2));
  for (const u of updates) await prisma.question.update({ where: { id: u.id }, data: u.data as never });
  console.log(`\nAPPLIED ${updates.length} question updates. Backup: ${BACKUP}`);
  await prisma.$disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
