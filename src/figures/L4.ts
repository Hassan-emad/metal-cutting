import { arc, arrow, at, body, circle, cosd, dim, dot, hatch, line, mix, off, path, pathOf, right, sind, spin, sym, tand, word, type Fig, type P } from './kit';

// ---- Merchant circle. Directions follow slide L4-10: F points down the rake face, N back to the start of R, R has no head.
export function merchantFig(al = 17, ph = 35, th = 31, live = false): Fig {
  const R = 152, C: P = [190, 178], be = th + al;
  const s = at(C, 180 + th, R), e = at(C, th, R), top: P = [s[0], e[1]];
  const q = at(e, 180 - ph, 2 * R * cosd(th + ph)), n = at(s, -al, 2 * R * cosd(be));
  const out = (a: P, b: P, d: number): P => { const m = mix(a, b, .5), k = Math.hypot(m[0] - C[0], m[1] - C[1]) || 1; return [m[0] + (m[0] - C[0]) / k * d, m[1] + (m[1] - C[1]) / k * d + 6]; };
  const arcOut = (a: P, b: P): P => { const m = mix(a, b, .5), k = Math.hypot(m[0] - C[0], m[1] - C[1]) || 1; return [C[0] + (m[0] - C[0]) / k * (R + 16), Math.max(16, C[1] + (m[1] - C[1]) / k * (R + 16) + 6)]; };
  const L = (p: P, t: string, c = '') => sym(p[0], p[1], t, c);
  const small = (p: P, t: string, z = 24) => sym(p[0], p[1], t, 'new', 'middle', z);
  const ang = (p: P, a: number, d: number, y = 6): P => off(at(p, a, d), 0, y);
  const steps = [
    { do: 'Draw F_t straight up. From its end, draw F_c to the right.', draw: () => arrow(s, top, 'cf') + arrow(top, e, 'cf') + right(top, 270, 0),
      labels: () => live ? L(out(s, top, -16), 'F_t', 'cf') + L(off(mix(top, e, .2), 0, -9), 'F_c', 'cf') : L([s[0] + 20, 186], 'F_t', 'cf') + L([118, e[1] - 9], 'F_c', 'cf'), small: () => small([s[0] + 28, 196], 'F_t') + small([200, e[1] - 14], 'F_c') },
    { do: 'Join the start of F_t to the end of F_c. This is R.', draw: () => line(s, e), labels: () => L([C[0] + 14, C[1] + 22], 'R'), small: () => small([220, 212], 'R') },
    { do: 'Draw the circle with R as its diameter.', draw: () => circle(C, R, 't') },
    { do: 'At the end of R, draw F_s at angle φ to F_c. Close with F_n at 90°.',
      draw: () => arrow(s, q, 'sh') + arrow(q, e, 'sh') + right(q, 360 - ph, 270 - ph) + arc(e, 48, 180 - ph, 180, 'sh'),
      labels: () => live ? L(off(mix(s, q, .82), -20, 0), 'F_n', 'sh') + L(arcOut(q, e), 'F_s', 'sh') + L(ang(e, 180 - ph / 2, 63), 'φ', 'sh') : L([171, 72], 'F_n', 'sh') + L([231, 72], 'F_s', 'sh') + L(ang(e, 180 - ph / 2, 63), 'φ', 'sh'),
      small: () => small([136, 86], 'F_n') + small([328, 52], 'F_s') },
    { do: 'At the start of R, draw N at angle α below the horizontal. Close with F at 90°.',
      draw: () => line(s, [s[0] + 150, s[1]], 'd') + line(e, [e[0], e[1] + 118], 'd') + arrow(n, s, 'fr') + arrow(e, n, 'fr') + right(n, 90 - al, 180 - al) + (al > 2 ? arc(s, 116, -al, 0, 'fr') + arc(e, 96, 270 - al, 270, 'fr') : ''),
      labels: () => (live ? L(out(s, n, 18), 'N', 'fr') + L(out(e, n, -18), 'F', 'fr') : L([168, 312], 'N', 'fr') + L([266, 222], 'F', 'fr')) + (al > 6 ? L(ang(s, -al / 2, 130), 'α', 'fr') + L(ang(e, 270 - al / 2, 112, 5), 'α', 'fr') : ''),
      small: () => small([218, 292], 'N') + small([244, 232], 'F') },
    { do: 'Mark β between N and R, and β − α between F_c and R.', draw: () => arc(s, 66, -al, th) + arc(e, 74, 180, 180 + th),
      labels: () => L(ang(s, live ? th / 2 : 11, 81, 2), 'β') + (th > 14 ? L(off(ang(e, 180 + th / 2 - 1, 102, 7), -4, 0), 'β − α') : ''), small: () => small([160, 236], 'β') + small([195, 138], 'β − α', 19) },
  ];
  return { id: 'merchant', title: 'Merchant circular force diagram', w: 380, h: 350, steps, slide: 'L4-10' };
}

