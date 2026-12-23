import { arrow, body, dim, hatch, line, mix, path, pathOf, poly, sym, word, type Fig, type P } from './kit';
import { curveD, lines, wavy } from './parts';

// ---- Where wear happens (slide L7-08). Red is always the worn or damaged part.
const wearmap: Fig = (() => {
  const e = 128; // height of the major cutting edge
  const land: P[] = [[104, e], ...wavy([108, e + 34], [262, e + 32], 4, 9), [268, e + 40], [277, e + 82], [286, e + 34], [292, e]];
  return { id: 'wearmap', title: 'Wear on a cutting tool', w: 400, h: 292, slide: 'L7-08', steps: [
    { do: 'Draw the tool tip: the rake face on top, the flank face in front.', draw: () => body(`M76 ${e}L362 ${e}L352 250L100 250Z`, 'tool') + body(`M76 ${e}Q64 ${e - 14} 78 ${e - 28}L116 56L386 56L362 ${e}Z`, 'white'), labels: () => word(338, 86, 'Rake face', 'middle', '', 15) + word(176, 232, 'Flank face', 'middle', '', 15) },
    { do: 'Crater: an oval hollow on the rake face, a little behind the edge.', draw: () => `<ellipse class="b worn" cx="194" cy="92" rx="70" ry="19"/>` + path('M136 96Q194 118 252 96', 't fr') + path('M150 88Q194 100 238 88', 't fr'), labels: () => word(150, 34, 'Crater', 'middle', 'fr') + line([160, 40], [180, 74], 't lead') },
    { do: 'Flank wear: a band under the cutting edge.', draw: () => body(land, 'worn') + lines(17, i => [[112 + i * 9.4, e + 3], [112 + i * 9.4, e + 24 + (i % 3) * 3]], 't fr') + line([76, e], [362, e]), labels: () => word(222, 206, 'Flank wear', 'middle', 'fr') + line([210, 191], [198, e + 28], 't lead') },
    { do: 'Notch: a deep groove where the depth of cut ends.', draw: () => line([277, 40], [277, 270], 'd'), labels: () => word(290, 192, 'Notch wear', 'start', 'fr') + word(392, 32, 'Depth-of-cut line', 'end', '', 15) },
    { do: 'Nose: plastic deformation rounds the tip.', draw: () => body(`M104 ${e}Q100 ${e + 30} 86 ${e + 26}Q66 ${e + 14} 64 ${e - 10}Q70 ${e - 2} 78 ${e}Z`, 'worn'), labels: () => word(10, 196, 'Nose|deformation', 'start', 'fr', 15) + line([46, 182], [76, e + 20], 't lead') },
  ] };
})();

// ---- Measuring KT and VB (slides L7-10 and L7-11)
const wearsecA: Fig = (() => {
  const y = 98, crater: P[] = [[104, y], [124, y + 16], [158, y + 42], [196, y + 48], [232, y + 32], [260, y]];
  return { id: 'wearsec-a', title: '(a) Section through the crater: KT and KB', w: 400, h: 250, slide: 'L7-11', steps: [
    { do: 'Draw the section of the tool and hatch it. The rake face has a hollow.', draw: () => { const d = `M66 ${y}L104 ${y}${curveD(crater).slice(curveD(crater).indexOf('C'))}L360 ${y}L352 226L88 226Z`; return body(d, 'tool') + hatch(d, 45, 10); }, labels: () => word(376, y - 10, 'Rake face', 'end') + word(48, 176, 'Flank', 'middle') },
    { do: 'Draw the original face as a dashed line.', draw: () => line([104, y], [260, y], 'd') },
    { do: 'KT is the greatest depth of the crater.', draw: () => dim([194, y], [194, y + 47], 'fr'), labels: () => sym(212, y + 26, 'KT', 'fr') },
    { do: 'KB is the distance from the edge to the back of the crater.', draw: () => line([66, y - 6], [66, 48], 't') + line([260, y - 6], [260, 48], 't') + dim([66, 58], [260, 58], 'fr'), labels: () => sym(163, 46, 'KB', 'fr') },
  ] };
})();
const wearsecB: Fig = (() => {
  const y = 88, b = y + 40, land: P[] = [[58, y], [60, y + 58], [84, y + 52], [112, b + 2], [140, b - 4], [168, b + 4], [196, b - 3], [224, b + 3], [250, b - 1], [268, b + 14], [283, y + 104], [298, b - 8], [306, y]];
  return { id: 'wearsec-b', title: '(b) Zones of wear along the edge', w: 400, h: 250, slide: 'L7-10', steps: [
    { do: 'Draw the flank face with the cutting edge on top.', draw: () => body(`M58 ${y}L386 ${y}L386 228L92 228Q60 190 58 ${y}Z`, 'tool'), labels: () => word(382, y - 10, 'Edge', 'end') + word(150, 214, 'Flank face') },
    { do: 'Draw the worn land: curved at the corner, even in the middle, deep at the end.', draw: () => body(land, 'worn') + lines(24, i => [[66 + i * 10, y + 3], [66 + i * 10, i === 21 || i === 22 ? y + 66 : b - 12]], 't fr') },
    { do: 'Divide the edge into three zones: C corner, B straight part, N notch.', draw: () => [58, 112, 262, 306].map(x => line([x, y - 2], [x, 34], 'd')).join('') + dim([58, 60], [112, 60]) + dim([112, 60], [262, 60]) + dim([262, 60], [306, 60]), labels: () => word(85, 48, 'C') + word(187, 48, 'B') + word(284, 48, 'N') },
    { do: 'VB_B is the average width in zone B. VB_N is the depth of the notch.', draw: () => line([112, b], [262, b], 'dsh') + dim([187, y], [187, b], 'cf') + line([283, y + 104], [346, y + 104], 't') + dim([334, y], [334, y + 104], 'cf'), labels: () => sym(212, y + 26, 'VB_B', 'cf') + sym(362, y + 58, 'VB_N', 'cf') },
  ] };
})();

