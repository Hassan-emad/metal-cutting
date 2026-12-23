// The nine wear types at their real place on the 3D tool (slides L7-08 to L7-17). Red is always the damaged part.
import { add, cross, dot, onFlank, onRake, sub, unit, type Tool, type V3 } from '../lib/tool3d';
import type { FaceItem, LineItem, View } from './view';

export type WearId = 'flank' | 'crater' | 'plastic' | 'notch' | 'thermal' | 'mech' | 'chipping' | 'fracture' | 'bue';
export interface Wear { faces: FaceItem[]; lines: LineItem[]; /** where the name is written */ at: V3 }
/** Where the depth of cut ends on the major edge, measured from the nose. The same depth as the bar in the explorer. */
export const depthLine = (t: Tool) => 46 / Math.sin(t.a.kr * Math.PI / 180);
export const wearView: View = { yaw: 214, pitch: 32, r: 66, c: [18, 10, -14] };
const PINK = '#f6cfcb', DEEP = '#e79a94', RED = '#c8322b', N0 = 6;
const strip = (a: V3[], b: V3[], fill: string, out: V3): FaceItem[] => a.slice(1).map((p, i) => { const pts = [a[i], p, b[i + 1], b[i]]; let n = cross(sub(p, a[i]), sub(b[i], a[i])); if (Math.hypot(...n) < 1e-6) n = cross(sub(b[i + 1], p), sub(a[i], p)); n = unit(n); return dot(n, out) < 0 ? { id: 'wear', pts: pts.reverse(), n: [-n[0], -n[1], -n[2]] as V3, fill } : { id: 'wear', pts, n, fill }; });
const row = <T,>(n: number, f: (k: number) => T) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const chain = (p: V3[], w = 2.2, color = RED): LineItem => ({ segs: p.slice(1).map((q, i) => [p[i], q]), color, w });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export function wearOn(t: Tool, id: WearId): Wear {
  const L = depthLine(t), up: V3 = unit(cross(sub(t.p2, t.p1), sub(t.p3, t.p1)))[2] > 0 ? [0, 0, 1] : [0, 0, 1], c = Math.cos(t.a.kr * Math.PI / 180), s = Math.sin(t.a.kr * Math.PI / 180), out: V3 = [-s, c, 0];
  const R = (x: number, d: number, l = .5) => onRake(t, x, d, l), F = (x: number, d: number, l = .5) => onFlank(t, x, d, l), faces: FaceItem[] = [], lines: LineItem[] = [];
  /** Patch between the edge and a depth given for every place along the edge. */
  const under = (a: number, b: number, d: (k: number) => number, fill = PINK, n = 24) => { const p = row(n, k => F(lerp(a, b, k), 0)), q = row(n, k => F(lerp(a, b, k), d(k))); faces.push(...strip(p, q, fill, out)); lines.push(chain([...p]), chain([p[0], ...q, p[n]])); };
  const over = (a: number, b: number, d: (k: number) => number, fill = PINK, n = 24, from = 0) => { const p = row(n, k => R(lerp(a, b, k), from)), q = row(n, k => R(lerp(a, b, k), from + d(k))); faces.push(...strip(p, q, fill, up)); lines.push(chain([p[0], ...q, p[n]])); };
  /** The round nose, from the rake face down to d. */
  const nose = (d: (k: number) => number, fill = PINK) => { const m = t.faces.filter(f => f.id === 'nose').length, low: [V3, V3][] = [];
    // Each side of a nose face is followed from the top corner down, so the patch stays on the narrowing face.
    t.faces.filter(f => f.id === 'nose').map(f => { const n = f.pts.length, tops = f.pts.map((p, i) => ({ p, i })).sort((a, b) => b.p[2] - a.p[2]).slice(0, 2).sort((a, b) => a.p[0] - b.p[0]); return { o: f.n, side: tops.map(({ p, i }, k) => { const j = (i + 1) % n, other = tops[1 - k].i; return [p, f.pts[j === other ? (i + n - 1) % n : j]] as const; }) }; }).sort((a, b) => a.side[0][0][0] - b.side[0][0][0])
      .forEach(({ o, side }, i) => { const [a, b] = side.map(([p]) => add(p, o, .5)), [a1, b1] = side.map(([p, q], k) => add(add(p, unit(sub(q, p)), d((i + k) / m)), o, .5)); faces.push(...strip([a, b], [a1, b1], fill, o)); low.push([a1, b1]); }); lines.push({ segs: low, color: RED, w: 2.2 }); };
  let at: V3 = R(L / 2, 20);
  if (id === 'flank') { under(N0, L, k => 13 + 2.6 * Math.sin(k * 21) + 1.4 * Math.sin(k * 37)); lines.push({ segs: row(12, k => [F(lerp(N0 + 3, L - 3, k), 1), F(lerp(N0 + 3, L - 3, k), 10)] as [V3, V3]), color: RED, w: 1.3 }); at = F(L * .5, 26); }
  if (id === 'crater') { const e = (q: number, a: number): V3 => R(L * .52 + Math.cos(a) * 22 * q, 21 + Math.sin(a) * 11 * q, .5 + (1 - q) * .1); [[1, .62, PINK], [.62, 0, DEEP]].forEach(([a, b, f]) => faces.push(...strip(row(36, k => e(a as number, k * 2 * Math.PI)), row(36, k => e(b as number, k * 2 * Math.PI)), f as string, up))); lines.push(chain(row(40, k => e(1, k * 2 * Math.PI)), 2.6), chain(row(40, k => e(.62, k * 2 * Math.PI)), 1.3)); at = R(L * .52, 54); }
  if (id === 'plastic') { nose(() => 15); under(5.3, 18, k => 15 * (1 - k * k)); over(2, 20, k => 15 * Math.sin(Math.PI * Math.min(1, k * .5 + .5)), PINK, 14); at = R(26, 42); }
  if (id === 'notch') { under(L - 6, L + 6, k => 34 * Math.sin(k * Math.PI) ** 1.4 + .01, DEEP); over(L - 6, L + 6, k => 10 * Math.sin(k * Math.PI) + .01, DEEP); lines.push({ segs: [[R(L, 11), R(L, 52)], [F(L, 36), F(L, 58)]], color: '#17191c', w: 1.6 }); at = F(L - 31, 24); }
  if (id === 'thermal') { for (let x = 11; x < L; x += 8) lines.push(chain([R(x + 1, 13), R(x - 1, 7), R(x, 0), F(x + 1, 5), F(x - 1, 10), F(x + .5, 16)], 3)); at = F(L * .5, 30); }
  if (id === 'mech') { const w = (k: number, q: number) => Math.sin(k * Math.PI) ** .7 * q + .01; over(14, L - 8, k => w(k, 14)); under(14, L - 8, k => w(k, 5), DEEP); [.72, .46].forEach(q => lines.push(chain(row(20, k => R(lerp(14, L - 8, .5 + (k - .5) * q), w(k, 14 * q))), 1.4))); at = R(L * .56, 42); }
  if (id === 'chipping') { for (let i = 0; i < 7; i++) { const a = 8 + i * (L - 12) / 7, b = a + 4.6 + (i % 3) * .8, h = 3.4 + (i * 5 % 3); under(a, b, k => h * Math.sin(k * Math.PI) + .01, DEEP, 8); over(a, b, k => h * .8 * Math.sin(k * Math.PI) + .01, DEEP, 8); } at = F(L * .5, 24); }
  if (id === 'fracture') { nose(k => 34 + 3 * Math.sin(k * 9)); under(5.3, 44, k => (34 + 4 * Math.sin(k * 14)) * (1 - k ** 3) + .01); over(1.5, 44, k => (23 + 3 * Math.sin(k * 13)) * (1 - k ** 2.4) + .01); at = R(16, 40); }
  if (id === 'bue') { const n = 12, m = 6, g = (u: number, v: number): V3 => { const h = 10 * Math.sin(Math.PI * Math.min(1, v * .62 + .38)) * Math.sin(Math.PI * Math.min(1, Math.max(0, u))) ** .6, d = lerp(-3.5, 17, v) * (.55 + .45 * Math.sin(u * Math.PI)); return add(R(lerp(5, L * .8, u), Math.max(-3.5, d), .5), [0, 0, 1], v === 1 ? 0 : h); };
    for (let j = 0; j < m; j++) faces.push(...strip(row(n, k => g(k, j / m)), row(n, k => g(k, (j + 1) / m)), j < 2 ? DEEP : PINK, up)); faces.push(...strip(row(n, k => g(k, 0)), row(n, k => F(lerp(5, L * .8, k), 4 * Math.sin(k * Math.PI) + .01, .6)), DEEP, out)); lines.push(chain(row(n, k => g(k, 0)), 2.4), chain(row(n, k => g(k, 1)), 2.4), chain(row(n, k => F(lerp(5, L * .8, k), 4 * Math.sin(k * Math.PI), .7)), 2.4), chain(row(n, k => g(k, .5)), 1.2)); at = R(L * .45, 38, 8); }
  return { faces, lines, at };
}
