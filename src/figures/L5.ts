import { arc, arrow, at, body, circle, cosd, dim, dot, hatch, lead, line, mix, off, path, rect, right, sind, spin, sym, tand, word, type Fig, type P } from './kit';
import { cutter, drill, scene } from './parts';
import { buildTool, start } from '../lib/tool3d';
import { camera, flat } from '../three/view';

// ---- Tool seen in the reference plane (slides L5-09 and L5-10). Feed goes left, toward the side of the major edge 1-2.
export function refFig(kr = 50, k1 = 17, live = false): Fig {
  const O: P = [186, 176], p1 = at(O, kr, 48), p2 = at(O, kr + 180, 66), p3 = at(p1, -k1, 100 / cosd(k1)), yb = 344;
  const tool: P[] = [p1, p3, [p3[0], yb - 8], [mix([p2[0], 0], [p3[0], 0], .6)[0], yb + 4], [mix([p2[0], 0], [p3[0], 0], .3)[0], yb - 8], [p2[0], yb], p2];
  const mark = (p: P, u: number, v: number) => line(at(p, u, -11), at(p, u, 11), 'thick') + arrow(at(p, u, 11), at(at(p, u, 11), v, 24), '', .7); // section mark with its viewing arrow
  return { id: 'refplane', title: 'Cutting tool in the reference plane P_r', w: 400, h: 366, slide: 'L5-09', steps: [
    { do: 'Draw the tool from above. 1-2 is the major edge, 1-3 is the minor edge.', draw: () => body(tool, 'tool') + line(p1, p2, 'thick') + [p1, p2, p3].map(p => circle(p, 4, 'wf')).join(''), labels: () => word(p1[0] + 6, p1[1] - 11, '1', 'start') + word(p2[0] + 15, p2[1] + 8, '2') + word(p3[0] - 2, p3[1] - 12, '3') + word((p2[0] + p3[0]) / 2 + 26, 304, 'Tool') },
    { do: 'Horizontal line F-F through the edge: the working plane P_f. It contains the feed.', draw: () => line([14, O[1]], [390, O[1]], 'd') + mark([34, O[1]], 0, 90) + mark([384, O[1]], 180, 90) + arrow([112, 148], [62, 148], 'fr'), labels: () => word(20, O[1] - 30, 'F') + word(390, O[1] - 30, 'F') + word(88, 138, 'Feed', 'middle', 'fr', 15) + sym(24, O[1] + 24, 'P_f', '', 'middle', 18) },
    { do: 'Vertical line P-P: the back plane P_p.', draw: () => line([O[0], 12], [O[0], 358], 'd') + mark([O[0], 34], 270, 0) + mark([O[0], 336], 90, 0), labels: () => word(O[0] + 34, 26, 'P') + word(O[0] + 34, 356, 'P') + sym(O[0] - 17, 32, 'P_p', '', 'middle', 18) },
    { do: 'Extend the edge 1-2: this is the cutting edge plane P_s.', draw: () => line(at(O, kr, 170), at(O, kr + 180, 132), 'dsh sh'), labels: () => { const q = at(O, kr, 170); return sym(q[0] + 16, q[1] + 10, 'P_s', 'sh'); } },
    { do: 'Line O-O at 90° to the edge: the orthogonal plane P_o.', draw: () => line(at(O, kr + 90, 128), at(O, kr - 90, 214), 'd cf') + mark(at(O, kr + 90, 116), kr - 90, kr) + mark(at(O, kr - 90, 200), kr + 90, kr) + right(O, kr, kr + 90, 12) + dot(O), labels: () => { const a = at(O, kr + 90, 128), b = at(O, kr - 90, 214); return word(a[0] - 10, a[1] + 14, 'O') + word(b[0] + 6, b[1] + 20, 'O') + sym(a[0] + 16, a[1] - 6, 'P_o', 'cf', 'middle', 18); } },
    { do: 'Mark the angles: κ_r from F-F to the edge, Ψ from P-P to the edge, κ_r1 at the minor edge.', draw: () => arc(O, 104, 180, 180 + kr, 'fr') + arc(O, 104, 180 + kr, 270, 'fr') + line(p3, at(p3, -k1, 58), 'd') + (k1 > 3 ? arc(p3, 42, -k1, 0, 'fr') : ''),
      labels: () => { const a = at(O, 180 + kr / 2, 122), b = at(O, 225 + kr / 2, 122), c = at(p3, -k1 / 2, 60); return sym(a[0], a[1] + 6, 'κ_r', 'fr') + (kr < 78 ? sym(b[0], b[1] + 8, 'Ψ', 'fr') : '') + sym(live ? 390 : c[0] + 4, c[1] + 24, 'κ_r1', 'fr', live ? 'end' : 'middle'); } },
  ] };
}

