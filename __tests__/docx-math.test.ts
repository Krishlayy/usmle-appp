import { describe, it, expect } from 'vitest';
import { linearizeOmml } from '../src/lib/docxMath';

const run = (t: string) => `<m:r><w:rPr/><m:t xml:space="preserve">${t}</m:t></m:r>`;
const wrapMath = (inner: string) => `<w:p><m:oMath>${inner}</m:oMath></w:p>`;
const text = (xml: string) =>
  [...xml.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('|');

describe('linearizeOmml', () => {
  it('keeps plain math text', () => {
    expect(text(linearizeOmml(wrapMath(run('350mg/20mg/L=17.5L'))))).toBe('350mg/20mg/L=17.5L');
  });
  it('renders superscripts', () => {
    const sup = `<m:sSup><m:sSupPr/><m:e>${run('10')}</m:e><m:sup>${run('2')}</m:sup></m:sSup>`;
    expect(text(linearizeOmml(wrapMath(sup)))).toBe('10²');
  });
  it('falls back to _x when no Unicode subscript exists', () => {
    const sub = `<m:sSub><m:sSubPr/><m:e>${run('V')}</m:e><m:sub>${run('d')}</m:sub></m:sSub>`;
    expect(text(linearizeOmml(wrapMath(sub)))).toBe('V_d');
  });
  it('renders fractions', () => {
    const f = `<m:f><m:fPr/><m:num>${run('a')}</m:num><m:den>${run('b+c')}</m:den></m:f>`;
    expect(text(linearizeOmml(wrapMath(f)))).toBe('a/(b+c)');
  });
  it('leaves xml without equations untouched', () => {
    expect(linearizeOmml('<w:p/>')).toBe('<w:p/>');
  });
});
