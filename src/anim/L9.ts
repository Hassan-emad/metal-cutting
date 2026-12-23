import { arrow, line, word, type P } from '../figures/kit';
import figs from '../figures/L9';
import { nozzle } from '../figures/parts';
import { ease, fade, flow, inside, mod, seg, type Anim } from './motion';

// ---- The graph of slide L9-09, one fluid at a time. Each area opens from left to right.
const F = figs.fluids[0], N = F.steps.length - 1, X = [44, 160, 50, 100, 190], END = [66, 364, 114, 310, 386];
const fill: Anim = { id: 'fill', title: 'Cutting fluids', w: 400, h: 330, time: 15, once: true, slide: 'L9-09', say: [
  { at: 0, key: .17, en: 'Water: the best cooling, but no lubrication.', ar: 'المياه: أحسن تبريد، بس مفيش تزييت.' },
  { at: .2, key: .37, en: 'Water with additives: the cooling stays high and the lubrication increases.', ar: 'مياه مع additives: التبريد لسه عالي والتزييت زاد.' },
  { at: .4, key: .57, en: 'Emulsifiable fluid: a little less cooling than water, and little lubrication.', ar: 'الـ emulsifiable fluid: تبريد أقل من المياه بشوية، وتزييت قليل.' },
  { at: .6, key: .77, en: 'Emulsions stand in the middle. Additives move them to the right: more lubrication.', ar: 'الـ emulsions في النص. الـ additives بتحركها لليمين: تزييت أكتر.' },
  { at: .8, key: 1, en: 'Mineral oils cool the least and lubricate the most. Additives move them to the right again.', ar: 'الـ mineral oils أقل تبريد وأكتر تزييت. والـ additives بتحركها لليمين برضه.' }],
  draw: t => {
    let s = F.steps[0].draw() + F.steps[0].labels!();
    for (let i = 0; i < N; i++) { const p = seg(t, i / N + .01, (i + .7) / N); if (p <= 0) continue; const w = X[i] - 4 + (END[i] - X[i] + 10) * ease(p); s += inside(X[i] - 6, 0, w - X[i] + 6, 300, F.steps[i + 1].draw()) + fade(seg(p, .55, 1), F.steps[i + 1].labels!()); if (p > .5 && p < 1 && i !== 0 && i !== 2) s += arrow([w - 44, i === 1 ? 74 : i === 3 ? 198 : 282], [w - 6, i === 1 ? 74 : i === 3 ? 198 : 282], 'cf', .8); }
    return s;
  } };

// ---- Flooding from the chip side and from the flank side (slide L9-10)
const T: P = [196, 194], drop = (x: number, y: number, o: number, r = 3) => o <= 0 ? '' : `<circle class="h cf" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" opacity="${o.toFixed(2)}"/>`;
const along = (p: P[], k: number): P => { const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), all = L.reduce((a, b) => a + b, 0); let d = k * all; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const u = Math.min(1, d / L[i]); return [p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u]; } d -= L[i]; } return p[p.length - 1]; };
const cut = (t: number, clear: number) => flow({ T, al: 12, r: .6, t: 32, L: 92, dist: t * 20 * 14, clear, tool: 126, right: 330, yb: 252 });
const stream = (t: number, path: P[], n: number, spread: number) => { let s = ''; for (let i = 0; i < n; i++) { const k = mod(t * 9 + i / n, 1), q = along(path, k), w = Math.sin(i * 7.3) * spread * (.35 + k * .65); s += drop(q[0] + w, q[1] + Math.cos(i * 5.1) * spread * .35 * k, Math.min(1, k * 8, (1 - k) * 5), 2.6 + (i % 3) * .5); } return s; };
const base = { w: 400, h: 270, time: 9, slide: 'L9-10' };
const flood: Anim[] = [
  { ...base, id: 'flood-chip', title: 'Chip side', say: [{ at: 0, key: .4, en: 'The usual way: the nozzle is above, and the fluid falls on the chip side.', ar: 'الطريقة المعتادة: الـ nozzle فوق والسائل بينزل على ناحية الـ chip.' }],
    draw: t => { const f = cut(t, 9), a = f.up(98, f.tc / 2), b = f.B; return f.all() + stream(t, [[a[0] - 14, 40], [a[0] - 4, a[1] - 2], [b[0] - 4, b[1] - 34], [b[0] - 34, b[1] - 5], [40, b[1] - 5]], 46, 13) + nozzle([a[0] - 14, 44], -90, 40) + word(a[0] + 4, 24, 'Nozzle', 'start') + word(282, 128, 'Tool') + word(66, 236, 'Workpiece') + arrow([120, 230], [164, 230], 'cf'); } },
  { ...base, id: 'flood-flank', title: 'Flank side', say: [{ at: 0, key: .4, en: 'Better cooling: the fluid enters the gap under the flank face and reaches the edge. Use 300 kPa or more.', ar: 'تبريد أحسن: السائل بيدخل الفراغ اللي تحت الـ flank face لحد الحافة. استخدم 300 kPa أو أكتر.' }],
    draw: t => { const f = cut(t, 16); return f.all() + stream(t, [[336, 176], [258, 187], [T[0] + 10, T[1] - 1.5]], 34, 4) + nozzle([338, 176], 188, 48) + word(394, 144, 'Nozzle', 'end') + word(268, 122, 'Tool') + word(66, 236, 'Workpiece') + arrow([120, 230], [164, 230], 'cf') + word(290, 222, '300 kPa or more', 'middle', 'cf', 15) + line([252, 210], [238, 192], 't lead'); } },
];
export default { fill: [fill], flood } as Record<string, Anim[]>;
