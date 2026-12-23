import { useMemo } from 'react';
import { word } from '../figures/kit';
import { add, dot, start, sub, type V3 } from '../lib/tool3d';
import { Stage } from './Stage';
import { make, still, type Made } from './tool';
import type { Camera } from './view';
import { wearOn, wearView, type WearId } from './wear';

const say = (c: Camera, p: V3, t: string, k = '', size = 17) => { const q = c.to(p); return word(q[0], q[1] + 5, t, 'middle', k, size); };
/** The tool with one wear type at its real place. */
export function Wear3D({ id, name }: { id: WearId; name: string }) {
  const [m, w] = useMemo(() => { const b = make(start), x = wearOn(b.tool, id); return [{ ...b, scene: { faces: [...b.scene.faces, ...x.faces], lines: [...b.scene.lines, ...x.lines] } } as Made, x] as const; }, [id]);
  const flat = (c: Camera) => still({ ...m, scene: { ...m.scene, faces: m.scene.faces.filter(f => f.id !== 'wear'), lines: [] } })(c) + w.faces.filter(f => dot(f.n, c.dir) > 0).map(f => `<path style="fill:${f.fill}" d="M${f.pts.map(p => c.to(p).join(' ')).join('L')}Z"/>`).join('') + w.lines.flatMap(l => l.segs.map(([a, b]) => `<path style="fill:none;stroke:${l.color};stroke-width:${l.w}" d="M${c.to(a).join(' ')}L${c.to(b).join(' ')}"/>`)).join('');
  const t = m.tool, mid = add(t.p2, sub(t.p1, t.p2), .2);
  return <Stage scene={m.scene} view={wearView} label={`${name} on the tool in 3D`} still={flat} over={c => say(c, w.at, name, 'fr', 18) + (id === 'crater' || id === 'bue' || id === 'mech' || id === 'plastic' || id === 'fracture' ? '' : say(c, t.rake(44, -30), 'Rake face', '', 15)) + say(c, add(mid, t.down, 34), 'Flank face', '', 15) + (id === 'notch' ? say(c, add(add(t.p1, sub(t.p2, t.p1), .53), t.down, 66), 'Depth-of-cut line', '', 15) : '')} />;
}
