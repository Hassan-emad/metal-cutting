import { arrow, at, body, circle, dot, hatch, line, off, path, rect, spin, word, type P } from '../figures/kit';
import { cutter } from '../figures/parts';
import { ease, inside, lerp, mod, seg, turn, type Anim } from './motion';

// What moves in each operation (slides L1-03, 04, 08 to 11). Blue = cutting movement, red = feed.
const ax = 120, base = { w: 310, h: 250 }, D = Math.PI / 180;
/** Lines on a turning cylinder with its axis at y = ax, seen from the side: they come over the front and go behind. */
const turning = (x0: number, x1: number, r: number, a: number, n = 4) => { let s = ''; for (let i = 0; i < n; i++) { const q = mod(a + i * 360 / n, 360) * D; if (Math.cos(q) > .12) s += line([x0, ax - r * Math.sin(q)], [x1, ax - r * Math.sin(q)], 't'); } return s; };
const curlChip = (p: P, k: number, s = 1) => path(`M${p[0]} ${p[1]}q${-7 * s} -5 ${-5 * s} -13t${(8 + 3 * k) * s} ${-3 - 3 * k}`, 'cf thick');
const legend = (cut: string, feed: string) => word(8, 24, cut, 'start', 'cf') + word(302, 24, feed, 'end', 'fr');

const lathe: Anim = { ...base, id: 'move-turning', title: 'Turning', time: 9, slide: 'L1-03', say: [{ at: 0, key: .5, en: 'The workpiece rotates and the tool feeds along the axis.', ar: 'الشغلانة بتلف والـ tool بيعمل feed على طول المحور.' }],
  draw: t => { const x = lerp(262, 108, seg(t, .04, .96)), a = -t * 360 * 9, R = 40, r = 27, T: P = [x, ax + r]; let jaws = '', s = rect(12, 58, 30, 124, 'white') + turning(13, 41, 60, a, 5);
    [0, 120, 240].forEach(j => { const q = (a + j) * D; if (Math.cos(q) > -.2) jaws += rect(42, ax - 45 * Math.sin(q) - 9, 18, 18, 'white'); });
    s += body([[42, ax - R], [x - 8, ax - R], [x, ax - r], [290, ax - r], [290, ax + r], [x, ax + r], [x - 8, ax + R], [42, ax + R]]) + jaws + turning(62, x - 9, R, a) + turning(x + 1, 289, r, a) + line([4, ax], [304, ax], 'd') + body([T, off(T, 32, 8), off(T, 32, 70), off(T, -14, 70), off(T, -14, 26)], 'tool') + curlChip(off(T, -7, 14), mod(t * 12, 1));
    return s + spin([84, ax], 10, 50, 75, -75) + arrow([x - 24, 218], [x - 66, 218], 'fr') + word(x + 9, ax + r + 58, 'Tool') + legend('Work rotates', 'Tool feeds'); } };
const boring: Anim = { ...base, id: 'move-boring', title: 'Boring', time: 9, slide: 'L1-08', say: [{ at: 0, key: .55, en: 'On the boring machine the tool rotates and the table feeds the work.', ar: 'في الـ boring machine الـ tool بيلف، والـ table بيعمل feed للشغلانة.' }],
  draw: t => { const d = lerp(30, -86, seg(t, .04, .96)), a = -t * 360 * 9, q = a * D, xt = 178, L = 178 + d, W = 116, tip = ax - 36 * Math.cos(q), front = Math.sin(q) < 0, cut = Math.max(L, Math.min(L + W, xt)); let s = '';
    const half = (m: 1 | -1) => { const y = (v: number) => ax - m * v, p: P[] = [[L, y(74)], [L + W, y(74)], [L + W, y(26)], ...(cut < L + W ? [[cut + 4, y(26)]] as P[] : []), ...(cut > L ? [[cut, y(36)], [L, y(36)]] as P[] : [[L, y(26)]] as P[])]; return body(p) + hatch(p); };
    const bit = body([[xt - 10, ax - 13 * Math.cos(q)], [xt - 9, tip + 5 * Math.cos(q)], [xt, tip], [xt + 5, ax - 13 * Math.cos(q)]], 'tool');
    s += line([L, ax - 30], [L, ax + 30]) + line([L + W, ax - 26], [L + W, ax + 26]) + half(1) + half(-1); s += (front ? '' : bit) + rect(14, 90, 30, 60, 'white') + turning(15, 43, 29, a, 5) + rect(44, 106, xt - 34, 28, 'tool') + turning(45, xt + 9, 13, a, 3) + (front ? bit : '') + line([4, ax], [306, ax], 'd');
    return s + spin([70, ax], 9, 28, 75, -75) + arrow([L + 84, 216], [L + 32, 216], 'fr') + word(54, 174, 'Boring bar') + word(L + W / 2 + 6, 66, 'Work') + legend('Tool rotates', 'Table feeds'); } };

