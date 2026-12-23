import { Rich } from './text';
// Past exams, their badges and PDFs, and the Formulas page.
import { readdirSync, readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import katex from 'katex';
import { describe, expect, it } from 'vitest';
import cases from '../../content/test-cases.json';
import type { Fig } from '../figures/kit';
import { PrintPaper } from '../components/PastPaper';
import { solveOrthogonal } from './calc';
import { chapters } from './chapters';
import { forcePath, groups, meanings, needs, taylorPath } from './formulas';
import { again, badge, came, counts, finalWritten, pastExams, pdfOf, solve } from './past';
import { parse } from './route';
import { markTex } from './symbols';
import { toTex } from './text';
import type { Chapter } from './types';

const files = import.meta.glob<Chapter>('../../content/L*.json', { eager: true, import: 'default' }), all = chapters.map(c => files[`../../content/${c.id}.json`]);
const figFiles = Object.values(import.meta.glob<Record<string, Fig[]>>('../figures/L*.ts', { eager: true, import: 'default' })), figs = Object.assign({}, ...figFiles) as Record<string, Fig[]>;
const papers = pastExams.map(e => solve(e, all)), text = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const valid = (s: string) => { for (const m of s.matchAll(/\$([^$]+)\$/g)) expect(() => katex.renderToString(markTex(toTex(m[1])), { throwOnError: true, strict: false, trust: true }), m[1]).not.toThrow(); };

it('figure groups have different ids in every chapter', () => { const ids = figFiles.flatMap(f => Object.keys(f)); expect(new Set(ids).size).toBe(ids.length); });

describe.each(papers)('$title', p => {
  const raw = pastExams.find(e => e.id === p.id)!;
  it('is complete', () => {
    expect(p.parts.reduce((s, x) => s + x.points, 0)).toBe(p.points);
    for (const part of p.parts) {
      if (part.groupPoints) expect(Object.values(part.groupPoints).reduce((a, b) => a + b, 0)).toBe(part.points);
      for (const q of part.objective) { expect(q.optionsEn[q.correctIndex], q.questionEn).toBeTruthy(); expect(q.whyEn).toBeTruthy(); expect(q.whyAr).toBeTruthy(); valid([q.questionEn, ...q.optionsEn, q.whyEn, q.whyAr].join(' ')); }
      for (const w of part.written) { expect(w.blocks.flat().every(Boolean) && w.blocks.flat().length, w.id).toBeGreaterThan(0); expect(w.id === 'Q3-1' || w.id === 'Q4-4' || w.ar, w.id).toBeTruthy(); w.figs.forEach(f => expect(figs[f]?.length, f).toBeGreaterThan(0)); valid(JSON.parse(JSON.stringify(w.blocks)).flat(3).filter((x: unknown) => typeof x === 'string').join(' ')); }
    }
    const n = counts(raw); expect(n.written).toBe(p.parts.flatMap(x => x.written).length); expect(n.objective).toBe(p.parts.reduce((s, x) => s + x.objective.length + x.unsettled.length, 0));
  });
  it('has no answer in the questions-only view', () => {
    const h = renderToStaticMarkup(createElement(PrintPaper, { p, figs, answers: false })), t = text(h), solved = text(renderToStaticMarkup(createElement(PrintPaper, { p, figs, answers: true })));
    expect(h).not.toMatch(/class="[^"]*(good|answer|pwhy|pans|mark)\b/); expect(t).not.toMatch(/Correct|No answer here|lecture figure/);
    // The wording of every reason and answer is in the solved view, and nowhere in the other one.
    const plain = (s: string) => text(s.replace(/\$[^$]+\$|\*\*/g, '§')).split('§').map(x => x.trim()).filter(x => x.length > 24), asked = p.parts.flatMap(x => [...x.objective.flatMap(q => [q.questionEn, ...q.optionsEn]), ...x.written.map(w => w.questionEn)]).join(' ');
    let checked = 0;
    for (const s of p.parts.flatMap(x => [...x.objective.map(q => q.whyEn), ...x.unsettled.map(u => u.noteEn), ...x.written.flatMap(w => JSON.parse(JSON.stringify(w.blocks)).flat(3).flatMap((b: string | { t: string[][] }) => typeof b === 'string' ? b : b.t.flat()) as string[])]).flatMap(plain)) {
      const piece = s.slice(0, 40).replace(/&/g, '&amp;'); if (asked.includes(piece)) continue; expect(t.includes(piece), s).toBe(false); if (solved.includes(piece)) checked++;
    }
    expect(checked).toBeGreaterThan(20);
    p.parts.forEach(x => { x.objective.forEach(q => expect(t).toContain(text(q.questionEn).slice(0, 20))); });
  });
  it('links to its PDFs under any folder', () => { for (const k of ['solved', 'questions'] as const) { expect(pdfOf(p.id, k)).toBe(`./pdf/${p.id}-${k}.pdf`); expect(readdirSync('public/pdf')).toContain(`${p.id}-${k}.pdf`); } });
});