// ---- The nine wear types, edge view and small section, as on slide L7-09
const N: P = [66, 92], E: P = [204, 60], S = (s: number, d = 0): P => { const p = mix(N, E, s); return [p[0] + d * .23, p[1] + d]; };
const edgeView = () => path(`M20 34L58 ${N[1] - 9}Q${N[0]} ${N[1] + 2} 80 ${N[1] - 3}L${E.join(' ')}`) + line([N[0] + 2, N[1] + 16], [N[0] + 2, 142], 't');
const X = 240, Y = 46, sec = (prof: P[]) => body([...prof, [292, Y], [292, 74], [272, 142], [X + 10, 142]], 'tool');
const ghost = (...p: P[]) => poly(p, 'd');
interface W { id: string; t: string; edge: () => string; s: () => string; d1: string; d2: string; slide: string }
const wear: W[] = [
  { id: 'flank', t: 'Flank wear', slide: 'L7-10', d1: 'Under the edge draw a band with an uneven lower side. Fill it with vertical lines.', d2: 'Section: the flank is worn flat. Show the original corner dashed.',
    edge: () => { const p: P[] = [S(.04, 2), ...[.06, .2, .34, .48, .62, .78].map((s, i): P => S(s, 30 + (i % 2) * 7)), S(.84, 0)]; return body(p, 'worn') + lines(8, i => [S(.14 + i * .085, 2), S(.14 + i * .085, 27)], 't fr'); },
    s: () => body([[X, Y], [X + 15, Y], [X + 11, 98], [X + 4, 98]], 'worn') + sec([[X + 5, 100], [X + 11, 98], [X + 15, Y]]) + ghost([X + 15, Y], [X, Y], [X + 5, 100]) },
  { id: 'crater', t: 'Crater wear', slide: 'L7-11', d1: 'Above the edge, on the rake face, draw an oval hollow with curved lines.', d2: 'Section: a hollow in the rake face, a little behind the edge.',
    edge: () => body(curveD([S(.22, -10), S(.26, -36), S(.44, -48), S(.62, -42), S(.72, -24), S(.62, -9), S(.42, -6)], true), 'worn') + [.34, .44, .54, .63].map(s => path(`M${S(s, -11).join(' ')}Q${S(s + .06, -26).join(' ')} ${S(s, -42).join(' ')}`, 't fr')).join(''),
    s: () => { const d = `M${X + 10} ${Y}Q${X + 24} ${Y + 24} ${X + 40} ${Y}`; return body(`M${X} ${Y}L${X + 10} ${Y}Q${X + 24} ${Y + 24} ${X + 40} ${Y}L292 ${Y}L292 74L272 142L${X + 10} 142Z`, 'tool') + body(d + 'Z', 'worn') + ghost([X + 10, Y], [X + 40, Y]); } },
  { id: 'plastic', t: 'Plastic deformation (nose)', slide: 'L7-12', d1: 'At the nose draw short curved lines under the edge.', d2: 'Section: the tip sinks and bulges out on the flank.',
    edge: () => body(curveD([[52, 76], [58, 98], [74, 112], [96, 108], S(.36, 12), S(.4, 0), [80, 89], [64, 88]], true), 'worn') + [[58, 82], [68, 90], [82, 90], [96, 86]].map(([x, y]) => path(`M${x} ${y}q-1 9 5 15`, 't fr')).join(''),
    s: () => body(`M${X - 9} ${Y + 14}Q${X - 6} ${Y + 5} ${X + 26} ${Y}L292 ${Y}L292 74L272 142L${X + 10} 142L${X + 4} 90Q${X - 9} 78 ${X - 9} ${Y + 14}Z`, 'tool') + path(`M${X + 26} ${Y}Q${X - 6} ${Y + 5} ${X - 9} ${Y + 14}Q${X - 9} 78 ${X + 4} 90`, 'fr thick') + ghost([X + 26, Y], [X, Y], [X + 4, 90]) },
  { id: 'notch', t: 'Notch wear', slide: 'L7-13', d1: 'Draw light wear along the edge, then a deep groove at the depth-of-cut line.', d2: 'Section at the groove: a deep cut down the flank.',
    edge: () => body([S(.06, 2), S(.12, 12), S(.22, 8), S(.32, 14), S(.42, 9), S(.52, 14), S(.58, 10), S(.63, 34), S(.7, 62), S(.78, 34), S(.82, -8), S(.76, 0)], 'worn') + lines(4, i => [S(.63 + i * .04, 0), S(.66 + i * .025, 48 - Math.abs(i - 1.5) * 9)], 't fr'),
    s: () => body([[X, Y], [X + 20, Y], [X + 8, 134], [X + 7, 118]], 'worn') + sec([[X + 9, 134], [X + 20, Y]]) + ghost([X + 20, Y], [X, Y], [X + 9, 134]) },
  { id: 'thermal', t: 'Thermal cracking', slide: 'L7-14', d1: 'Draw short cracks across the edge, at equal distances and at 90° to it.', d2: 'Section: the shape is unchanged, with a crack going down from the edge.',
    edge: () => Array.from({ length: 7 }, (_, i) => poly([S(.13 + i * .115, -12), S(.145 + i * .115, -3), S(.125 + i * .115, 5), S(.14 + i * .115, 15)], 'fr')).join(''),
    s: () => sec([[X, Y]]) + poly([[X + 1, Y + 1], [X + 9, Y + 11], [X + 9, Y + 19], [X + 17, Y + 30]], 'fr') },
  { id: 'mech', t: 'Mechanical fatigue cracking', slide: 'L7-15', d1: 'Near the edge draw a shell-shaped break with curved lines.', d2: 'Section: a small step is broken out of the rake face at the edge.',
    edge: () => body(curveD([S(.16, 0), S(.24, -17), S(.38, -25), S(.54, -21), S(.66, -11), S(.72, 0), S(.44, 1)], true), 'worn') + [.3, .42, .54].map(s => path(`M${S(s - .05, -1).join(' ')}Q${S(s - .03, -14).join(' ')} ${S(s + .05, -20).join(' ')}`, 't fr')).join(''),
    s: () => body([[X, Y], [X + 27, Y], [X + 20, Y + 9], [X + 9, Y + 12], [X + 2, Y + 24]], 'worn') + sec([[X + 2, Y + 24], [X + 9, Y + 12], [X + 20, Y + 9], [X + 27, Y]]) + ghost([X + 27, Y], [X, Y], [X + 2, Y + 24]) },
  { id: 'chipping', t: 'Chipping', slide: 'L7-15', d1: 'Draw small bites all along the cutting edge.', d2: 'Section: only a tiny piece of the corner is missing.',
    edge: () => Array.from({ length: 7 }, (_, i) => body(curveD([S(.1 + i * .1, 0), S(.12 + i * .1, 7 + (i % 3) * 2), S(.17 + i * .1, 6 + (i % 2) * 3), S(.19 + i * .1, 0), S(.145 + i * .1, -3)], true), 'worn')).join(''),
    s: () => body([[X, Y], [X + 11, Y], [X + 6, Y + 5], [X + 1, Y + 11]], 'worn') + sec([[X + 1, Y + 11], [X + 6, Y + 5], [X + 11, Y]]) + ghost([X + 11, Y], [X, Y], [X + 1, Y + 11]) },
  { id: 'fracture', t: 'Fracture', slide: 'L7-16', d1: 'Draw a large broken piece from the nose along the edge.', d2: 'Section: the whole corner has broken away.',
    edge: () => body([[50, 72], [50, 100], [46, 122], [60, 136], [78, 128], [94, 134], [108, 116], [126, 118], [140, 98], S(.78, 14), S(.86, 0), [80, 89], [64, 90]], 'worn') + [[64, 94, 58, 130], [80, 92, 78, 124], [98, 88, 95, 126], [116, 84, 112, 112], [134, 80, 129, 108]].map(([a, b, c, d]) => path(`M${a} ${b}q-9 ${(d - b) / 2} ${c - a} ${d - b}`, 't fr')).join(''),
    s: () => { const p: P[] = [[X + 7, 116], [X + 11, 98], [X + 22, 92], [X + 25, 74], [X + 38, 66], [X + 42, Y]]; return body([[X, Y], ...p.slice().reverse()], 'worn') + sec(p) + ghost([X + 42, Y], [X, Y], [X + 7, 116]); } },
  { id: 'bue', t: 'Built-up edge (BUE)', slide: 'L7-17', d1: 'On the rake side of the edge draw a lump of welded work material.', d2: 'Section: extra material sits on top of the corner.',
    edge: () => body(curveD([S(.12, -2), S(.16, -15), S(.32, -25), S(.5, -28), S(.68, -23), S(.74, -8), S(.6, -4), S(.34, -3)], true), 'worn') + [.26, .36, .46, .56, .66].map(s => path(`M${S(s, -5).join(' ')}Q${S(s + .05, -14).join(' ')} ${S(s, -23).join(' ')}`, 't fr')).join(''),
    s: () => sec([[X, Y]]) + body(`M${X - 5} ${Y + 10}Q${X - 8} ${Y - 4} ${X + 8} ${Y - 14}Q${X + 24} ${Y - 18} ${X + 38} ${Y}L${X} ${Y}Z`, 'worn') },
];
const wearFig = (w: W): Fig => ({ id: 'wear-' + w.id, title: w.t, w: 310, h: 184, slide: w.slide, steps: [
  { do: 'Draw the cutting edge with its nose. The rake face is above it, the flank below.', draw: edgeView },
  { do: w.d1, draw: w.edge, labels: () => word(110, 176, 'Edge view', 'middle', '', 15) },
  { do: w.d2, draw: w.s, labels: () => word(262, 176, 'Section', 'middle', '', 15) },
] });

