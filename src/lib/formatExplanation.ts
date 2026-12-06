/**
 * Enterprise Clinical Explanation Formatter
 *
 * Takes raw explanation HTML (from DOCX imports or rich text editors) and formats it
 * into an authentic, professional medical board interface:
 * - Figure captions: Small, italicized, styled clinical exhibit callouts with camera icon
 * - Medical comparison tables: Idempotent responsive overflow containers with clean cell wrapping
 * - Educational Objectives & Clinical Pearls: Distinct high-yield alert cards
 * - Mnemonics: Memory recall highlight boxes
 */

const STRIP_FIXED_WIDTH_STYLE_RE = /\b(?:min-width|max-width|width|white-space)\s*:\s*[^;"]+;?/gi;

function cleanTableTagAttrs(attrs: string): string {
  // Keep useful attributes (class/id/colspan/rowspan/scope/align) while removing fixed widths
  // that Word or TipTap inline onto <table>, <col>, <th>, or <td>.
  let cleaned = attrs
    .replace(/\s+width\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+nowrap(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/gi, '')
    .replace(/\s+style\s*=\s*"([^"]*)"/gi, (_, styleVal: string) => {
      const next = styleVal.replace(STRIP_FIXED_WIDTH_STYLE_RE, '').trim();
      return next ? ` style="${next}"` : '';
    })
    .replace(/\s+style\s*=\s*'([^']*)'/gi, (_, styleVal: string) => {
      const next = styleVal.replace(STRIP_FIXED_WIDTH_STYLE_RE, '').trim();
      return next ? ` style='${next}'` : '';
    });
  return cleaned;
}

function cleanTableInnerHtml(tableInner: string): string {
  return tableInner
    .replace(/<colgroup[\s\S]*?<\/colgroup>/gi, '')
    .replace(/<col\b[^>]*\/?>/gi, '')
    .replace(/<(tr|th|td)(\s+[^>]*)?>/gi, (_, tag: string, attrs = '') => {
      const cleaned = cleanTableTagAttrs(attrs);
      return `<${tag}${cleaned}>`;
    });
}

/**
 * Wraps every <table> in a single `.qbank-table-scroll` container and strips fixed pixel widths
 * from table/cell attributes so wide comparison tables scroll cleanly inside their container
 * without breaking surrounding grids or cards. Safe & idempotent on already-formatted HTML.
 */
