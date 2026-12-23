import { arrow, body, circle, dim, dot, hatch, line, off, path, pathOf, rect, word, type P } from '../figures/kit';
import { cl, ease, lerp, mod, seg, type Anim } from './motion';

const wave = (t: number) => (1 - Math.cos(2 * Math.PI * t)) / 2;
// ---- Counterweight (slide L2-09). The chain has a constant length.
export const chain = (t: number) => { const u = 58 * wave(t); return { head: 150 - u, weight: 116 + u }; };
const counter: Anim = { id: 'counter', title: 'Counterweight', w: 330, h: 312, time: 8, slide: 'L2-09', say: [
  { at: 0, key: .28, en: 'The headstock goes up and the counterweight goes down by the same distance.', ar: 'الـ headstock بيطلع والـ counterweight بينزل نفس المسافة.' },
  { at: .5, key: .75, en: 'The headstock comes down and the counterweight goes up. They balance, so the screw and the motor carry less load.', ar: 'الـ headstock بينزل والـ counterweight بيطلع. الاتنين متوازنين، فالحمل على الـ screw والـ motor أقل.' }],
  draw: t => { const { head, weight } = chain(t), up = t < .5, on = Math.abs(Math.sin(2 * Math.PI * t)) > .25, spokes = (c: P) => [0, 90].map(a => { const q = (a + wave(t) * 58 / 13 * 57.3) * Math.PI / 180; return line([c[0] - 11 * Math.cos(q), c[1] - 11 * Math.sin(q)], [c[0] + 11 * Math.cos(q), c[1] + 11 * Math.sin(q)], 't'); }).join('');
    return rect(20, 278, 290, 24) + rect(172, 66, 116, 212) + rect(188, 82, 84, 196, 'white') + path(`M88 ${head}V44A15 15 0 0 1 103 29H215A15 15 0 0 1 230 44V${weight}`, 'thick') + circle([103, 44], 13, 'wf') + circle([215, 44], 13, 'wf') + spokes([103, 44]) + spokes([215, 44]) + dot([103, 44]) + dot([215, 44])
      + rect(42, head, 122, 64, 'tool') + rect(164, head + 8, 8, 14, 'dark') + rect(164, head + 42, 8, 14, 'dark') + rect(88, head + 64, 30, 14, 'white') + rect(98, head + 78, 10, 18, 'tool') + rect(202, weight, 56, 70, 'dark') + word(103, head + 38, 'Headstock') + word(302, 24, 'Counterweight', 'end') + line([276, 30], [250, weight + 4], 't lead')
      + (on ? (up ? arrow([26, head + 58], [26, head + 6], 'cf') + arrow([230, weight + 12], [230, weight + 58], 'wh') : arrow([26, head + 6], [26, head + 58], 'cf') + arrow([230, weight + 58], [230, weight + 12], 'wh')) : ''); } };

