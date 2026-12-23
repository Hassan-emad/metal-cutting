import { arc, arrow, body, circle, dim, hatch, line, mix, off, path, sym, word, type Fig, type P } from './kit';
import { curveD, scene } from './parts';

// ---- Steps of chip formation (slides L6-02 to L6-05). The tool moves left into the clamped work.
const fr = (ox: number, oy: number, n: number): { do: string; draw: () => string; labels: () => string } => {
  const q = (x: number, y: number): P => [ox + x, oy + y], tx = [134, 112, 104, 108][n], T = q(tx, 74);
  const tool = body([T, q(tx + 12, 6), off(q(tx + 12, 6), 34, 0), off(q(tx + 40, 6), 8, 58)], 'tool'), mv = arrow(off(T, 64, -34), off(T, 34, -34), 'cf');
  const flat = (p: P[]) => body([q(6, 40), ...p, q(188, 74), q(188, 112), q(6, 112)]);
  const face = (d: number): P => [T[0] + d * .176, T[1] - d];
  const draws = [
    () => body([q(6, 40), q(112, 40), q(112, 74), q(188, 74), q(188, 112), q(6, 112)]) + tool + mv,
    () => flat([off(T, -40, -34), off(T, -16, -42), face(40), T]) + tool + mv + [12, 21, 30].map(r => arc(T, r, 100, 250, 'fr')).join(''),
    () => flat([off(T, -52, -34), T]) + body([off(T, -52, -34), off(T, -46, -50), off(T, -20, -58), face(52), T], 'chip') + tool + mv + line(off(T, -52, -34), T, 'sp') + arrow(off(T, -20, -18), off(T, -40, -31), 'sh', .7),
    () => { const c: P[] = [off(T, -46, -34), off(face(66), -40, -6), off(face(72), -20, 2), face(72), T]; return flat([off(T, -46, -34), T]) + body(c, 'chip') + hatch(c, -36, 7) + tool + mv + arrow(off(face(18), -9, 0), off(face(62), -9, 0), 'sh', .8) + line(T, face(58), 'edge'); },
  ];
  const lb = [() => word(ox + 58, oy + 98, 'Workpiece', 'middle', '', 14) + word(ox + 164, oy - 2, 'Tool', 'middle', '', 14), () => word(ox + 6, oy + 26, 'Stress', 'start', 'fr', 14) + line([ox + 50, oy + 26], off(T, -22, -20), 't lead'), () => word(ox + 6, oy + 20, 'Shear plane', 'start', 'sh', 14) + line([ox + 44, oy + 24], off(T, -34, -22), 't lead'), () => word(ox + 2, oy + 8, 'Chip slides', 'start', 'sh', 14) + word(ox + 100, oy + 98, 'Friction on the face', 'middle', 'fr', 14) + line([ox + 112, oy + 84], off(face(12), 1, 0), 't lead')];
  const names = ['1. Relative motion', '2. Contact: compressed', '3. Separation: sheared', '4. Sliding and friction'];
  return { do: ['The work is clamped. The tool moves toward it.', 'Contact and penetration: the metal in front of the edge is compressed.', 'Separation: the metal slips along the shear plane.', 'The chip slides up the tool face, with friction.'][n], draw: draws[n], labels: () => lb[n]() + word(ox + 97, oy + 132, names[n], 'middle', '', 15) };
};
const formation: Fig = { id: 'formation', title: 'Steps of chip formation', w: 400, h: 326, slide: 'L6-03', steps: [fr(2, 22, 0), fr(204, 22, 1), fr(2, 184, 2), fr(204, 184, 3)] };

