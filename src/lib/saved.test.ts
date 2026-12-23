// Saved progress must survive updates, and the lessons must hold all the content.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Fig } from '../figures/kit';
import type { Anim } from '../anim/motion';
import { activities, problems } from './activities';
import { chapters, sheetNo } from './chapters';
import { motions } from './extra';
import { can, lessons } from './lessons';
import { link, parse } from './route';
import type { Chapter } from './types';

const files = import.meta.glob<Chapter>('../../content/L*.json', { eager: true, import: 'default' });
const figs = import.meta.glob<Record<string, Fig[]>>('../figures/L*.ts', { eager: true, import: 'default' });
const anims = import.meta.glob<Record<string, Anim[]>>('../anim/L*.ts', { eager: true, import: 'default' });
const ids = chapters.map(c => c.id);
class Box { m = new Map<string, string>(); full = false; get length() { return this.m.size; } key(i: number) { return [...this.m.keys()][i] ?? null; } getItem(k: string) { return this.m.get(k) ?? null; } setItem(k: string, v: string) { if (this.full) throw new Error('quota'); this.m.set(k, v); } removeItem(k: string) { this.m.delete(k); } }
/** Opens the site: a fresh copy of the store on top of this localStorage. */
const open = async (box: unknown) => { vi.resetModules(); vi.stubGlobal('localStorage', box); return { ...await import('./store'), ...await import('./progress') }; };
beforeEach(() => vi.unstubAllGlobals());

describe('saved progress', () => {
  it('loads everything saved by version 1', async () => {
    const exam = { mode: 'final', keys: ['L4-0', 'L4-1'], start: 5, a: { 'L4-0': 2 }, self: { 'Q3-1': 'part' } };
    const box = new Box(); Object.entries({ theme: 'dark', arabic: 'false', last: '{"id":"L5","tab":"figures"}', 'rev.l4-q1': 'true', 'rev.l9-q8': 'true', 'quiz.L4': '[7,9]', exam: JSON.stringify(exam) }).forEach(([k, v]) => box.setItem('mc.' + k, v));
    const s = await open(box);
    expect(s.get('v', 0)).toBe(2); expect(box.getItem('mc.theme')).toBe('dark'); expect(s.get('arabic', true)).toBe(false);
    expect(s.get('last', null)).toEqual({ id: 'L5', tab: 'draw' }); expect(s.get('exam', null)).toEqual(exam);
    expect(s.progress('L4').questions).toEqual([1, 8]); expect(s.progress('L4').practise[0]).toBe(1); expect(s.progress('L9').questions).toEqual([1, 8]);
  });
  it.each([['learn', 'learn', undefined], ['figures', 'draw', undefined], ['try', 'practise', undefined], ['questions', 'questions', undefined], ['quiz', 'practise', 'quiz']])('turns the old tab %s into %s', async (tab, step, item) => {
    const { convert } = await open(new Box()), l = JSON.parse(convert({ last: JSON.stringify({ id: 'L4', tab }) }).last); expect(l).toEqual({ id: 'L4', tab: step, ...(item && { item }) });
  });
  it('leaves data of this version alone, and does not break on damaged data', async () => {
    const { convert } = await open(new Box()), d = { v: '2', last: '{"id":"L4","tab":"draw","y":80}', 'drawn.merchant': 'true' }; expect(convert(d)).toEqual(d); expect(convert({ last: '{oops' }).last).toBeUndefined();
    const box = new Box(); box.setItem('mc.v', '2'); box.setItem('mc.exam', '{oops'); expect((await open(box)).get('exam', null)).toBeNull();
  });
  it('saves at once and reads it after a reload', async () => { const box = new Box(), a = await open(box); a.finishLesson('L4', 'start', 'chip'); a.finishActivity('L4', 'power'); a.set('quizrun.L4', { 0: 1 }); const b = await open(box); expect(b.progress('L4').learn[0]).toBe(2); expect(b.progress('L4').practise[0]).toBe(1); expect(b.get('quizrun.L4', {})).toEqual({ 0: 1 }); });
  it('still works when saving is blocked or the storage is full', async () => {
    const no = () => { throw new Error('blocked'); }, a = await open({ get length() { return no(); }, key: no, getItem: no, setItem: no, removeItem: no }); a.set('at.L4', 'chip'); expect(a.get('at.L4', '')).toBe('chip');
    const box = new Box(), b = await open(box); b.set('at.L4', 'chip'); box.full = true; b.set('at.L4', 'power'); expect(b.get('at.L4', '')).toBe('power');
  });
  it('clears the progress but keeps the settings', async () => { const box = new Box(), s = await open(box); s.set('arabic', false); s.setTheme('dark'); s.set('rev.l4-q1', true); s.set('exams', [1]); s.clearProgress(); expect([...box.m.keys()].sort()).toEqual(['mc.arabic', 'mc.theme', 'mc.v']); });
  // These ids are on students' devices. A change here loses progress: add a step in convert() first.
  it('keeps every saved id', () => expect({ lessons: Object.fromEntries(ids.map(i => [i, lessons[i].map(l => l.id).join(' ')])), activities: Object.fromEntries(ids.map(i => [i, activities[i].map(a => a.id).join(' ')])) }).toMatchSnapshot());
});

