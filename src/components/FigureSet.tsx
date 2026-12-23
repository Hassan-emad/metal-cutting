import { useState } from 'react';
import type { Fig } from '../figures/kit';
import { Cap } from '../lib/text';
import { FigSvg, FigureCard } from './Figure';
import { Icon } from './Icon';

const Thumb = ({ fig, on, pick }: { fig: Fig; on?: boolean; pick: () => void }) => <button className="thumb" aria-pressed={on} onClick={pick}><span className="paper"><FigSvg fig={fig} /></span><span className="tn"><Cap>{fig.title}</Cap></span></button>;

/** Many small figures: a compact grid. Tap one and it opens in its place, with its controls. */
export function FigureGrid({ figs }: { figs: Fig[] }) {
  const [id, set] = useState('');
  return <ul className="figgrid">{figs.map(f => <li key={f.id} className={f.id === id ? 'on' : ''}>{f.id === id
    ? <><button className="btn fold" onClick={() => set('')}><Icon name="x" />Close</button><FigureCard fig={f} /></> : <Thumb fig={f} pick={() => set(f.id)} />}</li>)}</ul>;
}
/** Figures of an answer: one large, the others small to tap. */
export function FigureSet({ figs }: { figs: Fig[] }) {
  const [i, set] = useState(0);
  if (!figs.length) return null; if (figs.length > 5) return <FigureGrid figs={figs} />;
  return <div className="figset"><FigureCard key={figs[i].id} fig={figs[i]} />{figs.length > 1 && <div className="thumbs" style={{ gridTemplateColumns: `repeat(${Math.min(figs.length, 4)}, minmax(0, 132px))` }} role="group" aria-label="Choose a figure">{figs.map((f, j) => <Thumb key={f.id} fig={f} on={j === i} pick={() => set(j)} />)}</div>}</div>;
}
