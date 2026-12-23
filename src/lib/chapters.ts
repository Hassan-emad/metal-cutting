import type { Chapter } from './types';
// Light data for navigation; the full chapter content loads only when it is opened.
// examEn is the English of examNoteAr in content/.
export interface Meta { id: string; title: string; sheet: string; examEn: string; questions: number; /** items in the 2025 final: multiple choice, true or false and written */ final: number }
export const chapters: Meta[] = [
  { id: 'L1', title: 'Metal cutting operations', sheet: 'Sheet 1', questions: 6, final: 3, examEn: 'Final 2025: sketch four operations with their motions and number of cutting edges (question 3), plus multiple choice.' },
  { id: 'L2', title: 'Basic machine tool elements', sheet: 'Sheet 1', questions: 11, final: 6, examEn: 'Final 2025: define counterweight, loop stiffness and chatter (question 3). The same three came in Midterm 2026.' },
  { id: 'L4', title: 'Theory of metal cutting', sheet: 'Sheet 2', questions: 8, final: 7, examEn: 'A full problem is almost certain. It came in Final 2025 and Midterm 2026, with the Merchant circle and its derivation.' },
  { id: 'L5', title: 'Cutting tool geometry', sheet: 'Sheet 3, part 1', questions: 5, final: 7, examEn: 'Final 2025: importance of tool geometry, and the effect of changing three angles, with drawings (question 4). Midterm 2026 asked for the planes.' },
  { id: 'L6', title: 'Chip formation, types and control', sheet: 'Sheet 3, part 2', questions: 10, final: 7, examEn: 'Final 2025: compare the three chip types (question 4), define the groove chip breaker (question 3), and three multiple choice.' },
  { id: 'L7', title: 'Cutting tool wear', sheet: 'Sheet 4, Q1 to Q4', questions: 4, final: 7, examEn: 'Final 2025: define oxidation, diffusion and adhesion, and draw at least four wear types with their causes (question 5).' },
  { id: 'L8', title: 'Cutting tool life', sheet: 'Sheet 4, Q5 to Q8', questions: 6, final: 2, examEn: 'The Taylor problem in the sheet came with the same numbers in Final 2025 (question 5).' },
  { id: 'L9', title: 'Cutting fluids', sheet: 'Sheet 4, Q9 to Q16', questions: 8, final: 5, examEn: 'Final 2025: draw the cooling and lubrication graph, and compare soluble, semi-synthetic and synthetic fluids (question 5).' },
];
const files = import.meta.glob<{ default: Chapter }>('../../content/L*.json');
export const loadChapter = (id: string) => files[`../../content/${id}.json`]().then(m => m.default);
export const loadAll = () => Promise.all(chapters.map(c => loadChapter(c.id)));

/** The number printed on the sheet: L2 starts at question 7 of Sheet 1, and Sheet 2 has 3 questions and then 5 problems. */
export function sheetNo(id: string, n: number): string {
  if (id === 'L2') return 'Q' + (n + 6);
  if (id === 'L4' && n > 3) return 'P' + (n - 3);
  if (id === 'L8') return n > 4 ? 'Ex' + (n - 4) : 'Q' + (n + 4);
  return 'Q' + (id === 'L9' ? n + 8 : n);
}
