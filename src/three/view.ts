// Camera maths shared by the 3D view, its labels and the flat fallback. Parallel projection, like a technical drawing.
import { add, dot, sub, type Face, type V3 } from '../lib/tool3d';
import { body, line, type P } from '../figures/kit';
/** yaw 0, pitch 90 is the view from above of slide L5-09. `r` is the half height that fits in the picture, `c` its centre. */
export interface View { yaw: number; pitch: number; r: number; c: V3 }
const D = Math.PI / 180;
export function camera(v: View, w: number, h: number) {
  const y = v.yaw * D, p = v.pitch * D, right: V3 = [Math.cos(y), Math.sin(y), 0], u: V3 = [-Math.sin(y), Math.cos(y), 0];
  const dir: V3 = [-u[0] * Math.cos(p), -u[1] * Math.cos(p), Math.sin(p)], up: V3 = [u[0] * Math.sin(p), u[1] * Math.sin(p), Math.cos(p)], k = Math.min(w / (2 * v.r * 1.28), h / (2 * v.r));
  return { right, up, dir, k, to: (q: V3): P => { const d = sub(q, v.c); return [w / 2 + dot(d, right) * k, h / 2 - dot(d, up) * k]; } };
}
export type Camera = ReturnType<typeof camera>;
export interface FaceItem { id: string; pts: V3[]; n: V3; fill: string; alpha?: number; /** only the far side: gives round shapes an outline */ hull?: boolean }
export interface LineItem { segs: [V3, V3][]; color: string; w: number; dash?: boolean; id?: string }
export interface Scene { faces: FaceItem[]; lines: LineItem[] }
const inside = (p: P, q: P[]) => { let s = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (Math.abs(c) < 1e-9) continue; if (s && Math.sign(c) !== s) return false; s = Math.sign(c); } return true; };
/** The face nearest to the viewer under a point of the picture. */
export function pickFace(s: Scene, cam: Camera, p: P) {
  let best = -Infinity, id = '';
  for (const f of s.faces) { const k = dot(f.n, cam.dir); if (k <= 1e-4 || f.hull || (f.alpha ?? 1) < 1 || !inside(p, f.pts.map(cam.to))) continue; const a = cam.to(f.pts[0]), q = add(add(f.pts[0], cam.right, (p[0] - a[0]) / cam.k), cam.up, -(p[1] - a[1]) / cam.k), z = dot(q, cam.dir) + dot(f.n, sub(f.pts[0], q)) / k; if (z > best) { best = z; id = f.id; } }
  return id;
}
export const near = (p: P, a: P, b: P) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); };
/** The same scene as plain SVG: back faces left out, far faces first. For Learn figures and for devices without 3D. */
export function flat(faces: Face[], edges: [V3, V3][], cam: Camera, cls: (id: string) => string) {
  const paint = (f: Face) => { const k = cls(f.id); return k[0] === '#' ? `<path style="fill:${k}" d="M${f.pts.map(p => cam.to(p).map(x => x.toFixed(1)).join(' ')).join('L')}Z"/>` : body(f.pts.map(cam.to), k + ' bare'); };
  const mid = (f: Face) => f.pts.reduce((s, p) => s + dot(p, cam.dir), 0) / f.pts.length;
  return faces.filter(f => dot(f.n, cam.dir) > 1e-3).sort((a, b) => (+(a.pts.every(p => p[1] >= -112.1)) - +(b.pts.every(p => p[1] >= -112.1))) * (cam.dir[1] >= 0 ? 1 : -1) || mid(a) - mid(b)).map(f => paint(f) + edges.filter(e => e.every(p => Math.abs(dot(f.n, sub(p, f.pts[0]))) < .05)).map(e => line(cam.to(e[0]), cam.to(e[1]))).join('')).join('');
}
