// Turns the tool geometry into a Scene, and holds the words for its parts, planes and angles (slides L4-05, L5-07 to L5-18, L6-06, L7-08).
import { arc, arrow, at, dot as mark, line, sym, word, type P } from '../figures/kit';
import { add, buildTool, buildWork, cross, dot, planeDir, sub, unit, type Angles, type AngleKey, type Cut, type Tool, type V3 } from '../lib/tool3d';
import { flat } from './view';
import type { Camera, FaceItem, LineItem, Scene, View } from './view';

export type Part = 'shank' | 'rake' | 'major' | 'minor' | 'edge1' | 'edge2' | 'nose';
export type Surface = 'work' | 'transient' | 'machined';
export type Plane = 'Pr' | 'Pf' | 'Pp' | 'Ps' | 'Po';
export interface Words { name: string; en: string; ar: string }
export const parts: Record<Part, Words> = {
  rake: { name: 'Rake face', en: 'The top face. The chip slides up along it.', ar: 'الوش اللي فوق. الـ chip بينزلق عليه.' },
  major: { name: 'Major flank face', en: 'The side face under the major cutting edge. It faces the transient surface.', ar: 'الوش الجانبي اللي تحت الـ major edge. باصص على الـ transient surface.' },
  minor: { name: 'Minor flank face', en: 'The face under the minor cutting edge. It faces the machined surface.', ar: 'الوش اللي تحت الـ minor edge. باصص على الـ machined surface.' },
  edge1: { name: 'Major cutting edge (1-2)', en: 'Line 1-2, where the rake face meets the major flank face. It cuts the transient surface.', ar: 'الخط 1-2، مكان تقابل الـ rake face مع الـ major flank face. هو اللي بيقطع الـ transient surface.' },
  edge2: { name: 'Minor cutting edge (1-3)', en: 'Line 1-3. Together with the nose it forms the machined surface.', ar: 'الخط 1-3. هو والـ nose اللي بيعملوا الـ machined surface.' },
  nose: { name: 'Nose', en: 'The round corner between the two edges, at point 1. Its radius affects the surface finish.', ar: 'الركن المدوّر بين الحافتين عند النقطة 1. نصف قطره بيأثر على نعومة السطح.' },
  shank: { name: 'Shank', en: 'The body of the tool, behind the cutting part.', ar: 'جسم الـ tool اللي ورا الجزء اللي بيقطع.' },
};
export const surfaces: Record<Surface, Words> = {
  work: { name: 'Work surface', en: 'The surface that will be removed.', ar: 'السطح اللي لسه هيتشال.' },
  transient: { name: 'Transient surface', en: 'The surface that the major cutting edge is cutting now. It is always between the other two.', ar: 'السطح اللي الـ major edge بيقطعه دلوقتي. دايمًا بين التانيين.' },
  machined: { name: 'Machined surface', en: 'The new surface. The nose and the minor cutting edge form it.', ar: 'السطح الجديد. الـ nose والـ minor edge هما اللي بيعملوه.' },
};
export const planes: Record<Plane, Words & { sym: string; sec: string }> = {
  Pr: { sym: 'P_r', name: 'Reference plane', sec: 'the view from above', en: 'It is perpendicular to the direction of primary motion. The other four planes are perpendicular to it.', ar: 'عمودي على اتجاه الـ primary motion. والأربع مستويات التانية عمودية عليه.' },
  Pf: { sym: 'P_f', name: 'Working plane', sec: 'section F-F', en: 'It is perpendicular to Pr and contains the direction of feed.', ar: 'عمودي على Pr وفيه اتجاه الـ feed.' },
  Pp: { sym: 'P_p', name: 'Back plane', sec: 'section P-P', en: 'It is perpendicular to Pr and to Pf.', ar: 'عمودي على Pr وعلى Pf.' },
  Ps: { sym: 'P_s', name: 'Cutting edge plane', sec: 'the line 1-2', en: 'It is perpendicular to Pr and contains the major cutting edge 1-2.', ar: 'عمودي على Pr وفيه الـ major edge 1-2.' },
  Po: { sym: 'P_o', name: 'Orthogonal plane', sec: 'section O-O', en: 'It is perpendicular to the projection of the major cutting edge in Pr.', ar: 'عمودي على مسقط الـ major edge في Pr.' },
};
export const angles: { k: AngleKey; sym: string; name: string; plane: Plane; row?: 0 | 1 | 2; min: number; max: number; en: string; ar: string }[] = [
  { k: 'kr', sym: 'κ_r', name: 'Cutting edge angle', plane: 'Pr', row: 0, min: 30, max: 80, en: 'Between Ps and Pf, measured in Pr.', ar: 'بين Ps و Pf، وبتتقاس في Pr.' },
  { k: 'k1', sym: 'κ_r1', name: 'Minor cutting edge angle', plane: 'Pr', min: 5, max: 30, en: 'Between the minor cutting edge plane and Pf, measured in Pr.', ar: 'بين مستوى الـ minor edge و Pf، وبتتقاس في Pr.' },
  { k: 'psi', sym: 'Ψ', name: 'Approach angle', plane: 'Pr', min: 10, max: 60, en: 'Between Ps and Pp, measured in Pr. κr + Ψ = 90°, so when one grows the other gets smaller.', ar: 'بين Ps و Pp. و κr + Ψ = 90°، فلو واحدة زادت التانية بتقل.' },
  { k: 'gf', sym: 'γ_f', name: 'Side rake angle', plane: 'Pf', row: 1, min: -10, max: 20, en: 'Between Pr and the rake face, in section F-F.', ar: 'بين Pr والـ rake face في القطاع F-F.' },
  { k: 'af', sym: 'α_f', name: 'Side relief angle', plane: 'Pf', row: 2, min: 3, max: 15, en: 'Between the vertical line and the flank face, in section F-F.', ar: 'بين الخط الرأسي والـ flank face في القطاع F-F.' },
  { k: 'gp', sym: 'γ_p', name: 'Back rake angle', plane: 'Pp', row: 1, min: -10, max: 20, en: 'Between Pr and the rake face, in section P-P.', ar: 'بين Pr والـ rake face في القطاع P-P.' },
  { k: 'ap', sym: 'α_p', name: 'End relief angle', plane: 'Pp', row: 2, min: 3, max: 25, en: 'Between the vertical line and the flank face, in section P-P.', ar: 'بين الخط الرأسي والـ flank face في القطاع P-P.' },
  { k: 'go', sym: 'γ_o', name: 'Orthogonal rake angle', plane: 'Po', row: 1, min: -10, max: 20, en: 'Between Pr and the rake face, in section O-O.', ar: 'بين Pr والـ rake face في القطاع O-O.' },
  { k: 'ao', sym: 'α_o', name: 'Orthogonal relief angle', plane: 'Po', row: 2, min: 3, max: 15, en: 'Between the vertical line and the flank face, in section O-O.', ar: 'بين الخط الرأسي والـ flank face في القطاع O-O.' },
  { k: 'ls', sym: 'λ_s', name: 'Inclination angle', plane: 'Ps', min: -12, max: 12, en: 'Between the major cutting edge and Pr, measured in Ps. When it is positive the chip flows to the left. When it is negative the chip flows to the right.', ar: 'بين الـ major edge و Pr، وبتتقاس في Ps. موجبة: الـ chip يروح شمال. سالبة: يروح يمين.' },
];

