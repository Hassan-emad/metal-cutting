// The single-point tool, built from its angles. No drawing here, only geometry, so tests can measure it.
// Axes as in the flat figure seen from above (slide L5-09): x right, y toward the work, z up. The feed is -x.
// The cutting speed of the work is -z: it presses down on the rake face. Point 0 on the major edge is the origin,
// and every section plane passes through it, as on slides L5-09, L5-11 and L5-12.
export type V3 = [number, number, number];
/** κ_r, κ_r1, side rake γ_f, back rake γ_p, side relief α_f. All other angles follow from these five. */
export interface Angles { kr: number; k1: number; gf: number; gp: number; af: number }
export const start: Angles = { kr: 50, k1: 17, gf: 8, gp: 12, af: 8 };

const D = Math.PI / 180, tan = (a: number) => Math.tan(a * D), sin = (a: number) => Math.sin(a * D), cos = (a: number) => Math.cos(a * D), atan = (x: number) => Math.atan(x) / D;
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: V3, b: V3): V3 => add(a, b, -1);
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Every angle of the tool. */
export function derived(a: Angles) {
  const s = sin(a.kr), c = cos(a.kr), gf = tan(a.gf), gp = tan(a.gp), af = tan(a.af), l = gp * s - gf * c;
  const go = atan(gf * s + gp * c), ao = atan(s * af / (1 + c * l * af)), ap = atan(s * af / (c + l * af));
  return { ...a, psi: 90 - a.kr, go, ls: atan(l), ao, ap, bf: 90 - a.gf - a.af, bp: 90 - a.gp - ap, bo: 90 - go - ao };
}
export type AngleKey = 'kr' | 'k1' | 'psi' | 'gf' | 'gp' | 'go' | 'af' | 'ap' | 'ao' | 'ls';
/** Change one angle. γ_o keeps λ_s, and λ_s keeps γ_o. α_f, α_p and α_o belong to one flank face and change together. */
export function withAngle(a: Angles, k: AngleKey, v: number): Angles {
  const s = sin(a.kr), c = cos(a.kr), l = tan(derived(a).ls), t = tan(v);
  if (k === 'psi') return { ...a, kr: 90 - v };
  if (k === 'go' || k === 'ls') { const g = k === 'go' ? t : tan(derived(a).go), i = k === 'ls' ? t : l; return { ...a, gf: atan(g * s - i * c), gp: atan(g * c + i * s) }; }
  if (k === 'ao') return { ...a, af: atan(t / (s - c * l * t)) };
  if (k === 'ap') return { ...a, af: atan(t * c / (s - l * t)) };
  return { ...a, [k]: v };
}

interface Half { n: V3; d: number; id: string }
/** Keeps the part of a polygon where n·p <= d. */
const clip = (p: V3[], h: Half): V3[] => {
  const out: V3[] = [];
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], x = dot(h.n, a) - h.d, y = dot(h.n, b) - h.d;
    if (x <= 1e-7) out.push(a); if ((x < -1e-7 && y > 1e-7) || (x > 1e-7 && y < -1e-7)) out.push(add(a, sub(b, a), x / (x - y))); });
  return out;
};
const sheet = (h: Half, size = 900): V3[] => { const n = unit(h.n), o = add([0, 0, 0], n, h.d / Math.hypot(...h.n)), u = unit(cross(n, Math.abs(n[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), v = cross(n, u); return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, j]) => add(add(o, u, i * size), v, j * size)); };
export interface Face { id: string; pts: V3[]; n: V3 }
const solid = (hs: Half[]): Face[] => hs.map(h => ({ id: h.id, n: unit(h.n), pts: hs.reduce((p, k) => k === h ? p : clip(p, k), sheet(h)) })).filter(f => f.pts.length > 2);

export const HEIGHT = 96, BACK = -178, NECK = -112, TOP = 5, NOSE = 8;
/** Plan points 1, 2 and 3, the same as in the flat figure `refplane`. */
export const plan = (kr: number, k1: number) => { const p1: [number, number] = [48 * cos(kr), 48 * sin(kr)]; return { p1, p2: [-66 * cos(kr), -66 * sin(kr)] as [number, number], p3: [p1[0] + 100, p1[1] - 100 * tan(k1)] as [number, number] }; };
export type Cut = 'Pf' | 'Pp' | 'Po';
export interface Tool { faces: Face[]; edges: [V3, V3][]; p1: V3; p2: V3; p3: V3; a: ReturnType<typeof derived>; /** z of the rake face */ rake: (x: number, y: number) => V3; /** major edge, from 2 to 1 */ e: V3; /** down the major flank face, in plane Po */ down: V3; minorDown: V3; cap?: V3[] }

