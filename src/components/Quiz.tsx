import { useStored } from '../lib/store';
import { Duo, Rich } from '../lib/text';
import type { QuizItem } from '../lib/types';
import { Icon } from './Icon';

interface ItemProps { q: QuizItem; n: number; picked?: number; onPick?: (i: number) => void; reveal: boolean; tag?: string }
export function QuizCard({ q, n, picked, onPick, reveal, tag }: ItemProps) {
  return (
    <fieldset className="quiz"><legend><span>{n}. </span><Rich>{q.questionEn}</Rich>{(tag ?? q.source) && <small>{tag ?? q.source}</small>}</legend>
      <div className="opts">{q.optionsEn.map((o, i) => { const good = reveal && i === q.correctIndex, bad = reveal && i === picked && !good;
        return <button key={i} className={'opt' + (good ? ' good' : bad ? ' bad' : !reveal && i === picked ? ' sel' : '')} aria-pressed={i === picked} aria-disabled={reveal || undefined} onClick={() => { if (!reveal) onPick?.(i); }}><span><Rich>{o}</Rich></span>{(good || bad) && <span className="mark"><Icon name={good ? 'check' : 'x'} />{good ? 'Correct' : 'Your answer'}</span>}</button>; })}</div>
      {reveal && <Duo className="why" en={q.whyEn} ar={q.whyAr} />}
    </fieldset>);
}
/** Quick quiz: the answer shows as soon as one is chosen. The side shows each question; the end shows what to read again. */
export function Quiz({ items, save, onDone }: { items: QuizItem[]; /** where the open answers are saved */ save: string; onDone?: (score: number) => void }) {
  const [a, setA] = useStored<Record<number, number>>(save, {}), good = (i: number, b = a) => b[i] === items[i].correctIndex, n = Object.keys(a).length, ok = items.filter((_, i) => good(i)).length, end = n === items.length, missed = items.map((_, i) => i).filter(i => i in a && !good(i));
  const pick = (i: number, k: number) => { const b = { ...a, [i]: k }; setA(b); if (Object.keys(b).length === items.length) onDone?.(items.filter((_, j) => good(j, b)).length); };
  const go = (i: number) => { const e = document.getElementById('quiz-' + i); e?.scrollIntoView({ block: 'center' }); e?.querySelector<HTMLElement>('button:not([aria-disabled])')?.focus({ preventScroll: true }); };
  return <div className="quizpage"><div>{items.map((q, i) => <div id={'quiz-' + i} key={i}><QuizCard q={q} n={i + 1} picked={a[i]} reveal={i in a} onPick={k => pick(i, k)} /></div>)}</div>
    <aside className={'score' + (end ? ' end' : '')}><p role="status"><b>{ok} of {items.length}</b><span>{!n ? 'Choose an answer to start.' : !end ? `${items.length - n} left` : ok === items.length ? 'All correct. You know this chapter.' : `${missed.length === 1 ? 'One answer' : missed.length + ' answers'} to read again.`}</span></p>
      <div className="dots">{items.map((_, i) => <button key={i} className={i in a ? good(i) ? 'yes' : 'no' : ''} aria-label={`Question ${i + 1}: ${i in a ? good(i) ? 'correct' : 'wrong' : 'not answered'}`} onClick={() => go(i)}>{i + 1}</button>)}</div>
      {end && missed.length > 0 && <button className="btn" onClick={() => { const b = { ...a }; missed.forEach(i => { delete b[i]; }); setA(b); requestAnimationFrame(() => go(missed[0])); }}>Try the wrong ones again</button>}
      {n > 0 && <button className="btn" onClick={() => { setA({}); go(0); }}>Start again</button>}</aside></div>;
}
