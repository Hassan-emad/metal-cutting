import { useSyncExternalStore } from 'react';
// Everything the student does is saved here at once, on their device only.
// Every key starts with "mc.". Never rename a key or an id without a step in convert().
//   v                 version of the saved data
//   theme, arabic     settings (theme is a plain word, index.html reads it before the first paint)
//   last              { id, tab, item, y }: chapter, step, lesson or activity or question, and the place on the page
//   at.L4             last lesson of the chapter        seen.L4   finished lessons
//   drawn.merchant    this drawing was practised        drawat.merchant  its open step
//   did.L4            finished activities               rev.l4-q1 this sheet question is reviewed
//   quizrun.L4        answers of the open quiz          quiz.L4   best result [right, all]
//   exam              the open mock exam with its start time    exams  past results
//   past.hide         answers are hidden on the past exams page
//   run.*, game.*     open and finished games           trainer.* open problem     hint.*  hints already used
export const VERSION = 2;
const PRE = 'mc.', SETTINGS = ['v', 'theme', 'arabic'];
const mem = new Map<string, string>(), unsaved = new Set<string>(), subs = new Set<() => void>();
let ok = true;
const tell = () => subs.forEach(f => f());
/** A value whose saving failed is newer in memory than in localStorage. */
const read = (k: string) => { if (!unsaved.has(k)) try { return localStorage.getItem(PRE + k); } catch { ok = false; } return mem.get(k) ?? null; };
function write(k: string, v: string) {
  try { localStorage.setItem(PRE + k, v); unsaved.delete(k); ok = unsaved.size === 0; } catch { mem.set(k, v); unsaved.add(k); ok = false; }
}
const parse = <T,>(v: string | null, fallback: T): T => { if (v == null) return fallback; try { return (JSON.parse(v) as T) ?? fallback; } catch { return fallback; } };
export const get = <T,>(k: string, fallback: T): T => parse(read(k), fallback);
export function set(k: string, v: unknown) { const s = JSON.stringify(v); if (s === read(k)) return; write(k, s); tell(); }
export function setTheme(t: string) { write('theme', t); tell(); }
const listen = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function useStored<T>(k: string, fallback: T): [T, (v: T) => void] {
  const raw = useSyncExternalStore(listen, () => read(k));
  return [parse(raw, fallback), v => set(k, v)];
}
/** False when the browser blocks saving or has no room left. */
export const useSaving = () => useSyncExternalStore(listen, () => ok);

/** Brings data saved by an older version of the site up to date. Takes and gives raw strings, without the prefix. */
export function convert(d: Record<string, string>): Record<string, string> {
  const v = +(d.v ?? 1) || 1, out = { ...d };
  if (v < 2 && d.last) { // version 1 had five tabs: learn, figures, try, questions, quiz
    const l = parse<{ id?: string; tab?: string } | null>(d.last, null), to: Record<string, object> = { learn: { tab: 'learn' }, figures: { tab: 'draw' }, try: { tab: 'practise' }, questions: { tab: 'questions' }, quiz: { tab: 'practise', item: 'quiz' } };
    if (l?.id) out.last = JSON.stringify({ id: l.id, ...(to[l.tab ?? 'learn'] ?? { tab: 'learn' }) }); else delete out.last;
  }
  if (v < VERSION) out.v = String(VERSION);
  return out;
}
const keys = () => { const a: string[] = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith(PRE)) a.push(k.slice(PRE.length)); } return a; };
/** Removes all progress. The theme and the Arabic setting stay. */
export function clearProgress() {
  try { keys().filter(k => !SETTINGS.includes(k)).forEach(k => localStorage.removeItem(PRE + k)); } catch { ok = false; }
  [...mem.keys()].filter(k => !SETTINGS.includes(k)).forEach(k => { mem.delete(k); unsaved.delete(k); }); tell();
}
function begin() {
  try {
    const d = Object.fromEntries(keys().map(k => [k, localStorage.getItem(PRE + k)!])), n = convert(d); n.v ??= String(VERSION);
    Object.entries(n).forEach(([k, v]) => { if (d[k] !== v) localStorage.setItem(PRE + k, v); }); Object.keys(d).forEach(k => { if (!(k in n)) localStorage.removeItem(PRE + k); });
  } catch { ok = false; }
  if (typeof addEventListener === 'function') addEventListener('storage', tell); // the site is open in two tabs
}
begin();
