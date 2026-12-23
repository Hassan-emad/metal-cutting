import { arrow, at, body, circle, dot, hatch, into, line, off, path, rect, spin, word, type Fig, type P, type Step } from './kit';
import { cutter, drill } from './parts';

// ---- Lathe views (slide L1-03). Axis at y = 120, chuck on the left, tool below.
const ax = 120, up = (p: P[]) => p.map(([x, y]): P => [x, 2 * ax - y]).reverse();
const turned = (low: P[]) => body([...up(low), ...low]); // low = lower outline from left to right
const chuck = () => rect(12, 58, 30, 124, 'white') + rect(42, 66, 20, 24, 'white') + rect(42, 150, 20, 24, 'white');
const center = (x: number) => body([[x, ax], [x + 16, ax - 10], [x + 36, ax - 10], [x + 36, ax + 10], [x + 16, ax + 10]], 'white');
const axis = (b = 300) => line([4, ax], [b, ax], 'd'), rot = (x: number, ry = 34) => spin([x, ax], 11, ry, 75, -75);
const knife = (t: P): P[] => [t, off(t, 32, 8), off(t, 32, 78), off(t, -14, 78), off(t, -14, 26)], point = (t: P): P[] => [t, off(t, 14, 24), off(t, 14, 80), off(t, -14, 80), off(t, -14, 24)];
const lathe = (id: string, title: string, work: () => string, tool: P[], feed: () => string, say: [string, string], tl: P, fl: [number, number, 'start' | 'middle' | 'end']): Fig => ({ id, title, w: 310, h: 250, slide: 'L1-03', steps: [
  { do: say[0], draw: () => work() + axis(), labels: () => word(102, 60, 'Workpiece') },
  { do: 'Draw the tool touching the work. The work rotates.', draw: () => body(tool, 'tool') + rot(94), labels: () => word(tl[0], tl[1], 'Tool') },
  { do: say[1], draw: feed, labels: () => word(fl[0], fl[1], 'Feed', fl[2], 'fr') }] });
const taperT: P = [206, 151.6], cT: P = [186, 146];
const turntypes = [
  lathe('t-straight', '(a) Straight turning', () => chuck() + turned([[62, 160], [178, 160], [184, 148], [284, 148]]), knife([184, 148]), () => arrow([156, 212], [96, 212], 'fr'), ['Draw the bar: large diameter on the left, turned diameter on the right.', 'The feed is parallel to the axis.'], [193, 208], [126, 236, 'middle']),
  lathe('t-taper', '(b) Taper turning', () => chuck() + turned([[62, 162], [140, 162], [254, 144]]) + center(254), point(taperT), () => arrow([180, 178], [122, 187], 'fr'), ['Draw a bar whose diameter changes along a slope.', 'The feed follows the slope.'], [250, 214], [148, 210, 'middle']),
  lathe('t-contour', '(c) Contour turning', () => { const l = (s: number, r = false) => { const y = (v: number) => ax + s * (v - ax); return r ? `L254 ${y(150)}C236 ${y(166)} 214 ${y(147)} 186 ${y(146)}C158 ${y(145)} 158 ${y(164)} 128 ${y(162)}L62 ${y(162)}Z` : `M62 ${y(162)}L128 ${y(162)}C158 ${y(164)} 158 ${y(145)} 186 ${y(146)}C214 ${y(147)} 236 ${y(166)} 254 ${y(150)}`; }; return chuck() + body(l(-1) + l(1, true)) + center(254); }, point(cT), () => path('M166 172C152 172 148 188 130 188', 'fr') + arrow([132, 188], [104, 188], 'fr'), ['Draw a bar with a curved outline.', 'The feed follows the curve.'], [230, 214], [134, 214, 'middle']),
  lathe('t-facing', '(d) Facing', () => chuck() + turned([[62, 164], [224, 164], [224, 146], [216, 146]]) + center(216), [[216, 146], [230, 152], [262, 200], [236, 220], [217, 164]].map((p, i) => i === 4 ? [225, 168] : p) as P[], () => arrow([284, 156], [284, 216], 'fr'), ['Draw the bar with its end face.', 'The feed is at 90° to the axis, across the end face.'], [206, 208], [284, 238, 'middle']),
  lathe('t-shoulder', '(e) Shoulder facing', () => chuck() + turned([[62, 164], [184, 164], [184, 142], [176, 142], [176, 138], [254, 138]]) + center(254), [[176, 140], [192, 146], [226, 196], [200, 216], [186, 168]], () => arrow([250, 158], [250, 218], 'fr'), ['Draw a bar with a step (shoulder).', 'The feed is across the shoulder face, at 90° to the axis.'], [166, 208], [260, 192, 'start']),
  lathe('t-parting', '(f) Parting (cut-off)', () => chuck() + turned([[62, 160], [190, 160], [190, 130], [206, 130], [206, 160], [268, 160]]), [[190, 130], [206, 130], [206, 196], [232, 196], [232, 230], [190, 230]], () => arrow([164, 226], [164, 176], 'fr'), ['Draw the bar with a deep narrow groove.', 'The narrow tool feeds straight toward the axis until the part falls off.'], [256, 218], [152, 208, 'end']),
];