// ---- Open and closed frame under the same force (slide L2-13)
export const bend = (F: number) => ({ closed: 4 * F, open: 22 * F });
const frame: Anim = { id: 'frame', title: 'Frames under load', w: 400, h: 300, time: 7, slide: 'L2-13', say: [
  { at: 0, key: .12, en: 'The same cutting force F acts in both frames and grows.', ar: 'نفس قوة القطع F بتأثر على الاتنين وبتزيد.' },
  { at: .25, key: .5, en: 'The closed frame shares the load between two sides, so it deforms a little. The open C-frame opens much more: it has lower stiffness.', ar: 'الـ closed frame بيوزع الحمل على ناحيتين فبيتشوه قليل. الـ C-frame المفتوح بيفتح أكتر بكتير: الـ stiffness بتاعته أقل.' }],
  draw: t => { const F = ease(cl(t < .5 ? t / .42 : (1 - t) / .42)), b = bend(F), wall = (x: number) => rect(x, 60, 14, 180, 'white') + hatch([[x, 60], [x + 14, 60], [x + 14, 240], [x, 240]], 45, 7), L = 12 + 26 * F;
    const c = `M24 ${86}Q100 ${86 - b.closed} 176 86V214Q100 ${214 + b.closed} 24 214ZM60 118V182Q100 ${182 + b.closed} 140 182V118Q100 ${118 - b.closed} 60 118Z`;
    const arm = (s: 1 | -1): { o: P[]; i: P[] } => { const o: P[] = [], i: P[] = []; for (let k = 0; k <= 10; k++) { const x = k / 10, d = b.open * x * x; o.push([256 + 128 * x, 150 - s * (64 + d)]); i.push([266 + 118 * x, 150 - s * (32 + d)]); } return { o, i }; }, u = arm(1), l = arm(-1);
    const C = [[228, 86], ...u.o, ...u.i.slice().reverse(), ...l.i, ...l.o.slice().reverse(), [228, 214]] as P[];
    return wall(10) + body(c).replace('class="b', 'fill-rule="evenodd" class="b') + wall(214) + body(C) + path('M24 86H176M24 214H176', 'd') + path(pathOf([[228, 86], [384, 86]]), 'd') + path(pathOf([[228, 214], [384, 214]]), 'd')
      + (F > .06 ? arrow([100, 150 - 2], [100, 148 - L * .62], 'cf', .7) + arrow([100, 152], [100, 152 + L * .62], 'cf', .7) + arrow([346, 148], [346, 148 - L], 'cf', .8) + arrow([346, 152], [346, 152 + L], 'cf', .8) + word(122, 156, 'F', 'middle', 'cf', 17) + word(368, 156, 'F', 'middle', 'cf', 17) : '')
      + word(100, 34, 'Closed frame') + word(300, 34, 'Open C-frame') + word(100, 270, F > .5 ? 'Small deformation' : '', 'middle', 'fr', 15) + word(300, 270, F > .5 ? 'Large deformation' : '', 'middle', 'fr', 15); } };

// ---- Collets (slide L2-21)
const both = (p: P[], c: string, h = 0, dy = 0) => { const a = p.map(([x, y]): P => [x, y + dy]), q = p.map(([x, y]): P => [x, 240 - y - dy]); return body(a, c) + body(q, c) + (h ? hatch(a, 45, h) + hatch(q, -45, h) : ''); };
const hold = (t: number) => t < .5 ? ease(seg(t, .1, .42)) : 1 - ease(seg(t, .8, .97));
const collet = (push: boolean): Anim => ({ id: push ? 'move-push' : 'move-draw', title: push ? 'Push-out' : 'Draw-back', w: 310, h: 250, time: 7, slide: 'L2-21', say: push
  ? [{ at: 0, key: .02, en: 'Open: there is a gap, so the stock can slide.', ar: 'مفتوح: فيه فراغ، فالـ stock يقدر يتحرك.' }, { at: .1, key: .55, en: 'The collet is pushed forward into the hood. The taper closes its jaws on the stock.', ar: 'الـ collet بيتزق لقدام جوه الـ hood، والـ taper بيقفل الفكوك على الـ stock.' }]
  : [{ at: 0, key: .02, en: 'Open: there is a gap, so the stock can slide.', ar: 'مفتوح: فيه فراغ، فالـ stock يقدر يتحرك.' }, { at: .1, key: .55, en: 'The collet is pulled back into the hood. The taper closes its jaws on the stock.', ar: 'الـ collet بيتسحب لورا جوه الـ hood، والـ taper بيقفل الفكوك على الـ stock.' }],
  draw: t => { const k = hold(t), s = push ? 1 : -1, x = -s * 14 * (1 - k), g = -9 * (1 - k), slide = (t < .1 ? seg(t, 0, .1) : 1) * 24 - (t > .97 ? 0 : 0), mv = (p: P[]): P[] => p.map(([a, b]) => [a + x, b < 104 && a < 180 ? b : b]);
    const hood: P[] = push ? [[92, 36], [274, 36], [274, 99], [252, 99], [216, 70], [92, 70]] : [[92, 36], [234, 36], [234, 54], [186, 82], [92, 82]], col: P[] = push ? [[72, 104], [72, 84], [176, 84], [198, 72], [212, 72], [248, 101], [248, 104]] : [[72, 104], [72, 84], [187, 84], [240, 53], [262, 53], [262, 104]];
    const bent = mv(col).map(([a, b]): P => [a, b + g * cl((a - 90) / 90)]), a: P = push ? [10, 92] : [60, 92], b: P = push ? [60, 92] : [10, 92];
    return rect(8, 104, 294, 32) + [0, 1, 2, 3, 4, 5, 6].map(i => { const q = 8 + mod(i * 44 + slide, 294); return line([q, 106], [q, 134], 't'); }).join('') + line([2, 120], [308, 120], 'd') + both(hood, 'work', 10) + both(bent, 'tool') + (k > .02 && k < .98 ? (t < .5 ? arrow(a, b, 'fr') + arrow(off(a, 0, 56), off(b, 0, 56), 'fr') : arrow(b, a, 'fr') + arrow(off(b, 0, 56), off(a, 0, 56), 'fr')) : '')
      + word(174, 26, 'Hood') + word(14, 62, 'Collet', 'start') + line([58, 66], [86 + x, 84], 't lead') + word(155, 236, k > .97 ? 'Jaws closed: stock held' : k < .03 ? 'Jaws open' : '', 'middle', k > .97 ? 'cf' : ''); } });

