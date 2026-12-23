import type { ToolProps } from './props';
import { useMemo, useState } from 'react';
import { FigSvg } from '../components/Figure';
import { Trainer } from '../components/Trainer';
import { Slider } from '../components/Slider';
import { merchantFig } from '../figures/L4';
import { liveRange, moveLive, problem1 as start, solveOrthogonal, type Live } from '../lib/calc';
import { Ar, Duo, Rich, Tex } from '../lib/text';
import { Forces3D } from '../three/Forces3D';

const why = {
  N: ['Limit reached: a larger rake angle or thrust force would make $N$ zero, and the chip would leave the tool face.', 'ده الحد: لو زودت الـ rake angle أو $F_t$ أكتر، $N$ هتبقى صفر، يعني الـ chip هيسيب وش الـ tool.'],
  Fs: ['Limit reached: with these forces a larger shear angle would make $F_s$ zero, and there would be no shear.', 'ده الحد: مع القوى دي لو $φ$ كبرت أكتر، $F_s$ هتبقى صفر، ومفيش قص.'],
};
function LiveMerchant() {
  const [p, put] = useState(start), [stop, setStop] = useState<'N' | 'Fs'>(), s = solveOrthogonal(p), th = Math.atan2(p.Ft, p.Fc) * 180 / Math.PI;
  const fig = useMemo(() => merchantFig(p.al, s.phi, th, true), [p.al, s.phi, th]);
  const up = (k: keyof Live) => (v: number) => { const m = moveLive(p, k, v); put(m.p); setStop(m.stop); }, n = (v: number, d = 1) => v.toFixed(d);
  const rows: [string, string, string][] = [
    ['F', `F_t cos α + F_c sin α`, n(s.F) + ' lb'], ['N', `F_c cos α − F_t sin α`, n(s.N) + ' lb'], ['μ', 'F / N', n(s.mu, 3)], ['β', 'tan^{-1} μ', n(s.beta) + '°'],
    ['φ', 'tan φ = r cos α / (1 − r sin α)', n(s.phi, 2) + '°'], ['F_s', 'F_c cos φ − F_t sin φ', n(s.Fs) + ' lb'], ['F_n', 'F_t cos φ + F_c sin φ', n(s.Fn) + ' lb'],
  ];
  return <><h2>Live Merchant circle</h2><p>Move the values and watch the circle change. It starts with the numbers of sheet problem 1.</p>
    <div className="tool"><div className="sheet"><div className="paper"><FigSvg fig={fig} /></div></div>
      <div><Slider label="Rake angle α" value={p.al} {...liveRange.al} unit="°" onChange={up('al')} /><Slider label="Cutting force F_c" value={p.Fc} {...liveRange.Fc} unit=" lb" onChange={up('Fc')} /><Slider label="Thrust force F_t" value={p.Ft} {...liveRange.Ft} unit=" lb" onChange={up('Ft')} /><Slider label="Chip ratio r" value={p.r} {...liveRange.r} digits={3} onChange={up('r')} />{stop && <div className="note limit" role="status"><p><Rich>{why[stop][0]}</Rich></p><Ar>{why[stop][1]}</Ar></div>}<button className="btn" onClick={() => { put(start); setStop(undefined); }}>Back to problem 1</button></div></div>
    <dl className="results">{rows.map(([k, f, v]) => <div key={k}><dt><Tex>{k}</Tex></dt><dd><b>{v}</b><Tex>{f}</Tex></dd></div>)}</dl>
    <Duo className="why" en="Increase $α$: $N$ gets smaller and $F$ gets larger. Increase $r$: the chip is thinner and $φ$ is larger, so the shear plane is shorter." ar="زوّد $α$ وشوف $N$ بتقل و$F$ بتزيد. وزوّد $r$: الـ chip بيبقى أرفع، و$φ$ بتكبر، فالـ shear plane بيقصر." /></>;
}
export default ({ a, onDone }: ToolProps) => a === 'forces' ? <Trainer key={a} kind="forces" title="Forces problem" onDone={onDone} /> : a === 'power' ? <Trainer key={a} kind="power" title="Power problem" onDone={onDone} /> : a === 'forces3d' ? <Forces3D /> : <LiveMerchant />;
