import type { Fig } from './kit';
const files = import.meta.glob<{ default: Record<string, Fig[]> }>('./L*.ts'), where: Record<string, string> = {};
/** Figures of one chapter: "L4" → { merchant: [...], cut: [...] } */
export const loadFigures = (chapter: string): Promise<Record<string, Fig[]>> => files[`./${chapter}.ts`]?.().then(m => { Object.values(m.default).flat().forEach(f => { where[f.id] = chapter; }); return m.default; }) ?? Promise.resolve({});
/** The chapter a loaded figure belongs to. */
export const chapterOf = (fig: string): string | undefined => where[fig];