const INK = '#17191c', fills: Record<string, string> = { rake: '#fbfcfd', major: '#dde2e7', minor: '#cbd2d9', nose: '#d3d9df', top: '#eff2f4', step: '#c3cbd3', left: '#dde2e7', right: '#cbd2d9', bottom: '#b9c2cb', back: '#c3cbd3', cap: '#ffffff', work: '#e4eaee', transient: '#f7d9bd', machined: '#f4f7f9', end: '#d5dce2' };
const SEL = '#a9ccf5', isShank = (id: string) => ['top', 'step', 'left', 'right', 'bottom', 'back'].includes(id);
export const partOf = (id: string): Part | Surface | '' => isShank(id) ? 'shank' : id === 'cap' || id === 'end' ? '' : id as Part;
const hatchOf = (p: V3[], n: V3): [V3, V3][] => { // 45° lines clipped to a convex face
  const u = unit(cross([0, 0, 1], n)), a = unit(add(u, [0, 0, 1])), b = unit(cross(n, a)), q = p.map(v => dot(v, b)), out: [V3, V3][] = [];
  for (let d = Math.ceil(Math.min(...q) / 9) * 9; d < Math.max(...q); d += 9) { const x: V3[] = []; p.forEach((v, i) => { const w = p[(i + 1) % p.length], s = dot(v, b) - d, t = dot(w, b) - d; if (s * t < 0) x.push(add(v, sub(w, v), s / (s - t))); }); if (x.length === 2) out.push([x[0], x[1]]); }
  return out; };