/** Twist drill that really turns: the flutes run along it. */
const drill = (x: number, y: number, R: number, len: number, a: number) => { const tip = R * .58, y0 = y - tip, top = y - len, pitch = R * 2.3; let f = ''; for (let k = -2; k * pitch < len + pitch; k++) { const b = y0 - (k + mod(a / 180, 1)) * pitch; f += `<path class="l wf" d="M${x - R} ${b}C${x - R * .2} ${b - 4} ${x + R * .6} ${b - pitch * .45} ${x + R} ${b - pitch * .72}L${x + R} ${b - pitch * .36}C${x + R * .55} ${b - pitch * .1} ${x} ${b + 2} ${x - R} ${b + tip * .42}Z"/>`; }
  const w = R * Math.cos(a * D); return body([[x, y], [x + R, y0], [x + R, top], [x - R, top], [x - R, y0]], 'tool') + inside(x - R, top, 2 * R, len - tip, f) + body([[x - R * .8, top], [x + R * .8, top], [x + R * .8, top - 26], [x - R * .8, top - 26]], 'tool') + line([x - w, y0], [x, y]) + line([x + w, y0], [x, y]) + line([x - R, y0], [x + R, y0], 't'); };
const drilling: Anim = { ...base, id: 'move-drilling', title: 'Drilling', time: 9, slide: 'L1-04', say: [{ at: 0, key: .6, en: 'The drill does both: it rotates and it feeds down. The work stands still.', ar: 'الـ drill بيعمل الاتنين: بيلف وبينزل. والشغلانة ثابتة.' }],
  draw: t => { const y = lerp(134, 218, seg(t, .05, .95)), Y = 150, d = Math.max(0, y - Y), R = 24, k = Math.min(1, d / (R * .58)), b: P[] = [[20, Y], [155 - R * k, Y], [155 - R * k, Math.max(Y, y - R * .58)], [155, Math.max(Y, y)], [155 + R * k, Math.max(Y, y - R * .58)], [155 + R * k, Y], [290, Y], [290, 236], [20, 236]];
    return body(b) + hatch(b) + inside(0, 34, 310, 216, drill(155, y, R, 148, t * 360 * 7)) + (d > 8 ? curlChip([155 - R - 4, Y - 2], mod(t * 10, 1)) + curlChip([155 + R + 4, Y - 2], mod(t * 10 + .5, 1), -1) : '') + spin([155, 62], 40, 10, 200, 350) + arrow([96, 60], [96, 112], 'fr') + word(66, 216, 'Workpiece') + word(214, 118, 'Drill') + legend('Drill rotates', 'Drill feeds'); } };
