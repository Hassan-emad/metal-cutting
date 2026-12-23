export type Table = { t: string[][] };
export type AnswerItem = string | string[] | Table;
export interface Question { id: string; questionEn: string; answerEn: AnswerItem[]; explanationEn: string; explanationAr: string; figures: string[] }
export interface QuizItem { questionEn: string; optionsEn: string[]; correctIndex: number; whyEn: string; whyAr: string; source?: string }
export interface Mechanism { id: string; nameEn: string; answerEn: string; explanationAr: string }
export interface Section { headingEn: string; headingAr: string; explanationEn: string[]; explanationAr: string[]; table?: string[][]; trapEn?: string; trapAr?: string; mechanisms?: Mechanism[] }
export interface Chapter {
  id: string; titleEn: string; titleAr: string; sheet: string; examNoteAr: string;
  keyPoints: { en: string; ar: string }[];
  figures: { id: string; titleEn: string; stepsAr: string[] }[];
  sections: Section[]; sheetQuestions: Question[]; quiz: QuizItem[];
}
