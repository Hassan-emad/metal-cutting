import { chapters } from './chapters';
export type StepId = 'learn' | 'draw' | 'practise' | 'questions';
export const steps: { id: StepId; name: string; ar: string }[] = [{ id: 'learn', name: 'Learn', ar: 'افهم' }, { id: 'draw', name: 'Draw', ar: 'ارسم' }, { id: 'practise', name: 'Practise', ar: 'اتدرّب' }, { id: 'questions', name: 'Questions', ar: 'أسئلة الشيت' }];
export interface Route { page: 'home' | 'sheets' | 'formulas' | 'exam' | 'exams' | 'print' | 'gallery' | 'chapter'; id: string; step: StepId; /** lesson, figure, activity, question or past exam */ item?: string; /** question of a past exam */ at?: string }
// Links from the first version of the site must keep working.
const old: Record<string, [StepId, string?]> = { figures: ['draw'], try: ['practise'], quiz: ['practise', 'quiz'], practice: ['practise'] };
export function parse(hash: string): Route {
  const h = hash.replace(/^#/, ''), m = /^l(\d)(?:\/(\w+)(?:\/([\w-]+))?|-q(\d+))?\/?$/i.exec(h), id = m ? 'L' + m[1] : '';
  if (m && chapters.some(c => c.id === id)) {
    if (m[4]) return { page: 'chapter', id, step: 'questions', item: `${id.toLowerCase()}-q${m[4]}` };
    const [step, item] = old[m[2]] ?? [steps.find(s => s.id === m[2])?.id ?? 'learn'];
    return { page: 'chapter', id, step, item: m[3] ?? item };
  }
  const e = /^(exams|print)(?:\/([\w-]+)(?:\/([\w-]+))?)?\/?$/.exec(h);
  if (e) return { page: e[1] as 'exams' | 'print', id: '', step: 'learn', item: e[2], at: e[3] };
  const page = h.startsWith('gallery') ? 'gallery' : (['sheets', 'formulas', 'exam'] as const).find(p => p === h) ?? 'home';
  return { page, id: '', step: 'learn', item: page === 'gallery' ? h.slice(8) : undefined };
}
export const link = (id: string, step: StepId, item?: string) => step === 'questions' && item ? '#' + item : `#${id.toLowerCase()}/${step}${item ? '/' + item : ''}`;