// ---- Chip, tool and workpiece with forces (slides L4-8 to L4-10)
const al = 17, ph = 35, th = 31, T: P = [236, 200], t = 74;
const u = (d: number): P => [T[0] + sind(al) * d, T[1] - cosd(al) * d], B: P = [T[0] - t / tand(ph), T[1] - t];
const setup = () => {
  const bk = (d: number): P => [B[0] + sind(al) * d, B[1] - cosd(al) * d], a = bk(124), b = u(184), m = (k: number, y: number) => off(mix(a, b, k), 0, y);
  const work: P[] = [[12, B[1]], B, T, [388, T[1]], [383, 230], [388, 260], [384, 294], [17, 294], [11, 252], [17, 210], [10, 168]];
  const chip: P[] = [B, a, m(.22, -5), m(.45, 3), m(.7, -4), b, T], tool: P[] = [T, u(176), [322, 26], [354, 32], [392, 23], [373, 181]];
  return body(work) + body(chip, 'chip') + hatch(chip, -ph) + body(tool, 'tool');
};
const names = () => word(170, 88, 'Chip') + word(328, 256, 'Workpiece');
const cutA: Fig = (() => {
  const m = 106, c: P = [T[0] - m * cosd(th), T[1]], f: P = [T[0], T[1] + m * sind(th)], o: P = [c[0], f[1]];
  return { id: 'cut-a', title: '(a) Measured forces F_c and F_t at the tool tip', w: 400, h: 306, slide: 'L4-09', steps: [
    { do: 'Draw the workpiece, the chip and the tool. The tool face leans back by α.', draw: () => setup() + line(B, T, 'dsh'), labels: () => names() + word(326, 108, 'Tool') },
    { do: 'Draw F_c along the cutting direction, ending at the tool tip.', draw: () => arrow(c, T, 'cf'), labels: () => sym(c[0] - 17, T[1] + 6, 'F_c', 'cf') },
    { do: 'Draw F_t up to the tool tip, at 90° to F_c.', draw: () => arrow(f, T, 'cf'), labels: () => sym(T[0] + 18, T[1] + 40, 'F_t', 'cf') },
    { do: 'Complete the rectangle. Its diagonal is the resultant R″.', draw: () => line(o, c, 'd') + line(o, f, 'd') + arrow(o, T), labels: () => sym(o[0] + 60, o[1] - 6, 'R″') },
  ] };
})();
const cutB: Fig = (() => {
  const c = at(u(74), -al, 7), RR = 84, f0 = at(c, 90 - al, RR * sind(al + th)), n0 = at(c, -al, RR * cosd(al + th)), r0 = at(f0, -al, RR * cosd(al + th));
  const p = at(mix(B, T, .6), 270 - ph, 11), Q = 108, s0 = at(p, 180 - ph, Q * cosd(th + ph)), m0 = at(p, 270 - ph, Q * sind(th + ph)), o = at(s0, 270 - ph, Q * sind(th + ph));
  return { id: 'cut-b', title: '(b) Forces on the shear plane and on the rake face', w: 400, h: 306, slide: 'L4-10', steps: [
    { do: 'Draw the workpiece, the chip and the tool.', draw: setup, labels: () => names() + word(352, 54, 'Tool') },
    { do: 'Draw the shear plane from the tip to the surface at angle φ. Mark α between the vertical and the rake face.',
      draw: () => line(B, T, 'sp') + line(B, at(B, 180 - ph, 74), 'd') + arc(B, 52, 180 - ph, 180, 'sh') + line(T, [T[0], 34], 'd') + arc(T, 146, 90 - al, 90, 'fr'), labels: () => sym(B[0] - 66, B[1] - 13, 'φ', 'sh') + sym(T[0] + 19, 44, 'α', 'fr') },
    { do: 'Shear plane: F_s along it, F_n at 90° to it. Their resultant is R′.', draw: () => line(o, s0, 'd') + line(o, m0, 'd') + arrow(s0, p, 'sh') + arrow(m0, p, 'sh') + arrow(o, p),
      labels: () => sym(s0[0] - 17, s0[1] + 10, 'F_s', 'sh') + sym(m0[0] + 38, m0[1] - 20, 'F_n', 'sh') + sym(o[0] - 14, o[1] + 3, 'R′') },
    { do: 'Rake face: F along it, N at 90° to it. Their resultant is R, and β is between N and R.', draw: () => line(r0, f0, 'd') + line(r0, n0, 'd') + arrow(f0, c, 'fr') + arrow(n0, c, 'fr') + arrow(r0, c) + arc(c, 34, -al, th),
      labels: () => { const b = at(c, 6, 46); return sym(f0[0] + 14, f0[1] + 25, 'F', 'fr') + sym(n0[0] + 5, n0[1] + 20, 'N', 'fr') + sym(r0[0] + 14, r0[1] + 6, 'R') + sym(b[0], b[1] + 7, 'β', '', 'middle', 19); } },
  ] };
})();

