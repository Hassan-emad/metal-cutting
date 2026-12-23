import { arrow, circle, line, path, sym, word, type Fig, type P } from './kit';
import { taylorFromPoints } from '../lib/calc';
import { curveD } from './parts';

const pt = (p: P, c = 'wf') => circle(p, 4.2, c);
// ---- Wear curve (slide L8-04): x = cutting length 0 to 3200 m, y = VB max 0 to 1.2 mm
const wearcurve: Fig = (() => {
  const g = (l: number, v: number): P => [58 + l * .098, 232 - v * 172], [a, b, c] = [g(550, .37), g(2750, .79), g(3050, 1.1)];
  return { id: 'wearcurve', title: 'Normal wear curve of a cutting tool', w: 400, h: 316, slide: 'L8-04', steps: [
    { do: 'Draw the axes: flank wear VB vertical, cutting time or length of cut horizontal.', draw: () => arrow([58, 232], [58, 22]) + arrow([58, 232], [386, 232]), labels: () => sym(30, 36, 'VB') + word(386, 304, 'Cutting time τ<tspan style="font-size:.7em" dy="3">m</tspan><tspan dy="-3"> or length L</tspan>', 'end', '', 15) },
    { do: 'Region I: the curve rises fast.', draw: () => path(curveD([g(0, 0), g(90, .15), g(260, .29), a]), 'fr thick') + line([a[0], 232], [a[0], 40], 'd') + pt(a), labels: () => word((58 + a[0]) / 2, 254, 'I', 'middle', 'fr', 18) + word((58 + a[0]) / 2, 274, 'Initial', 'middle', '', 14) },
    { do: 'Region II: a long straight part with a small slope.', draw: () => line(a, b, 'cf thick') + line([b[0], 232], [b[0], 40], 'd') + pt(a) + pt(b), labels: () => word((a[0] + b[0]) / 2, 254, 'II', 'middle', 'cf', 18) + word((a[0] + b[0]) / 2, 274, 'Steady-state', 'middle', '', 14) },
    { do: 'Region III: the curve turns up sharply.', draw: () => path(curveD([b, g(2880, .86), g(2985, .97), c]), 'fr thick') + pt(b) + pt(c), labels: () => word(b[0] + 38, 254, 'III', 'middle', 'fr', 18) + word(398, 274, 'Accelerated', 'end', '', 14) },
  ] };
})();
// ---- Three speeds (slide L8-05)
const speeds: Fig = (() => {
  const O: P = [60, 246], y = 140, T = [122, 178, 300];
  const cv = (T: number, k: number) => curveD([O, [O[0] + (T - 60) * .12, O[1] - 38], [O[0] + (T - 60) * .4, O[1] - 66], [T, y]]) + `C${T + 20 * k} ${y - 9 * k} ${T + 38 * k} ${y - 30 * k} ${T + 46 * k} ${y - 70 * k}`;
  const st = (i: number, n: number, d: string, k: number, x: number, yy: number) => ({ do: d, draw: () => path(cv(T[i], k), i ? 'thick' : 'thick'), labels: () => sym(x, yy, 'v_' + n) });
  return { id: 'speeds', title: 'Flank wear at three cutting speeds', w: 400, h: 296, slide: 'L8-05', steps: [
    { do: 'Draw the axes: VB_B vertical, cutting time τ_m horizontal.', draw: () => arrow(O, [60, 20]) + arrow(O, [386, 246]), labels: () => sym(32, 38, 'VB_B') + sym(376, 272, 'τ_m') },
    st(2, 1, 'v_1 is the lowest speed, so its curve is the slowest.', .9, 356, 76), st(1, 2, 'v_2 is higher. Its curve is steeper.', 1.05, 242, 62), st(0, 3, 'v_3 is the highest speed and wears fastest.', 1.15, 190, 54),
    { do: 'Draw the horizontal line of permissible wear VB_Bc.', draw: () => line([60, y], [380, y], 'fr'), labels: () => sym(32, y + 6, 'VB_Bc', 'fr', 'middle', 19) },
    { do: 'Drop a line from each crossing to the time axis: T_3 < T_2 < T_1.', draw: () => T.map(x => line([x, y], [x, 246], 'd') + pt([x, y])).join(''), labels: () => T.map((x, i) => sym(x, 272, 'T_' + (3 - i))).join('') + word(300, 32, 'v₁ &lt; v₂ &lt; v₃', 'middle', '', 17) },
  ] };
})();
// ---- Taylor line (slides L8-07 and L8-08). Log scales, points from the lecture: 400 m/min at 10 min, 200 m/min at 40 min
const taylorline: Fig = (() => {
  const { n, C } = taylorFromPoints([400, 10], [200, 40]);
  const g = (T: number, v: number): P => [76 + Math.log10(T) * 138, 250 - Math.log10(v / 100) * 172], V = (T: number) => C / T ** n, a = g(1, C), b = g(120, V(120)), p = g(10, 400), q = g(40, 200);
  return { id: 'taylorline', title: 'Taylor tool-life line on log scales', w: 400, h: 304, slide: 'L8-07', steps: [
    { do: 'Draw log axes: tool life T horizontal, cutting speed V_c vertical.', draw: () => arrow([76, 250], [76, 20]) + arrow([76, 250], [386, 250]), labels: () => sym(44, 34, 'V_c') + word(384, 292, 'Tool life T (min), log scale', 'end', '', 15) },
    { do: 'Mark the two test points.', draw: () => line([76, p[1]], p, 'd') + line(p, [p[0], 250], 'd') + line([76, q[1]], q, 'd') + line(q, [q[0], 250], 'd') + pt(p) + pt(q), labels: () => word(68, p[1] + 5, '400', 'end', '', 15) + word(68, q[1] + 5, '200', 'end', '', 15) + word(p[0], 270, '10', 'middle', '', 15) + word(q[0], 270, '40', 'middle', '', 15) },
    { do: 'Join them with a straight line. Its slope is −n.', draw: () => line(a, b, 'cf thick') + pt(p) + pt(q) + line(g(14, V(14)), g(14, V(30)), 't') + line(g(14, V(30)), g(30, V(30)), 't'), labels: () => word(272, 112, 'slope = −n', 'start', 'cf') + line([268, 114], [238, 150], 't lead') },
    { do: 'At T = 1 min the line gives V = C.', draw: () => pt(a), labels: () => word(94, a[1] - 4, 'C = V at T = 1 min', 'start', '', 15) + word(76, 270, '1', 'middle', '', 15) },
  ] };
})();
export default { wearcurve: [wearcurve], speeds: [speeds], taylorline: [taylorline] } as Record<string, Fig[]>;
