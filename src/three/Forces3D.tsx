import { useMemo, useState } from 'react';
import { arrow, sym, word } from '../figures/kit';
import { Choice } from '../components/Slider';
import { Ar, Rich } from '../lib/text';
import { add, start, type V3 } from '../lib/tool3d';
import { Stage } from './Stage';
import { make, still } from './tool';

/** The three forces on the tool in turning (slide L4-05). Each arrow points at the edge and its length follows its share. */
export const forces = [
  { k: 'c', sym: 'F_c', share: 67, name: 'Cutting force', from: [0, 0, 1] as V3, en: '$F_c$ is tangential: the rotating work pushes the tool down. It is the largest force and uses most of the power.', ar: '$F_c$ مماسية: الشغلانة وهي بتلف بتزق الـ tool لتحت. أكبر قوة، وبتاخد معظم القدرة.' },
  { k: 'f', sym: 'F_f', share: 27, name: 'Feed force', from: [-1, 0, 0] as V3, en: '$F_f$ is axial: it acts along the axis of the work and resists the feed. Slide 5 calls it longitudinal thrust and writes it $F_t$.', ar: '$F_f$ محورية: على طول محور الشغلانة وبتقاوم الـ feed. شريحة 5 مسمياها longitudinal thrust وكاتباها $F_t$.' },
  { k: 'r', sym: 'F_r', share: 6, name: 'Radial force', from: [0, 1, 0] as V3, en: '$F_r$ is radial: it pushes the tool out of the work. It is the smallest of the three.', ar: '$F_r$ قطرية: بتزق الـ tool لبره الشغلانة. أصغر واحدة في التلاتة.' },
] as const;
const view = { yaw: 28, pitch: 34, r: 150, c: [-10, 8, 26] as V3 };
export function Forces3D() {
  const [k, set] = useState<string>('c'), m = useMemo(() => make(start, { work: true }), []), f = forces.find(x => x.k === k)!, tip = add(m.tool.p2, [m.tool.p1[0] - m.tool.p2[0], m.tool.p1[1] - m.tool.p2[1], m.tool.p1[2] - m.tool.p2[2]], .8);
  return <section className="forces3d"><h2>The three forces on a turning tool</h2><p>Drag to look from the side, from above or along the axis. The length of each arrow shows its share.</p>
    <div className="lab pickrow"><Stage scene={m.scene} view={view} label="Turning tool on the workpiece with the three cutting forces" still={still(m)} over={c => forces.map(x => { const a = c.to(add(tip, x.from, x.share * 1.75 + 14)), b = c.to(add(tip, x.from, 2)), n = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, u = [(a[0] - b[0]) / n, (a[1] - b[1]) / n], far = 20; return `<g opacity="${x.k === k ? 1 : .7}">` + (n > 6 ? arrow(a, b, x.k === 'c' ? 'cf' : x.k === 'f' ? 'fr' : 'sh', Math.min(1.1, n / 16)) : '') + sym(a[0] + u[0] * far, a[1] + u[1] * far + 6, x.sym, x.k === 'c' ? 'cf' : x.k === 'f' ? 'fr' : 'sh') + '</g>'; }).join('') + (p => word(p[0], p[1], 'Workpiece'))(c.to([-120, 60, 80])) + (p => word(p[0], p[1], 'Tool'))(c.to([60, -110, 8]))} />
      <div className="side"><Choice label="Force" value={k} onChange={set} options={forces.map(x => [x.k, `${x.sym} ${x.name.toLowerCase()}`] as const)} />
        <div className="told" aria-live="polite"><h3>{f.name}<small>{f.share}% of the total in the example of slide 5</small></h3><p><Rich>{f.en}</Rich></p><Ar>{f.ar}</Ar></div>
        <div className="shares" role="img" aria-label="Shares: cutting force 67%, feed force 27%, radial force 6%">{forces.map(x => <span key={x.k} className={'s' + x.k + (x.k === k ? ' on' : '')} style={{ flexGrow: x.share }}>{x.share}%</span>)}</div></div></div></section>;
}