// ---- Chip thickness model (slide L4-11)
const chipmodel: Fig = (() => {
  const A: P = [252, 240], a = 18, f = 34, h = 104, Bp: P = [A[0] - h / tand(f), A[1] - h], Cc: P = [Bp[0], A[1]], tc = h * cosd(f - a) / sind(f);
  const up = (p: P, d: number): P => [p[0] + sind(a) * d, p[1] - cosd(a) * d], Dd = up(A, h / sind(f) * sind(f - a));
  const b1 = up(Bp, 112), a1 = up(A, 178), m = up(Bp, 82), m2 = at(m, -a, tc);
  return { id: 'chipmodel', title: 'Chip thickness ratio: r = t / t_c', w: 400, h: 310, slide: 'L4-11', steps: [
    { do: 'Draw the workpiece, the shear plane AB and the chip.', draw: () => { const chip: P[] = [Bp, b1, off(mix(b1, a1, .35), 0, 5), off(mix(b1, a1, .65), 0, -4), a1, A]; return body([[14, Bp[1]], Bp, A, [386, A[1]], [386, 300], [14, 300]]) + body(chip, 'chip') + hatch(chip, -f) + line(Bp, A, 'sp'); },
      labels: () => word(322, 280, 'Workpiece') + sym(Bp[0] - 14, Bp[1] - 8, 'B') + sym(A[0] + 8, A[1] + 22, 'A') + word(Bp[0] + 66, Bp[1] - 14, 'Chip') },
    { do: 'Add the tool. Its face leans back by α.', draw: () => body([A, a1, [342, 66], [376, 74], [388, 212]], 'tool') + line(A, [A[0], 66], 'd') + arc(A, 150, 90 - a, 90, 'fr'), labels: () => word(346, 150, 'Tool') + sym(A[0] + 20, 82, 'α', 'fr') },
    { do: 'Mark t down from the surface, and φ at A.', draw: () => line(A, [24, A[1]], 'd') + dim([48, Bp[1]], [48, A[1]], 'cf') + line(Bp, Cc, 'd') + arc(A, 52, 180 - f, 180, 'sh') + right(Cc, 0, 90),
      labels: () => sym(64, mix(Bp, Cc, .5)[1] + 6, 't', 'cf') + sym(A[0] - 66, A[1] - 13, 'φ', 'sh') + sym(Cc[0], Cc[1] + 22, 'C') },
    { do: 'Mark t_c across the chip. In triangle ABD the angle at B is φ − α.', draw: () => dim(m, m2, 'cf') + line(Bp, Dd, 'd') + right(Dd, 180 - a, 90 - a) + arc(Bp, 70, -f, -a), labels: () => sym(mix(m, m2, .42)[0], mix(m, m2, .42)[1] - 9, 't_c', 'cf') + sym(Dd[0] + 15, Dd[1] + 2, 'D') + sym(at(Bp, -26, 100)[0] + 2, at(Bp, -26, 100)[1] + 5, 'φ−α', '', 'middle', 17) },
  ] };
})();