// ---- Operations (slides L1-03, 04, 08 to 11)
const op = (id: string, title: string, slide: string, edges: string, steps: Step[]): Fig => ({ id, title: `${title}: ${edges}`, w: 310, h: 250, slide, steps });
const turning = op('op-turning', 'Turning', 'L1-03', '1 cutting edge', [
  { do: 'Draw the bar in the chuck, and the tool below it.', draw: () => chuck() + turned([[62, 160], [178, 160], [184, 148], [284, 148]]) + axis() + body(knife([184, 148]), 'tool'), labels: () => word(232, 112, 'Workpiece') + word(193, 208, 'Tool') },
  { do: 'The workpiece rotates: cutting speed.', draw: () => rot(108), labels: () => word(108, 58, 'Work rotates', 'middle', 'cf') },
  { do: 'The tool feeds along the axis.', draw: () => arrow([156, 212], [96, 212], 'fr'), labels: () => word(126, 238, 'Tool feeds', 'middle', 'fr') } ]);
const boring = op('op-boring', 'Boring', 'L1-08', '1 cutting edge', [
  { do: 'Draw the workpiece in section, with a hole already in it.', draw: () => { const a: P[] = [[150, 46], [270, 46], [270, 94], [207, 94], [203, 84], [150, 84]], b = a.map(([x, y]): P => [x, 240 - y]); return body(a) + hatch(a) + body(b) + hatch(b) + line([270, 94], [270, 146]) + line([150, 84], [150, 156]) + line([4, ax], [306, ax], 'd'); }, labels: () => word(210, 36, 'Workpiece') },
  { do: 'Draw the boring bar inside the hole, with one cutting tool on it.', draw: () => rect(14, 90, 34, 60, 'white') + rect(48, 106, 158, 28, 'tool') + body([[192, 106], [192, 90], [203, 84], [206, 106]], 'tool'), labels: () => word(96, 160, 'Boring bar') },
  { do: 'The bar rotates: cutting speed.', draw: () => spin([80, ax], 9, 26, 75, -75), labels: () => word(76, 82, 'Tool rotates', 'middle', 'cf') },
  { do: 'The table feeds the work along the axis.', draw: () => arrow([252, 216], [178, 216], 'fr'), labels: () => word(166, 222, 'Work feeds', 'end', 'fr') } ]);
const block = (x0: number, x1: number, y: number, hx: number, tip: number, yb: number): P[] => [[x0, y], [hx - 24, y], [hx - 24, tip - 14], [hx, tip], [hx + 24, tip - 14], [hx + 24, y], [x1, y], [x1, yb], [x0, yb]];
const drilling = op('op-drilling', 'Drilling', 'L1-04', '2 cutting edges (lips)', [
  { do: 'Draw the workpiece in section and the drill going into it.', draw: () => { const b = block(20, 290, 136, 155, 208, 236); return body(b) + hatch(b) + drill([155, 208], 24, 148, 24); }, labels: () => word(82, 190, 'Workpiece') + word(214, 116, 'Drill') },
  { do: 'The drill rotates: cutting speed.', draw: () => spin([155, 26], 40, 10, 200, 350), labels: () => word(204, 32, 'Drill rotates', 'start', 'cf'), small: () => word(200, 60, 'Rotates', 'start', 'cf') },
  { do: 'The drill also feeds down along its axis.', draw: () => arrow([106, 54], [106, 114], 'fr'), labels: () => word(94, 88, 'Drill feeds', 'end', 'fr'), small: () => word(94, 88, 'Feeds', 'end', 'fr') } ]);
