import { useMemo, useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { Fig } from '../figures/kit';
import { labelsOf } from '../figures/labels';
import { Cap } from '../lib/text';
import { Icon } from './Icon';

/** The labels wait under the drawing. Choose one, then tap its place. */
export function NameIt({ fig }: { fig: Fig }) {
  const { labels, rest } = useMemo(() => labelsOf(fig), [fig]), [seed, again] = useState(0), art = useMemo(() => fig.steps.map(s => s.draw()).join('') + rest, [fig, rest]);
  const order = useMemo(() => labels.map((_, i) => i).sort(() => Math.random() - .5), [labels, seed]);
  const [done, setDone] = useState<number[]>([]), [sel, setSel] = useState(order[0]), [bad, setBad] = useState<number>(), [miss, setMiss] = useState(0), left = order.filter(i => !done.includes(i)), cur = left.includes(sel) ? sel : left[0];
  const place = (k: number) => { if (cur === undefined || done.includes(k)) return; if (labels[k].name !== labels[cur].name) { setBad(k); setMiss(m => m + 1); return; }
    setBad(undefined); const used = labels[cur].name === labels[k].name && k !== cur ? k : cur; setDone(d => [...d, used]); setSel(left[(left.indexOf(cur) + 1) % left.length]); };
  const tap = (e: MouseEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(), k = fig.w / b.width, x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k; let best = -1, d = 30; for (const i of left) { const q = Math.hypot(labels[i].at[0] - x, labels[i].at[1] - y); if (q < d) { d = q; best = i; } } if (best >= 0) place(best); };
  return <div className="nameit"><div className="sheet"><div className="paper"><svg className="fig" viewBox={`0 0 ${fig.w} ${fig.h}`} role="group" aria-label="Drawing with empty places" onClick={tap}>
    <g dangerouslySetInnerHTML={{ __html: art }} />{labels.map((l, i) => done.includes(i) ? <g key={i} dangerouslySetInnerHTML={{ __html: l.html }} /> : <g key={i} role="button" tabIndex={0} className={'spot' + (bad === i ? ' bad' : '')} aria-label={`Place ${i + 1}`} onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); place(i); } }}><circle cx={l.at[0]} cy={l.at[1]} r="11.5" /></g>)}</svg></div></div>
    <p className="hint" role="status">{!left.length ? <><Icon name="check" />All {labels.length} labels are in place{miss ? `, with ${miss} wrong ${miss === 1 ? 'try' : 'tries'}` : ', with no mistakes'}.</> : bad !== undefined ? <><Icon name="x" /><span>That is the place of <b><Cap>{labels[bad].name}</Cap></b>. Try <Cap>{labels[cur].name}</Cap> again.</span></> : <span>Now tap the place of <b><Cap>{labels[cur].name}</Cap></b>.</span>}</p>
    {left.length ? <div className="choice" role="group" aria-label="Labels">{left.map(i => <button key={i} aria-pressed={i === cur} onClick={() => { setSel(i); setBad(undefined); }}><Cap>{labels[i].name}</Cap></button>)}</div> : <button className="btn" onClick={() => { setDone([]); setMiss(0); setBad(undefined); again(seed + 1); }}>Again</button>}</div>;
}