// ---- Velocity triangle (slide L4-13)
const velocity: Fig = (() => {
  const a = 18, f = 34, v = 280, O: P = [56, 206], Q: P = [O[0] + v, O[1]], X = at(O, 90 - a, v * sind(f) / cosd(f - a));
  return { id: 'velocity', title: 'Velocity triangle', w: 400, h: 250, slide: 'L4-13', steps: [
    { do: 'Draw v_c horizontal.', draw: () => arrow(O, Q, 'cf'), labels: () => sym(O[0] + v / 2, O[1] + 28, 'v_c', 'cf') },
    { do: 'From its start, draw v_f parallel to the rake face, at α from the vertical.', draw: () => line(O, [O[0], 34], 'd') + arrow(O, X, 'fr') + arc(O, 128, 90 - a, 90, 'fr'), labels: () => sym(mix(O, X, .5)[0] + 20, mix(O, X, .5)[1] + 12, 'v_f', 'fr') + sym(O[0] + 23, O[1] - 142, 'α', 'fr') },
    { do: 'Close the triangle with v_s, along the shear plane at angle φ.', draw: () => arrow(Q, X, 'sh') + arc(Q, 58, 180 - f, 180, 'sh'), labels: () => sym(mix(Q, X, .5)[0] + 14, mix(Q, X, .5)[1] - 12, 'v_s', 'sh') + sym(Q[0] - 75, Q[1] - 15, 'φ', 'sh') },
  ] };
})();

