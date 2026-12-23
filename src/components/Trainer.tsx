import { useEffect, useState } from 'react';
import { get, useStored } from '../lib/store';
import { check, newProblem, type Kind, type Problem } from '../lib/trainer';
import { symbolOf } from '../lib/symbols';
import { Ar, Cap, Duo, Tex } from '../lib/text';
import { Icon } from './Icon';

/** One line for each step of a calculation, as on paper: "= ..." starts a new line. */
const lines = (tex: string) => tex.split(', ').flatMap(p => { const [a, b, ...r] = p.split(' = '); return [b ? `${a} = ${b}` : a, ...r.map(x => `= ${x}`)]; });
interface Open { p: Problem; open: number; i: number; x: string; done?: boolean }
const first: Partial<Record<Kind, Open>> = {}; // the same new problem until the first change is saved
/** A new problem each time. The solution opens one line at a time; typing is optional. The open problem is saved. */
export function Trainer({ kind, title, onDone }: { kind: Kind; title: string; onDone?: () => void }) {
  const [s, setS] = useStored<Open>('trainer.' + kind, first[kind] ??= { p: newProblem(kind), open: 0, i: 0, x: '' }), [checked, setChecked] = useState(s.x !== ''), [solved, setSolved] = useStored('game.trainer-' + kind, 0);
  const { p, open, i, x } = s, l = p.steps[i], left = p.steps.length - open, v = parseFloat(x.replace(',', '.')), res = checked && Number.isFinite(v) ? check(l, v) : undefined;
  const put = (c: Partial<Open>) => { const n = { ...s, ...c }; if (!n.done && n.open >= p.steps.length) { n.done = true; setSolved(solved + 1); onDone?.(); } setS(n); };
  const [typed] = useState(x !== ''); useEffect(() => { if (!get('trainer.' + kind, null)) setS(s); }, [kind]);
  const fresh = () => { setChecked(false); setS({ p: newProblem(kind), open: 0, i: 0, x: '' }); };
  return <section className="trainer"><h2>{title}</h2><p>Solve it on paper. Open the solution one line at a time when you need it.</p><Ar>حلها على ورقة، ولو وقفت افتح الحل سطر سطر.</Ar>
    <p className="problem">{p.text}</p>
    <div className="row"><button className="btn main" disabled={!left} onClick={() => put({ open: open + 1 })}><span>{left ? open ? 'Show next step' : 'Show first step' : 'All steps shown'}{left > 0 && <small dir="rtl" lang="ar">{open ? 'الخطوة اللي بعدها' : 'أول خطوة'}</small>}</span></button>{left > 1 && <button className="btn" onClick={() => put({ open: p.steps.length })}><span>Show the full solution<small dir="rtl" lang="ar">الحل كله</small></span></button>}<button className="btn" onClick={fresh}><span>New problem<small dir="rtl" lang="ar">مسألة جديدة</small></span></button></div>
    {open > 0 && <ol className="solution" aria-live="polite">{p.steps.slice(0, open).map(s => { const about = symbolOf(kind === 'taylor' ? 'L8' : 'L4', s.sym); return <li key={s.sym}><span>{s.find}</span>{lines(s.tex).map(t => <Tex key={t} display>{t}</Tex>)}{about && <Ar>{about.ar}</Ar>}</li>; })}</ol>}
    <details className="checkbox" open={typed}><summary>Check my answer <small dir="rtl" lang="ar">راجع إجابتي</small></summary><form onSubmit={e => { e.preventDefault(); setChecked(true); }}>
      <label>Answer for<select value={i} onChange={e => { setChecked(false); put({ i: +e.target.value, x: '' }); }}>{p.steps.map((s, k) => <option key={s.sym} value={k}>{s.find.split('.')[0]}, {s.sym.replace('_', '')}</option>)}</select></label>
      <label>Your number{l.unit && ` (${l.unit})`}<input inputMode="decimal" value={x} onChange={e => { setChecked(false); put({ x: e.target.value }); }} /></label><button className="btn">Check</button></form>
      {res && <div role="status" className="told">{res === 'right' ? <h3 className="verdict"><Icon name="check" />Correct</h3> : <><h3 className="verdict"><Icon name="x" />Not yet</h3>{res === 'wrong' ? <p>Open the step for <Cap>{l.sym}</Cap> and compare it with your line.</p> : <Duo className="stackd" en={res.en} ar={res.ar} />}</>}</div>}</details>
    {solved > 0 && <p className="mut mt">Solutions you opened to the end: {solved}</p>}
  </section>;
}
