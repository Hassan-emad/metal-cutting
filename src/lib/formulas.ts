// All formulas of the course, the chains that reach each result, and the two exam problems with their numbers.
import { solveOrthogonal, taylorFromPoints, taylorLife, taylorSpeed } from './calc';
import cases from '../../content/test-cases.json';
import { symbolOf } from './symbols';

/** uses and gives: the values a step needs and the value it finds. sym: "F_c:lb" or "N:rpm:Spindle_speed" when the name is not the one of the chapter. */
export interface Formula { id: string; f: string; name: string; sym: string; when: string; ar: string; trap?: [en: string, ar: string]; note?: [en: string, ar: string]; slide: string }
export interface Group { id: string; title: string; at: string; fig: string[]; items: Formula[] }
const a4: [string, string] = ['In L4, α is the rake angle and β is the friction angle. In L5 they are other angles.', 'في L4: α هي الـ rake و β هي الـ friction angle. في L5 معناهم مختلف.'], a5: [string, string] = ['In L5, γ is the rake angle, α the flank angle and β the wedge angle.', 'في L5: γ هي الـ rake، و α الـ flank، و β الـ wedge.'];
export const groups: Group[] = [
  { id: 'forces', title: 'Forces', at: 'L4', fig: ['merchant'], items: [
    { id: 'F', f: 'F = F_t cos α + F_c sin α', name: 'Friction force on the tool face', sym: 'F_c:lb F_t:lb α:°', when: 'You have $F_c$, $F_t$ and the rake angle α. First step of the L4 problem.', ar: 'قوة الاحتكاك على وش الـ tool. أول خطوة في مسألة L4.', note: a4, slide: 'L4-10' },
    { id: 'N', f: 'N = F_c cos α − F_t sin α', name: 'Normal force to friction', sym: 'F_c:lb F_t:lb α:°', when: 'Same data as $F$.', ar: 'نفس معطيات $F$.', trap: ['The sign is a **minus**.', 'الإشارة **ناقص**، مش زائد.'], slide: 'L4-10' },
    { id: 'mu', f: 'μ = F / N = tan β', name: 'Coefficient of friction', sym: 'F:lb N:lb β:°', when: 'After $F$ and $N$. It also gives the friction angle β.', ar: 'بعد ما تجيب $F$ و $N$. و β هنا هي الـ friction angle.', slide: 'L4-08' },
    { id: 'Fs', f: 'F_s = F_c cos φ − F_t sin φ', name: 'Shear force on the shear plane', sym: 'F_c:lb F_t:lb φ:°', when: 'You know φ and the question asks for the shear force.', ar: 'لازم تكون حسبت φ الأول.', slide: 'L4-10' },
    { id: 'Fn', f: 'F_n = F_t cos φ + F_c sin φ', name: 'Normal force to shear', sym: 'F_c:lb F_t:lb φ:°', when: 'You know φ and the question asks for the normal force to shear.', ar: 'القوة العمودية على الـ shear plane.', slide: 'L4-10' },
    { id: 'As', f: 'A_s = t_o w / sin φ', name: 'Area of the shear plane', sym: 't_o:in w:in φ:°', when: 'You need the shear stress. It uses the depth of cut and the width of the workpiece.', ar: 'مساحة الـ shear plane، من عمق القطع وعرض الشغلانة.', slide: 'L4-09' },
    { id: 'tau', f: 'τ = F_s / A_s', name: 'Shear stress on the shear plane', sym: 'F_s:lb A_s:in²', when: 'After $F_s$ and $A_s$.', ar: 'بعد ما تجيب $F_s$ و $A_s$.', slide: 'L4-09' },
    { id: 'R', f: 'F² + N² = F_s² + F_n² = F_c² + F_t²', name: 'Check: every pair has the same resultant R', sym: 'R:lb', when: 'At the end, to check your numbers. Each sum is $R²$.', ar: 'مراجعة سريعة: التلاتة لازم يطلعوا نفس الرقم.', slide: 'L4-10' } ] },
  { id: 'chip', title: 'Chip ratio and shear angle', at: 'L4', fig: ['chipmodel'], items: [
    { id: 'rL', f: 'r = L_c / L', name: 'Chip ratio from lengths', sym: 'L_c:in L:in', when: 'The question gives the length of cut and the length of the straightened chip.', ar: 'لو مديك طول القطع وطول الـ chip بعد فرده.', trap: ['r is always less than 1, so the chip length is on top.', 'r دايمًا أقل من 1، يعني طول الـ chip فوق.'], slide: 'L4-12' },
    { id: 'rt', f: 'r = t / t_c', name: 'Chip ratio from thicknesses', sym: 't:in t_c:in', when: 'The question gives the thicknesses, or asks for $t_c$: then $t_c = t / r$.', ar: '$t$ قبل القطع و $t_c$ بعده. ولو عايز $t_c$ يبقى $t_c = t / r$.', slide: 'L4-11' },
    { id: 'phi', f: 'tan φ = r cos α / (1 − r sin α)', name: 'Shear plane angle', sym: 'r:– α:° φ:°', when: 'You have r and the rake angle α. Take tan⁻¹ at the end.', ar: 'الزاوية بتطلع بـ tan⁻¹ في الآخر.', note: a4, slide: 'L4-11' },
    { id: 'ra', f: 'r = sin φ / cos(φ − α)', name: 'Chip ratio from the angles', sym: 'φ:° α:°', when: 'You know φ and the rake angle α, and need r.', ar: 'لو الزوايا معاك وعايز r.', slide: 'L4-11' },
    { id: 'vol', f: 't L = t_c L_c', name: 'Equal volume before and after the cut', sym: 't:in L:in t_c:in L_c:in', when: 'You must explain why $r = L_c / L$.', ar: 'الحجم قبل القطع بيساوي الحجم بعده، ومن هنا جه $r = L_c / L$.', slide: 'L4-12' } ] },
  { id: 'velocity', title: 'Velocities', at: 'L4', fig: ['velocity'], items: [
    { id: 'vf', f: 'v_f = r v_c', name: 'Chip velocity along the tool face', sym: 'r:– v_c:ft/min', when: 'You have r and the cutting speed.', ar: 'سرعة الـ chip على وش الـ tool.', note: ['In L4, vf is the chip velocity. In L5, vf is the feed velocity.', 'في L4، vf هي سرعة الـ chip. في L5 هي سرعة الـ feed.'], slide: 'L4-13' },
    { id: 'vfa', f: 'v_f = v_c sin φ / cos(φ − α)', name: 'Chip velocity from the angles', sym: 'v_c:ft/min φ:° α:°', when: 'You know φ and α but not r.', ar: 'لو معاك الزوايا ومش معاك r.', slide: 'L4-13' },
    { id: 'vs', f: 'v_s = v_c cos α / cos(φ − α)', name: 'Shear velocity', sym: 'v_c:ft/min φ:° α:°', when: 'The question asks for the velocity along the shear plane.', ar: 'السرعة على الـ shear plane.', slide: 'L4-13' } ] },
  { id: 'power', title: 'Power and metal removal', at: 'L4', fig: [], items: [
    { id: 'HPs', f: 'HP_s = F_c v_c / 33000', name: 'Horsepower at the spindle', sym: 'F_c:lb v_c:ft/min', when: '$F_c$ in lb and $v_c$ in ft/min.', ar: 'بس مع lb و ft/min.', slide: 'L4-06' },
    { id: 'Ps', f: 'P_s = F_c v_c', name: 'Power at the spindle in watts', sym: 'F_c:N v_c:m/s', when: '$F_c$ in N and $v_c$ in m/s. If the speed is in m/min, divide it by 60.', ar: 'لو السرعة m/min اقسم على 60 الأول.', slide: 'L4-06' },
    { id: 'HPm', f: 'HP_m = HP_s / E', name: 'Horsepower at the motor', sym: 'HP_s:hp E:–', when: 'The efficiency E is given.', ar: 'الموتور لازم يطلع أكبر من الـ spindle.', trap: ['Write E as a decimal: 65% is 0.65. Divide, do not multiply.', 'اكتب E كسر عشري: 65% يعني 0.65. واقسم، متضربش.'], slide: 'L4-06' },
    { id: 'hp', f: '1 hp = 745.7 W = 0.7457 kW', name: 'Horsepower to watts', sym: '', when: 'The question asks for SI units. Multiply hp by 0.7457 to get kW.', ar: 'عشان تحول لـ kW اضرب في 0.7457.', slide: 'L4-06' },
    { id: 'rpm', f: 'N = 12 v_c / (π D)', name: 'Spindle speed, inches', sym: 'v_c:ft/min D:in N:rpm:Spindle_speed', when: '$v_c$ in ft/min and the diameter D in inches.', ar: 'N هنا سرعة الدوران، مش الـ normal force.', trap: ['Here N is the rotation speed, not the normal force.', 'N هنا مش القوة العمودية.'], slide: 'L8-12' },
    { id: 'rpmm', f: 'N = v_c / (π D)', name: 'Spindle speed, D in metres', sym: 'v_c:m/min D:m N:rpm:Spindle_speed', when: '$v_c$ in m/min and D in m.', ar: 'لو القطر بالمتر.', slide: 'L8-12' },
    { id: 'rpmmm', f: 'N = 1000 v_c / (π D)', name: 'Spindle speed, D in millimetres', sym: 'v_c:m/min D:mm N:rpm:Spindle_speed', when: '$v_c$ in m/min and D in mm.', ar: 'لو القطر بالـ mm.', slide: 'L8-12' },
    { id: 'Q', f: 'Q = 12 t f_r v_c', name: 'Metal removal rate', sym: 't:in:Depth_of_cut f_r:in/rev v_c:ft/min Q:in³/min', when: 'You have the depth, the feed and the speed.', ar: 'معدل إزالة المعدن.', slide: 'L4-06' },
    { id: 'P', f: 'P = HP_s / Q', name: 'Unit power', sym: 'HP_s:hp Q:in³/min P:hp/(in³/min)', when: 'You have the spindle power and the removal rate.', ar: 'القدرة لكل in³/min.', slide: 'L4-07' } ] },
  { id: 'angles', title: 'Tool angles', at: 'L5', fig: ['refplane', 'section'], items: [
    { id: 'abg', f: 'α + β + γ = 90°', name: 'Flank, wedge and rake angle', sym: 'α:° β:° γ:°', when: 'Two of the three are known.', ar: 'مجموع التلاتة 90 في أي مقطع.', note: a5, slide: 'L5-11' },
    { id: 'kpsi', f: 'κ_r + Ψ = 90°', name: 'Cutting edge angle and approach angle', sym: 'κ_r:° Ψ:°', when: 'One is given and the other is needed.', ar: 'الاتنين بيكملوا بعض لـ 90.', slide: 'L5-10' } ] },
  { id: 'life', title: 'Tool life', at: 'L8', fig: ['speeds'], items: [
    { id: 'taylor', f: 'V_c T^n = C', name: 'Taylor equation', sym: 'V_c:m/min T:min n:– C:m/min', when: 'You know n and C, or have one test point and n.', ar: 'T بالدقيقة. و C هي السرعة اللي عمر الـ tool عندها دقيقة واحدة.', slide: 'L8-07' },
    { id: 'n', f: 'n = ln(V_2/V_1) / ln(T_1/T_2)', name: 'Exponent n from two tests', sym: 'V:m/min T:min', when: 'The question gives two speeds with their two lives.', ar: 'لو مديك سرعتين وعمرين.', trap: ['$V_2$ over $V_1$, but $T_1$ over $T_2$.', 'V₂ على V₁، بس T₁ على T₂.'], slide: 'L8-08' },
    { id: 'T', f: 'T = (C/V)^{1/n}', name: 'Life at a given speed', sym: 'C:m/min V:m/min n:– T:min', when: 'After you have n and C.', ar: 'عايز العمر عند سرعة معينة.', slide: 'L8-08' },
    { id: 'V', f: 'V = C / T^n', name: 'Speed for a given life', sym: 'C:m/min T:min n:– V:m/min', when: 'After you have n and C.', ar: 'عايز السرعة لعمر معين.', slide: 'L8-08' },
    { id: 'ext', f: 'V_c T^n f^a d^b = C', name: 'Expanded Taylor equation', sym: 'f:mm/rev d:mm a:– b:–', when: 'The feed f and the depth of cut d also change.', ar: 'لما الـ feed والـ depth كمان بيتغيروا.', slide: 'L8-09' },
    { id: 'VB', f: 'VB_B = 0.3 mm', name: 'Life limit from flank wear', sym: 'VB_B:mm', when: 'The flank is worn regularly. If it is worn irregularly, the limit is $VB_{B,max} = 0.6 mm$. For carbide: these two or the KT limit. For HSS and ceramics: catastrophic failure, or these two.', ar: 'لو التآكل منتظم 0.3، ولو مش منتظم أقصى قيمة 0.6. الـ carbide معاه كمان حد الـ KT، والـ HSS والـ ceramics معاهم الانهيار الكامل.', slide: 'L8-06' },
    { id: 'KT', f: 'KT = 0.06 + 0.3 f', name: 'Crater depth limit for carbide', sym: 'KT:mm f:mm/rev', when: 'The tool-life criterion is crater wear.', ar: 'حد الـ crater wear للـ carbide.', slide: 'L8-06' } ] },
];
export interface Meaning { key: string; name: string; unit: string }
export const meanings = (x: Formula, at: string): Meaning[] => x.sym.split(' ').filter(Boolean).map(s => { const [key, unit, name] = s.split(':'); if (!name && !symbolOf(at, key)) throw new Error(`No meaning for ${key} in ${at}`); return { key, unit: unit === '–' ? 'no unit' : unit, name: name?.replace(/_/g, ' ') ?? symbolOf(at, key)!.name }; });

