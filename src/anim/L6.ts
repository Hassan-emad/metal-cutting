import { arrow, body, line, pathOf, sym, word, type P } from '../figures/kit';
import { curveD } from '../figures/parts';
import { cl, ease, fade, flow, lerp, mod, seg, turn, type Anim, type FlowIn, type Say } from './motion';

const T: P = [226, 196], base = { T, t: 30, L: 146, yb: 262 };
const names = () => word(70, 244, 'Workpiece') + word(330, 134, 'Tool') + arrow([124, 238], [180, 238], 'cf');
type Extra = Partial<FlowIn>;

// ---- Continuous chip
const smooth = (dist: number, o: Extra = {}, zone = false) => { const f = flow({ ...base, al: 16, r: .62, dist, gap: 18, ...o }), a = 11; return f.work() + f.chip() + f.marks() + (zone ? body([T, f.up(120), f.up(118, a), f.up(9, a + 3)], 'z2') : '') + f.tool(); };

// ---- Built-up edge: grows, breaks off, and its pieces leave with the surface and with the chip
export const BREAK = .62;
export const bueSize = (t: number) => t < BREAK ? lerp(.12, 1, ease(seg(t, 0, BREAK))) : .12;
const lump = (p: P, k: number, up: (s: number, d?: number) => P) => { const o = (x: number, y: number): P => [p[0] + x * k, p[1] + y * k], a = (s: number, x = 0): P => { const q = up(s * k); return [q[0] + x * k, q[1]]; }; return body(curveD([o(-19, 1), o(-13, -19), a(48), a(28, 3), o(5, -4), o(3, 6)], true), 'worn'); };
const chunk = (x: number, y: number, s: number) => body([[x - 7 * s, y], [x - 4 * s, y - 7 * s], [x + 3 * s, y - 6 * s], [x + 7 * s, y]], 'worn');
const built = (t: number, dist: number, o: Extra = {}) => {
  const f = flow({ ...base, al: 10, r: .55, dist, gap: 18, ...o }), D = 180, d = mod(t - BREAK, 1) * D, xs = [d + 4, d + D + 4].flatMap((x, i) => [x, x - 15, x + 13].map((q, j) => [q, [1, .75, .6][j] * (i || t >= BREAK ? 1 : 1)]));
  const s = 10 + f.phi * 0 + .55 * d, piece = s < 128 ? (() => { const a = f.up(s, 1), b = f.up(s + 17, 1), c = f.up(s + 12, 9), e = f.up(s + 3, 8); return body([a, b, c, e], 'worn'); })() : '';
  return f.work() + f.chip() + f.marks() + piece + f.tool() + xs.filter(([x]) => x > 0 && T[0] + x < 384).map(([x, k]) => chunk(T[0] + x, T[1] + .5, k)).join('') + lump(T, bueSize(t), f.up);
};

// ---- Discontinuous chip: every piece shears, cracks off and leaves the piece behind it
const G = 64;
const pieces = (dist: number, o: Extra = {}) => {
  const f = flow({ ...base, al: 4, r: .58, dist, gap: G, ...o }), { t = 30 } = base; let s = '';
  for (let X = mod(dist, G) - Math.ceil((t * f.cot) / G + 1) * G; X < 260; X += G) {
    // The part of this piece that has passed the shear plane: a rectangle cut by the line X + y·cot = 0.
    const q: P[] = [[X, 0], [X + G - 4, 0], [X + G - 4, t], [X, t]], past = (p: P) => p[0] + p[1] * f.cot, cut: P[] = [];
    q.forEach((a, i) => { const b = q[(i + 1) % 4], m = past(a), n = past(b); if (m >= 0) cut.push(a); if (m * n < 0) { const k = m / (m - n); cut.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } });
    if (cut.length < 3) continue; const free = Math.max(0, X), h = f.high(X, 0) + free * .3; if (h > 142) continue;
    const pts = cut.map(([x, y]) => { const p = f.at(x, y); return [p[0] + f.u[0] * free * .3 + f.n[0] * free * .06, p[1] + f.u[1] * free * .3 + f.n[1] * free * .06] as P; }), c: P = [pts.reduce((m, p) => m + p[0], 0) / pts.length, pts.reduce((m, p) => m + p[1], 0) / pts.length];
    s += fade(1 - seg(h, 92, 140), turn(-Math.min(16, free * .12), c, body(pts, 'chip')));
  }
  let scallop = `M${T.join(' ')}`; for (let x = mod(dist, G); x < 392 - T[0]; x += G) { const a = T[0] + x, p = Math.max(T[0], a - G); scallop += `Q${(p + a) / 2} ${T[1] + 7} ${a} ${T[1]}`; }
  return body(`${scallop}L392 ${T[1]}L392 ${base.yb}L8 ${base.yb}L8 ${f.B[1]}L${f.B.join(' ')}Z`) + s + line(f.B, T, 'sp') + f.tool();
};

