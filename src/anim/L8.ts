import { arrow, body, circle, line, path, pathOf, sym, word, type P } from '../figures/kit';
import { taylorFromPoints, taylorLife } from '../lib/calc';
import { wearAt } from './L7';
import { ease, fade, lerp, mix2, seg, type Anim } from './motion';

const pt = (p: P, r = 4.4) => circle(p, r, 'wf');
// ---- Three tools at v1 < v2 < v3 (slide L8-05). The wear of every tool follows the same curve, only faster.
export const LIFE = [250, 134, 66]; // tool lives T1, T2, T3 in px on the time axis
export const wear3 = (tau: number, i: number) => wearAt(tau / LIFE[i]);
const three: Anim = { id: 'three', title: 'Three tools', w: 400, h: 372, time: 12, once: true, slide: 'L8-05', say: [
  { at: 0, key: .2, en: 'Three equal tools start together: v_1 is the lowest speed and v_3 is the highest.', ar: 'تلات أدوات زي بعض بيبدأوا مع بعض: v_1 أقل سرعة و v_3 أعلى سرعة.' },
  { at: .24, key: .42, en: 'Tool 3 reaches the permissible wear VB_Bc first. Its life T_3 is the shortest.', ar: 'الأداة 3 بتوصل للـ VB_Bc الأول. عمرها T_3 هو الأقصر.' },
  { at: .46, key: .66, en: 'Tool 2 reaches it later, at T_2.', ar: 'الأداة 2 بتوصل بعدها عند T_2.' },
  { at: .84, key: 1, en: 'Tool 1 lasts longest: T_3 < T_2 < T_1. A higher speed gives a shorter life.', ar: 'الأداة 1 بتعيش أكتر: T_3 < T_2 < T_1. سرعة أعلى يعني عمر أقصر.' }],
  draw: t => {
    const O: P = [58, 330], hi = 112, now = t * 1.0 * (LIFE[0] + 14) / .94, crit = O[1] - hi; let s = '';
    for (let i = 0; i < 3; i++) { // tools: flank seen from the front, with the worn band growing down from the edge
      const x = 58 + i * 116, dead = now >= LIFE[i], vb = 44 * Math.min(1.04, wear3(Math.min(now, LIFE[i]), i)), n = 9, land: P[] = [[x, 46], ...Array.from({ length: n + 1 }, (_, k): P => [x + k * 84 / n, 46 + vb * (k % 2 ? 1.06 : .94)]), [x + 84, 46]];
      s += body([[x, 46], [x + 84, 46], [x + 78, 122], [x + 6, 122]], 'tool') + (vb > 1 ? body(land, 'worn') : '') + line([x, 46], [x + 84, 46], 'thick') + line([x - 4, 90], [x + 88, 90], 'dsh fr') + sym(x + 42, 34, 'v_' + (i + 1), 'cf') + (dead ? word(x + 42, 114, 'Worn out', 'middle', 'fr', 15) : '');
    }
    s += arrow(O, [58, 158]) + arrow(O, [390, 330]) + sym(30, 172, 'VB_B') + sym(378, 356, 'τ_m') + line([58, crit], [384, crit], 'dsh fr') + sym(28, crit + 6, 'VB_Bc', 'fr', 'middle', 18);
    LIFE.forEach((T, i) => { const end = Math.min(now, T * 1.05), p: P[] = []; for (let k = 0; k <= 50; k++) { const q = end * k / 50; p.push([O[0] + q, O[1] - hi * wear3(q, i)]); } s += path(pathOf(p), 'thick'); const e = p[50]; if (now < T) s += pt(e, 5) + (now > 18 ? sym(e[0] + [4, 18, 12][i], e[1] + [22, 8, -8][i], 'v_' + (i + 1), 'cf', 'middle', 18) : ''); else s += line([O[0] + T, crit], [O[0] + T, O[1]], 'd') + pt([O[0] + T, crit]) + sym(O[0] + T, 354, 'T_' + (i + 1)); });
    return s;
  } };

