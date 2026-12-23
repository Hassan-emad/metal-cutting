import { useEffect, useState } from 'react';
import { FigureCard, FigSvg, Panel } from '../components/Figure';
import { loadFigures } from '../figures';
import type { Fig } from '../figures/kit';
import { chapters } from '../lib/chapters';
import { Cap } from '../lib/text';
/** Not in the menu, for checking figures: #gallery, #gallery-l7 (one chapter, large), #gallery-l7-copy (all panels). */
export default function Gallery({ which = '' }: { which?: string }) {
  const [f, set] = useState<[string, Fig[]][]>([]), [ch, mode] = which.split('-');
  useEffect(() => { Promise.all(chapters.filter(c => !ch || c.id.toLowerCase() === ch).map(async c => [c.id, Object.values(await loadFigures(c.id)).flat()] as [string, Fig[]])).then(set); }, [ch]);
  if (ch) return <div style={{ display: 'grid', gridTemplateColumns: mode ? 'repeat(6,1fr)' : 'repeat(3,1fr)', gap: 6, width: '96vw', marginLeft: 'calc(50% - 48vw)' }}>{f.flatMap(([, figs]) => figs.flatMap(g => mode ? g.steps.map((_, i) => <div key={g.id + i} className="paper"><Panel fig={g} k={i} /></div>) : [<div key={g.id} className="paper"><FigSvg fig={g} /><p style={{ textAlign: 'center', color: '#000', fontSize: 14 }}><Cap>{g.title}</Cap></p></div>]))}</div>;
  return <>{f.map(([id, figs]) => <section className="wrap block" key={id}><h2>{id}</h2><div className="figs n2">{figs.map(g => <FigureCard key={g.id} fig={g} />)}</div></section>)}</>;
}