// ---- Sections with rake, flank and wedge angles (slide L5-11)
export function sectionFig(id: string, title: string, sub: string, g = 14, a = 10, mirror = false): Fig {
  const m = (p: P): P => mirror ? [310 - p[0], p[1]] : p, T: P = [66, 74], L = 148, R = at(T, -g, L), F = at(T, 270 + a, 150);
  const ag = (x: number) => mirror ? 180 - x : x, body_: P[] = [T, R, [R[0] - 6, 206], [F[0] + 2, 222]].map(p => m(p as P)), s = (t: string) => sub ? `${t}_${sub}` : t;
  const A = (r: number, x: number, y: number, c: string) => arc(m(T), r, ag(x), ag(y), c), mid = (r: number, x: number): P => m(at(T, x, r)), yl = 9;
  return { id, title, w: 310, h: 248, slide: 'L5-11', steps: [
    { do: 'Draw the section of the tool and hatch it.', draw: () => body(body_, 'tool') + hatch(body_, 45, 11), labels: () => word(m([172, 0])[0], 200, 'Tool') },
    { do: 'From the tip draw a horizontal line (P_r) and a vertical line.', draw: () => line(m([T[0] - 34, T[1]]), m([284, T[1]]), 'd') + line(m([T[0], 34]), m([T[0], 226]), 'd') + dot(m(T)), labels: () => sym(m([276, 0])[0], T[1] - 9, 'P_r') },
    { do: 'Rake angle γ: between P_r and the rake face.', draw: () => Math.abs(g) > 1 ? A(126, -g, 0, 'fr') : '', labels: () => { const p = mid(170, -g / 2 - (g < 0 ? -2 : 1)); return sym(p[0] + (mirror ? -4 : 4), g < 0 ? p[1] - 2 : p[1] + yl, s('γ'), 'fr'); } },
    { do: 'Flank angle α: between the vertical line and the flank face.', draw: () => a > 1 ? A(116, 270, 270 + a, 'cf') : '', labels: () => { const p = mid(116, 270); return sym(p[0] + (mirror ? 18 : -18), p[1] + 8, s('α'), 'cf'); } },
    { do: 'Wedge angle β: what is left between the two faces. α + β + γ = 90°.', draw: () => A(52, 270 + a, 360 - g, 'sh'), labels: () => { const p = mid(74, 315 + (a - g) / 2); return sym(p[0], p[1] + 7, s('β'), 'sh'); } },
  ] };
}

// ---- The edge seen from the side, in plane P_s (slides L5-12 View S and L5-18)
export const inclineFig = (l: number): Fig => {
  const N: P = [58, 74], E = at(N, -l, 176);
  return { id: 'incline', title: 'Inclination angle λ_s', w: 310, h: 248, slide: 'L5-18', steps: [
    { do: 'Draw the major flank face. Point 1 is the nose.', draw: () => body([N, E, [E[0] + 4, 206], [N[0] + 12, 206]], 'tool') + line(N, E, 'thick'), labels: () => word(N[0] - 14, N[1] + 6, '1') + word(E[0] + 16, E[1] + 6, '2') + word(156, 176, 'Major flank face') },
    { do: 'Draw P_r through point 1 and mark λ_s.', draw: () => line([N[0] - 40, N[1]], [292, N[1]], 'd') + (Math.abs(l) > .6 ? arc(N, 130, -l, 0, 'fr') : ''), labels: () => sym(284, N[1] + (l < 0 ? 22 : -10), 'P_r') + sym(N[0] + 152, N[1] + (l < 0 ? -26 : l > 5 ? 22 : 34), 'λ_s', 'fr') },
  ] };
};

