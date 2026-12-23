import { arrow, body, dim, hatch, line, pathOf, poly, sym, word, type P } from '../figures/kit';
import { cl, ease, fade, lerp, mod, seg, turn, type Anim } from './motion';

// ---- The six mechanisms (slides L7-03 to L7-07). The chip moves right over the tool. One wave of its rough side is 72 px.
const X0 = 12, X1 = 298, W = 310, H = 196, WAVE = 72, S = WAVE * 3, xs = Array.from({ length: 73 }, (_, i) => X0 + i * (X1 - X0) / 72);
const wave = (x: number, a: number, k = 0) => a * (.6 * Math.sin((x + k) / WAVE * 2 * Math.PI) + .4 * Math.sin((x + k) / WAVE * 4 * Math.PI + 1));
const chip = (y: (x: number) => number, shift: number) => {
  const p: P[] = [[X0, 14], [X1, 14], ...xs.slice().reverse().map(x => [x, y(x)] as P)]; let s = body(pathOf(p, true), 'chip');
  for (let x = mod(shift, 36) - 36; x < X1 + 30; x += 36) { const a = Math.max(X0, x), b = Math.min(X1, x + 34); if (b > a) s += line([a, 60 - (a - x)], [b, 60 - (b - x)], 't'); }
  return s;
};
const tool = (y: (x: number) => number) => body(pathOf([...xs.map(x => [x, y(x)] as P), [X1, 180], [X0, 180]], true), 'tool');
const go = () => word(28, 38, 'Chip', 'start') + arrow([74, 32], [134, 32], 'cf') + word(26, 168, 'Tool', 'start');
const hard = (x: number, y: number, r: number, a = 0) => turn(a, [x, y], body([[x - r, y - 2], [x - r * .4, y - r], [x + r * .7, y - r * .8], [x + r, y + 2], [x + r * .4, y + r], [x - r * .6, y + r * .8]], 'dark'));
const atom = (x: number, y: number, t: string, c: string) => `<circle class="l wf ${c}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10.5"/>` + word(x, y + 4.5, t, 'middle', c, t.length > 1 ? 12 : 13.5);
const base = { w: W, h: H };

