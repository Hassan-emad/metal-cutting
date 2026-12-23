import { arrow, body, circle, dim, dot, hatch, line, path, rect, word, type Fig, type P } from './kit';

// ---- Machine tool elements and axes (slides L2-02, L2-03). Oblique view: x to the right, depth up and to the right.
const dv = (d: number): P => [d * .56, -d * .42];
const box = (x: number, y: number, w: number, h: number, d: number, c = 'work') => { const [a, b] = dv(d); return body([[x, y], [x, y - h], [x + a, y - h + b], [x + w + a, y - h + b], [x + w + a, y + b], [x + w, y]], c) + line([x, y - h], [x + w, y - h]) + line([x + w, y - h], [x + w, y]) + line([x + w, y - h], [x + w + a, y - h + b]); };
const rod = (x: number, y: number, r: number, len: number, c: string) => { const e = r * .42; return body(`M${x} ${y - r}L${x + len} ${y - r}A${e} ${r} 0 0 1 ${x + len} ${y + r}L${x} ${y + r}A${e} ${r} 0 0 1 ${x} ${y - r}Z`, c) + `<ellipse class="b ${c}" cx="${x + len}" cy="${y}" rx="${e}" ry="${r}"/>`; };
export type Part = 'base' | 'column' | 'headstock' | 'spindle' | 'saddle' | 'table' | 'work' | 'axes';
export const machineFig = (on?: Part): Fig => {
  const c = (p: Part, d = 'work') => on === p ? 'sel' : d, X = 386, l = (y: number, t: string, to: P, p?: Part) => word(X, y, t, 'start', on && on === p ? 'cf' : '', 18) + line([X - 5, y - 5], to, 't lead');
  return { id: 'machine', title: 'Machine tool elements and axes', w: 492, h: 372, slide: 'L2-02', steps: [
    { do: 'Draw the base (bed), with guideways on top.', draw: () => box(12, 358, 310, 46, 92, c('base')) + [22, 58].map(d => line([150 + dv(d)[0], 312 + dv(d)[1]], [322 + dv(d)[0], 312 + dv(d)[1]], 't')).join(''), labels: () => l(352, 'Base (bed)', [340, 332], 'base') },
    { do: 'Draw the vertical column on the left, with guideways.', draw: () => box(26, 306, 74, 264, 78, c('column')) + line([114, 290], [114, 34], 't') + line([128, 280], [128, 24], 't'), labels: () => l(34, 'Column', [134, 40], 'column') },
    { do: 'Hang the headstock on the column.', draw: () => box(104, 226, 66, 68, 52, c('headstock', 'white')), labels: () => l(76, 'Headstock', [184, 142], 'headstock') },
    { do: 'Draw the spindle coming out of it, with the tool at its end.', draw: () => rod(186, 180, 15, 30, c('spindle')) + rod(219, 180, 7, 26, on === 'spindle' ? 'sel' : 'tool'), labels: () => l(110, 'Spindle', [206, 162], 'spindle') + l(142, 'Tool', [240, 170], 'spindle') },
    { do: 'Draw the cross slide and the saddle (carriage) on the base.', draw: () => box(166, 304, 134, 20, 78, c('saddle', 'white')) + box(184, 284, 104, 22, 72, c('saddle', 'white')), labels: () => l(288, 'Saddle', [322, 254], 'saddle') + l(318, 'Cross slide', [334, 278], 'saddle') },
    { do: 'Draw the table on top.', draw: () => box(166, 262, 142, 14, 92, c('table')), labels: () => l(242, 'Table', [352, 222], 'table') },
    { do: 'Put the workpiece on the table, in front of the tool.', draw: () => box(262, 236, 40, 58, 30, c('work', 'chip')), labels: () => l(184, 'Workpiece', [312, 192], 'work') },
    { do: 'Mark the axes: Z parallel to the spindle, X horizontal along the table, Y vertical.', draw: () => dim([137, 172], [137, 214], 'cf') + dim([196, 242], [228, 218], 'cf') + dim([178, 294], [226, 294], 'cf'), labels: () => word(122, 200, 'Y', 'middle', 'cf', 17) + word(238, 238, 'X', 'middle', 'cf', 17) + word(240, 300, 'Z', 'middle', 'cf', 17) },
  ] };
};