describe('links', () => {
  it('opens old links', () => {
    expect(parse('#l4')).toMatchObject({ id: 'L4', step: 'learn' }); expect(parse('#l4/figures')).toMatchObject({ step: 'draw' }); expect(parse('#l4/try')).toMatchObject({ step: 'practise', item: undefined });
    expect(parse('#l4/quiz')).toMatchObject({ step: 'practise', item: 'quiz' }); expect(parse('#l4-q1')).toMatchObject({ step: 'questions', item: 'l4-q1' }); expect(parse('#l2-q11')).toMatchObject({ id: 'L2', item: 'l2-q11' });
    for (const h of ['', '#home', '#l3', '#nothing', '#l4x']) expect(parse(h).page).toBe('home');
  });
  it('reads its own links', () => { for (const i of ids) { lessons[i].forEach(l => expect(parse(link(i, 'learn', l.id))).toMatchObject({ id: i, step: 'learn', item: l.id })); activities[i].forEach(a => expect(parse(link(i, 'practise', a.id))).toMatchObject({ step: 'practise', item: a.id })); expect(parse(link(i, 'questions', i.toLowerCase() + '-q2'))).toMatchObject({ step: 'questions', item: i.toLowerCase() + '-q2' }); } });
  it('numbers the questions as on the sheets', () => { expect(sheetNo('L2', 1)).toBe('Q7'); expect(sheetNo('L4', 4)).toBe('P1'); expect(sheetNo('L8', 4)).toBe('Q8'); expect(sheetNo('L8', 5)).toBe('Ex1'); expect(sheetNo('L9', 8)).toBe('Q16'); });
});

describe.each(ids)('lessons of %s', id => {
  const c = files[`../../content/${id}.json`], f = figs[`../figures/${id}.ts`], an = anims[`../anim/${id}.ts`], l = lessons[id];
  it('are short and start and end the same way', () => { expect(l.length).toBeGreaterThanOrEqual(5); expect(l.length).toBeLessThanOrEqual(10); expect(l[0].id).toBe('start'); expect(l.at(-1)!.id).toBe('summary'); expect(new Set(l.map(x => x.id)).size).toBe(l.length); expect(can[id]).toHaveLength(3); });
  it('leave no content out', () => {
    // L5: the first line of section 0 repeats key point 1. L7: key points 3 to 6 repeat the mechanisms, which have their own lessons.
    c.keyPoints.forEach((_, i) => (id === 'L7' && i > 2) || expect(l.some(x => x.kp?.includes(i)), 'key point ' + i).toBe(true));
    c.sections.forEach((s, i) => { const of = l.filter(x => x.s?.i === i), has = (r: 'e' | 'a', k: number) => of.some(x => !x.s![r] || (k >= x.s![r]![0] && k <= x.s![r]![1]));
      expect(of.length, s.headingEn).toBeGreaterThan(0); s.explanationEn.forEach((t, k) => (id === 'L5' && i + k === 0) || expect(has('e', k), t).toBe(true)); s.explanationAr.forEach((t, k) => expect(has('a', k), t).toBe(true));
      if (s.table) expect(of.some(x => x.s!.table), s.headingEn + ' table').toBe(true); if (s.trapEn) expect(of.some(x => x.s!.trap), s.headingEn + ' warning').toBe(true); s.mechanisms?.forEach(m => expect(l.some(x => x.mechs?.includes(m.id)), m.id).toBe(true)); });
    (motions[id] ?? []).forEach(m => an[m.id].forEach(a => expect(l.some(x => x.motion === m.id && (!x.only || x.only.includes(a.id))), a.id).toBe(true)));
  });
  it('and activities use figures that exist', () => { for (const x of l) for (const y of x.fig?.split(',') ?? []) { const [k, n] = y.split(':'); expect(f[k]?.[n ? +n : 0], y).toBeTruthy(); } activities[id].forEach(a => expect(f[a.pic]?.[0], a.pic).toBeTruthy()); l.forEach(x => x.go && expect(activities[id].some(a => a.id === x.go![0])).toBe(true)); expect(activities[id].at(-1)!.id).toBe('quiz'); expect(activities[id].at(-1)!.en).toContain(`${c.quiz.length} questions`); });
});
it('problem links exist', () => problems.forEach(([c, a]) => expect(activities[c].some(x => x.id === a)).toBe(true)));