// ---- Orthogonal and oblique cutting (slides L4-2 and L4-3), oblique projection: x along the motion, w across the work
const cutting3d = (skew: number, id: string, title: string): Fig => {
  const pr = (x: number, w: number, z: number): P => [28 + x + w * .52, 246 - z - w * .34], W = 118, H = 92, cut = 22, e0 = 132 - skew / 2, e1 = 132 + skew / 2, L = 288, rake = 26, th3 = 92;
  const E0 = pr(e0, 0, H - cut), E1 = pr(e1, W, H - cut), up = (p: P): P => [p[0] + rake, p[1] - th3];
  const steps = [
    { do: 'Draw the block. The layer in front of the edge is higher by the depth of cut.', draw: () => {
      const front: P[] = [pr(0, 0, 0), pr(0, 0, H), pr(e0, 0, H), E0, pr(L, 0, H - cut), pr(L, 0, 0)];
      return body(front) + body([pr(0, 0, H), pr(0, W, H), pr(e1, W, H), pr(e0, 0, H)], 'white') + body([E0, E1, pr(L, W, H - cut), pr(L, 0, H - cut)], 'white') + body([pr(L, 0, 0), pr(L, 0, H - cut), pr(L, W, H - cut), pr(L, W, 0)], 'work') + body([pr(e0, 0, H), pr(e1, W, H), E1, E0], 'chip'); }, labels: () => word(306, 232, 'Workpiece', 'end') },
    { do: skew ? 'Stand the tool on the block with its edge inclined to the motion.' : 'Stand the tool on the block with its edge at 90° to the motion.', draw: () => {
      const b0 = off(E0, 60, -9), t0 = off(up(E0), 50, 2);
      return body([E0, up(E0), up(E1), E1], 'tool') + body([E0, up(E0), t0, b0], 'tool') + body([up(E0), up(E1), off(up(E1), 50, 2), t0], 'tool') + line(E0, E1, 'edge'); }, labels: () => word(up(E0)[0] + 20, up(E0)[1] - 26, 'Tool', 'end') },
    { do: skew ? 'The edge is not at 90° to the motion: it is inclined.' : 'Mark the 90° between the motion and the edge.', draw: () => {
      const m0 = pr(4, W * .3, H), m1 = pr(e0 + skew * .3 - 2, W * .3, H), k = W * .3 + 36;
      return arrow(m0, m1, 'cf') + (skew ? line(pr(e0, 0, H), pr(e0, W + 26, H), 'd') : path(pathOf([pr(e0 - 26, W * .3, H), pr(e0 - 26, k, H), pr(e0, k, H)]), 't')); },
      labels: () => word(44, skew ? 46 : 74, 'Motion of|the work', 'middle', 'cf', 15) + (skew ? word(112, 104, '90° line', 'end', '', 14) + line([116, 100], [160, 141], 't lead') : word(pr(e0 - 40, W * .3, H)[0], pr(e0, W * .3, H)[1] - 10, '90°', 'middle', '', 15)) },
    { do: skew ? 'At the edge, draw three forces: F_c along the cut, F_t at 90° to it, and F_r to the side.' : 'At the edge, draw two forces: F_c along the cut and F_t at 90° to it.', draw: () => arrow(E0, off(E0, 96, 0), 'cf', 1.1) + arrow(E0, off(E0, 0, 62), 'cf', 1.1) + (skew ? arrow(E0, off(E0, -46, 30), 'cf', 1.1) : '') + dot(E0, 3.6),
      labels: () => sym(E0[0] + 104, E0[1] + 6, 'F_c', 'cf', 'start') + sym(E0[0] + 18, E0[1] + 58, 'F_t', 'cf') + (skew ? sym(E0[0] - 54, E0[1] + 48, 'F_r', 'cf') : '') },
  ];
  return { id, title, w: 400, h: 262, steps, slide: 'L4-02' };
};