const milling = op('op-milling', 'Milling', 'L1-10', 'many teeth', [
  { do: 'Draw the workpiece and the round cutter on it.', draw: () => { const C: P = [155, 92], e = at(C, -58, 64); return body([[14, 156], C.map((v, i) => i ? 156 : v) as P, at(C, -80, 64), at(C, -70, 64), e, [296, e[1]], [296, 224], [14, 224]]) + cutter(C, 64, 8, 1); }, labels: () => word(244, 206, 'Workpiece') + word(262, 62, 'Cutter') },
  { do: 'The cutter rotates: cutting speed.', draw: () => spin([155, 92], 38, 38, 40, 150), labels: () => word(12, 34, 'Cutter rotates', 'start', 'cf'), small: () => word(8, 24, 'Rotates', 'start', 'cf') },
  { do: 'The work feeds on the table.', draw: () => arrow([130, 190], [60, 190], 'fr'), labels: () => word(26, 214, 'Work feeds', 'start', 'fr') } ]);
const grinding = op('op-grinding', 'Grinding', 'L1-11', 'many small grains', [
  { do: 'Draw the workpiece and the grinding wheel on it. Fill the wheel with dots.', draw: () => body([[14, 158], [296, 158], [296, 222], [14, 222]]) + `<circle class="b tool" cx="155" cy="94" r="64"/>` + Array.from({ length: 70 }, (_, i) => dot(at([155, 94], i * 137.5, 18 + 42 * Math.sqrt((i + 1) / 72)), 1.7)).join('') + circle([155, 94], 13, 'wf') + dot([155, 94], 2.4), labels: () => word(244, 208, 'Workpiece') + word(228, 56, 'Wheel', 'start') },
  { do: 'The wheel rotates: cutting speed.', draw: () => spin([155, 94], 78, 78, 60, 122), labels: () => word(110, 26, 'Wheel rotates', 'end', 'cf'), small: () => word(8, 24, 'Rotates', 'start', 'cf') },
  { do: 'The work feeds.', draw: () => arrow([130, 184], [60, 184], 'fr'), labels: () => word(26, 210, 'Work feeds', 'start', 'fr') } ]);
const planeCut = (shape: boolean, id: string, title: string): Fig => op(id, title, 'L1-09', '1 cutting edge', [
  { do: 'Draw the workpiece and the single-point tool on it.', draw: () => body([[14, 146], [160, 146], [160, 160], [296, 160], [296, 224], [14, 224]]) + body([[160, 160], [166, 108], [166, 30], [204, 30], [204, 118], [196, 152]], 'tool'), labels: () => word(66, 178, 'Workpiece') + word(224, 60, 'Tool', 'start') },
  shape ? { do: 'The tool moves forward and back: cutting speed.', draw: () => arrow([142, 66], [62, 66], 'cf') + line([142, 82], [84, 82], 'd cf') + arrow([124, 82], [142, 82], 'cf', .7), labels: () => word(90, 48, 'Tool reciprocates', 'middle', 'cf'), small: () => word(8, 48, 'Reciprocates', 'start', 'cf') }
    : { do: 'The work moves forward and back: cutting speed.', draw: () => arrow([180, 178], [260, 178], 'cf') + line([180, 192], [238, 192], 'd cf') + arrow([198, 192], [180, 192], 'cf', .7), labels: () => word(290, 216, 'Work reciprocates', 'end', 'cf'), small: () => word(294, 218, 'Reciprocates', 'end', 'cf') },
  shape ? { do: 'After each stroke the work feeds sideways, into the page.', draw: () => into([190, 194], 'fr', 11), labels: () => word(208, 200, 'Work feeds', 'start', 'fr'), small: () => word(210, 202, 'Feeds', 'start', 'fr') }
    : { do: 'After each stroke the tool feeds sideways, into the page.', draw: () => into([185, 56], 'fr', 11), labels: () => word(156, 62, 'Tool feeds', 'end', 'fr') } ]);

// ---- Peripheral and face milling (slide L1-05)
const peri: Fig = { id: 'mill-peri', title: '(a) Peripheral: axis parallel to the surface', w: 310, h: 250, slide: 'L1-05', steps: [
  { do: 'Draw the workpiece, and the cutter lying on it like a roller.', draw: () => rect(56, 146, 198, 82) + rect(18, 86, 274, 18, 'white') + rect(78, 46, 154, 100, 'tool') + [0, 1, 2, 3, 4, 5].map(i => line([78 + i * 26, 146], [102 + i * 26, 46])).join(''), labels: () => word(155, 206, 'Workpiece') + word(155, 34, 'Cutter') },
  { do: 'Mark the axis. It is parallel to the machined surface.', draw: () => line([4, 95], [306, 95], 'd cf') + line([56, 146], [254, 146], 'sh thick') + spin([44, 95], 9, 26, 75, -75), labels: () => word(298, 76, 'Axis', 'end', 'cf') + word(155, 170, 'Machined surface', 'middle', 'sh') },
  { do: 'The teeth on the circumference cut. The work feeds at 90° to the axis.', draw: () => into([274, 196], 'fr', 11), labels: () => word(274, 230, 'Feed', 'middle', 'fr') } ] };