export function wrapTablesForScroll(rawHtml: string): string {
  if (!rawHtml || typeof rawHtml !== 'string' || !/<table[\s>]/i.test(rawHtml)) {
    return rawHtml || '';
  }

  // Collapse any legacy double-wrappers (`<div class="... overflow-x-auto ..."><div class="qbank-table-scroll"><table...`)
  // or nested `.qbank-table-scroll` wrappers one layer at a time so parent `</div>` tags are never consumed.
  let html = rawHtml;
  let prev: string;
  do {
    prev = html;
    html = html
      .replace(
        /<div\b[^>]*class\s*=\s*["'][^"']*\boverflow-x-auto\b[^"']*["'][^>]*>\s*(<table[\s\S]*?<\/table>)\s*<\/div>/gi,
        '$1'
      )
      .replace(
        /<div\b[^>]*class\s*=\s*["'][^"']*\bqbank-table-scroll\b[^"']*["'][^>]*>\s*(<table[\s\S]*?<\/table>)\s*<\/div>/gi,
        '$1'
      );
  } while (html !== prev);

  html = html.replace(/<table(?:\s+[^>]*)?>([\s\S]*?)<\/table>/gi, (_, tableInner: string) => {
    const cleanedInner = cleanTableInnerHtml(tableInner);
    return `<div class="qbank-table-scroll"><table class="qbank-table w-full text-left border-collapse text-xs md:text-sm">${cleanedInner}</table></div>`;
  });

  return html;
}

export function formatExplanationHtml(rawHtml: string): string {
  if (!rawHtml || typeof rawHtml !== 'string') return '';

  let html = rawHtml;

  // 1. Transform Figure / Exhibit / Image / Table captions (formatting & size only, word-exact):
  // Matches: <p><em>Figure 1: ...</em></p> or <p>Figure 1: ...</p> or <p>Exhibit/Image/Table 1: ...</p>
  html = html.replace(
    /<p(?:\s+[^>]*)?>\s*((?:<em>)?\s*(?:<strong>)?\s*(?:Figure|Fig\.|Exhibit|Image|Table)\s*[\d\.]*[\s\S]*?)\s*<\/p>/gi,
    (match, captionHtml: string) => {
      // Only style standalone captions (e.g. "Figure 4.1: ...", "Fig. 2 ...", "Table 3: ...")
      const plainCheck = captionHtml.replace(/<[^>]+>/g, '').trim();
      if (!/^(?:Figure|Fig\.|Exhibit|Image|Table)\s*[\d\.]+(?::|\s|$)/i.test(plainCheck)) {
        return match;
      }
      return `<div class="clinical-figure-caption my-3 rounded-lg border border-slate-200/80 bg-slate-50/90 px-3.5 py-2 text-xs italic leading-relaxed text-slate-600 shadow-2xs select-text font-sans">${captionHtml.trim()}</div>`;
    }
  );

  // 2. Transform Educational Objectives / Clinical Pearls into rich cards (word-exact label)
  html = html.replace(
    /<p(?:\s+[^>]*)?>\s*(?:<strong>)?\s*(Educational\s*Objective:?)\s*(?:<\/strong>)?\s*([\s\S]*?)<\/p>/gi,
    (match, label: string, content: string) => `
      <div class="clinical-callout clinical-callout-objective my-6 rounded-xl border border-teal-200 bg-teal-50/60 p-4.5 text-slate-900 shadow-xs">
        <div class="flex items-center gap-2 mb-2">
          <span class="h-2 w-2 rounded-full bg-teal-600"></span>
          <span class="font-mono text-[11px] uppercase tracking-wider text-teal-900 font-bold">${label.trim()}</span>
        </div>
        <div class="text-sm leading-relaxed text-teal-950 font-medium pl-4 border-l-2 border-teal-500">
          ${content}
        </div>
      </div>
    `
  );

  html = html.replace(
    /<p(?:\s+[^>]*)?>\s*(?:<strong>)?\s*(Clinical\s*Pearl:?)\s*(?:<\/strong>)?\s*([\s\S]*?)<\/p>/gi,
    (match, label: string, content: string) => `
      <div class="clinical-callout clinical-callout-pearl my-6 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4.5 text-slate-900 shadow-xs">
        <div class="flex items-center gap-2 mb-2">
          <span class="font-mono text-[11px] uppercase tracking-wider text-emerald-900 font-bold">${label.trim()}</span>
        </div>
        <div class="text-sm leading-relaxed text-emerald-950 font-medium pl-4 border-l-2 border-emerald-500">
          ${content}
        </div>
      </div>
    `
  );

  // 3. Transform Mnemonic Callouts (word-exact label):
  html = html.replace(
    /<p(?:\s+[^>]*)?>\s*(?:<strong>)?\s*(Mnemonic:?)\s*(?:<\/strong>)?\s*([\s\S]*?)<\/p>/gi,
    (match, label: string, content: string) => `
      <div class="clinical-callout clinical-callout-mnemonic my-4 rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-amber-950 shadow-2xs">
        <span class="font-mono text-[10.5px] uppercase tracking-wider font-bold text-amber-800 block mb-1">
          ${label.trim()}
        </span>
        <span class="text-sm font-semibold tracking-wide text-amber-900">
          ${content}
        </span>
      </div>
    `
  );

  // 4. Transform Section Headers (e.g. <strong>Hypersensitivity Reactions...</strong> on their own line)
  // Tables are matched first and returned untouched: a bold word in a header cell is a column label,
  // not a section heading.
  html = html.replace(
    /(<table[\s\S]*?<\/table>)|<p(?:\s+[^>]*)?>\s*<strong>([A-Z][^<]{3,60})<\/strong>\s*<\/p>/g,
    (match, table, title) => {
      if (table || /^(?:Figure|Exhibit|Table|Answer|Option|Mnemonic|Question)/i.test(title)) {
        return match;
      }
      return `
        <div class="mt-6 mb-3 flex items-center gap-2 border-b border-slate-200 pb-1.5">
          <span class="h-1.5 w-1.5 rounded-full bg-teal-600"></span>
          <h4 class="font-sans text-sm md:text-base font-bold text-slate-900 tracking-tight">
            ${title}
          </h4>
        </div>
      `;
    }
  );

  // 5. Wrap every table in a single idempotent responsive `.qbank-table-scroll` container
  html = wrapTablesForScroll(html);

  return html;
}