it('Final 2025: every quiz link still points to an item of that exam', () => {
  const final = pastExams.find(e => e.id === 'final-2025')!, refs = final.parts.flatMap(p => p.objectiveFrom ?? []);
  for (const k of refs) { const [c, i] = k.split('-'); expect(all.find(x => x.id === c)?.quiz[+i]?.source, k).toBe('Final 2025'); }
  expect(new Set(refs).size).toBe(29); expect(final.parts.flatMap(p => p.writtenFrom ?? [])).toEqual(finalWritten.map(w => w.id));
  final.parts.forEach(p => p.inferredRefs?.forEach(k => expect(p.objectiveFrom).toContain(k)));
  const mech = papers.find(p => p.id === 'final-2025')!.parts.flatMap(p => p.written).find(w => w.id === 'Q5-2i')!; expect(mech.blocks[0].map(x => String(x).split(':')[0])).toEqual(['**Oxidation', '**Diffusion', '**Adhesion']);
});

describe('problem numbers', () => {
  const want: Record<string, Record<string, string>> = {
    'midterm-2025': { mu: '0.812', r: '0.8667', tc: '0.0115', phi: '49.18', vf: '65.0', vs: '80.72', HPs: '2.102', HPm: '3.234' }, 'midterm-2026': { mu: '0.812', r: '0.650', tc: '0.0231', phi: '38.15', vf: '52.0', vs: '79.11', HPs: '2.242', HPm: '3.450' },
    'final-2025': { mu: '1.628', r: '0.800', tc: '0.0100', phi: '51.60', vf: '28.00', HPs: '0.318', HPm: '0.374' },
  };
  it.each(Object.entries(want))('%s agrees with calc.ts', (id, w) => {
    const e = pastExams.find(x => x.id === id)!, q = e.parts.flatMap(p => p.written ?? []).find(x => x.given) ?? finalWritten.find(x => x.given)!, r = solveOrthogonal(q.given!) as unknown as Record<string, number>, s = JSON.stringify(q.answerEn);
    for (const [k, v] of Object.entries(w)) { expect(r[k].toFixed(v.split('.')[1].length), k).toBe(v); expect(s, k).toContain(`= ${v}`); }
    expect(s).toContain(`= ${r.F.toFixed(1)} lb`); expect(s).toContain(`= ${r.N.toFixed(1)} lb`);
  });
});

describe('badges', () => {
  it('come from the papers', () => {
    expect(came['l2-q3']).toEqual(['Midterm 2026']); expect(badge('l2-q3')).toBe('Midterm 2026'); expect(badge('l5-q2')).toBe('Came 3 times'); expect(badge('l4-q5')).toBe('Came 3 times'); expect(badge('l1-q1')).toBe('Came 2 times'); expect(badge('l6-q3')).toBe('Midterm 2025'); expect(badge('l1-q2')).toBeUndefined();
    const ids = all.flatMap(c => c.sheetQuestions.map(q => q.id)); Object.keys(came).forEach(k => expect(ids).toContain(k));
  });
  it('lose nothing that was marked before this update', () => { const F = 'Final 2025', M = 'Midterm 2026', old: Record<string, string[]> = { 'l1-q5': [F], 'l2-q4': [F, M], 'l2-q5': [F, M], 'l2-q7': [F, M], 'l4-q1': [F, M], 'l4-q5': [F, M], 'l7-q1': [F], 'l7-q2': [F], 'l8-q4': [F], 'l9-q7': [F], 'l9-q8': [F], 'l5-q2': [F], 'l5-q3': [M], 'l5-q5': [F], 'l6-q4': [F], 'l6-q10': [F] }; for (const [k, v] of Object.entries(old)) expect(came[k], k).toEqual(expect.arrayContaining(v)); });
  it('the repeated ones have a short name, most frequent first', () => { expect(again[0].exams).toHaveLength(3); again.forEach((q, i) => { expect(q.name).not.toBe(q.id); if (i) expect(q.exams.length).toBeLessThanOrEqual(again[i - 1].exams.length); }); });
});

it('links to past exams', () => {
  expect(parse('#exams')).toMatchObject({ page: 'exams', item: undefined }); expect(parse('#exams/midterm-2026')).toMatchObject({ page: 'exams', item: 'midterm-2026' }); expect(parse('#exams/midterm-2026/Q3-b')).toMatchObject({ item: 'midterm-2026', at: 'Q3-b' });
  for (const h of ['exam', 'sheets', 'formulas'] as const) expect(parse('#' + h).page).toBe(h); expect(parse('#l4/learn')).toMatchObject({ page: 'chapter', id: 'L4', step: 'learn' });
});

