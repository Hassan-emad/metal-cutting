import { useMemo, useState } from 'react';
import content from '../../content/L2.json';
import { FigSvg } from '../components/Figure';
import { Choice } from '../components/Slider';
import { machineFig, type Part } from '../figures/L2';
import { Rich } from '../lib/text';
const lines = content.sheetQuestions.find(q => q.id === 'l2-q2')!.answerEn as string[], say = (k: string) => lines.find(l => l.startsWith('**' + k))!;
const parts: [Part, string, string][] = [['column', 'Column', say('Column')], ['headstock', 'Headstock', say('Headstock')], ['table', 'Table', say('Table')], ['saddle', 'Saddle', say('Carriage')], ['base', 'Bed (base)', say('Bed')], ['axes', 'Axes', say('Axes')]];
export default function Machine() {
  const [p, set] = useState<Part>('column'), fig = useMemo(() => machineFig(p), [p]), t = parts.find(x => x[0] === p)!;
  return <><h2>Machine parts</h2><p>Choose a part to find it on the machine and read what it does.</p>
    <Choice label="Part" value={p} onChange={v => set(v as Part)} options={parts.map(x => [x[0], x[1]] as const)} />
    <div className="tool"><div className="sheet"><div className="paper"><FigSvg fig={fig} /></div></div><div><p className="big"><Rich>{t[2]}</Rich></p><p className="mut"><Rich>{say('Machine frame')}</Rich></p></div></div></>;
}