const mech: Anim[] = [
  { ...base, id: 'move-abrasion', title: 'Abrasion', time: 8, slide: 'L7-03', say: [
    { at: 0, key: .35, en: 'Two-body: a hard particle is fixed in the chip. It cuts a groove in the tool.', ar: 'Two-body: حبة ناشفة ماسكة في الـ chip، بتخدش الـ tool وتعمل مجرى.' },
    { at: .5, key: .75, en: 'Three-body: another particle is trapped between the two and rolls. It also removes small pieces.', ar: 'Three-body: حبة تانية محبوسة بين الاتنين وبتتدحرج، وبرضه بتشيل حتت صغيرة.' }],
    draw: t => { const a = seg(t, 0, .5), b = seg(t, .5, 1), x = lerp(28, 330, a), x2 = lerp(28, 330, b), top = (q: number) => 100 + wave(q, 2, 20) + 8 * cl((x - q) / 14) * (t < .97 ? 1 : 1 - seg(t, .97, 1)) + 4 * cl((x2 - q) / 14) * (t < .97 ? 1 : 1 - seg(t, .97, 1));
      const bit = (at: number, u: number, y: number) => { const d = (u - at) * 260; return d > 0 && d < 80 ? fade(1 - d / 80, body([[at * 300 + 28 + d * .7, y - d * .12], [at * 300 + 34 + d * .7, y - 5 - d * .12], [at * 300 + 39 + d * .7, y + 1 - d * .12]], 'worn')) : ''; };
      return chip(q => 86 + wave(q, 2.5, -t * S), t * S) + tool(top) + (a < 1 ? hard(x, 94, 13) : hard(x2, 97, 10, b * 620)) + [.15, .35, .55, .75].map(k => bit(k, a, 96) + (b > 0 ? bit(k, b, 104) : '')).join('') + go() + word(196, 146, a < 1 ? 'Particle fixed in the chip' : 'Loose particle', 'middle', 'fr'); } },
  { ...base, id: 'move-diffusion', title: 'Diffusion', time: 9, slide: 'L7-04', say: [
    { at: 0, key: .4, en: 'It is very hot, so atoms cross the boundary. Fe goes from the chip into the tool.', ar: 'السخونة عالية جدًا، فالذرات بتعدي الحد. الـ Fe بيدخل من الـ chip للـ tool.' },
    { at: .5, key: .9, en: 'C and Co leave the tool. Its surface loses the atoms that make it hard.', ar: 'الـ C والـ Co بيسيبوا الـ tool، فسطحها بيفقد الذرات اللي بتخليها ناشفة.' }],
    draw: t => { const y = 96, end = 1 - seg(t, .95, 1), band = seg(t, .3, .95) * end; let s = chip(q => y - 2 + wave(q, 1.5, -t * S), t * S) + tool(q => y + wave(q, 1.5, 9)) + fade(band * .8, body([[X0 + 1, y + 3], [X1 - 1, y + 3], [X1 - 1, y + 24], [X0 + 1, y + 24]], 'worn bare'));
      [54, 122, 190, 258].forEach((x, i) => { const p = ease(seg(t, .04 + i * .08, .5 + i * .06)); s += fade(end, atom(x + p * 10, lerp(74, 124, p), 'Fe', 'fr')); });
      [[88, 'C'], [156, 'Co'], [224, 'C']].forEach(([x, n], i) => { const p = ease(seg(t, .4 + i * .06, .8 + i * .05)), late = seg(t, .7 + i * .06, 1); s += fade(end, atom((x as number) + late * 26, lerp(122, 72, p), n as string, 'sh')); });
      return s + go() + (t > .5 && t < .97 ? word(200, 168, 'Softer surface', 'middle', 'fr') : ''); } },
  { ...base, id: 'move-oxidation', title: 'Oxidation', time: 9, slide: 'L7-05', say: [
    { at: 0, key: .2, en: 'At the end of the contact, air reaches the hot tool. Oxygen reacts with it.', ar: 'في آخر منطقة التلامس الهوا بيوصل للـ tool السخنة، والأكسجين بيتفاعل معاها.' },
    { at: .32, key: .5, en: 'A porous and brittle oxide layer grows.', ar: 'بتتكون طبقة أكسيد مسامية وهشة.' },
    { at: .6, key: .82, en: 'The chip tears the layer out and leaves a deep notch.', ar: 'الـ chip بيشيل الطبقة دي وبيسيب notch عميق.' }],
    draw: t => { const grow = ease(seg(t, .18, .56)), out = seg(t, .6, .92), y = 96, pit = `M168 ${y}Q184 ${y + 22} 206 ${y + 26}Q234 ${y + 24} 250 ${y}Z`, end = 1 - seg(t, .96, 1); let s = body([[X0, y], [X1, y], [X1, 180], [X0, 180]], 'tool');
      s += out > 0 ? fade(end, body(pit, 'white')) : `<g transform="translate(209 ${y}) scale(1 ${grow.toFixed(2)}) translate(-209 ${-y})">${body(pit, 'worn')}</g>`;
      s += body(`M12 48Q150 50 182 14L224 20Q196 90 150 93L12 93Z`, 'chip'); for (let k = 0; k < 6; k++) { const x = mod(k * 28 + t * S, 168); s += line([20 + x * .82, 88], [30 + x * .82, 54], 't'); }
      if (out > 0) [[180, 0], [206, 6], [230, 2]].forEach(([x, d], i) => { const p = seg(out, i * .12, .7 + i * .12); s += fade(1 - seg(p, .6, 1), turn(p * 120, [x + p * 40, y + d - p * 66], body([[x - 9 + p * 40, y + d - p * 66], [x + p * 40, y + d - 8 - p * 66], [x + 9 + p * 40, y + d + 2 - p * 66], [x + p * 40, y + d + 8 - p * 66]], 'worn'))); });
      if (t < .6) for (let k = 0; k < 4; k++) { const p = mod(t * 3.3 + k / 4, 1); s += fade(Math.min(1, p * 5, (1 - p) * 4) * (1 - seg(t, .5, .6)), atom(lerp(290, 214 + k * 6, p), lerp(30 + k * 10, y - 10, p), k % 2 ? 'N' : 'O', 'cf')); }
      return s + word(28, 38, 'Chip', 'start') + arrow([74, 32], [134, 32], 'cf') + word(26, 168, 'Tool', 'start') + word(210, 152, out > .1 ? 'Notch' : grow > .3 ? 'Oxide layer' : 'Hot surface', 'middle', 'fr'); } },
  { ...base, id: 'move-fatigue', title: 'Fatigue', time: 10, slide: 'L7-06', say: [
    { at: 0, key: .3, en: 'The load, or the heat, comes and goes again and again. Small cracks start at the surface.', ar: 'الحمل أو السخونة بيروح وييجي مرة ورا مرة، فبتبدأ شروخ صغيرة من السطح.' },
    { at: .42, key: .65, en: 'With every pass the cracks go deeper.', ar: 'مع كل مرة الشروخ بتنزل أعمق.' },
    { at: .74, key: .88, en: 'The cracks meet and a piece breaks out. This is chipping.', ar: 'الشروخ بتتقابل فحتة بتطير. ده الـ chipping.' }],
    draw: t => { const y = 98, n = 5, pass = mod(t * n, 1), deep = (Math.floor(t * n * .999) + ease(cl(pass * 1.6))) / n, d = cl(deep / .74), out = seg(t, .76, .94), px = lerp(20, 290, pass), load = (x: number) => Math.exp(-(((x - px) / 26) ** 2)), end = 1 - seg(t, .97, 1);
      const cr = (x: number, h: number) => h < 2 ? '' : fade(end, poly([[x, y], [x + 3, y + h * .35], [x - 2, y + h * .65], [x + 2, y + h]], 'fr'));
      let s = chip(x => y - 9 + load(x) * 8.5, t * S) + body([[X0, y], [X1, y], [X1, 180], [X0, 180]], 'tool') + fade(.6, line([px - 20, y + 4], [px + 20, y + 4], 'fr thick'));
      s += cr(78, 24 * d) + cr(232, 28 * d) + (out > 0 ? fade(end, body([[132, y], [178, y], [174, y + 34], [153, y + 42], [135, y + 32]], 'white')) + fade(1 - seg(out, .6, 1), turn(out * 40, [156 + out * 60, y + 18 - out * 46], body([[132, y], [178, y], [174, y + 34], [153, y + 42], [135, y + 32]].map(([a, b]) => [a + out * 60, b - out * 46] as P), 'worn'))) : cr(132, 36 * d) + cr(178, 36 * d) + (d > .85 ? line([134, y + 34], [lerp(134, 178, seg(d, .85, 1)), y + 36], 'fr') : ''));
      return s + go() + word(226, 168, out > 0 ? 'Broken piece' : 'Cracks grow', 'middle', 'fr'); } },
  { ...base, id: 'move-adhesion', title: 'Adhesion', time: 8, slide: 'L7-06', say: [
    { at: 0, key: .2, en: 'Rough peaks touch under high pressure and heat, and they weld together.', ar: 'القمم الخشنة بتلمس بعض تحت ضغط وحرارة عالية، فبتلحم.' },
    { at: .4, key: .7, en: 'The joint is stronger than the tool below it. The chip moves on and rips a piece out.', ar: 'اللحام أقوى من الـ tool اللي تحته. الـ chip بيكمل طريقه وبيقلع حتة منها.' }],
    draw: t => { const pull = seg(t, .42, 1), y = 100, sh = ease(seg(pull, 0, 1)) * 150, weld = seg(t, .12, .36), end = 1 - seg(t, .95, 1), hump = (x: number, c: number) => Math.exp(-(((x - c) / 20) ** 2)), c = 124 + sh;
      const top = (x: number) => y + 6 + wave(x, 2.5, 4) * (1 - hump(x, 124)) - 10 * hump(x, 124) * (pull > 0 ? 1 - end : 1) + (pull > 0 ? 16 * Math.exp(-(((x - 124) / 19) ** 4)) * end : 0);
      return chip(x => y - 16 + wave(x, 2.5, -sh) + 12 * hump(x, c), sh) + tool(top) + fade(pull > 0 ? end : 1, (pull > 0 ? body([[c - 19, y - 3], [c + 19, y - 3], [c + 14, y + 12], [c + 1, y + 17], [c - 13, y + 11]], 'tool') : '') + fade(weld, body([[c - 19, y - 9], [c, y - 12], [c + 19, y - 9], [c + 17, y], [c, y + 3], [c - 17, y]], 'worn'))) + go() + word(212, 164, pull > .1 ? 'Piece pulled out' : 'Welded joint', 'middle', 'fr'); } },
  { ...base, id: 'move-chemical', title: 'Chemical', time: 9, slide: 'L7-07', say: [
    { at: 0, key: .28, en: 'Free sulphur or chlorine in the cutting fluid reacts with the tool. A soft layer forms.', ar: 'الـ sulphur أو الـ chlorine الحر في سائل القطع بيتفاعل مع الـ tool، وبتتكون طبقة طرية.' },
    { at: .42, key: .68, en: 'Abrasion quickly removes the soft layer. New metal is open to the fluid, and it starts again.', ar: 'الـ abrasion بيشيل الطبقة الطرية بسرعة، فمعدن جديد بينكشف للسائل والحكاية تتكرر.' }],
    draw: t => { const g = ease(seg(t, .08, .42)) * 14, wipe = lerp(X0, X1 + 20, seg(t, .46, .92)), y = 98, low = 7 * (1 - seg(t, .95, 1)), done = t > .46; let s = body([[X0, 58], [X1, 58], [X1, 120], [X0, 120]], 'white bare') + line([X0, 58], [X1, 58], 'cf') + body([[X0, y], [X1, y], [X1, 180], [X0, 180]], 'tool');
      if (!done) s += g > .5 ? body([[X0, y], [X1, y], [X1, y + g], [X0, y + g]], 'worn') : ''; else { const w = Math.min(wipe, X1); s += body([[X0, y - 1], [w, y - 1], [w, y + low], [X0, y + low]], 'white bare') + line([X0, y + low], [w, y + low]) + (w < X1 ? body([[w, y], [X1, y], [X1, y + 14], [w, y + 14]], 'worn') : '') + (wipe < X1 ? hard(wipe - 4, y - 2, 13, wipe * 1.4) + [0, 1, 2].map(i => fade(.8 - i * .22, body([[wipe - 24 - i * 15, y - 8 - i * 6], [wipe - 16 - i * 15, y - 13 - i * 6], [wipe - 13 - i * 15, y - 5 - i * 6]], 'worn'))).join('') : ''); }
      for (let i = 0; i < 7; i++) { const p = mod(t * 2 + i * .29, 1); s += fade(Math.min(1, p * 5, (1 - p) * 5) * (done ? .35 : 1), atom(34 + i * 40, lerp(70, y - 4, p), i % 2 ? 'Cl' : 'S', 'cf')); }
      return s + word(155, 42, 'Cutting fluid', 'middle', 'cf') + word(26, 168, 'Tool', 'start') + word(206, 146, done ? 'Layer removed' : 'Soft layer', 'middle', 'fr'); } },
];

