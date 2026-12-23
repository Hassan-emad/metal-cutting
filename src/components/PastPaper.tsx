// The questions and answers of one past exam. The page, the PDFs and the tests use the same parts.
import { useState } from 'react';
import type { Fig } from '../figures/kit';
import { machineNumbers } from '../figures/L2';
import type { Objective, Paper, Unsettled, Written } from '../lib/past';
import { Answer, Ar, Duo, Rich } from '../lib/text';
import { FigSvg } from './Figure';
import { FigureSet } from './FigureSet';
import { Icon } from './Icon';
import { angles } from './Question';

export type Groups = Record<string, Fig[]>;
export const short = (id: string) => id.replace(/^Q\d-/, '');
const inferredEn = 'Worked out from the lecture figure, not a sentence in the lecture.';
export const Inferred = ({ ar = true }: { ar?: boolean }) => <div className="inferred"><p>{inferredEn}</p>{ar && <p className="ar" dir="rtl" lang="ar">مستنتجة من رسمة المحاضرة، مش جملة مكتوبة فيها.</p>}</div>;
export const Machine = () => <div className="machine"><div className="paper"><FigSvg fig={machineNumbers} /></div><p>Our own drawing of the machine in the photo, with the numbers of the paper.</p></div>;
const Options = ({ q, show }: { q: Pick<Objective, 'optionsEn' | 'correctIndex'>; show: boolean }) => <ol className={'oo' + (q.optionsEn.length === 2 ? ' tf' : '')}>{q.optionsEn.map((o, i) => { const good = show && i === q.correctIndex; return <li key={i} className={good ? 'good' : ''}><b>{'abcd'[i]})</b><span><Rich>{o}</Rich></span>{good && <span className="mark"><Icon name="check" />Correct</span>}</li>; })}</ol>;
/** The machine drawing stands before the first question that uses it. */
const needsMachine = (l: Objective[], i: number) => l[i].figure === 'machine' && l[i - 1]?.figure !== 'machine';

export function ObjectiveList({ items, unsettled, hide }: { items: Objective[]; unsettled: Unsettled[]; hide: boolean }) {
  const [seen, setSeen] = useState<number[]>([]);
  return <ol className="objs">{items.map((q, i) => { const show = !hide || seen.includes(i); return <li key={i}>{needsMachine(items, i) && <Machine />}
    <p className="oq"><b>{i + 1}</b><span><Rich>{q.questionEn}</Rich></span></p><Options q={q} show={show} />
    {show ? <><Duo className="owhy" en={q.whyEn} ar={q.whyAr} />{q.inferred && <Inferred />}</> : <button className="btn showone" onClick={() => setSeen([...seen, i])}><span>Show answer<small dir="rtl" lang="ar">ورّيني الإجابة</small></span></button>}</li>; })}
    {unsettled.map(u => <li key={u.n}><p className="oq"><b>{u.n}</b><span><Rich>{u.questionEn}</Rich></span></p><div className="note"><p><b>No answer here.</b> <Rich>{u.noteEn}</Rich></p><Ar>{u.noteAr}</Ar></div></li>)}</ol>;
}

export function WrittenItem({ w, id, figs, open, onToggle }: { w: Written; id: string; figs: Groups; open: boolean; onToggle: () => void }) {
  const f = w.figs.flatMap(k => figs[k] ?? []), table = w.blocks.flat().some(x => typeof x === 'object' && !Array.isArray(x)), note = angles(w.ch, w.blocks, w.figs);
  return <article className="q" id={id} data-ch={w.ch || undefined}><h3><button className="qh" aria-expanded={open} aria-controls={id + '-a'} onClick={onToggle}><span className="qn">{short(w.id)}</span><span><Rich>{w.questionEn}</Rich>{w.points && <small className="pts">{w.points} points</small>}</span><Icon name="down" /></button></h3>
    {open && <div className="qb" id={id + '-a'}><div className={'qa' + (f.length && f.length < 6 && !table ? ' side' : '')}><div className="blocks">{w.blocks.map((b, i) => <Answer key={i} items={b} />)}</div><FigureSet figs={f} /></div>
      {note && <p className="mut mt"><b>Angles in L4:</b> {note}.</p>}{w.inferred && <Inferred />}
      {w.en ? <Duo className="why" en={w.en} ar={w.ar} /> : w.ar && <div className="why"><Ar>{w.ar}</Ar></div>}</div>}</article>;
}