export interface Look { cut?: Cut; sel?: Part | Surface; plane?: Plane; work?: boolean; wrong?: Part }
export interface Made { scene: Scene; tool: Tool; work?: ReturnType<typeof buildWork> }
const edgeSegs = (t: Tool, p: 'edge1' | 'edge2'): [V3, V3][] => { const rk = t.faces.find(f => f.id === 'rake')!, on = (v: V3, id: string) => t.faces.some(f => f.id === id && f.pts.some(q => Math.hypot(...sub(q, v)) < .05)), id = p === 'edge1' ? 'major' : 'minor'; return rk.pts.map((a, i) => [a, rk.pts[(i + 1) % rk.pts.length]] as [V3, V3]).filter(([a, b]) => on(a, id) && on(b, id)); };
export const sheetOf = (p: Plane, kr: number): V3[] => { const c = Math.cos(kr * Math.PI / 180), s = Math.sin(kr * Math.PI / 180); if (p === 'Pr') return [[-128, -150, 0], [150, -150, 0], [150, 92, 0], [-128, 92, 0]];
  const d: V3 = p === 'Pf' ? [1, 0, 0] : p === 'Pp' ? [0, -1, 0] : p === 'Ps' ? [-c, -s, 0] : [s, -c, 0], [m, n] = p === 'Pf' ? [-120, 160] : p === 'Pp' ? [-88, 150] : p === 'Ps' ? [-120, 130] : [-95, 165]; return [add([0, 0, 58], d, m), add([0, 0, 58], d, n), add([0, 0, -104], d, n), add([0, 0, -104], d, m)]; };
export function make(a: Angles, o: Look = {}): Made {
  const t = buildTool(a, o.cut), w = o.work ? buildWork(a) : undefined, faces: FaceItem[] = [], lines: LineItem[] = [];
  for (const f of [...t.faces, ...w?.faces ?? []]) faces.push({ id: f.id, pts: f.pts, n: f.n, fill: o.wrong && partOf(f.id) === o.wrong ? '#e3e6e9' : o.sel && partOf(f.id) === o.sel ? SEL : fills[f.id] });
  if (w) for (const f of w.faces) faces.push({ id: 'hull', hull: true, fill: INK, n: f.n, pts: f.pts.map(p => { const q = Math.hypot(p[1] - w.y0, p[2]) || 1, g = 1 + 1.3 / q; return [p[0], w.y0 + (p[1] - w.y0) * g, p[2] * g] as V3; }) });
  lines.push({ segs: [...t.edges, ...w?.edges ?? []], color: INK, w: 2.3 });
  for (const f of t.faces) if (f.id === 'cap') lines.push({ segs: hatchOf(f.pts, f.n), color: '#aab3bd', w: 1.2 });
  for (const e of ['edge1', 'edge2'] as const) if (o.sel === e) lines.push({ segs: edgeSegs(t, e), color: '#1d5fc4', w: 7 });
  if (o.plane) { const s = sheetOf(o.plane, a.kr), n = unit(cross(sub(s[1], s[0]), sub(s[2], s[0]))), back = o.cut === 'Pf' ? [0, .6, 0] : o.cut === 'Pp' ? [-.6, 0, 0] : o.cut === 'Po' ? add([0, 0, 0], t.e, .6) : [0, 0, 0], q = s.map(p => add(p, back as V3)); faces.push({ id: 'sheet', pts: q, n, fill: '#1d5fc4', alpha: .16 }); lines.push({ segs: q.map((p, i) => [p, q[(i + 1) % 4]]), color: '#1d5fc4', w: 1.6 }); }
  return { scene: { faces, lines }, tool: t, work: w };
}

/** The same scene as a still drawing, for devices without 3D. */
export const still = (m: Made) => (c: Camera) => { const fill = new Map(m.scene.faces.filter(f => !f.hull).map(f => [f.id, f.fill])), path = (p: V3[], css: string) => `<path style="${css}" d="M${p.map(q => c.to(q).map(x => x.toFixed(1)).join(' ')).join('L')}"/>`;
  const seen = m.tool.faces.some(f => f.id === 'cap' && dot(f.n, c.dir) > 0);
  return flat([...m.work?.faces ?? [], ...m.tool.faces], [...m.tool.edges, ...m.work?.edges ?? []], c, id => fill.get(id)!) + m.scene.lines.filter(l => l.color !== INK && (l.w > 1.3 || seen)).flatMap(l => l.segs.map(s => path(s, `fill:none;stroke:${l.color};stroke-width:${l.w}`))).join('') + m.scene.faces.filter(f => f.alpha).map(f => path(f.pts, `fill:${f.fill};opacity:${f.alpha}`)).join(''); };

