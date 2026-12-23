// New practice problems in the wording of Sheet 2 and Sheet 4. Every number comes from calc.ts.
import { hpToKw, solveOrthogonal, taylorFromPoints, taylorLife, taylorSpeed } from './calc';
export type Kind = 'forces' | 'power' | 'taylor';
export interface Trap { v: number; en: string; ar: string }
export interface Line { find: string; tex: string; sym: string; v: number; unit: string; dp: number; traps?: Trap[] }
export interface Problem { text: string; steps: Line[] }
export type Rand = () => number;
const pick = <T,>(r: Rand, a: readonly T[]) => a[Math.floor(r() * a.length)], step = (r: Rand, a: number, b: number, s: number) => +(a + Math.round(r() * (b - a) / s) * s).toFixed(4), n = (v: number, d: number) => v.toFixed(d);

function forces(r: Rand): Problem {
  const al = pick(r, [5, 8, 10, 12, 15, 20, 25, 30]), L = step(r, 3, 8, .5), Lc = step(r, L * .45, L * .88, .1), vc = step(r, 30, 160, 5), t = pick(r, [.008, .01, .012, .015, .02, .025]), Fc = step(r, 250, 950, 25);
  const lean = step(r, 12, 28, 1), Ft = Math.round(Fc * Math.tan(lean * Math.PI / 180) / 5) * 5, power = r() < .5, E = pick(r, [.65, .7, .75, .8, .85]), s = solveOrthogonal({ al, Fc, Ft, L, Lc, vc, t, E });
  const N2 = Fc * Math.cos(al * Math.PI / 180) + Ft * Math.sin(al * Math.PI / 180), sign = (v: number): Trap => ({ v, en: 'This is the answer with a plus in $N$. The formula has a minus: $N = F_c cos α − F_t sin α$.', ar: 'دي النتيجة لو حطيت + في $N$. القانون فيه ناقص: $N = F_c cos α − F_t sin α$.' }), up: Trap = { v: L / Lc, en: 'This is $L / L_c$. The chip ratio is $r = L_c / L$, so it is less than 1.', ar: 'دي $L / L_c$. الصح $r = L_c / L$، فلازم تطلع أقل من 1.' };
  const steps: Line[] = [
    { find: 'Friction force', sym: 'F', tex: `F = F_t cos α + F_c sin α = ${Ft} cos ${al}° + ${Fc} sin ${al}° = ${n(s.F, 1)} lb`, v: s.F, unit: 'lb', dp: 1 },
    { find: 'Normal force. It has a minus.', sym: 'N', tex: `N = F_c cos α − F_t sin α = ${Fc} cos ${al}° − ${Ft} sin ${al}° = ${n(s.N, 1)} lb`, v: s.N, unit: 'lb', dp: 1, traps: [sign(N2)] },
    { find: 'Coefficient of friction', sym: 'μ', tex: `μ = F / N = ${n(s.F, 1)} / ${n(s.N, 1)} = ${n(s.mu, 3)}`, v: s.mu, unit: '', dp: 3, traps: [sign(s.F / N2), { v: 1 / s.mu, en: 'This is $N / F$. The coefficient of friction is $μ = F / N$.', ar: 'دي $N / F$. الصح $μ = F / N$.' }] },
    { find: 'Chip ratio', sym: 'r', tex: `r = L_c / L = ${Lc} / ${L} = ${n(s.r, 3)}`, v: s.r, unit: '', dp: 3, traps: [up] },
    { find: 'Thickness of the chip', sym: 't_c', tex: `t_c = t / r = ${t} / ${n(s.r, 3)} = ${n(s.tc!, 4)} in`, v: s.tc!, unit: 'in', dp: 4 },
    { find: 'Shear plane angle', sym: 'φ', tex: `tan φ = r cos α / (1 − r sin α) = ${n(Math.tan(s.phi * Math.PI / 180), 3)}, φ = ${n(s.phi, 2)}°`, v: s.phi, unit: '°', dp: 2 },
    { find: 'Velocity of the chip', sym: 'v_f', tex: `v_f = r v_c = ${n(s.r, 3)} × ${vc} = ${n(s.vf!, 2)} ft/min`, v: s.vf!, unit: 'ft/min', dp: 2, traps: [{ v: vc / s.r, en: 'You divided by $r$. The chip is slower than the cutting speed: $v_f = r v_c$.', ar: 'انت قسمت على $r$. الـ chip أبطأ من سرعة القطع: $v_f = r v_c$.' }] },
    ...(power ? powerLines(Fc, vc, E) : []),
  ];
  return { text: `A block is machined with a length of cut of ${L} in., and the chip is straightened to ${Lc} in. The rake angle is ${al}°, the cutting speed is ${vc} ft/min, and the depth of cut is ${t} in. The horizontal cutting force is ${Fc} lb and the vertical force is ${Ft} lb. Find the coefficient of friction, chip ratio, thickness of the chip, shear plane angle, and velocity of the chip.${power ? ` Find the horsepower at the spindle and at the motor if the efficiency is ${Math.round(E * 100)}%.` : ''}`, steps };
}
const powerLines = (Fc: number, vc: number, E: number): Line[] => { const s = solveOrthogonal({ al: 0, Fc, Ft: 0, r: 1, vc, E }), low: Trap = { v: s.HPs! * E, en: 'You multiplied by the efficiency. The motor power is larger than the spindle power: $HP_m = HP_s / E$.', ar: 'انت ضربت في الـ efficiency. قدرة الموتور أكبر من الـ spindle: $HP_m = HP_s / E$.' }; return [
  { find: 'Horsepower at the spindle', sym: 'HP_s', tex: `HP_s = F_c v_c / 33000 = ${Fc} × ${vc} / 33000 = ${n(s.HPs!, 3)} hp`, v: s.HPs!, unit: 'hp', dp: 3 },
  { find: 'Horsepower at the motor', sym: 'HP_m', tex: `HP_m = HP_s / E = ${n(s.HPs!, 3)} / ${E} = ${n(s.HPm!, 3)} hp`, v: s.HPm!, unit: 'hp', dp: 3, traps: [low] }]; };