/** The solid tool. With `cut`, the half in front of that plane is taken away. */
export function buildTool(ang: Angles, cut?: Cut): Tool {
  const a = derived(ang), g: [number, number] = [-tan(a.gf), tan(a.gp)], z = (x: number, y: number) => g[0] * x + g[1] * y, rake = (x: number, y: number): V3 => [x, y, z(x, y)];
  const { p1, p2, p3 } = plan(a.kr, a.k1), c = cos(a.kr), s = sin(a.kr), rel = tan(a.ao);
  /** Flank face through a plan line (point, direction). `into` points into the tool. */
  const flank = (id: string, p: [number, number], t: [number, number], into: [number, number]): Half => {
    const E: V3 = [t[0], t[1], z(t[0], t[1])], W: V3 = [into[0] * rel, into[1] * rel, -1]; let n = cross(E, W); if (n[0] * into[0] + n[1] * into[1] > 0) n = [-n[0], -n[1], -n[2]]; n = unit(n); return { id, n, d: dot(n, rake(...p)) };
  };
  const m: [number, number] = [cos(a.k1), -sin(a.k1)], inMajor: [number, number] = [s, -c], inMinor: [number, number] = [-sin(a.k1), -cos(a.k1)];
  const major = flank('major', [0, 0], [c, s], inMajor), minor = flank('minor', p1, m, inMinor);
  // Nose: short flat faces around an arc that touches both edges.
  const A = Math.atan2(-inMajor[1], -inMajor[0]), B = Math.atan2(-inMinor[1], -inMinor[0]), half = (A - B) / 2, mid = (A + B) / 2, q = NOSE / Math.cos(half), C: [number, number] = [p1[0] - q * Math.cos(mid), p1[1] - q * Math.sin(mid)];
  const nose = Array.from({ length: 6 }, (_, i) => { const w = B + (A - B) * (i + .5) / 6, u = [Math.cos(w), Math.sin(w)]; return flank('nose', [C[0] + u[0] * NOSE, C[1] + u[1] * NOSE], [-u[1], u[0]], [-u[0], -u[1]]); });
  const box: Half[] = [{ n: [-1, 0, 0], d: -p2[0], id: 'left' }, { n: [1, 0, 0], d: p3[0], id: 'right' }, { n: [0, 0, -1], d: HEIGHT, id: 'bottom' }];
  // The kept half matches the section drawings: F-F from the shank side, O-O along the edge, P-P with the tool on the left.
  const section: Half[] = cut ? [{ n: cut === 'Pf' ? [0, -1, 0] : cut === 'Pp' ? [1, 0, 0] : [-c, -s, 0], d: 0, id: 'cap' }] : [];
  const top: Half = { n: unit([-g[0], -g[1], 1]), d: 0, id: 'rake' };
  const head = solid([top, major, minor, ...nose, ...box, ...section, { n: [0, -1, 0], d: -NECK, id: 'join' }]);
  const shank = solid([{ n: [0, 0, 1], d: TOP, id: 'top' }, major, ...box, ...section, { n: [0, -1, 0], d: -BACK, id: 'back' }, { n: [0, 1, 0], d: NECK, id: 'join' }]);
  const faces: Face[] = [];
  for (const f of head) { if (f.id !== 'join') faces.push(f); else { const p = clip(f.pts, { n: [0, 0, -1], d: -TOP, id: '' }); if (p.length > 2) faces.push({ ...f, id: 'step', pts: p }); } }
  for (const f of shank) { if (f.id !== 'join') faces.push(f); else { const p = clip(f.pts, { n: [g[0], g[1], -1], d: 0, id: '' }); if (p.length > 2) faces.push({ ...f, id: 'step', pts: p }); } }
  const flat = new Set(['left', 'right', 'bottom', 'major', 'cap']), edges: [V3, V3][] = [], seen = new Set<string>(), key = (p: V3) => p.map(v => Math.round(v * 20)).join();
  const nosePts = faces.filter(f => f.id === 'nose');
  for (const f of faces) f.pts.forEach((p, i) => { const r = f.pts[(i + 1) % f.pts.length]; if (Math.hypot(...sub(p, r)) < .2) return;
    if (flat.has(f.id) && Math.abs(p[1] - NECK) < .01 && Math.abs(r[1] - NECK) < .01) return; // head and shank are one piece
    if (nosePts.includes(f) && nosePts.filter(k => [p, r].every(v => Math.abs(dot(k.n, sub(v, k.pts[0]))) < .01)).length > 1) return; // no lines inside the round nose
    const k = [key(p), key(r)].sort().join('|'); if (!seen.has(k)) { seen.add(k); edges.push([p, r]); } });
  const e = unit([c, s, z(c, s)]), down = unit([inMajor[0] * rel, inMajor[1] * rel, -1]);
  const caps = faces.filter(f => f.id === 'cap').map(f => f.pts);
  return { faces, edges, p1: rake(...p1), p2: rake(...p2), p3: rake(...p3), a, rake, e, down, minorDown: unit([inMinor[0] * rel, inMinor[1] * rel, -1]), cap: caps.find(p => p.some(v => Math.hypot(...v) < .01)) };
}

