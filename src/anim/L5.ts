import { arc, arrow, at, body, cosd, dim, line, mix, path, sind, sym, tand, word, type P } from '../figures/kit';
import { cutter } from '../figures/parts';
import { ease, fade, flow, lerp, mod, seg, turn, type Anim } from './motion';

const base = { w: 400, h: 290 };
/** There and back, with a rest at both ends. */
const swing = (t: number) => t < .5 ? ease(seg(t, .08, .42)) : 1 - ease(seg(t, .58, .92));
const val = (x: number, y: number, s: string, n: number, c = '', a = 'end') => sym(x, y, s, c, a as 'end') + word(x + 6, y, `= ${Math.round(n) < 0 ? '−' : ''}${Math.abs(Math.round(n))}°`, 'start', c, 17);

// ---- Cutting edge angle (slide L5-13): top view. h = f sin κr, b = ap / sin κr
export const chipSize = (k: number, f = 34, ap = 58) => ({ h: f * sind(k), b: ap / sind(k) });
const kr: Anim = { ...base, id: 'move-kr', title: 'Edge angle κ_r', time: 10, slide: 'L5-13', say: [
  { at: 0, key: .02, en: 'Large κ_r: the chip is thick and narrow. The radial force F_r is small.', ar: 'κ_r كبيرة: الـ chip تخين وضيق، والقوة F_r صغيرة.' },
  { at: .28, key: .5, en: 'Make κ_r smaller: the chip gets thinner and wider, so heat spreads along the edge. F_r grows.', ar: 'صغّر κ_r: الـ chip بيبقى أرفع وأعرض، فالحرارة بتتوزع على الحافة. بس F_r بتكبر.' },
  { at: .72, key: .95, en: 'The feed f and the depth of cut stay the same all the time.', ar: 'الـ feed والـ depth of cut ثابتين طول الوقت.' }],
  draw: t => { const k = lerp(88, 32, swing(t)), f = 34, ap = 58, ys = 138, tip: P = [236, ys - ap], e: P = [tip[0] - ap / tand(k), ys], { h } = chipSize(k), sh = (p: P): P => [p[0] - f, p[1]], ext = at(e, k + 180, 26), m = mix(tip, e, .6), g = at(m, 90 + k, h), b0 = at(sh(tip), 90 + k, 11), b1 = at(sh(e), 90 + k, 11), bm = at(mix(b0, b1, .5), 90 + k, 15), hm = at(mix(m, g, .5), k, 14), F = lerp(30, 84, (cosd(k) - .035) / .81), kp = at(e, k / 2, 52);
    return body([[10, 18], [390, 18], [390, tip[1]], tip, e, [10, ys]]) + body([tip, at(tip, -12, 84), [tip[0] + 82, 276], [ext[0], 276], ext], 'tool') + line([10, ys], [e[0] + 96, ys], 'd') + body([tip, e, sh(e), sh(tip)], 'cut') + dim(m, g, 'cf') + dim(b0, b1, 'cf') + arc(e, 36, k, 0, 'fr') + arrow([96, 238], [40, 238], 'fr') + arrow([356, 120], [356, 120 + F], 'cf')
      + word(70, 48, 'Workpiece') + word(270, 250, 'Tool') + word(68, 226, 'Feed', 'middle', 'fr') + sym(kp[0] + 2, kp[1] + 7, 'κ_r', 'fr') + sym(bm[0], bm[1] + 6, 'b', 'cf') + sym(hm[0], hm[1] + 5, 'h', 'cf', 'middle', 17) + sym(356, 110, 'F_r', 'cf') + val(40, 190, 'κ_r', k, 'fr'); } };