// ---- Parts of the tool, drawn from the 3D model (slides L4-05 and L5-08)
const partsFig = (): Fig => {
  const t = buildTool(start), c = camera({ yaw: 207, pitch: 30, r: 132, c: [14, -62, -30] }, 420, 350), q = (p: [number, number, number]) => c.to(p), a = q(t.p1), b = q(t.p2), d = q(t.p3);
  const fill = (id: string) => ({ rake: 'white', major: 'tool', minor: 'dark2', nose: 'dark2', left: 'tool', right: 'dark2', step: 'dark2', back: 'dark2' } as Record<string, string>)[id] ?? 'work';
  return { id: 'toolparts', title: 'Parts of a single-point tool', w: 420, h: 350, slide: 'L4-05', steps: [
    { do: 'Draw the tool: a flat top at the front, two faces under it, and the shank behind.', draw: () => flat(t.faces, t.edges, c, fill), labels: () => { const r = q([(t.p1[0] + t.p2[0] + t.p3[0]) / 3 + 14, -44, -10]), s = q([34, -142, 5]), m = q([-24, -2, -52]), n = q([80, 14, -52]); return word(r[0], r[1] + 5, 'Rake face') + word(s[0], s[1] + 5, 'Shank') + word(m[0] + 6, m[1], 'Major|flank face') + word(n[0], n[1], 'Minor|flank face'); } },
    { do: 'Major cutting edge 1-2: between the rake face and the major flank face.', draw: () => line(a, b, 'edge'), labels: () => word(b[0] + 13, b[1] + 6, '2') + word(412, 254, 'Major|cutting edge', 'end', 'fr') + lead([340, 240], mix(a, b, .62)) },
    { do: 'Minor cutting edge 1-3: between the rake face and the minor flank face.', draw: () => line(a, d, 'thick cf'), labels: () => word(d[0] - 13, d[1] + 6, '3') + word(8, 72, 'Minor|cutting edge', 'start', 'cf') + lead([58, 98], mix(a, d, .72)) },
    { do: 'Nose: the round corner between the two edges, at point 1.', draw: () => dot(a, 5), labels: () => word(a[0] + 4, 336, 'Nose (1)') + lead([a[0], 318], off(a, 0, 8)) },
  ] };
};

// ---- Two sets of three perpendicular planes (slide L5-08), split so each can be drawn by hand
const planes = (id: string, title: string, rot: number, A: string, B: string, an: string, bn: string): Fig => {
  const O: P = [196, 208], q = (x: number, y: number, z: number): P => { const u = x * cosd(rot) - y * sind(rot), v = x * sind(rot) + y * cosd(rot); return [O[0] + u * .94 + v * .5, O[1] - v * .42 - z + u * .06]; };
  const f = (x: number, y: number): P => { const u = x * cosd(-rot) - y * sind(-rot), v = x * sind(-rot) + y * cosd(-rot); return q(u, v, 0); }; // tool is fixed in space
  const S = 118, H = 124, t1 = f(34 * cosd(50), 34 * sind(50)), t2 = f(-46 * cosd(50), -46 * sind(50)), t3 = f(34 * cosd(50) + 84, 34 * sind(50) - 26);
  const plane = (p: P[], c: string) => body(p, 'glass ' + c);
  return { id, title, w: 400, h: 320, slide: 'L5-08', steps: [
    { do: 'Draw the reference plane P_r flat, with the tool tip on it. 1-2 is the major edge.', draw: () => body([f(-138, -112), f(142, -112), f(142, 112), f(-138, 112)], 'glass') + body([t1, t3, off(f(34 * cosd(50) + 84, -104), 0, 0), f(-46 * cosd(50), -104), t2], 'tool') + line(t1, t2, 'edge'), labels: () => sym(f(-116, -98)[0] + 10, f(-128, -98)[1] - 4, 'P_r', 'cf') + word(t1[0] + 4, t1[1] - 8, '1', 'middle', '', 15) + word(t2[0] - 10, t2[1] + 6, '2', 'middle', '', 15) },
    { do: an, draw: () => plane([q(-S, 0, 0), q(S, 0, 0), q(S, 0, H), q(-S, 0, H)], 'sh'), labels: () => { const p = q(rot ? S : -S, 0, H); return sym(p[0] + (rot ? -18 : 20), p[1] + (rot ? 34 : 26), A, 'sh'); } },
    { do: bn, draw: () => plane([q(0, -S, 0), q(0, S, 0), q(0, S, H), q(0, -S, H)], 'fr'), labels: () => { const p = q(0, rot ? S : S, H); return sym(p[0] + (rot ? 24 : -18), p[1] + (rot ? 30 : 34), B, 'fr'); } },
    { do: 'The two planes meet in a vertical line. All three are at 90° to each other.', draw: () => line(q(0, 0, 0), q(0, 0, H + 22), 'd') + dot(O) + (rot ? '' : arrow(f(-40, -84), f(-112, -84), 'fr')), labels: () => rot ? '' : word(f(-76, -84)[0], f(-76, -84)[1] + 22, 'Feed', 'middle', 'fr', 15) },
  ] };
};

