import type { ToolProps } from './props';
import { Trainer } from '../components/Trainer';
import { useState } from 'react';
import { taylorFromPoints, taylorLife, taylorSpeed } from '../lib/calc';
import { Cap, Duo, Tex } from '../lib/text';
const start = { v1: '103', t1: '60', v2: '213', t2: '8', v: '167', t: '25' };
function Taylor() {
  const [p, set] = useState(start), x = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, parseFloat(v)])) as Record<keyof typeof p, number>;
  const field = (k: keyof typeof p, l: string) => <label className="field"><span><Cap>{l}</Cap></span><input inputMode="decimal" value={p[k]} onChange={e => set({ ...p, [k]: e.target.value.replace(',', '.') })} /></label>;
  const bad = [x.v1, x.t1, x.v2, x.t2].some(a => !(a > 0)) ? 'Enter a number above zero in each of the four boxes.' : x.v1 === x.v2 || x.t1 === x.t2 ? 'The two tests need different speeds and different lives.' : '';
  const { n, C } = bad ? { n: 0, C: 0 } : taylorFromPoints([x.v1, x.t1], [x.v2, x.t2]), odd = !bad && n <= 0;
  return <><h2>Taylor calculator</h2><p>Enter two tests to get n and C. Then find the life at a speed, or the speed for a life. It starts with the sheet problem.</p>
    <div className="fields">{field('v1', 'V_1 (m/min)')}{field('t1', 'T_1 (min)')}{field('v2', 'V_2 (m/min)')}{field('t2', 'T_2 (min)')}</div>
    {bad || odd ? <p className="msg" role="alert">{bad || 'The faster test must have the shorter life. Check the numbers.'}</p> : <>
      <div className="answer steps"><Tex display>{`n = ln(${x.v2}/${x.v1}) / ln(${x.t1}/${x.t2}) = ${n.toFixed(4)}`}</Tex><Tex display>{`C = ${x.v1} × ${x.t1}^{${n.toFixed(4)}} = ${C.toFixed(1)}`}</Tex></div>
      <div className="fields two2">{field('v', 'Speed V (m/min) to find T')}{field('t', 'Life T (min) to find V')}</div>
      <div className="answer steps">{x.v > 0 && <Tex display>{`T = (${C.toFixed(1)}/${x.v})^{1/${n.toFixed(4)}} = ${taylorLife(x.v, n, C).toFixed(1)} min`}</Tex>}{x.t > 0 && <Tex display>{`V = ${C.toFixed(1)} / ${x.t}^{${n.toFixed(4)}} = ${taylorSpeed(x.t, n, C).toFixed(1)} m/min`}</Tex>}</div></>}
    <Duo className="why" en="Keep $n$ to four decimal places. It is an exponent, so rounding it early changes the result." ar="خلي $n$ بأربع أرقام عشرية، لأنها أس، وأي تقريب بدري بيغيّر الناتج." /></>;
}
export default ({ a, onDone }: ToolProps) => a === 'taylor' ? <Trainer kind="taylor" title="Taylor problem" onDone={onDone} /> : <Taylor />;