function power(r: Rand): Problem {
  const Fc = step(r, 150, 900, 25), vc = step(r, 60, 300, 10), E = step(r, .7, .95, .01), l = powerLines(Fc, vc, E), kw = l[1].v;
  return { text: `A boring operation indicates a cutting force of ${Fc} lb and a cutting speed of ${vc} ft/min. Find the spindle horsepower. Find the motor horsepower if the efficiency of the spindle is ${Math.round(E * 100)}%. Convert the motor horsepower to SI units.`, steps: [...l, { find: 'Motor power in SI units', sym: 'P_m', tex: `P_m = ${n(kw, 3)} × 0.7457 = ${n(hpToKw(kw), 3)} kW`, v: hpToKw(kw), unit: 'kW', dp: 3 }] };
}
function taylor(r: Rand): Problem {
  const n0 = step(r, .2, .5, .01), T1 = step(r, 40, 90, 5), T2 = step(r, 6, 20, 1), v1 = step(r, 80, 180, 1), v2 = Math.round(v1 * (T1 / T2) ** n0), V = Math.round(v1 + (v2 - v1) * (.3 + r() * .4)), T = Math.round(T2 + (T1 - T2) * (.3 + r() * .4)), a = taylorFromPoints([v1, T1], [v2, T2]), k = n(a.n, 4), c = n(a.C, 1), life = taylorLife(V, a.n, a.C), sp = taylorSpeed(T, a.n, a.C);
  return { text: `A carbide tool was tested on a steel workpiece, and it was found that: The tool life is ${T1} min when the speed is ${v1} m/min. The tool life is ${T2} min when the speed is ${v2} m/min. What is the expected life for a velocity of ${V} m/min? What is the velocity for ${T} min of life?`, steps: [
    { find: 'Taylor exponent. The two tests give the same C.', sym: 'n', tex: `n = ln(${v2}/${v1}) / ln(${T1}/${T2}) = ${k}`, v: a.n, unit: '', dp: 4, traps: [{ v: 1 / a.n, en: 'This is $1/n$. Put the speeds on top and the lives below.', ar: 'دي $1/n$. السرعات فوق والأعمار تحت.' }] },
    { find: 'Taylor constant', sym: 'C', tex: `C = V T^n = ${v1} × ${T1}^{${k}} = ${c}`, v: a.C, unit: 'm/min', dp: 1 },
    { find: `Life at ${V} m/min`, sym: 'T', tex: `T = (C/V)^{1/n} = (${c}/${V})^{1/${k}} = ${n(life, 1)} min`, v: life, unit: 'min', dp: 1, traps: [{ v: (a.C / V) ** a.n, en: 'You used the power $n$. For the life the power is $1/n$.', ar: 'انت رفعت للأس $n$. في العمر الأس هو $1/n$.' }] },
    { find: `Speed for ${T} min`, sym: 'V', tex: `V = C / T^n = ${c} / ${T}^{${k}} = ${n(sp, 1)} m/min`, v: sp, unit: 'm/min', dp: 1 }] };
}
export const newProblem = (k: Kind, r: Rand = Math.random): Problem => ({ forces, power, taylor })[k](r);
const close = (x: number, v: number) => Math.abs(x - v) <= Math.abs(v) * .01 + 1e-9;
/** Compares a typed answer with the right one, then with the usual mistakes. 1% is allowed for rounding. */
export const check = (l: Line, x: number): 'right' | 'wrong' | Trap => close(x, l.v) ? 'right' : l.traps?.find(t => close(x, t.v)) ?? 'wrong';