// ---- Primary, feed and resultant motion (slide L5-03)
const tri = (p: P, c: P, f: P) => { const e: P = [p[0] + c[0] + f[0], p[1] + c[1] + f[1]]; return line(off(p, ...c), e, 'd') + line(off(p, ...f), e, 'd') + arrow(p, off(p, ...f), 'fr') + arrow(p, e) + arrow(p, off(p, ...c), 'cf') + dot(p, 3.6); };
const lab = (p: P, c: P, f: P, cl: P, fl: P, el: P) => sym(p[0] + c[0] + cl[0], p[1] + c[1] + cl[1], 'v_c', 'cf') + sym(p[0] + f[0] + fl[0], p[1] + f[1] + fl[1], 'v_f', 'fr') + sym(p[0] + c[0] + f[0] + el[0], p[1] + c[1] + f[1] + el[1], 'v_e');
const vec = (p: P, c: P, f: P, cl: P, fl: P, el: P) => ({ do: 'At the contact draw v_c and v_f. The diagonal is v_e.', draw: () => tri(p, c, f), labels: () => lab(p, c, f, cl, fl, el) });
const mTurn: Fig = { id: 'm-turning', title: '(a) Turning', w: 310, h: 250, slide: 'L5-03', steps: [
  { do: 'Draw the bar with its axis, and the end of the tool at centre height.', draw: () => body([[12, 62], [160, 62], [160, 84], [298, 84], [298, 166], [160, 166], [160, 188], [12, 188]]) + line([160, 84], [160, 125]) + line([4, 125], [306, 125], 'd') + rect(160, 125, 58, 62, 'tool'), labels: () => word(250, 108, 'Workpiece') + word(189, 162, 'Tool') },
  { do: 'The work rotates: this is the primary motion. The tool feeds along the axis.', draw: () => spin([44, 125], 13, 50, 78, -78, 'cf') + arrow([204, 214], [132, 214], 'fr'), labels: () => word(222, 220, 'Feed', 'start', 'fr') + word(12, 220, 'Work rotates', 'start', 'cf') },
  vec([160, 125], [0, -92], [-34, 0], [18, 8], [-14, 20], [-16, 16]) ] };
const mDrill: Fig = { id: 'm-drilling', title: '(b) Drilling', w: 310, h: 250, slide: 'L5-03', steps: [
  { do: 'Draw the workpiece in section and the drill inside the hole.', draw: () => { const l: P[] = [[24, 130], [130, 130], [130, 190], [155, 205], [180, 190], [180, 130], [286, 130], [286, 236], [24, 236]]; return body(l) + hatch(l) + drill([155, 205], 25, 142, 24); }, labels: () => word(232, 176, 'Workpiece') + word(214, 74, 'Drill') },
  { do: 'The drill rotates: primary motion. It feeds down.', draw: () => spin([155, 26], 40, 10, 200, 350, 'cf') + arrow([106, 52], [106, 112], 'fr'), labels: () => word(206, 32, 'Rotates', 'start', 'cf') + word(96, 88, 'Feed', 'end', 'fr') },
  vec([130, 190], [-84, 0], [0, 30], [2, -9], [18, 6], [-14, 12]) ] };
