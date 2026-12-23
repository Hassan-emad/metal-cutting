// How far the student is. Everything is counted from the saved keys listed in store.ts.
import { activities } from './activities';
import { chapters, sheetNo } from './chapters';
import { lessons } from './lessons';
import { link, steps, type StepId } from './route';
import type { Last } from './place';
import { get, set } from './store';

export type Count = [done: number, all: number];
/** The drawings that count for the Draw step: the figures listed in content/. */
export const drawings: Record<string, string[]> = {
  L1: ['mill2', 'drillream', 'shapeplan', 'turntypes'], L2: ['machine', 'counter', 'frames', 'collets', 'holders'], L4: ['merchant', 'cut', 'velocity', 'ortho', 'turnforces'], L5: ['refplane', 'section', 'motions', 'kr2', 'rake2', 'flank2'],
  L6: ['formation', 'zones', 'chips3', 'stress', 'breakers'], L7: ['wearmap', 'wearsec'], L8: ['wearcurve', 'speeds'], L9: ['fluids', 'apply'],
};
const count = <T,>(a: T[], f: (x: T) => boolean): Count => [a.filter(f).length, a.length];
export function progress(id: string): Record<StepId, Count> {
  const seen = get<string[]>('seen.' + id, []), did = get<string[]>('did.' + id, []), q = chapters.find(c => c.id === id)!.questions;
  return {
    learn: count(lessons[id], l => seen.includes(l.id)), draw: count(drawings[id], k => get('drawn.' + k, false)),
    practise: count(activities[id], a => a.id === 'quiz' ? get<Count | null>('quiz.' + id, null) !== null : did.includes(a.id)),
    questions: count(Array.from({ length: q }, (_, i) => i + 1), i => get(`rev.${id.toLowerCase()}-q${i}`, false)),
  };
}
export const full = ([a, b]: Count) => a >= b;
/** 0 to 1: the four steps count the same. */
export const share = (p: Record<StepId, Count>) => steps.reduce((s, x) => s + p[x.id][0] / p[x.id][1], 0) / steps.length;
const add = (k: string, v: string[]) => { const a = get<string[]>(k, []), b = [...new Set([...a, ...v])]; if (b.length > a.length) set(k, b); };
export const finishLesson = (id: string, ...l: string[]) => add('seen.' + id, l);
export const finishActivity = (id: string, a: string) => add('did.' + id, [a]);

/** "Lesson 3 of 9: The planes", "Practise: Power problem"... for the Continue button. */
export function describe(l: Last): string {
  const s = steps.find(x => x.id === l.tab) ?? steps[0];
  if (s.id === 'learn') { if (l.item === 'all') return 'Learn, all lessons on one page'; const i = Math.max(0, lessons[l.id].findIndex(x => x.id === l.item)); return `Lesson ${i + 1} of ${lessons[l.id].length}: ${lessons[l.id][i].t}`; }
  if (s.id === 'practise') { const a = activities[l.id].find(x => x.id === l.item); return a ? `Practise: ${a.name}` : 'Practise'; }
  if (s.id === 'questions') return l.item ? `Sheet question ${sheetNo(l.id, +l.item.split('-q')[1])}` : 'Sheet questions';
  return l.item ? 'Draw: practise a drawing' : 'Draw';
}
export const hrefOf = (l: Last) => link(l.id, (steps.find(x => x.id === l.tab) ?? steps[0]).id, l.item);