// ---- Oblique cutting on the lathe in 3D (slide L4-4). x along the axis, q toward the viewer, v up. One true orthographic view, so every circle and angle agrees.
const oblique3d: Fig = (() => {
  const th = 33, el = 25, O: P = [212, 122], pr = (x: number, q: number, v: number): P => [O[0] + x * cosd(th) - q * sind(th), O[1] + (x * sind(th) + q * cosd(th)) * sind(el) - v * cosd(el)];
  const R = 84, r = 52, x0 = -140, x1 = 118, s = -22, ring = (x: number, k: number, a = 0, b = 360) => Array.from({ length: 49 }, (_, i) => { const t = a + (b - a) * i / 48; return pr(x, k * cosd(t), k * sind(t)); });
  // The outline of the bar touches each circle where its tangent runs along the axis.
  const ax = Math.atan2(sind(th) * sind(el), cosd(th)), far = (k: number) => { let best = 0, m = -1e9; for (let t = 0; t < 360; t++) { const p = pr(0, k * cosd(t), k * sind(t)), d = (p[0] - O[0]) * Math.sin(ax) - (p[1] - O[1]) * Math.cos(ax); if (d > m) { m = d; best = t; } } return best; };
  const t0 = far(R), tube = (xa: number, ka: number, xb: number, kb: number): P[] => [...ring(xa, ka, t0 + 180, t0 + 360), ...ring(xb, kb, t0, t0 + 180)];
  const N: P = pr(0, r, 0), h = 38, xl = -34, xr = 40, q1 = 190, eo: [number, number] = [xl, r + (R - r) * xl / s], top: P[] = [N, pr(eo[0], eo[1], 0), pr(xl, q1, 0), pr(xr, q1, 0), pr(xr, r + 13, 0)];
  const tip = pr(s / 2, (R + r) / 2, 0), to = (a: P): P => mix(tip, a, 5 / Math.hypot(a[0] - tip[0], a[1] - tip[1]));
  // Chip: a tight roll that lies on the rake face and leaves to the side. Its end shows the spiral.
  const c = 14, A3: P = [s / 2 + 6, (R + r) / 2 + 8], B3: P = [A3[0] + 58, A3[1] + 16], sk = Math.hypot(58, 16);
  const roll = (m: P, k: number, t: number): P => pr(m[0] - 16 / sk * k * cosd(t), m[1] + 58 / sk * k * cosd(t), c + k * sind(t));
  const chip = () => { const far3 = (() => { const p = roll(A3, 1, 0), q = roll(A3, 1, 90), o = roll(A3, 0, 0), w = roll(B3, 0, 0), g = Math.atan2(w[1] - o[1], w[0] - o[0]), f = (z: P) => (z[0] - o[0]) * Math.sin(g) - (z[1] - o[1]) * Math.cos(g); return Math.atan2(f(q), f(p)) * 180 / Math.PI; })();
    const half = (m: P, a: number, b: number) => Array.from({ length: 25 }, (_, i) => roll(m, c, a + (b - a) * i / 24)), side = [...half(A3, far3 + 180, far3 + 360), ...half(B3, far3, far3 + 180)];
    return body(side, 'chip') + hatch(side, 60, 7) + body(half(B3, 0, 360), 'chip') + path(pathOf(Array.from({ length: 46 }, (_, i) => roll(B3, c * (1 - i / 52), 120 + i * 13))), 'rim'); };
  const Fc = pr(s / 2, (R + r) / 2, 104), Ff = pr(s / 2 - 100, (R + r) / 2, 0), Fr = pr(s / 2, (R + r) / 2 - 150, 0), turn = ring(-112, R + 1, 66, 4);
  return { id: 'ortho-b', title: '(b) Oblique cutting: three forces', w: 400, h: 250, slide: 'L4-04', steps: [
    { do: 'Draw the bar: large diameter not yet cut, small diameter already cut. The step between them is sloped.', draw: () => body(tube(x0, R, s, R)) + body(ring(s, R), 'white') + body(tube(0, r, x1, r)) + body(ring(x1, r)) + line(pr(x1 - 9, 0, 0), pr(x1 + 34, 0, 0), 'd') + arrow(turn[45], turn[48], 'cf') + path(pathOf(turn.slice(0, 46)), 'cf'), labels: () => word(290, 52, 'Workpiece', 'start') + sym(turn[0][0] - 2, turn[0][1] - 10, 'v_c', 'cf') },
    { do: 'Draw the tool in front of the bar. Its cutting edge is inclined to the feed.', draw: () => body([pr(xl, q1, 0), pr(xr, q1, 0), pr(xr, q1, -h), pr(xl, q1, -h)], 'tool') + body([pr(xr, q1, 0), pr(xr, r + 13, 0), pr(xr, r + 13, -h), pr(xr, q1, -h)], 'tool') + body(top, 'tool') + line(N, top[1], 'edge') + arrow(pr(98, 128, 0), pr(48, 128, 0), 'fr'), labels: () => { const m = pr(2, 150, 0), f = pr(98, 128, 0); const g = mix(N, top[1], .72); return word(m[0], m[1] + 2, 'Tool') + word(8, 190, 'Inclined|edge', 'start', 'fr', 15) + line([48, 176], off(g, -5, 3), 't lead') + word(f[0] + 8, f[1] + 8, 'Feed', 'start', 'fr'); } },
    { do: 'The chip leaves at an angle to the edge, so it curls to the side as a helix.', draw: chip, labels: () => { const p = roll(B3, c, 60); return word(p[0] + 36, p[1] + 3, 'Chip', 'start') + line([p[0] + 33, p[1] - 2], [p[0] + 6, p[1] + 2], 't lead'); } },
    { do: 'Three forces act on the tool: F_c down, along the cutting speed; F_f along the axis, against the feed; F_r pushes the tool out of the work.', draw: () => arrow(Fc, to(Fc), 'cf', 1.1) + arrow(Ff, to(Ff), 'cf', 1.1) + arrow(Fr, to(Fr), 'cf', 1.1) + dot(tip, 3.6), labels: () => sym(Fc[0] + 16, Fc[1] + 8, 'F_c', 'cf') + sym(Ff[0] - 4, Ff[1] + 24, 'F_f', 'cf') + sym(Fr[0] + 8, Fr[1] + 4, 'F_r', 'cf', 'start') },
  ] };
})();