/** The same machine with the numbers printed on the past papers: 1 column, 2 headstock, 3 spindle, 4 tool, 5 workpiece, 6 table, 7 table guideway, 8 base. */
export const machineNumbers: Fig = (() => {
  const f = machineFig(), n = (x: number, y: number, t: number, to: P) => line([x, y], to, 't lead') + dot(to, 2.6) + `<circle class="l wf" cx="${x}" cy="${y}" r="13"/>` + word(x, y + 6, String(t), 'middle', '', 17);
  return { ...f, id: 'machine-numbers', title: 'Machine tool with numbered elements', w: 440, steps: [...f.steps.slice(0, -1).map(s => ({ ...s, labels: () => '' })), { do: 'Number the elements.', draw: () => '', labels: () =>
    n(196, 30, 1, [120, 70]) + n(262, 92, 2, [170, 152]) + n(296, 122, 3, [206, 176]) + n(330, 152, 4, [238, 180]) + n(392, 176, 5, [306, 206]) + n(410, 214, 6, [336, 236]) + n(414, 262, 7, [326, 272]) + n(410, 318, 8, [336, 332]) }] };
})();

// ---- Counterweight (slide L2-09)
const counter: Fig = { id: 'counter', title: 'Counterweight system', w: 330, h: 312, slide: 'L2-09', steps: [
  { do: 'Draw the column on its base. It is hollow.', draw: () => rect(20, 278, 290, 24) + rect(172, 66, 116, 212) + rect(188, 82, 84, 196, 'white'), labels: () => word(230, 266, 'Column') },
  { do: 'Draw the headstock beside the column, with the spindle below it.', draw: () => rect(42, 132, 122, 74, 'tool') + rect(164, 142, 8, 14, 'dark') + rect(164, 182, 8, 14, 'dark') + rect(88, 206, 30, 20, 'white') + rect(98, 226, 10, 22, 'tool'), labels: () => word(103, 176, 'Headstock') },
  { do: 'Draw two wheels at the top and the chain over them.', draw: () => path('M88 132V44A15 15 0 0 1 103 29H215A15 15 0 0 1 230 44V136', 'thick') + circle([103, 44], 13, 'wf') + circle([215, 44], 13, 'wf') + dot([103, 44]) + dot([215, 44]), labels: () => word(80, 88, 'Chain', 'end') + word(320, 40, 'Pulley', 'end') + line([264, 38], [230, 42], 't lead') },
  { do: 'Hang the counterweight on the other end, inside the column.', draw: () => rect(202, 136, 56, 84, 'dark'), labels: () => word(230, 122, 'Counterweight', 'middle', '', 15) },
  { do: 'The two weights balance: one goes up when the other goes down.', draw: () => arrow([28, 200], [28, 140], 'cf') + arrow([230, 156], [230, 206], 'cf'), labels: () => word(8, 226, 'Up', 'start', 'cf') + word(300, 190, 'Down', 'middle', 'cf', 15) } ] };

