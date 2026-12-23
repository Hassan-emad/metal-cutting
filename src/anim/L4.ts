import { arc, arrow, at, dim, line, sym, word, type P } from '../figures/kit';
import { shearAngle } from '../lib/calc';
import { flow, type Anim } from './motion';

const shear: Anim = {
  id: 'shear', title: 'Chip forming on the shear plane', w: 400, h: 296, time: 12, slide: 'L4-13',
  controls: [{ k: 'al', label: 'Rake angle α', min: 0, max: 30, step: 1, start: 12, unit: '°' }, { k: 'r', label: 'Chip ratio r', min: .35, max: .9, step: .01, start: .5, digits: 2 }],
  note: v => [`φ = ${shearAngle(v.r, v.al).toFixed(1)}°`, `t_c = t / r = ${(1 / v.r).toFixed(2)} t`, `v_f = r v_c = ${v.r.toFixed(2)} v_c`],
  say: [
    { at: 0, key: .1, en: 'The marks on the work are straight and at equal distances. They move with v_c.', ar: 'العلامات على الشغلانة مستقيمة والمسافات بينها متساوية، وبتتحرك بسرعة v_c.' },
    { at: .3, key: .45, en: 'Each mark bends when it crosses the shear plane. The metal slips there.', ar: 'كل علامة بتتكسر وهي بتعدي الـ shear plane، لأن المعدن بينزلق هناك.' },
    { at: .64, key: .8, en: 'In the chip the marks are closer together. The chip is thicker and slower than the layer it came from.', ar: 'في الـ chip العلامات أقرب من بعض. يعني الـ chip أتخن وأبطأ من الطبقة اللي اتقطعت.' },
  ],
  draw: (k, v) => {
    const T: P = [246, 214], t = 34, f = flow({ T, al: v.al, r: v.r, t, L: 142, dist: k * 480, gap: 20 }), m = f.up(66, f.tc / 2), a = 74 * v.r / 2, e = f.up(118, 0), g = f.up(118, f.tc), q = f.up(66, f.tc + 18), w = at(T, 180 - f.phi / 2, 62);
    return f.all() + line([14, T[1]], T, 'd') + dim([34, T[1] - t], [34, T[1]]) + sym(50, T[1] - t / 2 + 7, 't') + dim(e, g) + sym(g[0] - 16, g[1] + 2, 't_c')
      + arrow([84, 244], [158, 244], 'cf') + sym(120, 264, 'v_c', 'cf') + arrow([m[0] - f.u[0] * a, m[1] - f.u[1] * a], [m[0] + f.u[0] * a, m[1] + f.u[1] * a], 'cf') + sym(q[0], q[1] + 6, 'v_f', 'cf')
      + arc(T, 44, 180 - f.phi, 180, 'sh') + sym(w[0] - 4, w[1] + 7, 'φ', 'sh') + word(336, 150, 'Tool');
  },
};
export default { shear: [shear] } as Record<string, Anim[]>;
