// Every symbol with its meaning in each chapter. Tap a symbol anywhere to see it.
export interface Sym { name: string; en: string; ar: string; warn?: [string, string] }
const s = (name: string, en: string, ar: string, warn?: [string, string]): Sym => ({ name, en, ar, warn });
const w = (en: string, ar: string): [string, string] => [en, ar];

const L4: Record<string, Sym> = {
  F_c: s('Cutting force', 'Acts along the cutting speed. We measure it.', 'مع اتجاه سرعة القطع. بنقيسها.'),
  F_t: s('Thrust force', 'At 90° to the cutting force. We measure it.', 'عمودية على الـ cutting force. بنقيسها.'),
  F_f: s('Feed force', 'Acts on the tool against the feed.', 'على الـ tool عكس الـ feed.'),
  F_r: s('Radial force', 'Pushes the tool away from the work.', 'بتزق الـ tool بعيد عن الشغلانة.'),
  F_s: s('Shear force', 'Along the shear plane.', 'على طول الـ shear plane.'),
  F_n: s('Normal force to shear', 'At 90° to the shear plane.', 'عمودية على الـ shear plane.'),
  F: s('Friction force', 'Along the rake face of the tool.', 'على وش الـ tool.'),
  N: s('Normal force to friction', 'At 90° to the rake face. In the rpm formula, N is the spindle speed.', 'عمودية على وش الـ tool. وفي قانون الـ rpm، N هي سرعة الدوران.'),
  R: s('Resultant force', 'The diameter of the Merchant circle.', 'محصلة القوى، وهي قطر دايرة Merchant.'),
  α: s('Rake angle', 'Between the rake face and the normal to the cut surface.', 'بين وش الـ tool والعمودي على السطح.', w('In L5, α is the flank angle. The rake angle there is γ.', 'في L5، α هي الـ flank angle، والـ rake هناك γ.')),
  β: s('Friction angle', 'Between N and R. tan β = μ.', 'بين N و R. و tan β = μ.', w('In L5, β is the wedge angle.', 'في L5، β هي الـ wedge angle.')),
  φ: s('Shear plane angle', 'Between the shear plane and the cutting speed.', 'بين الـ shear plane واتجاه سرعة القطع.'),
  μ: s('Coefficient of friction', 'μ = F / N.', 'معامل الاحتكاك بين الـ chip والـ tool.'),
  r: s('Chip thickness ratio', 'r = t / tc = Lc / L. It is always less than 1.', 'دايمًا أقل من 1.'),
  t: s('Uncut chip thickness', 'The thickness before the cut.', 'التخانة قبل القطع.'),
  t_c: s('Chip thickness', 'The thickness after the cut. It is larger than t.', 'التخانة بعد القطع. أكبر من t.'),
  A_s: s('Area of the shear plane', 'As = to w / sin φ.', 'مساحة الـ shear plane.'),
  τ: s('Shear stress', 'Acts along the shear plane. τ = Fs / As.', 'إجهاد القص على الـ shear plane.'),
  t_o: s('Depth of cut', 'The same as t in the chip ratio.', 'عمق القطع، نفس t في الـ chip ratio.'),
  w: s('Width of the workpiece', 'Used for the area of the shear plane.', 'عرض الشغلانة.'),
  L: s('Length of cut', 'The length of the layer before it is cut.', 'طول الطبقة قبل القطع.'),
  L_c: s('Chip length', 'The length of the chip when it is straightened.', 'طول الـ chip بعد فرده.'),
  v_c: s('Cutting speed', 'The speed between the tool and the work.', 'السرعة بين الـ tool والشغلانة.'),
  v_f: s('Chip velocity', 'The speed of the chip along the rake face.', 'سرعة الـ chip على وش الـ tool.', w('In L5, vf is the feed velocity.', 'في L5، vf هي سرعة الـ feed.')),
  v_s: s('Shear velocity', 'The speed along the shear plane.', 'السرعة على الـ shear plane.'),
  HP_s: s('Spindle horsepower', 'The power that cuts the metal.', 'القدرة اللي بتقطع فعلًا.'),
  HP_m: s('Motor horsepower', 'Spindle power divided by the efficiency. It is larger.', 'قدرة الـ spindle على الكفاءة. لازم تطلع أكبر.'),
  P_s: s('Spindle power', 'Cutting force times cutting speed.', 'القوة في السرعة.'),
  E: s('Efficiency', 'Written as a decimal: 65% is 0.65.', 'الكفاءة، بنكتبها كسر عشري.'),
  Q: s('Metal removal rate', 'The volume cut in one minute.', 'حجم المعدن اللي بيتشال في الدقيقة.'),
  P: s('Unit power', 'Power for each in³/min of metal.', 'القدرة لكل in³/min.'),
  D: s('Diameter', 'The diameter of the work or the tool that rotates.', 'قطر الجزء اللي بيلف.'),
  f_r: s('Feed per revolution', 'How far the tool moves in one turn.', 'مسافة تحرك الـ tool في اللفة.'),
};
const sec = (k: string, g: string, a: string): Record<string, Sym> => ({
  ['γ_' + k]: s(g, 'Between Pr and the rake face, seen in this section.', 'بين Pr والـ rake face في المقطع ده.', w('In L4 the rake angle is α.', 'في L4 الـ rake angle رمزها α.')),
  ['α_' + k]: s(a, 'Between the flank face and the line at 90° to Pr.', 'بين الـ flank face والخط العمودي على Pr.', w('In L4, α is the rake angle.', 'في L4، α هي الـ rake angle.')),
  ['β_' + k]: s('Wedge angle', 'Between the rake face and the flank face. α + β + γ = 90°.', 'بين الـ rake face والـ flank face.', w('In L4, β is the friction angle.', 'في L4، β هي الـ friction angle.')),
});
const L5: Record<string, Sym> = {
  P_r: s('Reference plane', 'At 90° to the primary motion. It is the view from above.', 'عمودي على الـ primary motion. منظر من فوق.'),
  P_f: s('Working plane', 'At 90° to Pr. It contains the feed. Section F-F.', 'عمودي على Pr وفيه الـ feed. قطاع F-F.'),
  P_p: s('Back plane', 'At 90° to Pr and Pf. Section P-P.', 'عمودي على Pr و Pf. قطاع P-P.'),
  P_s: s('Cutting edge plane', 'At 90° to Pr. It contains the major edge 1-2.', 'عمودي على Pr وفيه الـ major edge.', w('In L4, Ps is the spindle power.', 'في L4، Ps هي قدرة الـ spindle.')),
  P_o: s('Orthogonal plane', 'At 90° to the projection of the edge in Pr. Section O-O.', 'عمودي على مسقط الحافة في Pr. قطاع O-O.'),
  κ_r: s('Cutting edge angle', 'Between Ps and Pf, measured in Pr.', 'بين Ps و Pf، وبتتقاس في Pr.'),
  κ_r1: s('Minor cutting edge angle', 'Between the minor edge plane and Pf, measured in Pr.', 'بين مستوى الـ minor edge و Pf، وبتتقاس في Pr.'),
  Ψ: s('Approach angle', 'Between Ps and Pp. κr + Ψ = 90°.', 'بين Ps و Pp. و κr + Ψ = 90°.'),
  λ_s: s('Inclination angle', 'Between the major edge and Pr, measured in Ps.', 'بين الـ major edge و Pr، وبتتقاس في Ps.'),
  γ: s('Rake angle', 'Between Pr and the rake face.', 'بين Pr والـ rake face.', w('In L4 the rake angle is α.', 'في L4 الـ rake angle رمزها α.')),
  α: s('Flank (relief) angle', 'Between the flank face and the line at 90° to Pr.', 'بين الـ flank face والخط العمودي على Pr.', w('In L4, α is the rake angle.', 'في L4، α هي الـ rake angle.')),
  β: s('Wedge angle', 'Between the rake face and the flank face.', 'بين الـ rake face والـ flank face.', w('In L4, β is the friction angle.', 'في L4، β هي الـ friction angle.')),
  ...sec('f', 'Side rake angle', 'Side relief angle'), ...sec('p', 'Back rake angle', 'End relief angle'), ...sec('o', 'Orthogonal rake angle', 'Orthogonal relief angle'),
  v_c: s('Cutting speed', 'The velocity of the primary motion.', 'سرعة الـ primary motion.'),
  v_f: s('Feed velocity', 'The velocity of the feed motion.', 'سرعة الـ feed.', w('In L4, vf is the chip velocity.', 'في L4، vf هي سرعة الـ chip.')),
  v_e: s('Resultant cutting speed', 'The vector sum of vc and vf.', 'محصلة vc و vf.'),
  η: s('Resultant cutting speed angle', 'Between the primary and the resultant motion. Usually very small.', 'بين الـ primary والـ resultant. غالبًا صغيرة جدًا.'),
  f: s('Feed', 'How far the tool moves in one turn.', 'مسافة تحرك الـ tool في اللفة.'),
  b: s('Chip width', 'Measured along the cutting edge.', 'عرض الـ chip على طول الحافة.'),
  h: s('Chip thickness before the cut', 'Measured at 90° to the cutting edge.', 'تخانة الـ chip عمودي على الحافة.'),
  F_r: s('Radial force', 'It is larger when κr is small.', 'بتزيد لما κr تصغر.'),
  N: s('Normal force on the rake face', 'It bends the wedge when the rake is positive.', 'بتتني الـ wedge لو الـ rake موجب.'),
};
const L8: Record<string, Sym> = {
  VB: s('Flank wear', 'The width of the worn band on the flank face.', 'عرض الشريط المتآكل على الـ flank.'),
  VB_B: s('Average flank wear', 'The average width in zone B of the edge.', 'متوسط العرض في المنطقة B.'),
  VB_N: s('Notch wear depth', 'The depth of the groove in zone N.', 'عمق المجرى في المنطقة N.'),
  VB_Bc: s('Permissible flank wear', 'The limit. At this wear the tool is worn out.', 'الحد المسموح. عنده الـ tool يبقى خلص.'),
  KT: s('Crater depth', 'The greatest depth of the crater.', 'أقصى عمق للـ crater.'),
  KB: s('Crater width', 'From the edge to the back of the crater.', 'من الحافة لحد آخر الـ crater.'),
  T: s('Tool life', 'The cutting time to the wear limit, in minutes.', 'وقت القطع لحد ما الـ wear يوصل للحد، بالدقيقة.'),
  V: s('Cutting speed', 'In m/min in the sheet problem.', 'سرعة القطع، بالـ m/min في مسألة الشيت.'),
  V_c: s('Cutting speed', 'In m/min in the Taylor equation.', 'سرعة القطع في معادلة Taylor.'),
  n: s('Taylor exponent', 'It depends on the cutting parameters. Keep four decimals.', 'أس Taylor. خليه بأربع أرقام عشرية.'),
  C: s('Taylor constant', 'It equals the cutting speed at T = 1 min.', 'بيساوي سرعة القطع لما T = 1 min.'),
  f: s('Feed', 'In mm/rev.', 'الـ feed بالـ mm/rev.'), d: s('Depth of cut', 'In mm.', 'عمق القطع بالـ mm.'),
  a: s('Feed exponent', 'Found by tests. 0.77 for HSS tools.', 'أس الـ feed. 0.77 للـ HSS.'), b: s('Depth exponent', 'Found by tests. 0.37 for HSS tools.', 'أس الـ depth. 0.37 للـ HSS.'),
  τ_m: s('Cutting time', 'The time axis of the wear curve.', 'محور الوقت في منحنى الـ wear.'),
  N: s('Spindle speed', 'In rpm.', 'سرعة الدوران بالـ rpm.'),
};
const L6: Record<string, Sym> = {
  φ: L4.φ, α: L4.α, β: L4.β, v: s('Cutting speed', 'The speed between the tool and the work.', 'السرعة بين الـ tool والشغلانة.'),
  τ_s: s('Shear stress', 'The vertical axis of the curve.', 'المحور الرأسي في المنحنى.'), γ_s: s('Shear strain', 'The horizontal axis of the curve.', 'المحور الأفقي في المنحنى.'),
};
export const symbols: Record<string, Record<string, Sym>> = { L4, L5, L6, L7: { VB: L8.VB, VB_B: L8.VB_B, VB_N: L8.VB_N, KT: L8.KT, KB: L8.KB }, L8 };
/** The meaning of a symbol in a chapter. T_1 and V_2 fall back to T and V. */
export const symbolOf = (chapter: string, key: string): Sym | undefined => {
  const m = symbols[chapter]; if (!m) return; const k = key.replace(/[{}″′]/g, '').replace(',max', '');
  return m[k] ?? m[k.replace(/_[123]$/, '')] ?? m[k.replace(/_[123]$/, '').replace('v', 'V')];
};
const greek = 'αβγφμηκΨλτ';
/** Marks the symbols in TeX source so each one can be tapped. */
export const markTex = (s: string) => s.split(/(\\text\{[^{}]*\})/).map((p, i) => i % 2 ? p : p.replace(/\^([A-Za-z])/g, '^{$1}').replace(/(\\mathrm\{HP\}|\\mathit\{(?:VB|KT)\}|\\[a-zA-Z]+|[A-Za-z]+|[αβγφμηκΨλτ])((?:_\{[^}]*\}|_[A-Za-z0-9])(?=(\^\d)?)\3?)?/g, (m, b: string, sub?: string) => {
  if (b.startsWith('\\') && !b.includes('{')) return m;
  sub = sub?.replace(/\^\d$/, ''); const key = b.replace(/\\math\w+\{(\w+)\}/, '$1') + (sub ?? '').replace(/[{}]/g, ''); if (/[^\w,]/.test(key) && ![...key].some(c => greek.includes(c))) return m;
  return known.has(key.replace(/_[123]$/, '')) || known.has(key) ? `\\htmlData{s=${key.replace(',', '')}}{${m}}` : m;
})).join('');
const known = new Set(Object.values(symbols).flatMap(o => Object.keys(o)));