// ---- Flank and crater wear grow (slides L7-10, L7-11). VB follows the normal wear curve: fast, slow, fast.
export const wearAt = (s: number) => .34 * (1 - Math.exp(-s / .06)) + .4 * s + .26 * s ** 7;
const growth: Anim = { id: 'growth', title: 'Flank and crater wear', w: 400, h: 286, time: 11, once: true, slide: 'L7-11', say: [
  { at: 0, key: .1, en: 'The tool is new. The chip rubs the rake face and the workpiece rubs the flank face.', ar: 'الـ tool جديدة. الـ chip بيحك في الـ rake face، والشغلانة بتحك في الـ flank face.' },
  { at: .16, key: .5, en: 'Flank wear grows on the flank face, under the edge. Its width is VB.', ar: 'الـ flank wear بيكبر على الـ flank face تحت الحافة. عرضه اسمه VB.' },
  { at: .55, key: .97, en: 'The crater grows on the rake face, a little behind the edge. Its depth is KT.', ar: 'الـ crater بيكبر على الـ rake face ورا الحافة بشوية. عمقه اسمه KT.' }],
  draw: t => {
    const E: P = [118, 104], vb = 86 * wearAt(cl(t * 1.02)), kt = 44 * (.25 * seg(t, 0, .5) + .75 * ease(seg(t, .12, 1))) * seg(t, .02, .2), rel = Math.tan(13 * Math.PI / 180), back = vb * rel, cx = 206, half = 34 + 14 * seg(t, 0, 1), y = E[1], end = 392, low = 256, foot = (d: number): P => [E[0] + d * rel, y + d];
    const crater = `L${cx - half} ${y}Q${cx} ${y + kt * 2} ${cx + half} ${y}`, solid = `M${E[0] + back} ${y}${crater}L${end} ${y}L${end} ${low}L${foot(low - y).join(' ')}L${foot(vb).join(' ')}Z`;
    let s = body(solid, 'tool') + hatch(solid, 45, 11);
    if (vb > 2) s += body([E, [E[0] + back, y], foot(vb)], 'worn') + line([E[0] + back, y], foot(vb), 'edge') + line(E, foot(vb), 'd');
    if (kt > 1) s += body(`M${cx - half} ${y}Q${cx} ${y + kt * 2} ${cx + half} ${y}Z`, 'worn') + line([cx - half, y], [cx + half, y], 'd');
    s += arrow([152, 56], [272, 56], 'cf') + word(212, 40, 'Chip slides on the rake face', 'middle', 'cf', 15) + arrow([34, 118], [34, 206], 'cf') + word(8, 82, 'Work moves|down', 'start', 'cf', 15);
    if (vb > 14) s += line([88, y], [E[0] - 3, y], 't') + line([88, y + vb], [foot(vb)[0] - 3, y + vb], 't') + dim([94, y], [94, y + vb], 'fr') + sym(82, y + vb / 2 + 7, 'VB', 'fr', 'end');
    if (kt > 12) s += dim([cx, y], [cx, y + kt], 'fr') + sym(cx + half + 8, y + 26, 'KT', 'fr', 'start');
    return s + word(330, 92, 'Rake face') + word(96, 278, 'Flank face') + line([134, 266], [foot(low - y - 34)[0] - 1, low - 34], 't lead') + word(316, 206, 'Tool');
  } };
export default { mech, growth: [growth] } as Record<string, Anim[]>;