export const views = { parts: { yaw: 207, pitch: 30, r: 126, c: [14, -50, -30] }, work: { yaw: 24, pitch: 46, r: 236, c: [0, 24, -10] }, above: { yaw: 0, pitch: 90, r: 138, c: [14, -34, 0] } } satisfies Record<string, View>;
export const planeView = (p: Plane): View => ({ yaw: p === 'Pp' ? 232 : p === 'Po' ? 188 : p === 'Pr' ? 207 : 212, pitch: p === 'Pr' ? 34 : 26, r: 150, c: [12, -28, -20] });
export const angleView = (p: Plane, kr: number): View => p === 'Pr' ? views.above : p === 'Pf' ? { yaw: 0, pitch: 14, r: 92, c: [42, 0, -34] } : p === 'Pp' ? { yaw: 90, pitch: 14, r: 100, c: [0, -46, -34] } : p === 'Po' ? { yaw: kr - 90, pitch: 14, r: 96, c: [Math.sin(kr * Math.PI / 180) * 46, -Math.cos(kr * Math.PI / 180) * 46, -34] } : { yaw: kr + 180, pitch: 6, r: 92, c: [-10, -12, -30] };

/** Where the name of a part is written. */
export const anchor = (m: Made, p: Part | Surface): V3 => { const t = m.tool, w = m.work;
  if (w && (p === 'work' || p === 'transient' || p === 'machined')) { const [x, r] = p === 'work' ? [(w.x2 - 190) / 2, w.R] : p === 'transient' ? [(w.x1 + w.x2) / 2, (w.R + w.r) / 2] : [(w.x1 + w.end) / 2, w.r]; return [x, w.y0 - r * .5, r * .86]; }
  return p === 'shank' ? [(t.p2[0] + t.p3[0]) / 2, -146, 5] : p === 'edge1' ? add(t.p2, sub(t.p1, t.p2), .45) : p === 'edge2' ? add(t.p1, sub(t.p3, t.p1), .55) : p === 'nose' ? add(t.p1, [-1, -5, 0]) : p === 'major' ? add(add(t.p2, sub(t.p1, t.p2), .5), t.down, 46) : p === 'minor' ? add(add(t.p1, sub(t.p3, t.p1), .5), t.minorDown, 46) : t.rake(26, -66); };