// ---- Shear and heat zones (slides L6-06 and L6-12)
const zones: Fig = (() => {
  const T: P = [200, 232], s = scene({ T, rake: 14, phi: 36, t: 66, chip: 100, tool: 162, x1: 388, yb: 306, clear: 8, back: 96 }), ell = (c: P, rx: number, ry: number, a: number, k: string) => `<ellipse class="b ${k}" cx="${c[0]}" cy="${c[1]}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${c[0]} ${c[1]})"/>`;
  const a = mix(s.B, T, .5), b = s.up(T, 46), c: P = [T[0] + 40, T[1] + 1];
  return { id: 'zones', title: 'Shear zones and heat zones', w: 400, h: 318, slide: 'L6-12', steps: [
    { do: 'Draw the workpiece, the chip and the tool.', draw: () => s.draw(false), labels: () => word(70, 284, 'Workpiece') + word(292, 130, 'Tool') + word(182, 104, 'Chip') },
    { do: 'Zone A, primary: a thin zone in front of the edge, along the shear plane. 60% of the heat.', draw: () => ell([a[0], a[1]], 60, 13, 36, 'z1'), labels: () => word(12, 90, 'A: primary|shear zone|60%', 'start', 'fr') + line([84, 112], off(a, -12, -8), 't lead') },
    { do: 'Zone B, secondary: along the rake face, between the chip and the tool. 30% of the heat.', draw: () => ell(off(b, -5, 0), 42, 10, -76, 'z2'), labels: () => word(392, 26, 'B: secondary shear zone', 'end', 'fr') + word(392, 45, '30%', 'end', 'fr') + line([240, 34], off(b, -2, -14), 't lead') },
    { do: 'Zone C, surface: between the flank and the new surface. 10% of the heat.', draw: () => ell(c, 40, 8, 0, 'z3'), labels: () => word(282, 282, 'C: surface, 10%', 'middle', 'fr') + line([262, 266], off(c, 6, 6), 't lead') },
  ] };
})();

// ---- Chip types (slides L6-07, L6-08, L6-10)
const base = (o = {}) => scene({ T: [160, 180], rake: 14, phi: 36, t: 30, tool: 112, x1: 298, yb: 236, clear: 9, back: 74, ...o });
const wt = (s: ReturnType<typeof scene>, top?: P[]) => body(top ?? s.work) + body(s.tool, 'tool');
const nm = () => word(60, 222, 'Workpiece') + word(222, 122, 'Tool'), jb = () => arrow([104, 216], [150, 216], 'cf');
const cont: Fig = (() => {
  const s = base(), up = s.up, B = s.B, T: P = [160, 180];
  const chip = `M${B.join(' ')}L${up(B, 34).join(' ')}C${B[0] + 20} 76 86 34 52 56C24 76 46 108 68 98C80 92 76 76 66 78L62 66C78 58 92 78 84 100C66 130 6 112 14 66C24 14 122 14 ${up(T, 92).join(' ')}L${T.join(' ')}Z`;
  return { id: 'chip-cont', title: '(a) Continuous chip', w: 310, h: 246, slide: 'L6-07', steps: [
    { do: 'Draw the workpiece and the tool.', draw: () => wt(s) + jb(), labels: nm },
    { do: 'Draw one long smooth ribbon that curls. The surface behind it is smooth.', draw: () => body(chip, 'chip'), labels: () => word(174, 34, 'Continuous chip', 'start', '', 15) },
  ] };
})();
const bue: Fig = (() => {
  const s = base(), T: P = [160, 180];
  return { id: 'chip-bue', title: '(b) Continuous chip with built-up edge', w: 310, h: 246, slide: 'L6-08', steps: [
    { do: 'Draw the workpiece, the chip and the tool.', draw: () => s.draw() + jb(), labels: () => nm() + word(66, 92, 'Chip') },
    { do: 'Weld a small lump of metal on the tool tip.', draw: () => body(curveD([off(T, -13, 2), off(T, -8, -14), s.up(T, 34), off(s.up(T, 20), 5, 2), off(T, 8, -3), off(T, 4, 5)], true), 'worn'), labels: () => word(40, 52, 'Built-up edge', 'start', 'fr') + line([100, 58], off(T, -4, -14), 't lead') },
    { do: 'Leave pieces of it on the surface, so the finish is bad.', draw: () => [186, 214, 240, 270].map((x, i) => body([[x, 180], [x + 4, 175 - (i % 2) * 2], [x + 11, 180]], 'worn')).join(''), labels: () => word(236, 206, 'Fragments', 'middle', 'fr', 15) },
  ] };
})();
const seg = (s: ReturnType<typeof scene>, T: P, n: number, h: number) => Array.from({ length: n }, (_, i) => { const o = s.up([0, 0], 4 + i * h), g = (p: P): P => off(p, o[0] - i * 2, o[1]); const A = mix(s.B, T, .08); return body([g(off(T, -2, 0)), g(s.up(off(T, -2, 0), h - 5)), g(off(s.up(A, h - 4), 2, 0)), g(off(A, -4, -4)), g(off(A, 3, 1))], 'chip'); }).join('');
const disc: Fig = (() => {
  const s = base({ rake: 6, phi: 30 }), T: P = [160, 180];
  return { id: 'chip-disc', title: '(c) Discontinuous chip', w: 310, h: 246, slide: 'L6-10', steps: [
    { do: 'Draw the workpiece and the tool. The rake angle is small.', draw: () => wt(s) + jb(), labels: nm },
    { do: 'Draw separate pieces, one above the other, on the tool face.', draw: () => seg(s, T, 5, 22), labels: () => word(4, 74, 'Separate|pieces', 'start') + line([66, 82], [112, 100], 't lead') },
  ] };
})();

