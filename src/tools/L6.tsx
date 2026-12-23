import type { ToolProps } from './props';
import { useState } from 'react';
import content from '../../content/L6.json';
import { FigureCard } from '../components/Figure';
import { Choice } from '../components/Slider';
import { OrderSteps, PredictChip } from '../components/Games';
import motion from '../anim/L6';
import figs, { speedList } from '../figures/L6';
import { Duo } from '../lib/text';
const sec = content.sections.find(s => (s.table as string[][] | null | undefined)?.[0][0] === 'Speed')!, rows = sec.table as string[][];
function Speeds() {
  const [k, set] = useState<string>('2'), i = speedList.findIndex(s => s[0] === k), r = rows[i + 1];
  return <><h2>Chip formation and cutting speed</h2><p>Steel, at four speeds. Watch the chip and the new surface change.</p>
    <Choice label="Cutting speed" value={k} options={speedList} onChange={set} />
    <div className="tool"><FigureCard key={k} fig={figs.speeds6[i]} quiet /><div><h3>{r[0]}</h3><dl className="facts"><div><dt>Chip</dt><dd>{r[1]}</dd></div><div><dt>Surface</dt><dd>{r[2]}</dd></div></dl><Duo className="why stackd" en={sec.explanationEn[0]} ar={sec.explanationAr[0]} /></div></div></>;
}
export default ({ a, onDone }: ToolProps) => a === 'predict' ? <PredictChip anims={motion.chips} onDone={onDone} /> : a === 'order' ? <OrderSteps onDone={onDone} /> : <Speeds />;