describe('formulas', () => {
  it.each(needs)('the way to $name starts only from the given data', n => { const have = new Set(n.given); for (const s of n.steps) { for (const u of s.uses) expect(have.has(u), `${s.find} needs ${u}`).toBe(true); expect(have.has(s.find), s.find).toBe(false); have.add(s.find); } const last = n.steps.at(-1)!; for (const s of n.steps.slice(0, -1)) expect(n.steps.some(x => x.uses.includes(s.find)), `${s.find} is not needed`).toBe(true); expect(last.f).toContain(last.find.split('_')[0]); for (const g of n.given) expect(n.steps.some(s => s.uses.includes(g)), g).toBe(true); });
  it('has all the results asked in the exams', () => expect(needs.map(n => n.id)).toEqual(['mu', 'r', 'tc', 'phi', 'vf', 'vs', 'Fs', 'Fn', 'HPs', 'HPm', 'rpm', 'Q', 'P', 'n', 'C', 'T', 'V']));
  it('are valid and explain their symbols', () => { for (const g of groups) for (const x of g.items) { valid(`$${x.f}$ ${x.when} ${x.ar} ${x.trap?.join(' ') ?? ''}`); expect(new Set(meanings(x, g.at).map(m => m.key)).size).toBe(meanings(x, g.at).length); } for (const s of [...forcePath, ...taylorPath]) valid(`$${s.f}$ $${s.n}$`); expect(groups.flatMap(g => g.items).find(x => x.id === 'N')!.f).toContain('−'); expect(JSON.stringify(groups)).not.toContain('45°'); });
  it('the exam problem uses the verified numbers', () => {
    const [a, b] = cases.orthogonal.map(c => c.expected as unknown as Record<string, number>); expect(forcePath.map(s => s.id)).toEqual(['F', 'N', 'mu', 'r', 'tc', 'phi', 'vf', 'vs', 'HPs', 'HPm']);
    for (const s of forcePath) { const w = s.id === 'HPm' ? b[s.id] : a[s.id]; expect(Math.abs(s.v - w), s.id).toBeLessThan(1e-4 * Math.max(1, w)); }
    const v = Object.fromEntries(taylorPath.map(s => [s.id, s.v])); expect(v.n).toBeCloseTo(cases.taylor.n, 4); expect(v.C).toBeCloseTo(cases.taylor.C, 1); expect(v.T).toBeCloseTo(cases.taylor.lifeAt167, 2); expect(v.V).toBeCloseTo(cases.taylor.speedAt25, 2);
    const sheet = JSON.stringify(all.find(c => c.id === 'L8')!.sheetQuestions.find(q => q.id === 'l8-q4')!.answerEn); for (const s of taylorPath) expect(sheet, s.id).toContain(s.n.split(' = ').at(-1)!.replace(' m/min', ''));
  });
});

describe('Arabic', () => {
  const src = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? src(`${d}/${f.name}`) : /\.tsx$/.test(f.name) ? [`${d}/${f.name}`] : []);
  it('every Arabic element has lang and dir, so the switch hides it', () => {
    for (const f of src('src')) { const s = readFileSync(f, 'utf8');
      for (const m of s.matchAll(/<\w+[^<>]*lang="ar"[^<>]*>/g)) expect(m[0], f).toContain('dir="rtl"');
      // Arabic written directly in a tag, or a value named ar (x.ar, about[x][1]) as its only content.
      for (const m of s.matchAll(/<([a-z]\w*)([^<>]*)>\s*(?:[^<{]*[\u0621-\u064a]|\{[\w.!]*\.(?:ar|Ar)\})/g)) expect(m[2], `${f}: ${m[0]}`).toContain('lang="ar"'); }
    expect(readFileSync('src/index.css', 'utf8')).toContain(".no-ar [lang='ar'] { display: none !important; }");
  });
  it('uses one word for workpiece', () => { const names = ['src/figures/ar.ts', 'src/figures/notice.ts', 'src/lib/symbols.ts', 'src/lib/lessons.ts', ...readdirSync('content').filter(f => f.endsWith('.json')).map(f => 'content/' + f)]; for (const f of names) { const s = readFileSync(f, 'utf8'); expect(s, f).not.toMatch(/شغلة|قطعة الشغل|الـ workpiece/); } });
});

describe('bold text with a formula inside', () => {
  const text = (s: string) => renderToStaticMarkup(createElement(Rich, { children: s })).replace(/<math[\s\S]*?<\/math>/g, '').replace(/<[^>]+>/g, '');
  it('keeps every letter and shows no stars', () => {
    expect(text('**Working plane $P_f$:** perpendicular to $P_r$ and more')).toMatch(/^Working plane .+: perpendicular to .+ and more$/);
    expect(text('**Angles in $P_r$:**')).toMatch(/^Angles in /);
  });
  it('is bold only between the stars', () => expect(renderToStaticMarkup(createElement(Rich, { children: '**a $P_f$:** plain $P_r$, end' }))).not.toMatch(/<b>[^]*plain[^]*<\/b>/));
});
