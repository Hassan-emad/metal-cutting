import type { ToolProps } from './props';
import { useState } from 'react';
import content from '../../content/L9.json';
import { Choice } from '../components/Slider';
import { SortFluids } from '../components/Games';
import { Duo, Rich } from '../lib/text';
const sec = content.sections.find(s => 'table' in s)!, t = sec.table as string[][];
function Fluids() {
  const [a, setA] = useState('1'), [b, setB] = useState('3'), opts = t[0].slice(1).map((x, i) => [String(i + 1), x] as const);
  return <><h2>Compare two fluids</h2><p>Choose two fluids and read them side by side. Cover one column and try to remember it.</p>
    <div className="tool even"><div><h3>First fluid</h3><Choice label="First fluid" value={a} options={opts} onChange={setA} /></div><div><h3>Second fluid</h3><Choice label="Second fluid" value={b} options={opts} onChange={setB} /></div></div>
    <div className="table-wrap"><table><thead><tr><th scope="col"><span className="sr-only">Property</span></th><th scope="col">{t[0][+a]}</th><th scope="col">{t[0][+b]}</th></tr></thead><tbody>{t.slice(1).map(r => <tr key={r[0]}><th scope="row">{r[0]}</th><td><Rich>{r[+a]}</Rich></td><td><Rich>{r[+b]}</Rich></td></tr>)}</tbody></table></div>
    <Duo className="trap" en={sec.trapEn!} ar={sec.trapAr!} /></>;
}
export default ({ a, onDone }: ToolProps) => a === 'sort' ? <SortFluids onDone={onDone} /> : <Fluids />;
