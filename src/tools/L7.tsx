import { useState } from 'react';
import types from '../../content/wear-types.json';
import { FigureCard } from '../components/Figure';
import { Choice } from '../components/Slider';
import figs from '../figures/L7';
import { Duo } from '../lib/text';
import { Wear3D } from '../three/Wear3D';
import type { WearId } from '../three/wear';
export default function WearTypes() {
  const [id, set] = useState('flank'), w = types.find(t => t.id === id)!;
  return <><h2>Wear types on the tool</h2><p>Choose a type. It appears at its real place on the tool.</p>
    <div className="lab pickrow"><Wear3D id={id as WearId} name={w.nameEn.replace(' (nose)', '')} />
      <div className="side"><Choice label="Wear type" value={id} onChange={set} options={types.map(t => [t.id, t.nameEn] as const)} />
        <div className="told" aria-live="polite"><h3>{w.nameEn}</h3><dl className="facts"><div><dt>Where</dt><dd>{w.whereEn}</dd></div><div><dt>Causes</dt><dd>{w.causesEn}</dd></div></dl><Duo className="why stackd" en={w.explanationEn} ar={w.explanationAr} /></div></div></div>
    <h3 className="after">How to draw it</h3><div className="drawit"><FigureCard key={id} fig={figs['wear-' + id][0]} /></div></>;
}