const mill = (up: boolean): Fig => {
  const C: P = [155, 92], R = 64, th = up ? -58 : -122, p = at(C, th, R), c: P = [-sind(th) * 72, -cosd(th) * 72], f: P = [up ? 30 : -30, 0], yb = C[1] + R, ys = p[1];
  const e = p;
  const work: P[] = up ? [[14, yb], [C[0], yb], at(C, -80, R), at(C, -70, R), e, [296, ys], [296, 236], [14, 236]] : [[14, ys], e, at(C, -110, R), at(C, -100, R), [C[0], yb], [296, yb], [296, 236], [14, 236]];
  return { id: up ? 'm-up' : 'm-down', title: up ? '(c) Up milling' : '(d) Down milling', w: 310, h: 250, slide: 'L5-03', steps: [
    { do: up ? 'Draw the cutter and the work. The uncut metal is on the side where the teeth leave.' : 'Draw the cutter and the work. The uncut metal is on the side where the teeth enter.', draw: () => body(work) + cutter(C, R, 8, 1) + spin(C, 38, 38, 40, 150), labels: () => word(up ? 60 : 56, 198, 'Workpiece') + word(up ? 40 : 270, 66, 'Cutter') },
    { do: up ? 'The work feeds against the cutter velocity at the contact.' : 'The work feeds in the same direction as the cutter velocity at the contact.', draw: () => up ? arrow([190, 220], [110, 220], 'fr') : arrow([110, 220], [190, 220], 'fr'), labels: () => word(up ? 200 : 102, 226, 'Work feed', up ? 'start' : 'end', 'fr') },
    { do: 'At the contact draw v_c along the cutter. v_f is the feed of the cutter relative to the work. The diagonal is v_e.', draw: () => tri(p, c, f), labels: () => up ? lab(p, c, f, [2, -10], [20, 14], [16, 10]) : lab(p, c, f, [22, 6], [-10, -10], [-12, 16]) } ] };
};

// ---- Effect of the cutting edge angle (slide L5-13), top view
const krFig = (k: number, id: string, title: string, big: boolean): Fig => {
  const ys = 122, d = 54, f = 30, tip: P = [k === 90 ? 176 : 196, ys - d], e: P = [tip[0] - d / tand(k), ys], sh = (p: P): P => [p[0] - f, p[1]];
  const cut: P[] = [tip, e, sh(e), sh(tip)], ext = at(e, k + 180, 26), n = f * sind(k), m = mix(tip, e, .62), g = at(m, 90 + k, n), b0 = at(sh(tip), 90 + k, 10), b1 = at(sh(e), 90 + k, 10);
  return { id, title, w: 310, h: 250, slide: 'L5-13', steps: [
    { do: 'Draw the workpiece and the tool. The edge makes κ_r with the feed direction.', draw: () => body([[12, 16], [298, 16], [298, tip[1]], tip, e, [12, ys]]) + body([tip, at(tip, -12, 70), [tip[0] + 68, 236], [ext[0], 236], ext], 'tool') + line([12, ys], [e[0] + 74, ys], 'd') + arrow([84, 206], [30, 206], 'fr'), labels: () => word(76, 42, 'Workpiece') + word(tip[0] + 32, 214, 'Tool') + word(56, 194, 'Feed', 'middle', 'fr') },
    { do: 'Move the edge by one feed f. The area between is the chip section.', draw: () => body(cut, 'cut') + line(sh(tip), off(sh(tip), 0, -24), 't') + line(tip, off(tip, 0, -24), 't'), labels: () => sym(tip[0] - f / 2, tip[1] - 14, 'f') },
    { do: big ? 'Large angle: the chip is thick and narrow.' : 'Small angle: the chip is thin and wide, so heat spreads along the edge.', draw: () => dim(m, g, 'cf') + dim(b0, b1, 'cf'), labels: () => { const a = at(mix(b0, b1, .5), 90 + k, 13), c = at(mix(m, g, .5), k, 9); return sym(a[0], a[1] + 6, 'b', 'cf') + sym(c[0], c[1] + 3, 'h', 'cf', 'middle', 16) + word(12, 150, big ? 'h large, b small' : 'h small, b large', 'start', 'cf', 15); } },
    { do: 'Mark κ_r. The radial force F_r is ' + (big ? 'small.' : 'large.'), draw: () => arc(e, 32, k, 0, 'fr') + arrow([tip[0] + 96, 108], [tip[0] + 96, big ? 146 : 196], 'cf'), labels: () => { const a = at(e, k / 2, 47); return sym(a[0] + 2, a[1] + 7, 'κ_r', 'fr') + sym(tip[0] + 96, 100, 'F_r', 'cf'); } },
  ] };
};