/** The groups of question 2 in Midterm 2026 have their own points: a 8, b 4, c 6. */
export const groupLine = (list: Written[], i: number, points?: Record<string, number>) => { const g = short(list[i].id)[0]; return points?.[g] && (i === 0 || short(list[i - 1].id)[0] !== g) ? `Part ${g}: ${points[g]} points` : undefined; };

/** The paper for printing. With answers = false no answer is written anywhere, not even hidden. */
export function PrintPaper({ p, figs, answers }: { p: Paper; figs: Groups; answers: boolean }) {
  return <>{p.parts.map((part, k) => <section key={part.title} className="ppart"><h2>{part.title}<span>{part.points} points</span></h2>
    {answers && part.objective.length > 0 && <div className="pkey"><b>Answer key</b><ol>{part.objective.map((q, i) => <li key={i}><span>{i + 1}</span><b>{q.optionsEn.length === 2 ? q.optionsEn[q.correctIndex][0] : 'abcd'[q.correctIndex]}</b></li>)}{part.unsettled.map(u => <li key={'u' + u.n}><span>{u.n}</span><b>?</b></li>)}</ol></div>}
    {part.objective.map((q, i) => <div key={i} className="pobj">{needsMachine(part.objective, i) && <Machine />}<p className="oq"><b>{i + 1}</b><span><Rich>{q.questionEn}</Rich></span></p><Options q={q} show={answers} />{answers && <p className="pwhy"><Rich>{q.whyEn}</Rich>{q.inferred && <> <i>{inferredEn}</i></>}</p>}</div>)}
    {part.unsettled.map(u => <div key={u.n} className="pobj"><p className="oq"><b>{u.n}</b><span><Rich>{u.questionEn}</Rich></span></p>{answers ? <p className="pwhy"><b>No answer here.</b> <Rich>{u.noteEn}</Rich></p> : <Options q={{ optionsEn: ['True', 'False'], correctIndex: -1 }} show={false} />}</div>)}
    {part.written.map((w, i) => { const g = groupLine(part.written, i, part.groupPoints), note = answers && angles(w.ch, w.blocks, w.figs), f = answers ? w.figs.flatMap(x => figs[x] ?? []) : [];
      return <div key={w.id} className="pwr" data-q={`Question ${w.id.slice(1)}`}><div className="phead">{g && <h3>{g}</h3>}<p className="oq"><b>{short(w.id)}</b><span><Rich>{w.questionEn}</Rich>{w.points && <small className="pts"> ({w.points} points)</small>}</span></p></div>
        {answers && <div className="pans">{w.blocks.map((b, j) => <div key={j} className={'pblock' + (b.filter(x => typeof x === 'string' && x.startsWith('$')).length > 3 ? ' calcs' : '')}><Answer items={b} /></div>)}
          {f.length > 0 && <div className={'pfigs n' + (f.length > 4 ? 3 : f.length)}>{f.map(x => <figure key={x.id}><FigSvg fig={x} /><figcaption>{x.title.replace(/_/g, '')}</figcaption></figure>)}</div>}
          {note && <p className="pwhy"><b>Angles in L4:</b> {note}.</p>}{w.inferred && <p className="pwhy"><i>{inferredEn}</i></p>}</div>}</div>; })}
    {k < p.parts.length - 1 && <span className="pend" />}</section>)}</>;
}