const smoothSay: Say[] = [{ at: 0, key: .3, en: 'The metal flows without breaking, so the chip is one long ribbon. The surface behind the tool is smooth.', ar: 'المعدن بينساب من غير ما يتكسر، فالـ chip شريط واحد طويل، والسطح ورا الـ tool ناعم.' }];
const bueSay: Say[] = [
  { at: 0, key: .5, en: 'Work metal welds to the tool tip. The lump grows and starts to cut instead of the edge.', ar: 'معدن الشغلانة بيلحم في طرف الـ tool. الكتلة بتكبر وبتبقى هي اللي بتقطع بدل الحافة.' },
  { at: BREAK, key: .76, en: 'It becomes unstable and breaks off. Some pieces leave with the chip, others stay on the surface, so the finish is bad.', ar: 'بتبقى مش مستقرة فتتكسر. جزء بيمشي مع الـ chip وجزء بيفضل على السطح، فالسطح بيبقى وحش.' }];
const discSay: Say[] = [{ at: 0, key: .3, en: 'Brittle metal cannot bend much. It cracks along the shear plane, and each piece leaves alone.', ar: 'المعدن الـ brittle مابيستحملش التني. بيتشرخ على الـ shear plane وكل قطعة بتمشي لوحدها.' }];
const chips: Anim[] = [
  { id: 'move-cont', title: 'Continuous', w: 400, h: 272, time: 9, slide: 'L6-07', say: smoothSay, draw: t => smooth(t * 18 * 20) + names() + word(166, 42, 'One long chip', 'end') },
  { id: 'move-bue', title: 'With BUE', w: 400, h: 272, time: 9, slide: 'L6-08', say: bueSay, draw: t => built(t, t * 180 + 0) + names() + word(142, 78, 'Built-up edge', 'end', 'fr') + line([146, 78], [T[0] - 10, T[1] - 14], 't lead') + (t > BREAK + .1 ? word(310, 222, 'Pieces on the surface', 'middle', 'fr', 15) : '') },
  { id: 'move-disc', title: 'Discontinuous', w: 400, h: 272, time: 9, slide: 'L6-10', say: discSay, draw: t => pieces(t * G * 5) + names() + word(146, 62, 'Separate|pieces', 'end') },
];

// ---- The four cutting speeds of slide L6-13. The faster ones really move faster here.
const V = (n: string) => sym(28, 34, 'v', 'cf') + word(42, 34, `= ${n} m/min`, 'start', 'cf', 17);
const speeds: Anim[] = [
  { id: 'move-2', title: 'Below 2', w: 400, h: 272, time: 12, slide: 'L6-13', say: [{ at: 0, key: .3, en: 'Below 2 m/min: the chip breaks into pieces and leaves a scalloped surface.', ar: 'أقل من 2 m/min: الـ chip بيتكسر قطع، والسطح بيطلع مموّج (scalloped).' }], draw: t => pieces(t * G * 2) + names() + V('below 2') },
  { id: 'move-7', title: '7', w: 400, h: 272, time: 9, slide: 'L6-13', say: [{ at: 0, key: .3, en: '7 m/min: a continuous chip slides along the rake face. The roughness is low.', ar: '7 m/min: الـ chip متصل وبينزلق على الـ rake face، والخشونة قليلة.' }], draw: t => smooth(t * 18 * 8) + names() + V('7') },
  { id: 'move-20', title: '20', w: 400, h: 272, time: 8, slide: 'L6-13', say: [{ at: 0, key: .5, en: '20 m/min: a built-up edge grows on the tip.', ar: '20 m/min: الـ built-up edge بتكبر على الطرف.' }, { at: BREAK, key: .76, en: 'It breaks off and leaves its fragments on the surface.', ar: 'بتتكسر وبتسيب قطع منها على السطح.' }], draw: t => built(t, t * 180) + names() + V('20') },
  { id: 'move-40', title: '40', w: 400, h: 272, time: 9, slide: 'L6-13', say: [{ at: 0, key: .3, en: '40 m/min: the built-up edge is hot and soft. It becomes the secondary shear zone along the face, and the surface is smooth again.', ar: '40 m/min: الـ BUE سخن وطري، فاتحول لـ secondary shear zone على الوش، والسطح رجع ناعم.' }], draw: t => smooth(t * 18 * 24, {}, true) + names() + V('40') + word(150, 72, 'Secondary|shear zone', 'end', 'fr') + line([154, 76], [T[0] + 14, T[1] - 76], 't lead') },
];