// ---- Two tests become the Taylor line (slides L8-07, L8-08): 400 m/min lasts 10 min, 200 m/min lasts 40 min
const { n, C } = taylorFromPoints([400, 10], [200, 40]), G = (T: number, v: number): P => [76 + Math.log10(T) * 138, 266 - Math.log10(v / 100) * 176], vOf = (T: number) => C / T ** n;
const taylor: Anim = { id: 'taylor', title: 'Taylor line', w: 400, h: 312, time: 13, once: true, slide: 'L8-07', say: [
  { at: 0, key: .16, en: 'Test 1: cut at 400 m/min until the tool is worn. It lasts 10 min. That is one point.', ar: 'تجربة 1: اقطع بسرعة 400 m/min لحد ما الـ tool تبلى. عاشت 10 min. دي نقطة.' },
  { at: .2, key: .36, en: 'Test 2: a slower cut at 200 m/min lasts 40 min. That is the second point.', ar: 'تجربة 2: سرعة أقل 200 m/min عاشت 40 min. دي النقطة التانية.' },
  { at: .4, key: .56, en: 'On log scales the points lie on a straight line. Its slope is −n, and here n = 0.5.', ar: 'على log scales النقط بتقع على خط مستقيم. الميل بتاعه −n، وهنا n = 0.5.' },
  { at: .62, key: .74, en: 'Follow the line back to T = 1 min. The speed there is C = 1264.9 m/min.', ar: 'ارجع على الخط لحد T = 1 min. السرعة هناك هي C = 1264.9 m/min.' },
  { at: .8, key: 1, en: 'Now the line gives the life at any speed. At 300 m/min the life is 17.8 min.', ar: 'دلوقتي الخط بيديك العمر عند أي سرعة. عند 300 m/min العمر 17.8 min.' }],
  draw: t => {
    const O: P = [76, 266], p = G(10, 400), q = G(40, 200), a = G(1, C), b = G(120, vOf(120)); let s = arrow(O, [76, 26]) + arrow(O, [390, 266]) + sym(44, 40, 'V_c') + word(386, 306, 'Tool life T (min), log scale', 'end', '', 15);
    const test = (e: P, k: number, v: string, T: string) => { if (k <= 0) return ''; const u = ease(seg(k, 0, .7)), x = lerp(O[0], e[0], u); return line([O[0], e[1]], [x, e[1]], 'd') + word(68, e[1] + 5, v, 'end', '', 15) + (u >= 1 ? line(e, [e[0], lerp(e[1], O[1], seg(k, .7, 1))], 'd') + (k >= 1 ? word(e[0], 285, T, 'middle', '', 15) : '') : '') + pt([x, e[1]], 5); };
    const l = ease(seg(t, .42, .52)), back = ease(seg(t, .63, .72));
    s += test(p, seg(t, .02, .15), '400', '10') + test(q, seg(t, .22, .35), '200', '40');
    if (l > 0) s += line(p, mix2(p, q, l), 'cf thick') + (l >= 1 ? line(q, mix2(q, b, seg(t, .52, .56)), 'cf thick') : '') + fade(seg(t, .52, .56), word(286, 128, 'slope = −n', 'start', 'cf') + line([282, 130], mix2(p, q, .62), 't lead')) + pt(p) + pt(q);
    if (back > 0) s += line(p, mix2(p, a, back), 'cf thick') + pt(p) + (back >= 1 ? pt(a, 5.4) + word(94, a[1] - 2, 'C = 1264.9', 'start', 'cf') + word(76, 285, '1', 'middle', '', 15) : '');
    const r = seg(t, .82, .95); if (r > 0) { const L = taylorLife(300, n, C), e = G(L, 300), u = seg(r, 0, .5), d = seg(r, .5, 1); s += line([O[0], e[1]], [lerp(O[0], e[0], u), e[1]], 'fr') + word(68, e[1] + 5, '300', 'end', 'fr', 15) + (d > 0 ? line(e, [e[0], lerp(e[1], O[1], d)], 'fr') : '') + (d >= 1 ? pt(e) + word(e[0] + 2, 285, L.toFixed(1), 'middle', 'fr', 15) : ''); }
    return s;
  } };
export default { three: [three], taylor: [taylor] } as Record<string, Anim[]>;