// ---- The six mechanisms (slides L7-03 to L7-07)
const rough = (y: number, s: number, a = 4) => wavy([12, y], [298, y], a, 18, s);
const up = (p: P[]) => body(pathOf([[12, 14], [298, 14], ...p.slice().reverse()], true), 'chip') + hatch([[12, 14], [298, 14], ...p.slice().reverse()], 45, 11), low = (p: P[], b = 170) => body(pathOf([...p, [298, b], [12, b]], true), 'tool');
const mv = () => arrow([112, 36], [184, 36], 'cf'), mvL = () => word(104, 42, 'Chip', 'end') + word(26, 160, 'Tool', 'start');
const grain = (x: number, y: number, r = 12) => body([[x - r, y - 2], [x - r * .4, y - r], [x + r * .7, y - r * .8], [x + r, y + 2], [x + r * .4, y + r], [x - r * .6, y + r * .8]], 'dark');
const mech: Fig[] = [
  { id: 'mech-abrasion', title: 'Abrasion', w: 310, h: 184, slide: 'L7-03', steps: [
    { do: 'Draw two rough surfaces: the chip above, the tool below.', draw: () => up(rough(86, 1)) + low(rough(98, 3)), labels: mvL },
    { do: 'Draw hard particles, one fixed in the chip and one free between the surfaces.', draw: () => grain(94, 98) + grain(208, 94, 10), labels: () => word(252, 136, 'Hard particles', 'middle') + line([214, 124], [208, 106], 't lead') + line([200, 130], [106, 106], 't lead') },
    { do: 'Show the motion. The particles cut small pieces out of the tool.', draw: mv },
  ] },
  { id: 'mech-diffusion', title: 'Diffusion', w: 310, h: 184, slide: 'L7-04', steps: [
    { do: 'Draw the hot contact between the chip and the tool.', draw: () => up(rough(88, 1, 2.5)) + low(rough(90, 1, 2.5)), labels: mvL },
    { do: 'Atoms of the chip (Fe) move into the tool.', draw: () => arrow([96, 66], [96, 122], 'fr') + arrow([196, 66], [196, 122], 'fr'), labels: () => word(96, 143, 'Fe', 'middle', 'fr') + word(196, 143, 'Fe', 'middle', 'fr') },
    { do: 'Atoms of the tool (C, Co) move into the chip.', draw: () => mv() + arrow([146, 116], [146, 66], 'sh') + arrow([246, 116], [246, 66], 'sh'), labels: () => word(146, 136, 'C', 'middle', 'sh') + word(246, 136, 'Co', 'middle', 'sh') },
  ] },
  { id: 'mech-oxidation', title: 'Oxidation', w: 310, h: 184, slide: 'L7-05', steps: [
    { do: 'Draw the chip leaving the tool at the end of the contact.', draw: () => body('M12 84L150 86Q196 84 226 20L186 14Q158 48 12 46Z', 'chip') + low([[12, 88], [298, 88]]), labels: () => word(40, 72, 'Chip', 'start') + word(26, 158, 'Tool', 'start') },
    { do: 'Oxygen and nitrogen of the air reach the hot surface.', draw: () => arrow([266, 40], [212, 72], 'cf') + arrow([286, 56], [230, 82], 'cf'), labels: () => word(276, 34, 'O', 'start', 'cf') + word(294, 58, 'N', 'middle', 'cf') },
    { do: 'The oxidised layer is weak and is torn out, so a pit forms.', draw: () => body('M158 88Q176 108 196 112Q222 110 240 88Z', 'worn'), labels: () => word(200, 146, 'Weak oxide layer', 'middle', 'fr') + line([200, 132], [200, 104], 't lead') },
  ] },
  { id: 'mech-fatigue', title: 'Fatigue', w: 310, h: 184, slide: 'L7-06', steps: [
    { do: 'Draw the chip passing over the tool surface again and again.', draw: () => up(rough(82, 1, 3)) + low(rough(88, 2, 3)) + mv(), labels: mvL },
    { do: 'Draw cracks that start at the surface and grow down.', draw: () => [[78, 24], [126, 44], [174, 28], [222, 36]].map(([x, d]) => body([[x - 5, 88], [x + 5, 88], [x + 2, 88 + d * .5], [x + 3, 88 + d], [x - 1, 88 + d * .55]], 'worn')).join(''), labels: () => word(262, 158, 'Cracks', 'middle', 'fr') + line([250, 144], [226, 122], 't lead') },
  ] },
  { id: 'mech-adhesion', title: 'Adhesion', w: 310, h: 184, slide: 'L7-06', steps: [
    { do: 'Draw two rough surfaces pressed together.', draw: () => up([[12, 78], [50, 72], [90, 82], [128, 92], [160, 96], [192, 90], [230, 76], [268, 82], [298, 74]]) + low([[12, 100], [50, 104], [90, 100], [128, 94], [160, 96], [192, 92], [230, 102], [268, 98], [298, 104]]) + mv(), labels: mvL },
    { do: 'Where the peaks touch, they weld together.', draw: () => body('M124 93L160 97L196 91L186 103L160 107L136 104Z', 'worn'), labels: () => word(246, 134, 'Cold-welded|junction', 'middle', 'fr', 15) + line([204, 124], [178, 103], 't lead') },
    { do: 'The joint is strong, so a piece is pulled out of the tool below it.', draw: () => path('M118 95Q140 122 162 122Q186 120 202 93', 'dsh fr'), labels: () => word(112, 142, 'Fracture', 'middle', 'fr', 15) + line([122, 128], [138, 116], 't lead') },
  ] },
  { id: 'mech-chemical', title: 'Chemical reaction', w: 310, h: 184, slide: 'L7-07', steps: [
    { do: 'Draw the tool surface with cutting fluid on it.', draw: () => body([[12, 60], [298, 60], [298, 96], [12, 96]], 'white') + lines(6, i => [[24 + i * 46, 70 + (i % 2) * 12], [52 + i * 46, 70 + (i % 2) * 12]], 't cf') + low([[12, 96], [298, 96]]), labels: () => word(150, 48, 'Cutting fluid (free sulphur or chlorine)', 'middle', 'cf', 15) + word(26, 158, 'Tool', 'start'), small: () => word(155, 26, 'Cutting fluid|(free S or Cl)', 'middle', 'cf', 15) + word(26, 158, 'Tool', 'start') },
    { do: 'The fluid reacts with the surface and leaves a soft layer.', draw: () => body([[12, 96], [298, 96], [298, 112], [12, 112]], 'worn'), labels: () => word(290, 146, 'Soft reaction layer', 'end', 'fr') + line([220, 132], [220, 108], 't lead') },
    { do: 'The soft layer is quickly removed by abrasion.', draw: () => body('M120 96Q134 110 158 110Q178 108 190 96Z', 'white') },
  ] },
];
export default {
  wearmap: [wearmap], wearsec: [wearsecA, wearsecB],
  ...Object.fromEntries(wear.map(w => ['wear-' + w.id, [wearFig(w)]])), ...Object.fromEntries(mech.map(m => [m.id, [m]])),
} as Record<string, Fig[]>;