// ---- Closed and open frame (slide L2-13)
const wall = () => rect(14, 24, 20, 200, 'white') + hatch([[14, 24], [34, 24], [34, 224], [14, 224]], 45, 8);
const force = (x: number, a: number, b: number) => ({ do: 'The cutting force F pushes the two sides apart.', draw: () => arrow([x, (a + b) / 2 - 14], [x, a + 3], 'cf') + arrow([x, (a + b) / 2 + 14], [x, b - 3], 'cf'), labels: () => word(x, (a + b) / 2 + 6, 'F', 'middle', 'cf', 18) });
const closed: Fig = { id: 'frame-closed', title: '(a) Closed frame', w: 310, h: 250, slide: 'L2-13', steps: [
  { do: 'Draw a closed frame on a fixed wall.', draw: () => wall() + body('M34 40H262V208H34ZM100 84V164H196V84Z').replace('class="b', 'fill-rule="evenodd" class="b'), labels: () => word(148, 68, 'Closed frame') },
  force(148, 84, 164),
  { do: 'The load is shared by both sides. The deformation is small: high stiffness.', draw: () => path('M100 84Q148 74 196 84M100 164Q148 174 196 164', 'dsh fr'), labels: () => word(148, 196, 'Small deformation', 'middle', 'fr') } ] };
const open: Fig = { id: 'frame-open', title: '(b) Open C-frame', w: 310, h: 250, slide: 'L2-13', steps: [
  { do: 'Draw a C-shaped frame on a fixed wall.', draw: () => wall() + body([[34, 56], [244, 56], [244, 88], [100, 88], [100, 160], [244, 160], [244, 192], [34, 192]]), labels: () => word(108, 78, 'C-frame', 'start') },
  force(204, 88, 160),
  { do: 'The arms open. The deformation is larger: lower stiffness.', draw: () => path('M100 56L248 34L252 66L100 88M100 160L252 182L248 214L100 192', 'dsh fr'), labels: () => word(148, 236, 'Large deformation', 'middle', 'fr') } ] };

// ---- Collets (slide L2-21)
const both = (p: P[], c: string, h = 0) => { const q = p.map(([x, y]): P => [x, 240 - y]); return body(p, c) + body(q, c) + (h ? hatch(p, 45, h) + hatch(q, -45, h) : ''); };
const stock = () => rect(8, 104, 294, 32) + line([2, 120], [308, 120], 'd');
const push: Fig = { id: 'col-push', title: '(a) Push-out collet', w: 310, h: 250, slide: 'L2-21', steps: [
  { do: 'Draw the bar stock along the axis.', draw: stock, labels: () => word(34, 128, 'Stock', 'start', '', 15) },
  { do: 'Draw the hood in section. Its hole gets smaller toward the front (right).', draw: () => both([[92, 36], [274, 36], [274, 99], [252, 99], [216, 70], [92, 70]], 'work', 10), labels: () => word(174, 26, 'Hood') },
  { do: 'Draw the split collet inside the hood. Its end is tapered to match.', draw: () => both([[72, 104], [72, 84], [176, 84], [198, 72], [212, 72], [248, 101], [248, 104]], 'tool') + line([132, 94], [230, 94], 't') + line([132, 146], [230, 146], 't'), labels: () => word(14, 62, 'Collet', 'start') + line([58, 66], [86, 84], 't lead') },
  { do: 'Push the collet forward into the hood. The taper closes its jaws on the stock.', draw: () => arrow([10, 92], [66, 92], 'fr') + arrow([10, 148], [66, 148], 'fr') + line([214, 71], [250, 100], 'fr thick') + line([214, 169], [250, 140], 'fr thick'), labels: () => word(8, 180, 'Pushed', 'start', 'fr') } ] };
const draw_: Fig = { id: 'col-draw', title: '(b) Draw-back collet', w: 310, h: 250, slide: 'L2-21', steps: [
  { do: 'Draw the bar stock along the axis.', draw: stock, labels: () => word(34, 128, 'Stock', 'start', '', 15) },
  { do: 'Draw the hood in section. Its hole gets larger toward the front (right).', draw: () => both([[92, 36], [234, 36], [234, 54], [186, 82], [92, 82]], 'work', 10), labels: () => word(164, 26, 'Hood') },
  { do: 'Draw the split collet. Its head is larger at the front.', draw: () => both([[72, 104], [72, 84], [187, 84], [240, 53], [262, 53], [262, 104]], 'tool') + line([132, 94], [250, 94], 't') + line([132, 146], [250, 146], 't'), labels: () => word(302, 42, 'Collet', 'end') },
  { do: 'Pull the collet back into the hood. The taper closes its jaws on the stock.', draw: () => arrow([66, 92], [10, 92], 'fr') + arrow([66, 148], [10, 148], 'fr') + line([188, 83], [234, 56], 'fr thick') + line([188, 157], [234, 184], 'fr thick'), labels: () => word(8, 180, 'Drawn|back', 'start', 'fr') } ] };