// ---- Effect of cutting speed (slide L6-13): side view above, new surface below
export const speedList = [['2', 'Below 2 m/min'], ['7', '7 m/min'], ['20', '20 m/min'], ['40', '40 m/min']] as const;
const sp = (k: number): Fig => {
  const T: P = [150, 158], s = base({ T, rake: 12, phi: k ? 36 : 30, t: 32, chip: 74, tool: 116, yb: 202, back: 72 }), Y = 226;
  const surf = [
    () => Array.from({ length: 24 }, (_, i) => path(`M${158 + (i % 8) * 16 + (i >> 3) % 2 * 7} ${Y + 14 + (i >> 3) * 13}q6 -9 12 0`, 't')).join(''),
    () => [0, 1, 2, 3, 4].map(i => line([162, Y + 7 + i * 8], [292, Y + 7 + i * 8], 't')).join(''),
    () => Array.from({ length: 10 }, (_, i) => { const x = 166 + i * 12.5, y = Y + 10 + (i * 13) % 28; return body(curveD([[x, y], [x + 4, y - 4], [x + 10, y + 1], [x + 4, y + 4]], true), 'worn thin'); }).join(''),
    () => [0, 1, 2, 3, 4].map(i => line([162, Y + 7 + i * 8], [292, Y + 7 + i * 8], 't')).join('')];
  const chip = [() => seg(s, T, 3, 24), () => body(s.chip, 'chip') + line(s.B, T, 'sp'), () => body(s.chip, 'chip') + line(s.B, T, 'sp') + body(curveD([off(T, -12, 2), off(T, -8, -13), s.up(T, 30), off(T, 8, -3), off(T, 4, 5)], true), 'worn') + [184, 226, 262].map(x => body([[x, T[1]], [x + 4, T[1] - 5], [x + 10, T[1]]], 'worn')).join(''),
    () => { const w = 9, a: P[] = [T, s.up(T, 88), off(s.up(T, 86), -w, 0), off(T, -w - 2, -6)]; return body(s.chip, 'chip') + line(s.B, T, 'sp') + body(a, 'z2'); }];
  const names = ['Discontinuous chip', 'Chip slides', 'Built-up edge', 'Secondary|shear zone'], sf = ['Scalloped surface', 'Low roughness', 'Fragments of BUE', 'Low roughness'];
  return { id: 'speed-' + speedList[k][0], title: `(${'abcd'[k]}) ${speedList[k][1]}`, w: 310, h: 302, slide: 'L6-13', steps: [
    { do: 'Draw the workpiece and the tool moving into it.', draw: () => wt(s) + arrow([282, 108], [240, 108], 'cf'), labels: () => sym(288, 98, 'v', 'cf') + word(192, 100, 'Tool') },
    { do: ['Draw broken pieces of chip.', 'Draw a continuous chip that slides on the face.', 'Draw a continuous chip with a lump welded on the tip.', 'Draw a continuous chip with a thin sheared layer along the face.'][k], draw: chip[k], labels: () => word(6, 34, names[k], 'start', k > 1 ? 'fr' : '') + (k > 1 ? line([k === 2 ? 70 : 74, k === 2 ? 42 : 58], k === 2 ? off(T, -6, -14) : off(s.up(T, 50), -6, 0), 't lead') : '') },
    { do: 'Draw the new surface seen from above.', draw: () => body([[12, Y], [298, Y], [298, Y + 46], [12, Y + 46]], 'white') + line([150, Y], [150, Y + 46], 'd') + surf[k](), labels: () => word(226, Y + 66, sf[k], 'middle', k === 2 ? 'fr' : '', 15) + word(80, Y + 28, 'Uncut', 'middle', '', 15) },
  ] };
};

