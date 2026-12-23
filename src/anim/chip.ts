// Orthogonal cutting, drawn from the real geometry. The metal moves right into a fixed tool.
// Every point of the work keeps its own path: it moves with v_c until it meets the shear plane,
// then along the rake face with v_f = r v_c. So the marks shear by themselves, and t_c = t / r.
import { shearAngle } from '../lib/calc';

const D = Math.PI / 180;
type P = [number, number];
export interface ChipView {
  /** canvas size, tool tip, depth of cut t: all in px */ w: number; h: number; tx: number; ty: number; t: number;
  /** rake angle in degrees and chip ratio */ al: number; r: number;
  /** distance the work has moved, in px */ dist: number; /** px per second, for the falling piece */ speed: number;
  labels?: boolean; line?: number;
}
export interface Ink { line: string; work: string; chip: string; tool: string; mark: string; shear: string; text: string }

export function drawChip(x: CanvasRenderingContext2D, o: ChipView, ink: Ink) {
  const { tx, ty, t, w, h, r } = o, a = o.al * D, f = shearAngle(r, o.al) * D, cot = 1 / Math.tan(f), tc = t / r, lw = o.line ?? 2.4;
  const u: P = [Math.sin(a), -Math.cos(a)];
  // Centre line of the chip on the tool side: straight on the face, then a curl of constant radius.
  const rho = tc * 1.25 + t * .9, s0 = (t * 1.5 + rho * (1 - Math.sin(a))) / Math.cos(a), ds = 3, line: { p: P; n: P }[] = [];
  let th = Math.PI / 2 - a, p: P = [tx, ty];
  const sMax = s0 + rho * 4.15;
  for (let s = 0; s <= sMax + ds; s += ds) { line.push({ p, n: [-Math.sin(th), -Math.cos(th)] }); th += ds / rho * Math.min(1, Math.max(0, (s - s0) / (tc * .7))); p = [p[0] + Math.cos(th) * ds, p[1] - Math.sin(th) * ds]; }
  const pos = (s: number, n: number): P => { const k = Math.min(line.length - 1.001, Math.max(0, s / ds)), i = Math.floor(k), q = k - i, A = line[i], B = line[i + 1]; return [A.p[0] + (B.p[0] - A.p[0]) * q + (A.n[0] + (B.n[0] - A.n[0]) * q) * n, A.p[1] + (B.p[1] - A.p[1]) * q + (A.n[1] + (B.n[1] - A.n[1]) * q) * n]; };
  /** Where the metal of height y in the mark X is now. X is measured from the tool tip. */
  const at = (X: number, y: number): P => { const past = X + y * cot; if (past <= 0) return [tx + X, ty - y]; return pos(y * (Math.cos(a) - cot * Math.sin(a)) + r * past, y * (cot * Math.cos(a) + Math.sin(a))); };

  const gap = t * .62, mMax = Math.floor((sMax - tc) / r / gap), mCut = Math.round(mMax * .42), period = (mMax - mCut) * gap;
  const phase = ((o.dist % period) + period) % period, end = mCut * gap + phase, ys = [0, .25, .5, .75, 1].map(k => k * t);
  const path = (q: P[], close = false) => { x.beginPath(); q.forEach((k, i) => i ? x.lineTo(k[0], k[1]) : x.moveTo(k[0], k[1])); if (close) x.closePath(); };
  const fill = (c: string) => { x.fillStyle = c; x.fill(); }, stroke = (c: string, k: number) => { x.strokeStyle = c; x.lineWidth = k; x.stroke(); };
  /** The chip between two marks: along the face, across the end, back along the free side. */
  const body = (from: number, to: number): P[] => { const n = Math.max(2, Math.ceil((to - from) * r / 6)), q: P[] = []; for (let i = 0; i <= n; i++) q.push(at(from + (to - from) * i / n, 0)); ys.slice(1).forEach(y => q.push(at(to, y))); const b = from <= 0 ? -t * cot : from; for (let i = 0; i <= n; i++) q.push(at(to + (b - to) * i / n, t)); return q; };
  const piece = (from: number, to: number, off: number) => { path(body(from, to), true); fill(ink.chip); for (let X = off; X < to - 1; X += gap) if (X > from + 1 || from <= 0) { path(ys.map(y => at(X, y))); stroke(ink.mark, lw * .6); } path(body(from, to), true); stroke(ink.line, lw); };

  x.lineJoin = x.lineCap = 'round';
  // The broken piece falls behind the work and fades.
  const age = phase / o.speed;
  if (o.dist >= period && age < 1.3) {
    const c = at((mCut + mMax) / 2 * gap, t / 2); x.save(); x.globalAlpha = Math.max(0, 1 - Math.max(0, age - .55) / .75);
    x.translate(c[0] - 26 * age, c[1] + 210 * age * age); x.rotate(-.75 * age); x.translate(-c[0], -c[1]); piece(mCut * gap, mMax * gap, mCut * gap); x.restore();
  }
  const off = phase % gap, first = off - Math.ceil((tx + gap) / gap) * gap;
  piece(0, end, off - Math.ceil(t * cot / gap) * gap);
  // Work: the layer t in front of the shear plane, and the new surface behind the tool.
  const W: P[] = [[-9, ty - t], [tx - t * cot, ty - t], [tx, ty], [w + 9, ty], [w + 9, h + 9], [-9, h + 9]];
  path(W, true); fill(ink.work);
  for (let X = first; X < w - tx; X += gap) {
    path([[tx + X, ty], [tx + X, ty + t * .55]]); stroke(ink.mark, lw * .6);
    if (X < 0) { path([0, ...ys.slice(1), Math.min(t, -X / cot)].filter(y => y <= Math.min(t, -X / cot) + .01).sort((m, n) => m - n).map(y => [tx + X, ty - y] as P)); stroke(ink.mark, lw * .6); }
  }
  path(W, true); stroke(ink.line, lw);
  path([[tx, ty], [tx - t * cot, ty - t]]); stroke(ink.shear, lw * 1.35);
  // Tool: rake face along the chip, clearance under it.
  const H = s0 + rho * .35, end2 = w + 9, T: P[] = [[tx, ty], [tx + u[0] * H, ty + u[1] * H], [end2, ty + u[1] * H], [end2, ty - (end2 - tx) * Math.tan(7 * D)]];
  path(T, true); fill(ink.tool); stroke(ink.line, lw);
  if (o.labels) {
    const z = Math.max(14, Math.min(18, t * .5)); x.font = `500 ${z}px "Rubik Variable", Arial, sans-serif`; x.fillStyle = ink.text; x.textBaseline = 'middle';
    x.textAlign = 'left'; x.fillText('Tool', tx + u[0] * H + 18, Math.max(24, ty + u[1] * H + 28)); x.fillText('Workpiece', Math.max(18, (w - 1180) / 2), (ty + t * .55 + h) / 2 + 2);
  }
  return { phi: f / D, tc };
}