// ---- α + β + γ = 90° at the edge (slides L5-14 to L5-17)
const wedge = (al: number, ga: number, t: number, what: 'a' | 'g' | 'all') => {
  const T: P = [170, 206], f = flow({ T, al: ga, r: .5 + (ga + 10) * .009, t: 32, L: 84, dist: t * 20 * 12, tool: 128, right: 348, clear: al, yb: 256 }), be = 90 - al - ga;
  let s = f.all() + line(T, [T[0], 62], 'd') + line(T, [384, T[1]], '');
  if (what !== 'a' && Math.abs(ga) > 1) s += arc(T, 112, 90 - ga, 90, 'fr'); if (what !== 'g' && al > 1) s += arc(T, 150, 0, al, 'cf'); if (what === 'all') s += arc(T, 62, al, 90 - ga);
  if (what !== 'a') { const p = at(T, 90 - ga / 2, 128); s += sym(p[0] + (ga < 0 ? -4 : 2), p[1] + 2, 'γ', 'fr'); } if (what !== 'g' && al > 3.5) { const p = at(T, al / 2, 166); s += sym(p[0] + 6, p[1] + 6, 'α', 'cf'); } if (what === 'all') { const p = at(T, al + be / 2, 82); s += sym(p[0], p[1] + 6, 'β'); }
  return s;
};
const rake: Anim = { ...base, id: 'move-rake', title: 'Rake γ', time: 10, slide: 'L5-15', say: [
  { at: 0, key: .02, en: 'Negative rake: the face leans toward the chip. The wedge is thick and strong.', ar: 'γ سالبة: الـ face مايل ناحية الـ chip، والـ wedge تخين وقوي.' },
  { at: .25, key: .5, en: 'Increase γ: the chip gets thinner and the cutting force and temperature drop. But the wedge is weaker.', ar: 'زود γ: الـ chip بيبقى أرفع، وقوة القطع والحرارة بيقلوا. بس الـ wedge بيضعف.' }],
  draw: t => { const g = lerp(-10, 25, swing(t)); return wedge(9, g, t, 'g') + word(66, 240, 'Workpiece') + word(286, 150, 'Tool') + val(46, 40, 'γ', g, 'fr'); } };
const flank: Anim = { ...base, id: 'move-flank', title: 'Flank α', time: 10, slide: 'L5-17', say: [
  { at: 0, key: .02, en: 'With α = 0 the flank rubs on the new surface: friction and heat.', ar: 'لما α = 0 الـ flank بيحك في السطح الجديد: احتكاك وحرارة.' },
  { at: .22, key: .5, en: 'Increase α: a gap opens and the rubbing stops. But the wedge gets smaller and weaker.', ar: 'زود α: بيفتح فراغ والاحتكاك بيقف. بس الـ wedge بيصغر ويضعف.' }],
  draw: t => { const a = lerp(0, 20, swing(t)), T: P = [170, 206]; return wedge(a, 10, t, 'a') + (a < 2 ? fade(1 - a / 2, line(T, [348, T[1]], 'edge') + [190, 222, 254, 286, 318].map(x => path(`M${x} 214l4 7l-6 5l4 7`, 't fr')).join('')) : '') + word(66, 240, 'Workpiece') + word(286, 150, 'Tool') + word(268, 250, a < 1 ? 'Full rubbing' : 'Clearance', 'middle', a < 1 ? 'fr' : 'cf') + val(46, 40, 'α', a, 'cf'); } };
export const angleSum = (t: number) => { const ga = lerp(6, 26, Math.min(ease(seg(t, .08, .3)), 1 - ease(seg(t, .74, .94)))), al = lerp(6, 18, Math.min(ease(seg(t, .4, .6)), 1 - ease(seg(t, .74, .94)))); return { ga, al, be: 90 - ga - al }; };
const sum: Anim = { ...base, id: 'move-sum', title: 'α + β + γ', time: 12, slide: 'L5-14', say: [
  { at: 0, key: .02, en: 'At the edge the three angles share 90°: flank α, wedge β and rake γ.', ar: 'عند الحافة التلات زوايا بيقسموا الـ 90°: flank α و wedge β و rake γ.' },
  { at: .1, key: .34, en: 'Increase γ and β must get smaller.', ar: 'زود γ يبقى لازم β تصغر.' },
  { at: .4, key: .66, en: 'Increase α and β gets smaller again. The sum is always 90°.', ar: 'زود α فـ β تصغر تاني. المجموع دايمًا 90°.' }],
  draw: t => { const { ga, al, be } = angleSum(t), x = 40, w = 320 / 90, y = 24, h = 26; return body([[x, y], [x + al * w, y], [x + al * w, y + h], [x, y + h]], 'cut') + body([[x + al * w, y], [x + (al + be) * w, y], [x + (al + be) * w, y + h], [x + al * w, y + h]], 'tool') + body([[x + (al + be) * w, y], [x + 320, y], [x + 320, y + h], [x + (al + be) * w, y + h]], 'worn')
    + sym(x + al * w / 2, y - 5, 'α', 'cf') + word(x + (al + be / 2) * w, y + 18, `β = ${90 - Math.round(ga) - Math.round(al)}°`, 'middle', '', 16) + sym(x + 320 - ga * w / 2, y - 5, 'γ', 'fr') + word(x + 320 - ga * w / 2 + (ga < 10 ? 20 : 0), y + h + 18, `${Math.round(ga)}°`, 'middle', 'fr', 15) + word(x + al * w / 2, y + h + 18, `${Math.round(al)}°`, 'middle', 'cf', 15) + `<g transform="translate(0 28)">${wedge(al, ga, t, 'all')}</g>`; } };