const slab = (t: number, wheel: boolean) => { const R = 58, C: P = [155, 104], d = wheel ? 5 : 20, phi = Math.acos(1 - d / R) / D, yb = C[1] + R, top = yb - d, k = seg(t, .04, .96), L = lerp(150, 10, k), W = 150, wall = Array.from({ length: 9 }, (_, i) => at(C, -90 + phi * i / 8, R)).filter(p => p[0] < L + W), done = L + W <= C[0] + R * Math.sin(phi * D);
  const p: P[] = [[L, L < C[0] ? yb : top], ...(L < C[0] ? [[Math.min(C[0], L + W), yb] as P, ...wall] : L < C[0] + R * Math.sin(phi * D) ? wall.filter(q => q[0] > L) : []), ...(done ? [] : [[L + W, top] as P]), [L + W, 226], [L, 226]];
  if (L >= C[0] && L < C[0] + R * Math.sin(phi * D)) p.shift(); return { R, C, L, W, work: body(p) }; };
const milling: Anim = { ...base, id: 'move-milling', title: 'Milling', time: 9, slide: 'L1-10', say: [{ at: 0, key: .5, en: 'The cutter rotates and the table feeds the work.', ar: 'الـ cutter بيلف، والـ table بيعمل feed للشغلانة.' }],
  draw: t => { const s = slab(t, false), a = t * 360 * 4; return rect(s.L - 8, 226, s.W + 16, 12, 'white') + s.work + turn(-a, s.C, cutter(s.C, s.R, 8, 1)) + spin(s.C, 36, 36, 40, 150) + arrow([s.L + 96, 206], [s.L + 44, 206], 'fr') + word(232, 70, 'Cutter', 'start') + legend('Tool rotates', 'Table feeds'); } };
const grinding: Anim = { ...base, id: 'move-grinding', title: 'Grinding', time: 9, slide: 'L1-11', say: [{ at: 0, key: .5, en: 'The wheel rotates. The table feeds the work, and only a very thin layer is removed.', ar: 'الـ wheel بيلف، والـ table بيعمل feed للشغلانة، وبيتشال طبقة رفيعة جدًا.' }],
  draw: t => { const s = slab(t, true), a = t * 360 * 5; return rect(s.L - 8, 226, s.W + 16, 12, 'white') + s.work + turn(-a, s.C, `<circle class="b tool" cx="${s.C[0]}" cy="${s.C[1]}" r="${s.R}"/>` + Array.from({ length: 60 }, (_, i) => dot(at(s.C, i * 137.5, 16 + (s.R - 20) * Math.sqrt((i + 1) / 62)), 1.7)).join('')) + circle(s.C, 12, 'wf') + dot(s.C, 2.4) + spin(s.C, 68, 68, 50, 128) + arrow([s.L + 96, 206], [s.L + 44, 206], 'fr') + word(232, 84, 'Wheel', 'start') + legend('Wheel rotates', 'Table feeds'); } };