// ---- Tool overhang and chatter: a longer overhang shakes more and leaves a wavy surface
export const amplitude = (over: number) => 9 * (over / 128) ** 3; // a beam bends with the cube of its length
export const overhang = (t: number) => lerp(56, 128, ease(seg(t, .38, .52)) * (1 - seg(t, .985, 1)));
const chatter: Anim = { id: 'chatter', title: 'Overhang and chatter', w: 400, h: 296, time: 11, slide: 'L2-18', say: [
  { at: 0, key: .25, en: 'Short overhang: the tool is stiff. It hardly vibrates and the surface is smooth.', ar: 'Overhang قصير: الـ tool جامد، بيهتز بالعافية والسطح ناعم.' },
  { at: .38, key: .52, en: 'Now pull the tool out of its holder.', ar: 'دلوقتي طلّع الـ tool من الـ holder.' },
  { at: .54, key: .85, en: 'Longer overhang: the tool vibrates more. This is chatter, and it leaves waves on the surface.', ar: 'Overhang أطول: الـ tool بيهتز أكتر. ده الـ chatter، وبيسيب موجات على السطح.' }],
  draw: t => {
    const o = overhang(t), A = amplitude(o), w = (s: number) => Math.sin(s * 2 * Math.PI * 46), tip = A * w(t), y = 196, hx = 306, T: P = [hx - o - 8, y + tip], v = 1.5, top: P[] = [];
    // The surface behind the tool keeps the height that the tip had when it passed.
    for (let x = T[0]; x <= 392; x += 1.2) { const ago = t - (x - T[0]) / 392 / v, a = ago > 0 ? amplitude(overhang(ago)) * w(ago) : 0; top.push([x, y + a]); }
    const bar = (s: number, off1: number): P => { const u = cl((hx - (T[0] + s)) / o); return [T[0] + s, y - 40 + off1 + tip * u * u]; }, xs = Array.from({ length: 9 }, (_, i) => 6 + i * (hx - T[0] - 6) / 8), shade = Math.max(8, T[0] - 24);
    return body([[8, y - 16], [shade, y - 16], T, ...top, [392, 262], [8, 262]]) + body([...xs.map(s => bar(s, -14)), [386, y - 54], [386, y - 26], ...xs.slice().reverse().map(s => bar(s, 14)), T, [T[0], T[1] - 30]], 'tool') + body([[hx, 104], [392, 104], [392, 178], [hx, 178]], 'dark2') + word(349, 90, 'Tool holder') + path(`M${T[0] - 2} ${T[1] - 6}q-14 -8 -10 -26t10 -20`, 'chipline')
      + line([T[0], 128], [T[0], 84], 't') + line([hx, 102], [hx, 62], 't') + dim([T[0], 72], [hx, 72], 'fr') + word((T[0] + hx) / 2, 60, 'Overhang', 'middle', 'fr') + (A > 3 ? arrow([T[0] - 34, y - 60], [T[0] - 34, y - 86], 'cf', .7) + arrow([T[0] - 34, y - 60], [T[0] - 34, y - 34], 'cf', .7) + word(T[0] - 44, y - 55, 'Vibrates', 'end', 'cf') : '')
      + word(60, 240, 'Workpiece') + arrow([112, 235], [160, 235], 'cf') + word(300, 284, A > 3 ? 'Wavy surface' : 'Smooth surface', 'middle', A > 3 ? 'fr' : '');
  } };
export default { counter: [counter], frame: [frame], collet: [collet(true), collet(false)], chatter: [chatter] } as Record<string, Anim[]>;