// ---- Up and down milling (slide L5-03)
const C: P = [200, 104], R = 78, TH = 48; // the tooth is in the metal over TH degrees from the lowest point
export const comma = (th: number, up: boolean, f = 15) => f * sind(up ? th : TH - th) / sind(TH); // chip thickness after th degrees of cutting
const mill = (up: boolean): Anim => ({ w: 400, h: 296, id: up ? 'move-up' : 'move-down', title: up ? 'Up milling' : 'Down milling', time: 10, slide: 'L5-03', say: up
  ? [{ at: 0, key: .2, en: 'Up milling: at the contact the tooth and the work move in opposite directions.', ar: 'Up milling: عند التلامس السنة والشغلانة بيتحركوا عكس بعض.' }, { at: .5, key: .72, en: 'The tooth starts with a thin chip and leaves with a thick one.', ar: 'السنة بتبدأ بـ chip رفيع وبتخرج بـ chip تخين.' }]
  : [{ at: 0, key: .2, en: 'Down milling: at the contact the tooth and the work move in the same direction.', ar: 'Down milling: عند التلامس السنة والشغلانة بيتحركوا في نفس الاتجاه.' }, { at: .5, key: .72, en: 'The tooth starts with a thick chip and leaves with a thin one.', ar: 'السنة بتبدأ بـ chip تخين وبتخرج بـ chip رفيع.' }],
  draw: t => {
    const s = up ? 1 : -1, n = 6, step = 360 / n, spin = t * step * 9, X = (x: number) => C[0] + s * (x - C[0]), M = (p: P): P => [X(p[0]), p[1]], yb = C[1] + R, wall = Array.from({ length: 9 }, (_, i) => M(at(C, -90 + TH * i / 8, R))), ex = wall[8], far = up ? 392 : 8, near = up ? 8 : 392;
    const th0 = mod(spin, step); let chip = '';
    // Angle of the working tooth from the lowest point. Up: it goes out from the bottom. Down: it comes in from the side.
    const pos = up ? th0 : TH - th0, cutting = up ? pos <= TH : pos >= 0, done = up ? pos : th0;
    if (cutting && done > 2) { const o: P[] = [], q: P[] = []; for (let i = 0; i <= 10; i++) { const a = done * i / 10, ang = up ? a : TH - a; o.push(M(at(C, -90 + ang, R - 1))); q.unshift(M(at(C, -90 + ang, R - 1 - comma(a, up)))); } chip = body([...o, ...q], 'cut'); }
    const marks = (() => { let m = ''; const d = -s * t * 240; for (let x = mod(d, 40); x < 400; x += 40) if (x > 14 && x < 386) m += line([x, 226], [x, 236], 't'); return m; })();
    const c = M(at(C, -90 + 24, R)), dir: P = up ? [cosd(24), -sind(24)] : [cosd(24), sind(24)];
    return body([[near, yb], [C[0], yb], ...wall, [far, ex[1]], [far, 236], [near, 236]]) + marks + turn(-spin, C, cutter(C, R, n, 1)) + chip
      + arrow([c[0] - dir[0] * 4, c[1] - dir[1] * 4 + 0], [c[0] + dir[0] * 58, c[1] + dir[1] * 58], 'cf') + sym(c[0] + dir[0] * 70 + 6, c[1] + dir[1] * 70 + 7, 'v_c', 'cf') + (up ? arrow([112, 208], [40, 208], 'fr') : arrow([40, 208], [112, 208], 'fr')) + word(122, 213, 'Work', 'start', 'fr')
      + word(up ? 96 : 304, 40, 'Cutter', up ? 'end' : 'start') + word(200, 270, up ? 'Opposite directions' : 'Same direction', 'middle', '', 18);
  } });
export default { angles: [kr, rake, flank, sum], milling: [mill(true), mill(false)] } as Record<string, Anim[]>;