// ---- Work holders (slides L2-19 to L2-21)
const cen = (x: number, s: 1 | -1) => body([[x, 120], [x - 16 * s, 108], [x - 40 * s, 108], [x - 40 * s, 132], [x - 16 * s, 132]], 'dark');
const mandrel: Fig = { id: 'hold-mandrel', title: '(a) Mandrel, for work with a finished hole', w: 310, h: 250, slide: 'L2-19', steps: [
  { do: 'Draw the mandrel. It has a very slight taper.', draw: () => body([[52, 104], [258, 100], [258, 140], [52, 136]], 'tool'), labels: () => word(60, 92, 'Mandrel') },
  { do: 'Draw the work pressed on it, in section.', draw: () => both([[108, 52], [204, 52], [204, 101], [108, 103]], 'work', 10), labels: () => word(156, 40, 'Workpiece') },
  { do: 'Hold both ends of the mandrel between centers.', draw: () => cen(60, 1) + cen(250, -1) + line([4, 120], [306, 120], 'd'), labels: () => word(34, 164, 'Center') + word(276, 164, 'Center') } ] };
const plate: Fig = { id: 'hold-plate', title: '(b) Faceplate, for flat or irregular work', w: 310, h: 250, slide: 'L2-20', steps: [
  { do: 'Draw the spindle and the faceplate fixed on it.', draw: () => rect(12, 98, 66, 44, 'white') + rect(78, 24, 30, 192, 'tool') + line([4, 120], [306, 120], 'd'), labels: () => word(44, 88, 'Spindle') + word(94, 238, 'Faceplate') },
  { do: 'Put the irregular part flat on the plate.', draw: () => body([[108, 70], [150, 70], [150, 88], [190, 88], [190, 152], [150, 152], [150, 170], [108, 170]]), labels: () => word(194, 130, 'Workpiece', 'start') },
  { do: 'Hold it with clamps and bolts.', draw: () => [1, -1].map(s => { const r = (x: number, y: number, w: number, h: number, c: string) => rect(x, s > 0 ? y : 240 - y - h, w, h, c); return r(108, 30, 42, 14, 'white') + r(108, 52, 68, 10, 'dark') + r(150, 28, 11, 56, 'white'); }).join(''), labels: () => word(192, 62, 'Clamp and bolt', 'start', '', 15) } ] };
const collet: Fig = { id: 'hold-collet', title: '(c) Collet, for bar stock', w: 310, h: 250, slide: 'L2-21', steps: [
  { do: 'Draw the bar stock through the spindle.', draw: () => rect(8, 104, 294, 32), labels: () => word(276, 126, 'Stock', 'middle', '', 15) },
  { do: 'Draw the split tapered collet around it.', draw: () => both([[56, 104], [56, 86], [158, 86], [180, 74], [192, 74], [226, 101], [226, 104]], 'tool'), labels: () => word(12, 66, 'Collet', 'start') + line([50, 70], [70, 86], 't lead') },
  { do: 'Draw the tapered hood outside. The jaws grip the bar.', draw: () => both([[76, 38], [248, 38], [248, 100], [230, 100], [196, 72], [76, 72]], 'work', 10) + line([2, 120], [308, 120], 'd'), labels: () => word(162, 28, 'Hood') } ] };

export default { machine: [machineFig()], counter: [counter], frames: [closed, open], collets: [push, draw_], holders: [mandrel, plate, collet] } as Record<string, Fig[]>;