// ---- What do you need? Every chain starts from the data of the question.
export interface ChainStep { find: string; uses: string[]; f: string; why: string }
export interface Need { id: string; label: string; name: string; at: 'L4' | 'L8'; given: string[]; steps: ChainStep[] }
const S: Record<string, ChainStep> = {
  F: { find: 'F', uses: ['F_c', 'F_t', 'α'], f: 'F = F_t cos α + F_c sin α', why: 'The friction force comes from the two measured forces.' },
  N: { find: 'N', uses: ['F_c', 'F_t', 'α'], f: 'N = F_c cos α − F_t sin α', why: 'Same data. Mind the minus.' },
  mu: { find: 'μ', uses: ['F', 'N'], f: 'μ = F / N', why: 'Friction force over normal force.' },
  r: { find: 'r', uses: ['L', 'L_c'], f: 'r = L_c / L', why: 'Chip length over length of cut. It is less than 1.' },
  tc: { find: 't_c', uses: ['t', 'r'], f: 't_c = t / r', why: 'The chip is thicker than the depth of cut.' },
  phi: { find: 'φ', uses: ['r', 'α'], f: 'tan φ = r cos α / (1 − r sin α)', why: 'Take tan⁻¹ to get the shear plane angle.' },
  vf: { find: 'v_f', uses: ['r', 'v_c'], f: 'v_f = r v_c', why: 'The chip is slower than the cutting speed.' },
  vs: { find: 'v_s', uses: ['v_c', 'α', 'φ'], f: 'v_s = v_c cos α / cos(φ − α)', why: 'The velocity along the shear plane needs φ.' },
  Fs: { find: 'F_s', uses: ['F_c', 'F_t', 'φ'], f: 'F_s = F_c cos φ − F_t sin φ', why: 'The same two forces, now with φ.' },
  Fn: { find: 'F_n', uses: ['F_c', 'F_t', 'φ'], f: 'F_n = F_t cos φ + F_c sin φ', why: 'The force at 90° to the shear plane.' },
  HPs: { find: 'HP_s', uses: ['F_c', 'v_c'], f: 'HP_s = F_c v_c / 33000', why: 'Force in lb and speed in ft/min.' },
  HPm: { find: 'HP_m', uses: ['HP_s', 'E'], f: 'HP_m = HP_s / E', why: 'The motor gives more, because some power is lost. Write 65% as 0.65.' },
  rpm: { find: 'N', uses: ['v_c', 'D'], f: 'N = 12 v_c / (π D)', why: 'Speed in ft/min and D in inches. With m/min and D in mm: $N = 1000 v_c / (π D)$.' },
  Q: { find: 'Q', uses: ['t', 'f_r', 'v_c'], f: 'Q = 12 t f_r v_c', why: 'Depth and feed in inches, speed in ft/min.' },
  P: { find: 'P', uses: ['HP_s', 'Q'], f: 'P = HP_s / Q', why: 'Power for each in³/min of metal.' },
  n: { find: 'n', uses: ['V_1', 'T_1', 'V_2', 'T_2'], f: 'n = ln(V_2/V_1) / ln(T_1/T_2)', why: 'Both tests have the same C. Keep four decimals.' },
  C: { find: 'C', uses: ['V_1', 'T_1', 'n'], f: 'C = V_1 T_1^n', why: 'Put one of the tests in the Taylor equation.' },
  T: { find: 'T', uses: ['C', 'V', 'n'], f: 'T = (C/V)^{1/n}', why: 'The life at the new speed. The power is 1/n.' },
  V: { find: 'V', uses: ['C', 'T', 'n'], f: 'V = C / T^n', why: 'The speed for the new life.' },
};
const need = (id: string, label: string, name: string, given: string, steps: string, at: 'L4' | 'L8' = 'L4'): Need => ({ id, label, name, at, given: given.split(' '), steps: steps.split(' ').map(k => S[k]) }), two = 'V_1 T_1 V_2 T_2';
export const needs: Need[] = [
  need('mu', 'μ', 'Coefficient of friction', 'F_c F_t α', 'F N mu'), need('r', 'r', 'Chip ratio', 'L L_c', 'r'), need('tc', 't_c', 'Chip thickness', 'L L_c t', 'r tc'), need('phi', 'φ', 'Shear plane angle', 'L L_c α', 'r phi'),
  need('vf', 'v_f', 'Chip velocity', 'L L_c v_c', 'r vf'), need('vs', 'v_s', 'Shear velocity', 'L L_c α v_c', 'r phi vs'), need('Fs', 'F_s', 'Shear force', 'F_c F_t α L L_c', 'r phi Fs'), need('Fn', 'F_n', 'Normal force to shear', 'F_c F_t α L L_c', 'r phi Fn'),
  need('HPs', 'HP at spindle', 'Horsepower at the spindle', 'F_c v_c', 'HPs'), need('HPm', 'HP at motor', 'Horsepower at the motor', 'F_c v_c E', 'HPs HPm'), need('rpm', 'rpm', 'Spindle speed', 'v_c D', 'rpm'), need('Q', 'Q', 'Metal removal rate', 't f_r v_c', 'Q'), need('P', 'Unit power', 'Unit power', 'F_c v_c t f_r', 'HPs Q P'),
  need('n', 'n', 'Taylor exponent', two, 'n', 'L8'), need('C', 'C', 'Taylor constant', two, 'n C', 'L8'), need('T', 'Tool life T', 'Tool life at a new speed', two + ' V', 'n C T', 'L8'), need('V', 'Speed V', 'Speed for a new life', two + ' T', 'n C V', 'L8'),
];

