import mammoth from 'mammoth';
import * as cheerio from 'cheerio';
import { replaceOmmlInDocx } from './docxMath';

/**
 * Converts a video-mnemonic Text-Companion .docx to HTML for `.mnemonic-prose`.
 * Keeps EVERY block of the document (nothing is skipped or shortened): the title line, the subtitle,
 * the "What this page is for" section, tables, lists, underline, sub/superscripts and Word equations.
 * Only empty spacer paragraphs are dropped.
 */
export async function companionDocxToHtml(buffer: Buffer): Promise<string> {
  const { value } = await mammoth.convertToHtml(
    { buffer: await replaceOmmlInDocx(buffer) },
    { styleMap: ['u => u'] },
  );
  const $ = cheerio.load(value);
  const parts: string[] = [];
  let seen = 0;
  for (const node of $('body').children().toArray()) {
    const el = $(node);
    const text = el.text().replace(/\s+/g, ' ').trim();
    if (!text && !el.find('img, table').length && !el.is('table, img')) continue;
    // The first two lines are the document's own title ("Video 1 - ...") and subtitle ("Text companion ...").
    if (seen < 2 && el.is('p, h1, h2, h3') && (seen === 0 || /^text companion\b/i.test(text))) {
      el.attr('class', seen === 0 ? 'mnemonic-kicker' : 'mnemonic-kicker mnemonic-kicker-sub');
    }
    seen++;
    parts.push($.html(el));
  }
  return `<div class="mnemonic-doc">${parts.join('')}</div>`;
}
