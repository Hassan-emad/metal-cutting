import type { ToolProps } from './props';
import { useState } from 'react';
import content from '../../content/L1.json';
import { FigureCard } from '../components/Figure';
import { Choice } from '../components/Slider';
import { WhatMoves } from '../components/Games';
import motion from '../anim/L1';
import figs from '../figures/L1';
const table = content.sections.map(s => s.table as string[][] | null | undefined).find(t => t?.[0][0] === 'Machine')!;
const ops = [['turning', 'Turning', 'Lathe'], ['boring', 'Boring', 'Boring machine'], ['drilling', 'Drilling', 'Drill press'], ['milling', 'Milling', 'Milling'], ['shaping', 'Shaping', 'Shaper'], ['planing', 'Planing', 'Planer'], ['grinding', 'Grinding', 'Cylindrical grinder']] as const;
function Operations() {
  const [id, set] = useState<string>('turning'), o = ops.find(x => x[0] === id)!, r = table.find(t => t[0] === o[2])!;
  return <><h2>Operation viewer</h2><p>Choose an operation. Blue is the cutting motion, red is the feed.</p>
    <Choice label="Operation" value={id} onChange={set} options={ops.map(x => [x[0], x[1]] as const)} />
    <div className="tool"><FigureCard key={id} fig={figs['op-' + id][0]} quiet /><div><h3>{o[1]}</h3><dl className="facts">
      <div><dt>Machine</dt><dd>{o[2] === 'Milling' ? 'Milling machine' : o[2]}</dd></div><div><dt>Cutting movement</dt><dd>{r[1]}</dd></div><div><dt>Feed movement</dt><dd>{r[2]}</dd></div><div><dt>Cutting edges</dt><dd>{r[3]}</dd></div></dl>
      {id === 'grinding' && <p className="mut">The drawing shows the simple case from slide 11: the wheel rotates and a flat workpiece feeds. In a cylindrical grinder the workpiece rotates too.</p>}</div></div></>;
}
export default ({ a, onDone }: ToolProps) => a === 'moves' ? <WhatMoves anims={motion.ops} onDone={onDone} /> : <Operations />;
