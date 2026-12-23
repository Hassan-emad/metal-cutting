import { useState } from 'react';
import { nameable } from '../figures/labels';
import type { Fig } from '../figures/kit';
import { canGoBack } from '../lib/place';
import { get, set } from '../lib/store';
import { Ar, Cap } from '../lib/text';
import { FigSvg, Panel, Step } from './Figure';
import { Icon } from './Icon';
import { NameIt } from './NameIt';

const about = {
  copy: ['Copy it', 'انقلها', 'Draw it on paper, one step after the other. To draw it without looking, open step 2.', 'هات ورقة وارسم خطوة خطوة. ولو عايز ترسم من دماغك، افتح خطوة 2.'],
  hide: ['Hide it', 'من دماغك', 'Draw the figure on paper from memory. Then check.', 'ارسمها على ورقة من دماغك، وبعدين راجع.'],
  name: ['Name it', 'حط الأسماء', 'Choose a name, then tap its place on the drawing.', 'اختار اسم، وبعدين اضغط على مكانه في الرسمة.'],
} as const;
type Part = keyof typeof about;
const ways = [['full', 'Check: show the figure', 'راجع على الرسمة'], ['bare', 'Show it without names', 'من غير الأسماء'], ['none', 'Hide the whole figure', 'اخفي الرسمة كلها']] as const;
/** Full screen: copy the figure, then recall its labels, then put the names in their places. The open step is saved. */
export function DrawPractice({ fig, group, back }: { fig: Fig; /** the drawing it counts for */ group: string; back: string }) {
  const parts: Part[] = nameable.has(fig.id) ? ['copy', 'hide', 'name'] : ['copy', 'hide'], key = 'drawat.' + fig.id;
  const [i, setI] = useState(() => Math.min(get(key, 0), parts.length - 1)), [view, setView] = useState<'none' | 'bare' | 'full'>('none'), p = parts[i], last = i === parts.length - 1;
  const go = (n: number) => { setI(n); setView('none'); set(key, n); scrollTo(0, 0); }, close = () => { if (canGoBack()) history.back(); else location.hash = back; };
  return <section className="practice wrap"><div className="ptop"><h1><small>Practise drawing</small><Cap>{fig.title}</Cap></h1><button className="btn" onClick={close}><Icon name="x" />Close</button></div>
    <ol className="psteps">{parts.map((x, j) => <li key={x}><button aria-current={j === i ? 'step' : undefined} onClick={() => go(j)}><b>{j + 1}</b><span>{about[x][0]}<small dir="rtl" lang="ar">{about[x][1]}</small></span></button></li>)}</ol>
    <div className="pdo"><p>{about[p][2]}</p><Ar>{about[p][3]}</Ar></div>
    {p === 'copy' ? <ol className="panels">{fig.steps.map((_, j) => <li key={j}><div className="paper"><Panel fig={fig} k={j} /></div><Step fig={fig} i={j} /></li>)}</ol>
      : p === 'hide' ? <div className={'one' + (view === 'full' ? '' : ' hide-labels') + (view === 'none' ? ' hide-fig' : '')}><div className="sheet"><div className="paper"><FigSvg fig={fig} /></div>{view === 'none' && <p>Draw it on your paper.<small lang="ar" dir="rtl">ارسمها على الورقة.</small></p>}</div>
        <div className="row">{ways.filter(([k]) => k !== view).map(([k, en, ar]) => <button key={k} className="btn" onClick={() => setView(k)}><span>{en}<small dir="rtl" lang="ar">{ar}</small></span></button>)}</div></div>
      : <div className="one"><NameIt fig={fig} /></div>}
    <div className="pnext"><button className="go" onClick={() => { if (!last) { go(i + 1); return; } set('drawn.' + group, true); set(key, 0); close(); }}>{last ? <><Icon name="check" />I can draw it</> : <>Next: {about[parts[i + 1]][0].toLowerCase()}<Icon name="next" /></>}</button></div></section>;
}