// ---- Stress-strain curves (slide L6-11)
const stress: Fig = (() => {
  const O: P = [56, 262], e: P[] = [[112, 118], [122, 140], [134, 164]], c: [P, P][] = [[[268, 58], [352, 96]], [[196, 118], [258, 138]], [[172, 158], [198, 178]]], pt = (p: P) => circle(p, 3.8, 'wf');
  const cu = (i: number) => line(O, e[i], 'thick') + path(curveD([e[i], [mix(e[i], c[i][0], .45)[0], mix(e[i], c[i][0], .72)[1]], c[i][0], c[i][1]]), 'thick') + pt(e[i]) + pt(c[i][0]) + pt(c[i][1]);
  return { id: 'stress', title: 'Chip types on the stress-strain curve', w: 400, h: 304, slide: 'L6-11', steps: [
    { do: 'Draw the axes: shear stress vertical, shear strain horizontal.', draw: () => arrow(O, [56, 16]) + arrow(O, [388, 262]), labels: () => sym(32, 34, 'τ_s') + word(222, 290, 'Shear strain γ<tspan style="font-size:.7em" dy="3">s</tspan>') },
    { do: 'Curve 1, continuous: the highest curve, with a long plastic part.', draw: () => cu(0), labels: () => word(266, 40, '1 Continuous') },
    { do: 'Curve 2, segmented: lower, with less plastic flow before cracking.', draw: () => cu(1), labels: () => word(268, 148, '2 Segmented', 'start'), small: () => word(392, 178, '2 Segmented', 'end') },
    { do: 'Curve 3, elemental: it breaks early at a lower stress.', draw: () => cu(2), labels: () => word(208, 192, '3 Elemental', 'start') },
    { do: 'Curve 4, discontinuous: only the straight elastic line, then fracture.', draw: () => line(O, [122, 198], 'fr thick') + path('M116 192l12 12M128 192l-12 12', 'fr'), labels: () => word(134, 222, '4 Discontinuous (elastic only)', 'start', 'fr'), small: () => word(392, 226, '4 Discontinuous', 'end', 'fr') },
  ] };
})();
const shape = (i: number): Fig => {
  const y = 92, B = 118, up: P[][] = [
    [[14, 48], [40, 44], [66, 50], [96, 43], [126, 50], [156, 45], [186, 49]], [[14, 58], [40, 40], [62, 62], [88, 38], [112, 62], [138, 38], [162, 62], [186, 44]], [[14, 70], [34, 34], [40, 74], [66, 34], [72, 74], [98, 34], [104, 74], [130, 34], [136, 74], [162, 34], [168, 74], [186, 48]], []];
  const name = ['1. Continuous', '2. Segmented', '3. Elemental', '4. Discontinuous'][i];
  const p: P[] = [...up[i], [186, B], [14, B]];
  return { id: 'shape-' + (i + 1), title: name, w: 200, h: 132, slide: 'L6-11', steps: [{ do: ['A smooth chip with small waves.', 'A saw-tooth back, with the lower part still joined.', 'Deep cracks between the elements.', 'Separate pieces.'][i],
    draw: () => i === 3 ? [0, 1, 2, 3].map(k => body([[16 + k * 44, 58 + (k % 2) * 8], [46 + k * 44, 48 + (k % 2) * 8], [54 + k * 44, 96], [22 + k * 44, 106]], 'chip')).join('') : body(p, 'chip') + hatch(p, i === 0 ? 70 : 55, i === 0 ? 7 : 9) + (i === 2 ? [40, 72, 104, 136, 168].map(x => line([x, 74], [x - 9, 96], 'fr')).join('') : '') + line([14, y + 14], [186, y + 14], 't') }] };
};