const face: Fig = { id: 'mill-face', title: '(b) Face: axis normal to the surface', w: 310, h: 250, slide: 'L1-05', steps: [
  { do: 'Draw the workpiece, and the cutter standing on it.', draw: () => body([[14, 158], [232, 158], [232, 142], [296, 142], [296, 228], [14, 228]]) + rect(128, 30, 54, 70, 'white') + body([[92, 100], [218, 100], [226, 142], [84, 142]], 'tool') + [88, 122, 156, 190, 212].map(x => body([[x, 138], [x + 14, 138], [x + 12, 158], [x + 4, 158]], 'white')).join(''), labels: () => word(236, 206, 'Workpiece') + word(216, 90, 'Cutter', 'start') },
  { do: 'Mark the axis. It is normal (90°) to the machined surface.', draw: () => line([155, 6], [155, 164], 'd cf') + line([14, 158], [232, 158], 'sh thick') + spin([155, 48], 40, 9, 200, 340), labels: () => word(166, 20, 'Axis', 'start', 'cf') + word(20, 180, 'Machined surface', 'start', 'sh') },
  { do: 'The teeth on the end face cut. The work feeds along the surface.', draw: () => arrow([140, 208], [72, 208], 'fr'), labels: () => word(42, 213, 'Feed', 'middle', 'fr'), small: () => word(170, 214, 'Feed', 'middle', 'fr') } ] };

// ---- Drilling and reaming (slide L1-04)
const downs = (x: string): Step => ({ do: `The ${x} rotates and feeds down.`, draw: () => spin([155, 26], 40, 10, 200, 350) + arrow([106, 54], [106, 112], 'fr'), labels: () => word(204, 32, 'Rotates', 'start', 'cf') + word(94, 88, 'Feed', 'end', 'fr') });
const drillF: Fig = { id: 'dr-drill', title: '(a) Drilling: a hole in solid metal', w: 310, h: 250, slide: 'L1-04', steps: [
  { do: 'Draw solid metal in section, with the drill part of the way in.', draw: () => { const b = block(20, 290, 136, 155, 204, 236); return body(b) + hatch(b) + drill([155, 204], 24, 144, 24); }, labels: () => word(80, 226, 'Solid metal') + word(214, 114, 'Drill') }, downs('drill') ] };
const reamF: Fig = { id: 'dr-ream', title: '(b) Reaming: a hole that already exists', w: 310, h: 250, slide: 'L1-04', steps: [
  { do: 'Draw metal in section with a hole through it.', draw: () => { const l: P[] = [[20, 136], [131, 136], [131, 184], [139, 192], [139, 236], [20, 236]], r = l.map(([x, y]): P => [310 - x, y]); return body(l) + hatch(l) + body(r) + hatch(r) + line([139, 192], [139, 236]); }, labels: () => word(74, 226, 'Workpiece') + word(300, 122, 'Existing hole', 'end') + line([262, 128], [162, 222], 't lead') },
  { do: 'Draw the reamer in it: straight teeth, slightly wider than the hole.', draw: () => body([[131, 84], [179, 84], [179, 184], [171, 192], [139, 192], [131, 184]], 'tool') + [143, 155, 167].map(x => line([x, 90], [x, 190])).join('') + rect(141, 36, 28, 48, 'tool'), labels: () => word(212, 92, 'Reamer') },
  downs('reamer') ] };

export default { turntypes, mill2: [peri, face], drillream: [drillF, reamF], shapeplan: [planeCut(true, 'shaping', '(a) Shaping'), planeCut(false, 'planing', '(b) Planing')],
  'op-turning': [turning], 'op-boring': [boring], 'op-drilling': [drilling], 'op-milling': [milling], 'op-grinding': [grinding], 'op-shaping': [planeCut(true, 'op-shaping', 'Shaping')], 'op-planing': [planeCut(false, 'op-planing', 'Planing')],
} as Record<string, Fig[]>;