// Shaping and planing: a block seen from the front and above. x along the stroke, y into the page, z up.
const STROKES = 4;
const plane = (shape: boolean): Anim => ({ ...base, id: shape ? 'move-shaping' : 'move-planing', title: shape ? 'Shaping' : 'Planing', time: 12, slide: 'L1-09', say: [shape
  ? { at: 0, key: .4, en: 'Shaper: the tool goes forward and back. After each stroke the table feeds the work sideways.', ar: 'الـ shaper: الـ tool رايح جاي. وبعد كل مشوار الـ table بيعمل feed للشغلانة على الجنب.' }
  : { at: 0, key: .4, en: 'Planer: the table with the work goes forward and back. After each stroke the tool feeds sideways.', ar: 'الـ planer: الـ table بالشغلانة رايح جاي. وبعد كل مشوار الـ tool بيعمل feed على الجنب.' }],
  draw: t => {
    const n = Math.min(STROKES - 1, Math.floor(t * STROKES)), u = t * STROKES - n, cut = ease(seg(u, .04, .58)), back = ease(seg(u, .62, .84)), side = ease(seg(u, .86, .98)), L = shape ? 128 : 100, W = 92, H = 44, d = 10, f = 17;
    const rel = lerp(L + 16, -14, cut - back), step = f * (n + side), cutX = back > 0 || side > 0 ? 0 : Math.max(0, Math.min(L, rel)); // tool position along the work, and where the strip is still uncut
    const tx = shape ? rel : L / 2, wx = shape ? 0 : tx - rel, wy = shape ? -step : 0, ty = shape ? f * .5 : f * .5 + step, ox = shape ? 74 : 84, oy = 216;
    const g = (x: number, y: number, z: number): P => [ox + x + .5 * y, oy - z - .42 * y], q = (x: number, y: number, z: number) => g(x + wx, y + wy, z), lo = H - d, y0 = f * n, y1 = f * (n + 1);
    const face = (p: P[], c = 'work') => body(p, c);
    let s = shape ? '' : face([q(-12, -8, 0), q(L + 12, -8, 0), q(L + 12, W + 6, 0), q(-12, W + 6, 0)], 'white');
    s += face([q(0, 0, lo), q(L, 0, lo), q(L, y0, lo), q(0, y0, lo)], 'work') + face([q(cutX, y0, lo), q(L, y0, lo), q(L, y1, lo), q(cutX, y1, lo)], 'cut');
    s += face([q(0, y1, H), q(L, y1, H), q(L, W, H), q(0, W, H)], 'chip') + face([q(cutX, y1, lo), q(L, y1, lo), q(L, y1, H), q(cutX, y1, H)], 'chip');
    if (cutX > 0) s += face([q(0, y0, H), q(cutX, y0, H), q(cutX, y1, H), q(0, y1, H)], 'chip') + face([q(0, y0, lo), q(cutX, y0, lo), q(cutX, y0, H), q(0, y0, H)], 'chip') + (cutX < L ? face([q(cutX, y0, lo), q(cutX, y1, lo), q(cutX, y1, H), q(cutX, y0, H)], 'chip') : '');
    s += face([q(0, 0, 0), q(L, 0, 0), q(L, 0, lo), q(0, 0, lo)]) + face([q(L, 0, 0), q(L, W, 0), q(L, W, H), q(L, y1, H), q(L, y1, lo), q(L, 0, lo)]);
    const lift = back > 0 || side > 0 ? 6 * Math.min(1, back * 6 || 1) * (1 - seg(side, .7, 1)) : 0, T = g(tx, ty, lo + lift), z = 74;
    s += body([T, off(T, 5, -36), off(T, 5, -z), off(T, 32, -z), off(T, 32, -30), off(T, 25, -6)], 'tool') + body([off(T, 5, -z), off(T, 12, -z - 6), off(T, 39, -z - 6), off(T, 32, -z)], 'white') + body([off(T, 32, -z), off(T, 39, -z - 6), off(T, 39, -36), off(T, 32, -30)], 'tool');
    if (cut > .1 && cut < .92 && !back) s += curlChip(off(T, -2, -8), cut * 3);
    const fw = cut > 0 && cut < 1, bw = back > 0 && back < 1, move = shape ? off(T, 18, -z - 20) : g(L / 2, -8, -14);
    if (fw || bw) s += (fw === shape ? arrow(off(move, 28, 0), off(move, -28, 0), 'cf') : arrow(off(move, -28, 0), off(move, 28, 0), 'cf'));
    if (side > 0 && side < 1) s += shape ? arrow(q(L + 14, W * .8, H / 2), q(L + 14, W * .1, H / 2), 'fr') : arrow(off(T, 54, -30), off(T, 74, -47), 'fr');
    return s + (shape ? word(8, 24, 'Tool: forward and back', 'start', 'cf') + word(302, 24, 'Table feeds', 'end', 'fr') : word(8, 24, 'Table: forward and back', 'start', 'cf') + word(302, 24, 'Tool feeds', 'end', 'fr'));
  } });
export default { ops: [lathe, boring, drilling, milling, plane(true), plane(false), grinding] } as Record<string, Anim[]>;
