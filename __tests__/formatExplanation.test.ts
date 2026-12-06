import { describe, it, expect } from 'vitest';
import { formatExplanationHtml, wrapTablesForScroll } from '@/lib/formatExplanation';

describe('formatExplanationHtml & wrapTablesForScroll', () => {
  it('wraps tables once in .qbank-table-scroll and is idempotent across repeated calls', () => {
    const raw = `
      <p>Comparison of transplant rejection mechanisms:</p>
      <table style="width: 980px; min-width: 900px;" width="980">
        <colgroup><col style="width: 300px" /><col width="400" /></colgroup>
        <thead><tr><th style="width: 300px">Type</th><th nowrap>Mechanism</th></tr></thead>
        <tbody><tr><td width="300">Hyperacute</td><td>Preformed antibodies</td></tr></tbody>
      </table>
    `;

    const once = formatExplanationHtml(raw);
    const twice = formatExplanationHtml(once);
    const thrice = formatExplanationHtml(twice);

    expect(once.match(/class="qbank-table-scroll"/g)?.length).toBe(1);
    expect(once.match(/<table\b/g)?.length).toBe(1);
    expect(once).not.toContain('980px');
    expect(once).not.toContain('900px');
    expect(once).not.toContain('300px');
    expect(once).not.toContain('<colgroup');
    expect(once).not.toContain('<col');
    expect(once).not.toContain('nowrap');
    expect(twice).toBe(once);
    expect(thrice).toBe(once);
  });

  it('collapses legacy overflow-x-auto + nested .qbank-table-scroll wrappers cleanly without eating outer divs', () => {
    const legacy = `
      <div class="explanation-card">
        <div class="my-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div class="qbank-table-scroll">
            <div class="qbank-table-scroll">
              <table class="w-full"><tr><td>Cell 1</td><td>Cell 2</td></tr></table>
            </div>
          </div>
        </div>
      </div>
    `;

    const cleaned = wrapTablesForScroll(legacy);
    expect(cleaned.match(/class="qbank-table-scroll"/g)?.length).toBe(1);
    expect(cleaned).not.toContain('overflow-x-auto');
    expect(cleaned).toContain('<div class="explanation-card">');
    expect(cleaned.trim().endsWith('</div>')).toBe(true);
    // Count opening vs closing </div> tags to ensure perfect balance
    expect(cleaned.match(/<div\b/g)?.length).toBe(cleaned.match(/<\/div>/g)?.length);
  });

  it('keeps non-table text and section headers word-exact without adding extra words or emojis across repeated runs', () => {
    const raw = `
      <p><strong>Educational Objective:</strong> Understand graft rejection.</p>
      <p><strong>Clinical Pearl:</strong> Hyperacute rejection occurs within minutes.</p>
      <p><strong>Mnemonic:</strong> ABC stands for something.</p>
      <p><strong>Figure 1:</strong> Renal biopsy showing thrombosis.</p>
    `;
    const once = formatExplanationHtml(raw);
    const twice = formatExplanationHtml(once);

    expect(once).toContain('Educational Objective:');
    expect(once).toContain('Understand graft rejection.');
    expect(once).toContain('Clinical Pearl:');
    expect(once).toContain('Hyperacute rejection occurs within minutes.');
    expect(once).toContain('Mnemonic:');
    expect(once).toContain('ABC stands for something.');
    expect(once).toContain('Figure 1:');
    expect(once).toContain('Renal biopsy showing thrombosis.');
    // Ensure zero injected words or emojis
    expect(once).not.toContain('Exhibit');
    expect(once).not.toContain('Memory Anchor');
    expect(once).not.toContain('💡');
    expect(once).not.toContain('🧠');
    expect(twice).toBe(once);
  });
});