// ---- Chip breakers (slides L6-14 and L6-15)
const holder: P[] = [[60, 120], [288, 120], [288, 214], [76, 214]];
const curl = (x: number, y: number, r: number) => path(`M54 119C70 112 ${x - r} 116 ${x} ${y}C${x + r * .7} ${y - r * 1.2} ${x - r * .4} ${y - r * 2.2} ${x - r * 1.3} ${y - r * 1.6}C${x - r * 1.9} ${y - r * 1.1} ${x - r * 1.3} ${y - r * .5} ${x - r * .8} ${y - r * .8}`, 'chipline');
const brk = (id: string, title: string, top: P[] | string, st: { do: string; draw: () => string; labels: () => string }[], cx: [number, number, number], say: string, dy = 0): Fig => ({ id, title, w: 310, h: 230, slide: 'L6-15', steps: [
  { do: 'Draw the end of the tool in section.', draw: () => body(top, 'tool') + hatch(top, 45, 11), labels: () => word(232, 180, 'Tool') + word(30, 168, 'Edge', 'middle', '', 15) + line([36, 152], [58, 124], 't lead') }, ...st,
  { do: say, draw: () => `<g transform="translate(0 ${dy})">${curl(...cx)}</g>`, labels: () => word(cx[0] - 66, cx[1] - 58, 'Chip', 'middle', 'cf') }] });
const breakers = [
  brk('br-clamp', '(a) Clamp type (obstruction)', holder, [{ do: 'Clamp a block on the face, a short distance behind the edge.', draw: () => body([[126, 120], [150, 88], [212, 88], [212, 120]], 'white') + body([[176, 60], [196, 60], [196, 88], [176, 88]], 'white') + body([[168, 48], [204, 48], [204, 60], [168, 60]], 'white'), labels: () => word(306, 82, 'Clamped|breaker', 'end') }], [118, 92, 26], 'The chip hits the block, curls and breaks.'),
  brk('br-step', '(b) Step type', [[60, 132], [112, 132], [116, 112], [288, 112], [288, 214], [76, 214]], [{ do: 'Grind a small flat step along the edge.', draw: () => line([60, 132], [112, 132], 'fr thick') + line([112, 132], [116, 112], 'fr thick') + dim([60, 146], [112, 146], 'fr'), labels: () => word(210, 100, 'Step', 'middle', 'fr') + line([190, 98], [119, 112], 't lead') }], [106, 104, 26], 'The chip hits the step, curls and breaks.', 9),
  brk('br-groove', '(c) Groove type', 'M60 120L76 120Q104 152 134 120L288 120L288 214L76 214Z', [{ do: 'Form a groove just behind the edge.', draw: () => path('M76 120Q104 152 134 120', 'fr thick'), labels: () => word(212, 104, 'Groove', 'middle', 'fr') + line([182, 102], [130, 124], 't lead') }], [132, 104, 28], 'The groove bends the chip into a tight curl, so it breaks.'),
];
export default {
  formation: [formation], zones: [zones], chips3: [cont, bue, disc], speeds6: [0, 1, 2, 3].map(sp), stress: [stress, ...[0, 1, 2, 3].map(shape)], breakers,
} as Record<string, Fig[]>;