/** Section plane: `r` points into the tool, on the reference plane. */
export const planeDir = (cut: Cut, kr: number): V3 => cut === 'Pf' ? [1, 0, 0] : cut === 'Pp' ? [0, -1, 0] : [sin(kr), -cos(kr), 0];
/** Measures rake, wedge and relief on the cut face itself: the corner at point 0 and its two sides. */
export function measure(t: Tool, cut: Cut) {
  const p = t.cap!, r = planeDir(cut, t.a.kr), i = p.findIndex(v => Math.hypot(...v) < .01), arms = [p[(i + 1) % p.length], p[(i + p.length - 1) % p.length]].map(v => unit(v)).sort((a, b) => a[2] - b[2]), [fl, rk] = arms;
  return { gamma: Math.atan2(-rk[2], dot(rk, r)) / D, alpha: Math.atan2(dot(fl, r), -fl[2]) / D, beta: Math.acos(dot(fl, rk)) / D };
}

/** The bar in turning: machined surface to the right of the nose, transient cone along the edge, work surface to the left. */
export function buildWork(ang: Angles, depth = 46) {
  const { p1 } = plan(ang.kr, ang.k1), r = 70, y0 = p1[1] - 2 + r, R = r + depth, x1 = p1[0] - 1, x2 = x1 - depth / tan(ang.kr), N = 56, ring = (x: number, q: number): V3[] => Array.from({ length: N }, (_, i) => [x, y0 - q * Math.cos(i / N * 2 * Math.PI), q * Math.sin(i / N * 2 * Math.PI)]);
  const L = -190, E = 178, bands: [string, number, number, number, number][] = [['work', L, R, x2, R], ['transient', x2, R, x1, r], ['machined', x1, r, E, r]], faces: Face[] = [];
  for (const [id, a, ra, b, rb] of bands) { const A = ring(a, ra), B = ring(b, rb); for (let i = 0; i < N; i++) { const j = (i + 1) % N, pts = [A[i], B[i], B[j], A[j]], n = unit(cross(sub(B[i], A[i]), sub(A[j], A[i]))); faces.push({ id, pts, n }); } }
  faces.push({ id: 'end', pts: ring(E, r).reverse(), n: [1, 0, 0] }, { id: 'end', pts: ring(L, R), n: [-1, 0, 0] });
  const edges: [V3, V3][] = []; for (const [x, q] of [[L, R], [x2, R], [x1, r], [E, r]]) { const c = ring(x, q); c.forEach((p, i) => edges.push([p, c[(i + 1) % N]])); }
  return { faces, edges, y0, r, R, x1, x2, end: E };
}
/** Point on the rake face: `s` along the major edge from the nose toward 2, `d` at 90° to it in plan. */
export const onRake = (t: Tool, s: number, d: number, lift = .4): V3 => { const c = cos(t.a.kr), q = sin(t.a.kr), x = t.p1[0] - c * s + q * d, y = t.p1[1] - q * s - c * d; return add(t.rake(x, y), [0, 0, 1], lift); };
/** Point on the major flank face: `s` along the edge from the nose, `d` down the face. */
export const onFlank = (t: Tool, s: number, d: number, lift = .4): V3 => { const o: V3 = unit([-sin(t.a.kr), cos(t.a.kr), 0]); return add(add(add(t.p1, t.e, -s), t.down, d), o, lift); };