// ---- Chip breaker: the block bends the chip until its end hits the work and it breaks
const breaker: Anim = (() => {
  const P0: P = [264, 214], al = 12, r = .6, t = 20, s0 = 52, rho = 62, f0 = flow({ T: P0, al, r, t, L: s0, dist: 0 }), tc = f0.tc, ds = 2, mid: { p: P; n: P }[] = [];
  let th = (90 - al) * Math.PI / 180, p: P = [...P0], Lm = 0;
  for (let s = 0; s < 420; s += ds) { mid.push({ p, n: [-Math.sin(th), -Math.cos(th)] }); th += ds / rho * cl((s - s0) / 24); p = [p[0] + Math.cos(th) * ds, p[1] - Math.sin(th) * ds]; if (!Lm && s > s0 + rho && p[1] > P0[1] - t - 1) Lm = s; }
  const q = (s: number, n: number): P => { const k = cl(s / ds, 0, mid.length - 1), m = mid[Math.floor(k)]; return [m.p[0] + m.n[0] * n, m.p[1] + m.n[1] * n]; };
  const Lb = s0 + 26, HIT = .72, strip = (a: number, b: number): P[] => { const o: P[] = [], n = Math.max(2, Math.round((b - a) / 7)); for (let i = 0; i <= n; i++) o.push(q(a + (b - a) * i / n, 0)); for (let i = n; i >= 0; i--) o.push(q(a + (b - a) * i / n, tc)); return o; };
  const block: P[] = [f0.up(s0), q(s0 + 14, 0), q(s0 + 36, 0), q(s0 + 56, 0), [q(s0 + 56, 0)[0] + 5, q(s0 + 56, 0)[1] - 7], f0.up(s0 + 74)];
  return { id: 'breaker', title: 'Chip breaker', w: 400, h: 286, time: 7, slide: 'L6-14', say: [
    { at: 0, key: .4, en: 'The chip meets the breaker. It cannot go straight, so it curls.', ar: 'الـ chip بيقابل الـ breaker، ومايقدرش يكمل مستقيم فبيتلف.' },
    { at: .5, key: .7, en: 'The end of the curl hits the workpiece.', ar: 'طرف اللفة بيخبط في الشغلانة.' },
    { at: HIT, key: .84, en: 'The chip breaks. A short piece falls and the next curl starts.', ar: 'الـ chip بينكسر. حتة قصيرة بتقع واللفة اللي بعدها بتبدأ.' }],
    draw: k => {
      const g = mod(k - HIT, 1), len = Lb + (Lm - Lb) * g, f = flow({ T: P0, al, r, t, L: s0, dist: k * (Lm - Lb) / r, gap: 20, tool: 128, yb: 268 }), fall = g < .3 ? g / .3 : -1, head = strip(0, len), c: P = [P0[0] - 70, P0[1] - 80];
      const bent = body([P0, ...head.slice(0, head.length / 2), ...head.slice(head.length / 2).filter(q => q[1] < f.B[1] - 3), f.B], 'chip');
      return f.work() + bent + line(f.B, P0, 'sp') + f.tool() + body(block, 'dark2') + (fall >= 0 ? fade(1 - seg(fall, .5, 1), `<g transform="translate(${(-46 * fall).toFixed(1)} ${(22 * fall * fall).toFixed(1)})">${turn(-46 * fall, c, body(pathOf(strip(Lb, Lm), true), 'chip'))}</g>`) : '')
        + word(74, 250, 'Workpiece') + word(350, 170, 'Tool') + word(378, 52, 'Chip breaker', 'end') + line([330, 58], [block[4][0] + 6, block[4][1] + 7], 't lead') + arrow([124, 246], [180, 246], 'cf');
    } };
})();
export default { chips, speeds, breaker: [breaker] } as Record<string, Anim[]>;