// ---- The exam problems in order, with the numbers of the sheet.
export interface PathStep { id: string; name: string; f: string; n: string; v: number; note?: string }
const p1 = cases.orthogonal[0].given, p2 = cases.orthogonal[1].given, s1 = solveOrthogonal(p1), s2 = solveOrthogonal(p2), x = (v: number, d: number) => v.toFixed(d);
export const forcePath: PathStep[] = [
  { id: 'F', name: 'Friction force', f: S.F.f, n: `F = ${p1.Ft} cos ${p1.al}° + ${p1.Fc} sin ${p1.al}° = ${x(s1.F, 1)} lb`, v: s1.F },
  { id: 'N', name: 'Normal force to friction', f: S.N.f, n: `N = ${p1.Fc} cos ${p1.al}° − ${p1.Ft} sin ${p1.al}° = ${x(s1.N, 1)} lb`, v: s1.N, note: 'It has a minus.' },
  { id: 'mu', name: 'Coefficient of friction', f: S.mu.f, n: `μ = ${x(s1.F, 1)} / ${x(s1.N, 1)} = ${x(s1.mu, 3)}`, v: s1.mu },
  { id: 'r', name: 'Chip ratio', f: S.r.f, n: `r = ${p1.Lc} / ${p1.L} = ${x(s1.r, 3)}`, v: s1.r, note: 'Less than 1.' },
  { id: 'tc', name: 'Thickness of the chip', f: S.tc.f, n: `t_c = ${p1.t} / ${x(s1.r, 3)} = ${x(s1.tc!, 4)} in`, v: s1.tc! },
  { id: 'phi', name: 'Shear plane angle', f: S.phi.f, n: `tan φ = ${x(Math.tan(s1.phi * Math.PI / 180), 3)}, φ = ${x(s1.phi, 2)}°`, v: s1.phi },
  { id: 'vf', name: 'Velocity of the chip', f: S.vf.f, n: `v_f = ${x(s1.r, 3)} × ${p1.vc} = ${x(s1.vf!, 2)} ft/min`, v: s1.vf! },
  { id: 'vs', name: 'Velocity along the shear plane', f: S.vs.f, n: `v_s = ${p1.vc} cos ${p1.al}° / cos(${x(s1.phi, 2)}° − ${p1.al}°) = ${x(s1.vs!, 2)} ft/min`, v: s1.vs! },
  { id: 'HPs', name: 'Horsepower at the spindle', f: S.HPs.f, n: `HP_s = ${p1.Fc} × ${p1.vc} / 33000 = ${x(s1.HPs!, 3)} hp`, v: s1.HPs! },
  { id: 'HPm', name: 'Horsepower at the motor', f: S.HPm.f, n: `HP_m = ${x(s2.HPs!, 3)} / ${p2.E} = ${x(s2.HPm!, 3)} hp`, v: s2.HPm!, note: `Numbers of Problem 2: Problem 1 gives no efficiency.` },
];
const [t1, t2] = cases.taylor.points as [number, number][], ty = taylorFromPoints(t1, t2), k = x(ty.n, 4), c = x(ty.C, 1), life = taylorLife(167, ty.n, ty.C), speed = taylorSpeed(25, ty.n, ty.C);
export const taylorPath: PathStep[] = [
  { id: 'n', name: 'Exponent n', f: S.n.f, n: `n = ln(${t2[0]}/${t1[0]}) / ln(${t1[1]}/${t2[1]}) = ${k}`, v: ty.n, note: 'Speeds: 2 over 1. Lives: 1 over 2.' },
  { id: 'C', name: 'Constant C', f: S.C.f, n: `C = ${t1[0]} × ${t1[1]}^{${k}} = ${c}`, v: ty.C },
  { id: 'T', name: 'Life at 167 m/min', f: S.T.f, n: `T = (${c}/167)^{1/${k}} = ${x(life, 1)} min`, v: life },
  { id: 'V', name: 'Speed for 25 min of life', f: S.V.f, n: `V = ${c} / 25^{${k}} = ${x(speed, 1)} m/min`, v: speed },
];
export const letters = [['Letter', 'In L4', 'In L5'], ['γ', 'Not used', 'Rake angle'], ['α', 'Rake angle', 'Flank angle'], ['β', 'Friction angle', 'Wedge angle'], ['$v_f$', 'Chip velocity', 'Feed velocity']];
