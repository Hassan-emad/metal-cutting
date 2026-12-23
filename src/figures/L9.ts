import { arrow, body, line, spin, word, type Fig, type P } from './kit';
import { curveD, cutter, jet, nozzle, scene } from './parts';

const dots = (p: P[]) => { // light stipple for the "additives" areas, as on the slide
  const xs = p.map(a => a[0]), ys = p.map(a => a[1]); let s = '';
  for (let y = Math.min(...ys) + 6, k = 0; y < Math.max(...ys) - 2; y += 9, k++) for (let x = Math.min(...xs) + 6 + (k % 2) * 6; x < Math.max(...xs) - 3; x += 12) s += `<circle class="h cf" cx="${x}" cy="${y}" r="1.1"/>`;
  return s;
};
const box = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const fluids: Fig = { id: 'fluids', title: 'Cooling and lubrication of cutting fluids', w: 400, h: 330, slide: 'L9-09', steps: [
  { do: 'Draw the axes: cooling vertical, lubrication horizontal.', draw: () => arrow([44, 290], [44, 14]) + arrow([44, 290], [392, 290]), labels: () => `<g transform="rotate(-90 26 158)">${word(26, 158, 'Cooling intensity')}</g>` + word(218, 316, 'Lubrication intensity'), small: () => word(58, 26, 'Cooling', 'start') + word(218, 314, 'Lubrication') },
  { do: 'Water: a point at the top left, best cooling and no lubrication.', draw: () => `<circle class="h cf" cx="54" cy="34" r="6"/>`, labels: () => word(66, 40, 'Water', 'start', 'cf') },
  { do: 'Water + additives: the same cooling, moved to the right.', draw: () => body(box(170, 22, 190, 15), 'white') + dots(box(170, 22, 190, 15)), labels: () => word(265, 56, 'Water + additives'), small: () => word(265, 64, 'Water + additives') },
  { do: 'Emulsifiable fluid: a small box a little lower than water.', draw: () => body(box(56, 66, 54, 32), 'white') + dots(box(56, 66, 54, 32)), labels: () => word(118, 87, 'Emulsifiable CF', 'start') },
  { do: 'Emulsions: in the middle, sloping down. The additives add a dashed box on the right.', draw: () => body([[104, 118], [214, 136], [214, 182], [104, 162]], 'white') + body([[104, 118], [306, 118], [306, 182], [214, 182], [214, 136]], 'ghost') + dots(box(216, 118, 90, 8)), labels: () => word(158, 147, 'Emulsions|(EM)', 'middle', '', 14) + word(261, 150, 'EM +|additives', 'middle', '', 15), small: () => word(150, 156, 'EM') + word(262, 162, 'EM + add.', 'middle', '', 14) },
  { do: 'Mineral oils: at the bottom right. With additives they reach the most lubrication.', draw: () => body([[196, 206], [288, 222], [288, 270], [196, 250]], 'white') + body([[196, 206], [382, 206], [382, 270], [288, 270], [288, 222]], 'ghost') + dots(box(290, 206, 90, 8)), labels: () => word(242, 234, 'Mineral|oils (MO)', 'middle', '', 14) + word(335, 238, 'MO +|additives', 'middle', '', 15), small: () => word(242, 244, 'MO') + word(338, 252, 'MO + add.', 'middle', '', 14) },
] };

const S = () => scene({ T: [150, 196], rake: 12, t: 40, chip: 74, tool: 108, x1: 292, yb: 250, clear: 12, back: 96 });
const names = () => word(214, 140, 'Tool') + word(60, 226, 'Workpiece');
const base = { do: 'Draw the workpiece, the chip and the tool.', draw: () => S().draw() + arrow([26, 176], [74, 176], 'cf'), labels: names };
const applyA: Fig = { id: 'apply-a', title: '(a) On the chip', w: 304, h: 262, slide: 'L9-10', steps: [base,
  { do: 'Put the nozzle above the chip, pointing down at it.', draw: () => nozzle([152, 60], -100), labels: () => word(182, 34, 'Nozzle', 'start') },
  { do: 'The fluid hits the chip and the rake side. This is the usual way.', draw: () => jet([152, 60], -98, 42, 14) }] };
const SB = () => scene({ T: [128, 196], rake: 12, t: 40, chip: 74, tool: 108, x1: 292, yb: 250, clear: 16, back: 62 });
const applyB: Fig = { id: 'apply-b', title: '(b) On the flank face: better cooling', w: 304, h: 262, slide: 'L9-10', steps: [{ ...base, draw: () => SB().draw() + arrow([20, 176], [64, 176], 'cf'), labels: () => word(176, 134, 'Tool') + word(60, 228, 'Workpiece') },
  { do: 'Put the nozzle behind the tool, pointing into the gap under the flank face.', draw: () => nozzle([242, 180], 186, 46), labels: () => word(296, 156, 'Nozzle', 'end', '', 15) },
  { do: 'The fluid enters the clearance and reaches the edge. Use 300 kPa or more.', draw: () => line([236, 181], [166, 191], 't cf') + line([236, 185], [166, 194], 't cf') + arrow([236, 183], [148, 193], 'cf', .8), labels: () => word(226, 220, '300 kPa or more', 'middle', 'cf', 15) }] };
const applyC: Fig = { id: 'apply-c', title: '(c) Extra jet to clear the chips', w: 304, h: 262, slide: 'L9-10', steps: [
  { do: 'Draw the milling cutter above the workpiece. Add its rotation.', draw: () => body([[12, 188], [128, 188], [152, 200], [292, 200], [292, 246], [12, 246]]) + cutter([152, 122], 78, 8, 1) + spin([152, 122], 46, 46, 40, 150), labels: () => word(60, 230, 'Workpiece') + word(152, 26, 'Milling cutter') },
  { do: 'First nozzle: cools the cutting zone.', draw: () => nozzle([66, 164], -28, 44) + jet([66, 164], -24, 44, 7), labels: () => word(34, 122, 'Coolant', 'middle', '', 15) },
  { do: 'Second nozzle: blows the chips away.', draw: () => nozzle([246, 172], 208, 44) + jet([246, 172], 204, 46, 7) + [[196, 196], [184, 192], [206, 190]].map(([x, y]) => `<path class="l fr" d="${curveD([[x, y], [x + 4, y - 5], [x + 9, y - 1]])}"/>`).join(''), labels: () => word(270, 128, 'Extra jet', 'middle', '', 15) }] };
export default { fluids: [fluids], apply: [applyA, applyB, applyC] } as Record<string, Fig[]>;