/** Points 1, 2 and 3. */
export const numbers = (m: Made, c: Camera) => ([['1', m.tool.p1], ['2', m.tool.p2], ['3', m.tool.p3]] as const).map(([s, p]) => { const q = c.to(p), mid = c.to([(m.tool.p1[0] + m.tool.p2[0] + m.tool.p3[0]) / 3, -40, 0]), l = Math.hypot(q[0] - mid[0], q[1] - mid[1]) || 1; return mark(q, 3.2) + word(...(s === '1' ? [q[0], q[1] - 10] : [q[0] + (q[0] - mid[0]) / l * 17, q[1] + (q[1] - mid[1]) / l * 17 + 5]) as P, s, 'middle', '', 15); }).join('');
const arc3 = (c: Camera, a: V3, b: V3, r: number, k: string) => { const n = 22, u = unit(a), w = unit(b), th = Math.acos(Math.max(-1, Math.min(1, dot(u, w)))), q = Array.from({ length: n + 1 }, (_, i): P => { const t = i / n; return c.to(th < 1e-4 ? add([0, 0, 0], u, r) : add(add([0, 0, 0], u, r * Math.sin((1 - t) * th) / Math.sin(th)), w, r * Math.sin(t * th) / Math.sin(th))); }); return th < .01 ? '' : `<path class="l a ${k}" style="stroke-width:2.4" d="M${q.map(p => p.map(x => x.toFixed(1)).join(' ')).join('L')}"/>`; };
const tag = (c: Camera, d: V3, r: number, s: string, k: string, dx = 0, dy = 0) => { const p = c.to(add([0, 0, 0], unit(d), r)); return sym(p[0] + dx, p[1] + 6 + dy, s, k); };
/** Marks the angles of a section on the cut face, or κ_r, Ψ, κ_r1 from above, or λ_s in P_s. */
export function marks(m: Made, c: Camera, p: Plane, on: AngleKey) {
  const t = m.tool, O: V3 = [0, 0, 0], kr = t.a.kr, dash = (a: V3, b: V3) => line(c.to(a), c.to(b), 'd'), hot = (k: string, col: string) => on === k ? col : 'dim ' + col;
  if (p === 'Pr') {
    const e: V3 = unit([Math.cos(kr * Math.PI / 180), Math.sin(kr * Math.PI / 180), 0]), O2 = c.to(O), q = c.to(t.p3), k = c.k, s = (r: number) => r * k;
    return dash([-126, 0, 0], [150, 0, 0]) + dash([0, 84, 0], [0, -150, 0]) + line(c.to(add(O, e, 100)), c.to(add(O, e, -112)), 'dsh sh') + arc(O2, s(88), 180, 180 + kr, hot('kr', 'fr')) + arc(O2, s(74), 180 + kr, 270, hot('psi', 'cf')) + line(q, at(q, -t.a.k1, s(44)), 'd') + line(q, at(q, 0, s(44)), 'd') + arc(q, s(34), -t.a.k1, 0, hot('k1', 'fr')) + arrow(c.to([-66, 40, 0]), c.to([-112, 40, 0]), 'fr', .8)
      + ((a, b, d) => sym(a[0], a[1] + 6, 'κ_r', hot('kr', 'fr')) + sym(b[0], b[1] + 6, 'Ψ', hot('psi', 'cf')) + sym(d[0], d[1] + 22, 'κ_r1', hot('k1', 'fr')))(at(O2, 180 + kr / 2, s(102)), at(O2, 225 + kr / 2, s(60)), at(q, -t.a.k1 / 2, s(30)))
      + ((f, a, b, d) => word(f[0], f[1], 'Feed', 'middle', 'fr', 14) + sym(a[0], a[1], 'P_f', '', 'middle', 17) + sym(b[0], b[1], 'P_p', '', 'middle', 17) + sym(d[0], d[1], 'P_s', 'sh', 'middle', 17))(c.to([-89, 48, 0]), c.to([-116, 8, 0]), c.to([-14, 78, 0]), c.to(add([12, -6, 0], e, 100)));
  }
  if (p === 'Ps') { const h: V3 = unit([-t.e[0], -t.e[1], 0]), d: V3 = [-t.e[0], -t.e[1], -t.e[2]]; return dash(add(O, h, -92), add(O, h, 120)) + line(c.to(t.p1), c.to(add(O, d, 116)), 'cf') + arc3(c, h, d, 92, 'fr') + tag(c, add(h, d), 106, 'λ_s', 'fr', 0, t.a.ls < 0 ? -12 : 14) + ((q) => sym(q[0], q[1] - 9, 'P_r'))(c.to(add(O, h, -80))) + ((a, b) => word(a[0] - 4, a[1] - 9, '1', 'middle', '', 15) + word(b[0], b[1] - 9, '2', 'middle', '', 15))(c.to(t.p1), c.to(t.p2)); }
  const cut = p as Cut, r = planeDir(cut, kr), s = p[1], rk: V3 = unit([r[0], r[1], t.rake(r[0], r[1])[2]]), al = (p === 'Pf' ? t.a.af : p === 'Pp' ? t.a.ap : t.a.ao) * Math.PI / 180, fl: V3 = [r[0] * Math.sin(al), r[1] * Math.sin(al), -Math.cos(al)], g = 'g' + s, a = 'a' + s;
  return dash(add(O, r, -46), add(O, r, 122)) + dash([0, 0, 30], [0, 0, -106]) + arc3(c, r, rk, 88, hot(g, 'fr')) + arc3(c, [0, 0, -1], fl, 84, hot(a, 'cf')) + arc3(c, fl, rk, 36, 'sh') + tag(c, add(r, rk), 104, 'γ_' + s, hot(g, 'fr'), 0, dot(rk, [0, 0, 1]) > 0 ? -6 : 2) + tag(c, [0, 0, -1], 86, 'α_' + s, hot(a, 'cf'), p === 'Pp' ? 20 : -20) + tag(c, add(fl, rk), 52, 'β_' + s, 'sh') + ((q) => sym(q[0], q[1] - 8, 'P_r'))(c.to(add(O, r, -34))) + mark(c.to(O));
}
