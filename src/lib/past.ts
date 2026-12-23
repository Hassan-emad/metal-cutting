// The past exams: content/exams/ holds the papers, content/exam-2025.json the written questions of the final.
import final from '../../content/exams/final-2025.json';
import mid25 from '../../content/exams/midterm-2025.json';
import mid26 from '../../content/exams/midterm-2026.json';
import written25 from '../../content/exam-2025.json';
import { extraFigures } from './extra';
import type { OrthogonalInput } from './calc';
import type { AnswerItem, Chapter, QuizItem } from './types';

export interface Objective extends QuizItem { figure?: string; inferred?: boolean; lecture?: string }
export interface Unsettled { n: number; questionEn: string; noteEn: string; noteAr: string }
interface RawWritten { id: string; questionEn: string; points?: number; answerFrom?: string[]; answerEn?: AnswerItem[]; answerMore?: AnswerItem[]; explanationAr?: string; figures: string[]; inferred?: boolean; given?: OrthogonalInput }
interface RawPart { title: string; points: number; objective?: Objective[]; written?: RawWritten[]; groupPoints?: Record<string, number>; objectiveFrom?: string[]; inferredRefs?: string[]; unsettled?: Unsettled[]; writtenFrom?: string[] }
export interface PastExam { id: string; title: string; date: string; course: string; minutes: number; points: number; parts: RawPart[] }
/** Newest first. */
export const pastExams = [mid26, final, mid25] as unknown as PastExam[];
/** A written question of the final, as in content/exam-2025.json. */
export interface FinalWritten { id: string; questionEn: string; answerFrom?: string; answerEn?: AnswerItem[]; given?: OrthogonalInput }
export const finalWritten = written25.written as unknown as FinalWritten[];

/** The L4 problem is new in every exam, with the same steps. It counts as Problem 2 of Sheet 2, which asks for the same results. */
const PROBLEM = 'l4-q5';
/** Which sheet questions came in which exams, newest first. Everything comes from the data. */
export const came: Record<string, string[]> = {};
for (const e of pastExams) for (const p of e.parts) {
  const ids = [...(p.written ?? []).flatMap(w => w.given ? [PROBLEM] : w.answerFrom ?? []), ...(p.writtenFrom ?? []).flatMap(id => { const w = finalWritten.find(x => x.id === id)!; return w.answerFrom ?? (w.given ? PROBLEM : []); })];
  for (const id of ids) { const c = came[id] ??= []; if (!c.includes(e.title)) c.push(e.title); }
}
export const badge = (id: string): string | undefined => { const c = came[id]; return c && (c.length > 1 ? `Came ${c.length} times` : c[0]); };
/** Short names for the list "What comes again and again". */
const short: Record<string, string> = {
  'l4-q5': 'The L4 problem: forces, chip, speeds, power', 'l5-q2': 'Effects of the tool geometry', 'l4-q1': 'Forces F, N, Fs and Fn: draw and derive', 'l1-q1': 'Peripheral and face milling',
  'l2-q4': 'Counterweight system', 'l2-q5': 'Loop stiffness and its types', 'l2-q7': 'Chatter and its causes', 'l4-q2': 'Orthogonal and oblique cutting',
};
export const again = Object.entries(came).filter(([, c]) => c.length > 1).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).map(([id, exams]) => ({ id, exams, name: short[id] ?? id }));

/** A question ready to show. figs are figure group ids. */
export interface Written { id: string; ch: string; questionEn: string; points?: number; blocks: AnswerItem[][]; figs: string[]; en?: string; ar?: string; inferred?: boolean }
export interface Part { title: string; points: number; objective: Objective[]; unsettled: Unsettled[]; written: Written[]; groupPoints?: Record<string, number> }
export interface Paper extends Omit<PastExam, 'parts'> { parts: Part[] }

const sheetQ = (all: Chapter[], id?: string) => all.flatMap(c => c.sheetQuestions).find(q => q.id === id);
/** The answer of a written question of the final. The mock exam and the Past exams page both use it. */
export function answerFinal(w: FinalWritten, all: Chapter[]): Written {
  const from = sheetQ(all, w.answerFrom), ch = w.answerFrom ? w.answerFrom.slice(0, 2).toUpperCase() : 'L4'; // Q4-4 is the L4 force problem
  let figs = from ? [...from.figures, ...(extraFigures[from.id]?.flatMap(x => x.ids) ?? [])] : [], items = w.answerEn ?? from?.answerEn ?? [], note = from;
  if (w.id === 'Q3-1') { // the paper asks for shaping; the sheet question has boring and grinding instead. Shaping row: l1-q6 and the L1 machine table.
    figs = ['op-drilling', 'op-turning', 'op-milling', 'op-shaping']; note = undefined;
    const t = (from?.answerEn[0] as { t: string[][] } | undefined)?.t ?? [];
    items = [{ t: [...t.filter(r => ['Process', 'Drilling', 'Turning', 'Milling'].includes(r[0])), ['Shaping', 'Tool reciprocates', 'Workpiece, sideways', 'Single point']] }];
  }
  if (w.id === 'Q5-2i') { // the paper asks for three of the six mechanisms
    const three = ['Oxidation', 'Diffusion', 'Adhesion']; figs = three.map(k => 'mech-' + k.toLowerCase());
    items = three.map(k => items.find(x => typeof x === 'string' && x.startsWith(`**${k}:**`))!);
  }
  return { id: w.id, ch, questionEn: w.questionEn, blocks: [items], figs, en: note?.explanationEn, ar: note?.explanationAr };
}
function answerMid(w: RawWritten, all: Chapter[]): Written {
  const from = (w.answerFrom ?? []).map(id => sheetQ(all, id)!), join = (k: 'explanationEn' | 'explanationAr') => from.map(q => q[k]).join(' ') || undefined;
  return { id: w.id, ch: w.given ? 'L4' : (w.answerFrom?.[0].slice(0, 2).toUpperCase() ?? ''), questionEn: w.questionEn, points: w.points, inferred: w.inferred, figs: w.figures,
    blocks: [...from.map(q => q.answerEn), ...(w.answerEn ? [w.answerEn] : []), ...(w.answerMore ? [w.answerMore] : [])], en: w.explanationAr ? undefined : join('explanationEn'), ar: w.explanationAr ?? join('explanationAr') };
}
/** Joins a paper with the answers of the sheet questions and the quiz items it repeats. */
export function solve(e: PastExam, all: Chapter[]): Paper {
  return { ...e, parts: e.parts.map(p => ({ title: p.title, points: p.points, groupPoints: p.groupPoints, unsettled: p.unsettled ?? [],
    objective: p.objective ?? (p.objectiveFrom ?? []).map(k => { const [c, i] = k.split('-'); return { ...all.find(x => x.id === c)!.quiz[+i], inferred: p.inferredRefs?.includes(k) }; }),
    written: p.written ? p.written.map(w => answerMid(w, all)) : (p.writtenFrom ?? []).map(id => answerFinal(finalWritten.find(w => w.id === id)!, all)) })) };
}
export const counts = (e: PastExam) => e.parts.reduce((s, p) => ({ objective: s.objective + (p.objective ?? p.objectiveFrom ?? []).length + (p.unsettled?.length ?? 0), written: s.written + (p.written ?? p.writtenFrom ?? []).length }), { objective: 0, written: 0 });
export const pdfOf = (id: string, kind: 'solved' | 'questions') => `./pdf/${id}-${kind}.pdf`;
