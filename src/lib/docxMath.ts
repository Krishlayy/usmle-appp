import JSZip from 'jszip';
import * as cheerio from 'cheerio';

type Api = ReturnType<typeof cheerio.load>;
type Selection = ReturnType<Api>;

/**
 * mammoth drops Word equations (<m:oMath>) entirely, leaving empty "()" in the text.
 * This rewrites each equation in word/document.xml as a plain run of readable text
 * (Unicode super/subscripts, "a/(b)" fractions) so no characters are lost.
 */

const SUP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵',
  '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  n: 'ⁿ', i: 'ⁱ',
};
const SUB: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅',
  '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎',
  a: 'ₐ', e: 'ₑ', o: 'ₒ', x: 'ₓ', h: 'ₕ', k: 'ₖ', l: 'ₗ',
  m: 'ₘ', n: 'ₙ', p: 'ₚ', s: 'ₛ', t: 'ₜ', i: 'ᵢ', j: 'ⱼ',
  r: 'ᵣ', u: 'ᵤ', v: 'ᵥ',
};

const isSimple = (s: string) => /^[\w.·×−-]+$/.test(s);
const isParenthesized = (s: string) => {
  if (!s.startsWith('(') || !s.endsWith(')')) return false;
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')' && --depth === 0 && i < s.length - 1) return false;
  }
  return depth === 0;
};
const wrap = (s: string) => (isSimple(s) || isParenthesized(s) ? s : `(${s})`);

function script(text: string, map: Record<string, string>, marker: string): string {
  if (!text) return '';
  const chars = [...text];
  return chars.length > 0 && chars.every((c) => map[c])
    ? chars.map((c) => map[c]).join('')
    : `${marker}${wrap(text)}`;
}



function render($: Api, node: Selection): string {
  const kids = (el: Selection): string =>
    el.contents().toArray().map((c) => renderAny($, c)).join('');
  const child = (name: string): string => {
    const el = node.children(name).first();
    return el.length ? kids(el) : '';
  };
  const name = (node.get(0) as { name?: string } | undefined)?.name;
  switch (name) {
    case 'm:t':
      return node.text();
    case 'm:sSup':
      return child('m\\:e') + script(child('m\\:sup'), SUP, '^');
    case 'm:sSub':
      return child('m\\:e') + script(child('m\\:sub'), SUB, '_');
    case 'm:sSubSup':
      return child('m\\:e') + script(child('m\\:sub'), SUB, '_') + script(child('m\\:sup'), SUP, '^');
    case 'm:f':
      return `${wrap(child('m\\:num'))}/${wrap(child('m\\:den'))}`;
    case 'm:limLow':
      { const lim = child('m\\:lim'); return child('m\\:e') + (lim ? `_${wrap(lim)}` : ''); }
    case 'm:limUpp':
      { const lim = child('m\\:lim'); return child('m\\:e') + (lim ? `^${wrap(lim)}` : ''); }
    case 'm:rad': {
      const deg = child('m\\:deg');
      return `${deg ? script(deg, SUP, '^') : ''}√(${child('m\\:e')})`;
    }
    case 'm:d': {
      const pr = node.children('m\\:dPr').first();
      const beg = pr.children('m\\:begChr').attr('m:val') ?? '(';
      const end = pr.children('m\\:endChr').attr('m:val') ?? ')';
      const sep = pr.children('m\\:sepChr').attr('m:val') ?? '|';
      const parts = node.children('m\\:e').toArray().map((e) => kids($(e)));
      return beg + parts.join(sep) + end;
    }
    case 'm:nary': {
      const chr = node.children('m\\:naryPr').first().children('m\\:chr').attr('m:val') ?? '∫';
      const lo = child('m\\:sub');
      const hi = child('m\\:sup');
      return `${chr}${lo ? script(lo, SUB, '_') : ''}${hi ? script(hi, SUP, '^') : ''}${child('m\\:e')}`;
    }
    case 'm:func':
      return `${child('m\\:fName')}${child('m\\:e')}`;
    default:
      // Property blocks only carry formatting; render everything else in order.
      if (name && /Pr$/.test(name)) return '';
      return kids(node);
  }
}

function renderAny($: Api, el: Parameters<Api>[0]): string {
  const n = el as { type?: string; data?: string };
  if (n.type === 'text') return n.data ?? '';
  if (n.type !== 'tag') return '';
  return render($, $(el));
}

const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replace every <m:oMath>...</m:oMath> in the XML with a plain text run. */
export function linearizeOmml(xml: string): string {
  if (!xml.includes('<m:oMath')) return xml;
  return xml.replace(/<m:oMath(?:\s[^>]*)?>[\s\S]*?<\/m:oMath>/g, (frag) => {
    const $ = cheerio.load(frag, { xmlMode: true });
    const text = $('m\\:oMath').first().contents().toArray().map((c) => renderAny($, c)).join('');
    return `<w:r><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
  });
}

/** Return a copy of the DOCX buffer with equations converted to text runs. */
export async function replaceOmmlInDocx(buffer: Buffer): Promise<Buffer> {
  const zip = await JSZip.loadAsync(buffer);
  const entry = zip.file('word/document.xml');
  if (!entry) return buffer;
  const xml = await entry.async('string');
  const out = linearizeOmml(xml);
  if (out === xml) return buffer;
  zip.file('word/document.xml', out);
  return zip.generateAsync({ type: 'nodebuffer' });
}
