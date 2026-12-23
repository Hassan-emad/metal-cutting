// Keeps content, figures and exam data in step with each other.
import katex from 'katex';
import { describe, expect, it } from 'vitest';
import exam from '../../content/exam-2025.json';
import wear from '../../content/wear-types.json';
import { stepsAr } from '../figures/ar';
import type { Chapter } from './types';
import { render, renderPanel, type Fig } from '../figures/kit';
import { chapters } from './chapters';
import { came } from './past';
import { cover, extraFigures, learn } from './extra';
import { markTex, symbolOf } from './symbols';
import { notice } from '../figures/notice';
import { toTex } from './text';
const files = import.meta.glob<Chapter>('../../content/L*.json', { eager: true, import: 'default' });
const figs = import.meta.glob<Record<string, Fig[]>>('../figures/L*.ts', { eager: true, import: 'default' });
const all = chapters.map(c => ({ meta: c, c: files[`../../content/${c.id}.json`], f: figs[`../figures/${c.id}.ts`] }));
describe.each(all)('$meta.id', ({ meta, c, f }) => {
  it('has every sheet question', () => { expect(c.sheetQuestions).toHaveLength(meta.questions); c.sheetQuestions.forEach((q, i) => { expect(q.id).toBe(`${meta.id.toLowerCase()}-q${i + 1}`); expect(q.answerEn.length).toBeGreaterThan(0); }); });
  it('has every figure', () => {
    const ids = [...c.figures.map(x => x.id), ...c.sheetQuestions.flatMap(q => [...q.figures, ...(extraFigures[q.id] ?? []).flatMap(x => x.ids)]), ...(extraFigures[meta.id] ?? []).flatMap(x => x.ids)];
    ids.forEach(id => expect(f[id]?.length, id).toBeGreaterThan(0));
  });
  it('draws without broken numbers', () => { Object.values(f).flat().forEach(g => { const s = render(g) + g.steps.map((_, i) => renderPanel(g, i)).join(''); expect(s, g.id).not.toMatch(/NaN|undefined|Infinity/); expect(g.slide).toMatch(/^L\d-\d\d$/); }); });
  it('has valid formulas', () => { for (const m of JSON.stringify(c).matchAll(/\$([^$]+)\$/g)) expect(() => katex.renderToString(markTex(toTex(JSON.parse(`"${m[1]}"`))), { throwOnError: true, strict: false, trust: true })).not.toThrow(); });
  it('has a "What to notice" line for every figure', () => { for (const g of Object.values(f).flat()) { expect(notice[g.id]?.[0], g.id).toMatch(/^[A-Z][^\u0600-\u06ff]+\.$/); expect(notice[g.id][1], g.id).toMatch(/[\u0600-\u06ff]/); } });
  it('explains every symbol in its figures', () => { for (const g of Object.values(f).flat()) for (const m of render(g).matchAll(/data-s="([^"]+)"/g)) if (!/^[ABCD\d]$|β−|φ−| − |°/.test(m[1])) expect(symbolOf(meta.id, m[1]), `${g.id}: ${m[1]}`).toBeTruthy(); });
  it('has a correct option in every quiz item', () => c.quiz.forEach(q => expect(q.optionsEn[q.correctIndex], q.questionEn).toBeTruthy()));
});
it('exam answers exist and are marked', () => {
  const ids = all.flatMap(a => a.c.sheetQuestions.map(q => q.id));
  exam.written.forEach(w => { if ('answerFrom' in w) { expect(ids).toContain(w.answerFrom); expect(came[w.answerFrom!]).toContain('Final 2025'); } });
  expect(all.flatMap(a => a.c.quiz).filter(q => q.source === 'Final 2025')).toHaveLength(29);
});

describe('English everywhere', () => {
  const has = (s?: string) => !!s && s.trim().length > 3 && /[A-Za-z$]/.test(s) && !/[\u0600-\u06ff]/.test(s);
  it.each(all)('$meta.id: every section, warning, answer and quiz reason has English', ({ c }) => {
    for (const s of c.sections) {
      expect(s.explanationEn.length + (s.table?.length ?? 0) + (s.mechanisms?.length ?? 0), s.headingEn).toBeGreaterThan(0);
      for (const l of s.explanationEn) expect(has(l), l).toBe(true);
      if (s.trapAr) expect(has(s.trapEn), 'warning in ' + s.headingEn).toBe(true);
      for (const m of s.mechanisms ?? []) expect(has(m.answerEn), m.id).toBe(true);
    }
    for (const k of c.keyPoints) expect(has(k.en), k.en).toBe(true);
    for (const q of c.sheetQuestions) { expect(q.answerEn.length, q.id).toBeGreaterThan(0); expect(has(q.explanationEn), q.id).toBe(true); }
    for (const q of c.quiz) expect(has(q.whyEn), q.questionEn).toBe(true);
  });
  it.each(all)('$meta.id: every figure step has English and Arabic', ({ f }) => {
    for (const g of Object.values(f).flat()) {
      expect(stepsAr[g.id]?.length, g.id).toBe(g.steps.length);
      for (const s of g.steps) expect(has(s.do), `${g.id}: ${s.do}`).toBe(true);
      for (const a of stepsAr[g.id]) expect(/[\u0600-\u06ff]/.test(a), a).toBe(true);
    }
  });
  it('wear types have English', () => { for (const w of wear) expect(has(w.explanationEn), w.id).toBe(true); });
  it.each(all)('$meta.id: the number of Final 2025 items is right', ({ meta, c }) => {
    const written = exam.written.filter(w => ((w as { answerFrom?: string }).answerFrom ?? 'l4').slice(0, 2).toUpperCase() === meta.id).length;
    expect(meta.final).toBe(c.quiz.filter(q => q.source === 'Final 2025').length + written);
  });
  it.each(all)('$meta.id: the Learn tab figures and the cover exist', ({ meta, f }) => { const l = learn[meta.id]; for (const k of [l.main, cover[meta.id], ...(l.key ?? []), ...l.sections.flatMap(s => s ?? [])]) expect(f[k]?.length, k).toBeGreaterThan(0); });
});