// ---- Forces in turning (slides L4-4 and L4-5)
const turnTop: Fig = (() => {
  return { id: 'turn-top', title: '(a) Top view: feed force F_f and radial force F_r', w: 400, h: 280, slide: 'L4-05', steps: [
    { do: 'Draw the bar: large diameter not yet cut, small diameter already cut. Add the axis and the rotation.', draw: () => { return body([[22, 28], [190, 28], [190, 50], [372, 50], [372, 128], [208, 128], [190, 150], [22, 150]]) + path('M190 50V128', 't') + line([10, 89], [390, 89], 'd') + spin([84, 89], 12, 44, 80, -80, 'cf'); }, labels: () => word(142, 72, 'Workpiece') },
    { do: 'Draw the tool below, touching the step.', draw: () => body([[190, 150], [208, 128], [262, 146], [262, 268], [190, 268]], 'tool'), labels: () => word(226, 256, 'Tool') },
    { do: 'The feed goes along the axis, toward the uncut side.', draw: () => arrow([180, 206], [118, 206], 'fr'), labels: () => word(148, 194, 'Feed', 'middle', 'fr') },
    { do: 'F_f acts on the tool against the feed. F_r pushes the tool out of the work.', draw: () => arrow([214, 166], [312, 166], 'cf') + arrow([214, 166], [214, 232], 'cf'), labels: () => sym(328, 172, 'F_f', 'cf') + sym(236, 218, 'F_r', 'cf') },
  ] };
})();
const turnEnd: Fig = (() => {
  const C: P = [252, 128], R = 92, tip: P = [C[0] - R, C[1]];
  return { id: 'turn-end', title: '(b) End view: cutting force F_c is tangential', w: 400, h: 280, slide: 'L4-05', steps: [
    { do: 'Draw the round bar and its centre lines. Add the rotation.', draw: () => circle(C, R, 'wfill') + line([C[0] - R - 20, C[1]], [C[0] + R + 20, C[1]], 'd') + line([C[0], C[1] - R - 16], [C[0], C[1] + R + 16], 'd') + spin(C, 60, 60, 50, 140, 'cf'), labels: () => word(C[0] + 48, C[1] + 34, 'Workpiece', 'middle', '', 14) },
    { do: 'Draw the tool at centre height, touching the bar.', draw: () => body([tip, [46, C[1] + 3], [30, C[1] + 10], [30, C[1] + 48], [112, C[1] + 48]], 'tool'), labels: () => word(68, C[1] + 34, 'Tool') },
    { do: 'F_c is tangential, pushing the tip down. F_r is radial, pushing the tool away from the centre.', draw: () => arrow(tip, off(tip, 0, 96), 'cf') + arrow(off(tip, 0, -2), off(tip, -82, -2), 'cf'), labels: () => sym(tip[0] - 18, tip[1] + 92, 'F_c', 'cf') + sym(tip[0] - 78, tip[1] - 14, 'F_r', 'cf') },
  ] };
})();
export default {
  merchant: [merchantFig()], cut: [cutA, cutB], chipmodel: [chipmodel], velocity: [velocity],
  ortho: [cutting3d(0, 'ortho-a', '(a) Orthogonal cutting: two forces'), oblique3d],
  turnforces: [turnTop, turnEnd],
} satisfies Record<string, Fig[]>;