// ---- Rake and flank (slides L5-14 to L5-18)
const rk = (pos: boolean): Fig => {
  const g = pos ? 20 : -16, s = scene({ T: [140, 192], rake: g, phi: pos ? 36 : 26, t: 36, chip: 66, tool: 116, clear: 9, back: pos ? 70 : 104, yb: 242 }), c = s.up([140, 192], pos ? 24 : 58), a = at(c, 180 - g, 58);
  return { id: pos ? 'rake-pos' : 'rake-neg', title: pos ? '(a) Positive rake: the wedge bends' : '(b) Negative rake: the wedge is compressed', w: 310, h: 254, slide: 'L5-16', steps: [
    { do: pos ? 'Draw the tool with its face leaning away from the chip.' : 'Draw the tool with its face leaning toward the chip.', draw: () => s.draw(), labels: () => word(60, 226, 'Workpiece') + word(pos ? 218 : 196, 104, 'Tool') },
    { do: 'Mark γ between the vertical line and the rake face.', draw: () => line([140, 192], [140, 48], 'd') + arc([140, 192], 108, 90 - g, 90, 'fr'), labels: () => sym(140 + (pos ? 24 : -20), 74, 'γ', 'fr') },
    { do: pos ? 'The normal force N acts near the edge and bends the tip.' : 'N pushes into the body of the tool, so the edge is stronger.', draw: () => arrow(a, c, 'cf') + (pos ? path('M140 192Q172 180 186 150', 'dsh fr') + arrow([184, 154], [189, 140], 'fr', .8) : arrow([238, 150], [198, 162], 'fr') + arrow([164, 172], [186, 166], 'fr', .8)), labels: () => sym(a[0] - 12, a[1] + 4, 'N', 'cf') + (pos ? word(214, 176, 'Bending', 'middle', 'fr') : word(206, 138, 'Compression', 'middle', 'fr', 15)) },
  ] };
};
const fl = (a: number): Fig => {
  const s = scene({ T: [128, 178], rake: 10, t: 36, chip: 60, tool: 106, clear: a, back: 120, yb: 238 }), z = a === 0;
  return { id: z ? 'flank-0' : 'flank-1', title: z ? '(a) α = 0: the flank rubs' : '(b) α > 0: clearance', w: 310, h: 250, slide: 'L5-17', steps: [
    { do: 'Draw the workpiece, the chip and the tool.', draw: () => s.draw(), labels: () => word(64, 220, 'Workpiece') + word(206, 118, 'Tool') },
    z ? { do: 'With α = 0 the whole flank touches the machined surface: friction and heat.', draw: () => line([130, 178], [266, 178], 'edge') + [150, 176, 202, 228, 254].map(x => path(`M${x} 186l4 7l-6 5l4 7`, 't fr')).join(''), labels: () => word(210, 226, 'Full rubbing', 'middle', 'fr') }
      : { do: 'With α > 0 there is a gap. Mark α between the flank and the machined surface.', draw: () => arc([128, 178], 112, 0, a, 'cf') + line([128, 178], [290, 178]), labels: () => sym(258, 172, 'α', 'cf') + word(212, 204, 'Clearance', 'middle', 'cf') },
  ] };
};
export default {
  toolparts: [partsFig()],
  refplane: [refFig()], section: [sectionFig('section-o', 'Section O-O: orthogonal rake and relief', 'o'), sectionFig('section-f', 'Section F-F: side rake and side relief', 'f', 11, 12), sectionFig('section-p', 'Section P-P: back rake and end relief', 'p', 11, 12, true)],
  motions: [mTurn, mDrill, mill(true), mill(false)], kr2: [krFig(90, 'kr-90', '(a) Large κ_r', true), krFig(45, 'kr-45', '(b) Small κ_r', false)],
  rake2: [rk(true), rk(false)], flank2: [fl(0), fl(13)],
  planes3d: [planes('planes-a', 'Planes P_r, P_f and P_p', 0, 'P_f', 'P_p', 'Stand the working plane P_f on it, along the feed.', 'Stand the back plane P_p at 90° to P_f.'), planes('planes-b', 'Planes P_r, P_s and P_o', 50, 'P_s', 'P_o', 'Stand the cutting edge plane P_s on the edge 1-2.', 'Stand the orthogonal plane P_o at 90° to the edge.')],
} as Record<string, Fig[]>;
