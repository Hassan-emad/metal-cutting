// Shapes used by several chapters.
import { body, circle, dot, hatch, line, pathOf, r1, at, tand, sind, cosd, mix, off, type P } from './kit';

/** Smooth curve through points (Catmull-Rom). */
export const curveD = (p: P[], close = false) => {
  const n = p.length, g = (i: number) => close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  let d = 'M' + p[0].map(r1).join(' ');
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(r1).join(' ')}`;
  }
  return d + (close ? 'Z' : '');
};

/** Milling cutter. dir 1 turns counter-clockwise: the straight tooth faces look in the turning direction. */
export const cutter = (c: P, R: number, n = 8, dir: 1 | -1 = 1, hub = .24) => {
  const q: P[] = [], r = R * .76, s = 360 / n;
  for (let i = 0; i < n; i++) { const a = -90 + i * s * dir; q.push(at(c, a, R), at(c, a - dir * 1, r), at(c, a + dir * s * .3, r * .97), at(c, a + dir * s * .82, R * .97)); }
  return body(q, 'tool') + circle(c, R * hub, 'wf') + dot(c, 2.4);
};

export interface SceneIn { T: P; rake?: number; phi?: number; t?: number; x0?: number; x1?: number; yb?: number; tool?: number; chip?: number; clear?: number; back?: number }
/** Side view of orthogonal cutting. The tool is on the right, the chip goes up its face. */
export function scene({ T, rake = 15, phi = 33, t = 44, x0 = 12, x1 = 288, yb = T[1] + 56, tool = 118, chip = 88, clear = 7, back = 74 }: SceneIn) {
  const B: P = [T[0] - t / tand(phi), T[1] - t], up = (p: P, d: number): P => [p[0] + sind(rake) * d, p[1] - cosd(rake) * d];
  const b1 = up(B, chip), a1 = up(T, chip + t / sind(phi) * sind(phi - rake) + 6), top = up(T, tool);
  const work: P[] = [[x0, B[1]], B, T, [x1, T[1]], [x1, yb], [x0, yb]];
  const chipP: P[] = [B, b1, off(mix(b1, a1, .3), 0, -5), off(mix(b1, a1, .65), 0, 4), a1, T];
  const tx = Math.max(top[0], T[0]) + back;
  const toolP: P[] = [T, top, [tx - 6, top[1] + 6], [tx, T[1] - (tx - T[0]) * tand(clear)]];
  return { B, up, work, chip: chipP, tool: toolP, top, draw: (h = true) => body(work) + body(chipP, 'chip') + (h ? hatch(chipP, -phi) : '') + body(toolP, 'tool') };
}
/** Coolant nozzle whose mouth is at p, pointing along angle a. */
export const nozzle = (p: P, a: number, len = 46) => {
  const q = (d: number, s: number): P => at(at(p, a + 180, d), a + 90, s);
  return body([q(0, 5), q(16, 10), q(len, 10), q(len, -10), q(16, -10), q(0, -5)], 'white') + line(q(16, 10), q(16, -10), 't');
};
export const jet = (p: P, a: number, len: number, spread = 9) => [-spread, 0, spread].map(s => line(at(p, a, 5), at(p, a + s, len), 'cf t')).join('');
export const wavy = (a: P, b: P, amp: number, n: number, seed = 1): P[] => Array.from({ length: n + 1 }, (_, i) => off(mix(a, b, i / n), 0, i === 0 || i === n ? 0 : Math.sin(i * 2.4 + seed) * amp));
export const lines = (n: number, f: (i: number) => [P, P], c = 't') => Array.from({ length: n }, (_, i) => line(...f(i), c)).join('');
export const area = (p: P[], c: string) => body(pathOf(p, true), c);
/** Twist drill, point at p, half width R. */
export const drill = (p: P, R: number, len: number, shank = 34) => {
  const [x, y] = p, tip = R * .58, y0 = y - tip, top = y - len, pitch = R * 2.3;
  let s = body([[x, y], [x + R, y0], [x + R, top], [x - R, top], [x - R, y0]], 'tool');
  for (let k = 0; y0 - k * pitch > top + pitch * .6; k++) { const a = y0 - k * pitch; s += `<path class="l wf" d="M${r1(x - R)} ${r1(a)}C${r1(x - R * .2)} ${r1(a - 4)} ${r1(x + R * .6)} ${r1(a - pitch * .45)} ${r1(x + R)} ${r1(a - pitch * .72)}L${r1(x + R)} ${r1(a - pitch * .36)}C${r1(x + R * .55)} ${r1(a - pitch * .1)} ${r1(x)} ${r1(a + 2)} ${r1(x - R * .55)} ${r1(a + tip * .42)}Z"/>`; }
  return s + body([[x - R * .8, top], [x + R * .8, top], [x + R * .8, top - shank], [x - R * .8, top - shank]], 'tool') + line([x - R, y0], [x, y]) + line([x + R, y0], [x, y]);
};
