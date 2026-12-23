import type { Fig } from '../figures/kit';
import { badge, came } from '../lib/past';
import { useStored } from '../lib/store';
import { symbolOf } from '../lib/symbols';
import { Answer, Duo, Rich } from '../lib/text';
import type { AnswerItem, Question as Q } from '../lib/types';
import { FigureSet } from './FigureSet';
import { Icon } from './Icon';

/** The answer with its figures: side by side on a wide screen, unless a table or many figures need the width. */
export const AnswerSheet = ({ items, figs }: { items: AnswerItem[]; figs: Fig[] }) => <div className={'qa' + (figs.length && figs.length < 6 && !items.some(x => typeof x === 'object' && !Array.isArray(x)) ? ' side' : '')}><Answer items={items} /><FigureSet figs={figs} /></div>;

/** The L4 letters change their meaning in L5, so each L4 answer that uses them says which angle each one is. */
export const angles = (ch: string, items: unknown, figs: string[]) => { if (ch !== 'L4') return ''; const s = JSON.stringify(items) + (figs.includes('merchant') ? 'β' : ''); return ['φ', 'α', 'β'].filter(a => s.includes(a)).map(a => `${a}\u00a0=\u00a0${symbolOf('L4', a)!.name.toLowerCase()}`).join(', '); };

/** One sheet question: click to read the full model answer. */
export function Question({ q, no, open, onToggle, figs }: { q: Q; /** number printed on the sheet */ no: string; open: boolean; onToggle: () => void; figs: Fig[] }) {
  const [done, setDone] = useStored<boolean>('rev.' + q.id, false), mark = badge(q.id), note = angles(q.id.slice(0, 2).toUpperCase(), q.answerEn, q.figures);
  return (
    <article className={'q' + (done ? ' done' : '')} id={q.id}>
      <h3><button className="qh" aria-expanded={open} aria-controls={q.id + '-a'} onClick={onToggle}><span className="qn">{no}</span><span><Rich>{q.questionEn}</Rich>{mark && <span className="came">{mark}{open && came[q.id].length > 1 && `: ${came[q.id].join(', ')}`}</span>}</span>{done && !open ? <Icon name="check" /> : <Icon name="down" />}</button></h3>
      {open && <div className="qb" id={q.id + '-a'}>
        {q.explanationAr && <p className="ar arnote" dir="rtl" lang="ar">فيه ملحوظة بالعربي تحت الإجابة.</p>}<AnswerSheet items={q.answerEn} figs={figs} />
        {note && <p className="mut mt"><b>Angles in L4:</b> {note}.</p>}
        <Duo className="why" en={q.explanationEn} ar={q.explanationAr} />
        <div className="qf"><label className="rev"><input type="checkbox" checked={done} onChange={e => setDone(e.target.checked)} />Reviewed</label><a className="btn" href={'#' + q.id}><Icon name="link" />Link to this question</a></div>
      </div>}
    </article>);
}
