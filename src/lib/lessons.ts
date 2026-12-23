// The Learn step: short lessons, one idea each. The text itself stays in content/; this file only says what goes where.
// Lesson ids are saved on the student's device. Do not rename or remove one: src/lib/saved.test.ts checks them.
export interface Lesson {
  id: string; t: string; ar: string;
  /** key points of the chapter, by number */ kp?: number[];
  /** part of a section: lines from..to of the English (e) and the Arabic (a). [9, 9] shows none */ s?: { i: number; e?: [number, number]; a?: [number, number]; table?: boolean; trap?: boolean };
  /** short intro from the picture guide in extra.ts */ guide?: number;
  /** the text comes from the model answer of this sheet question */ q?: string;
  /** one figure: its id, or id:number when only one of its parts is shown */ fig?: string;
  /** one animation, with all or some of its cases */ motion?: string; only?: string[];
  /** meanings of words a beginner does not know yet: English, Arabic */ words?: [string, string];
  mechs?: string[]; /** the nine wear types as small pictures */ wear?: boolean;
  /** a quiet link to an activity that helps here */ go?: [activity: string, label: string];
}
const start: Lesson = { id: 'start', t: 'What you will be able to do', ar: 'بعد الشابتر ده هتعرف' }, summary: Lesson = { id: 'summary', t: 'Summary: the key points', ar: 'الملخص: أهم النقط' };
const all = (...l: Lesson[]) => [start, ...l, summary];

export const lessons: Record<string, Lesson[]> = {
  L1: all(
    { id: 'moves', t: 'What moves, and what cuts', ar: 'مين بيتحرك ومين بيقطع', words: ['**Primary motion** is the main cutting motion. **Feed** is a second, slower motion of the tool or the workpiece, so that chips keep coming off.', '**Primary motion**: الحركة الأساسية اللي بتقطع. **Feed**: حركة تانية أبطأ للـ tool أو للشغلانة، عشان القطع يكمّل.'], /* L5-2, L1-8 */ kp: [0, 1], motion: 'ops' },
    { id: 'turning', t: 'Turning and boring', ar: 'الـ turning والـ boring', words: ['The **lathe** is the machine that does turning. Its **carriage** carries the tool along the work, and this movement is the feed.', 'الـ **lathe** (المخرطة) هي الماكينة اللي بتعمل turning. الـ **carriage** بيشيل الـ tool ويمشي بيه على طول الشغلانة، والحركة دي هي الـ feed.'], /* L1-8 */ kp: [2, 3], fig: 'op-turning,op-boring' },
    { id: 'shaping', t: 'Shaping and planing', ar: 'الـ shaping والـ planing', kp: [4], s: { i: 0, e: [9, 9], a: [9, 9], trap: true }, fig: 'shapeplan' },
    { id: 'milling', t: 'Peripheral and face milling', ar: 'نوعين الـ milling', kp: [5], fig: 'mill2' },
    { id: 'machines', t: 'Compare the machines', ar: 'قارن بين الماكينات', s: { i: 0, e: [0, 2], a: [0, 3], table: true } },
    { id: 'holes', t: 'Making holes', ar: 'عمليات الخروم', kp: [6], s: { i: 1 }, fig: 'drillream' },
    { id: 'structure', t: 'What a machine structure needs', ar: 'هيكل الماكينة محتاج إيه', s: { i: 2 } }),
  L2: all(
    { id: 'parts', t: 'The parts and the axes', ar: 'أجزاء الماكينة والمحاور', kp: [0, 1], fig: 'machine' },
    { id: 'counter', t: 'The counterweight', ar: 'الـ counterweight', q: 'l2-q4', motion: 'counter' },
    { id: 'frame', t: 'Welded or cast frame', ar: 'فريم ملحوم ولا مسبوك', kp: [2, 3], s: { i: 0, table: true, trap: true } },
    { id: 'stiffness', t: 'Loop stiffness', ar: 'الـ loop stiffness', kp: [4], motion: 'frame' },
    { id: 'vibration', t: 'Forced vibration and chatter', ar: 'الاهتزاز والـ chatter', kp: [5, 6], s: { i: 2, table: true, trap: true }, motion: 'chatter' },
    { id: 'boring', t: 'Four horizontal boring machines', ar: '4 أنواع horizontal boring machines', s: { i: 1, table: true } },
    { id: 'collets', t: 'Two collets: push-out and draw-back', ar: 'نوعين الـ collet', q: 'l2-q9', motion: 'collet' },
    { id: 'motors', t: 'Motors', ar: 'المواتير', s: { i: 3, table: true } }),
  L4: all(
    { id: 'ortho', t: 'Orthogonal and oblique cutting', ar: 'الـ orthogonal والـ oblique', kp: [0], fig: 'ortho' },
    { id: 'chip', t: 'Why the chip is thicker', ar: 'ليه الـ chip أتخن', kp: [3, 4], motion: 'shear' },
    { id: 'tanphi', t: 'The shear angle: tan φ', ar: 'زاوية القص: tan φ', s: { i: 1 }, fig: 'chipmodel' },
    { id: 'circle', t: 'The forces and the Merchant circle', ar: 'القوى ودايرة Merchant', kp: [1, 2, 6], fig: 'merchant' },
    { id: 'derive', t: 'Find F, N, Fs and Fn', ar: 'إثبات F وN وFs وFn', s: { i: 0, trap: true }, fig: 'cut:1' },
    { id: 'power', t: 'Velocities and power', ar: 'السرعات والقدرة', kp: [5], s: { i: 2, trap: true }, fig: 'velocity' },
    { id: 'affects', t: 'What changes the forces', ar: 'إيه اللي بيأثر على القوى', s: { i: 3, trap: true }, fig: 'turnforces', go: ['forces3d', 'See the three forces in 3D'] }),
  L5: all(
    { id: 'parts', t: 'The parts of the tool', ar: 'أجزاء الـ tool', guide: 0, fig: 'toolparts', go: ['tool3d', 'Open the tool in 3D'] },
    { id: 'motions', t: 'Three motions', ar: 'التلات حركات', kp: [0], fig: 'motions:0' },
    { id: 'planes', t: 'The planes', ar: 'المستويات', guide: 1, kp: [1, 2], s: { i: 0, e: [1, 1], table: true }, fig: 'planes3d', go: ['tool3d', 'See the planes in 3D'] },
    { id: 'pr', t: 'Angles seen from above, in Pr', ar: 'زوايا المنظر من فوق (Pr)', kp: [3], fig: 'refplane' },
    { id: 'sections', t: 'Angles in the sections: γ, α, β', ar: 'زوايا القطاعات: γ وα وβ', guide: 2, kp: [4], s: { i: 0, e: [9, 9], a: [9, 9], trap: true }, fig: 'section:0' },
    { id: 'change', t: 'What happens when an angle changes', ar: 'لو غيّرنا زاوية يحصل إيه', kp: [5], s: { i: 1, table: true, trap: true }, motion: 'angles' },
    { id: 'why', t: 'Why tool geometry matters', ar: 'ليه الـ geometry مهمة', s: { i: 2 }, motion: 'milling' }),
  L6: all(
    { id: 'forms', t: 'How a chip forms', ar: 'الـ chip بيتكون إزاي', kp: [0, 1], fig: 'formation', go: ['order', 'Put the seven steps in order'] },
    { id: 'zones', t: 'The two shear zones', ar: 'منطقتين القص', kp: [2], fig: 'zones' },
    { id: 'types', t: 'Three types of chip', ar: '3 أنواع chip', kp: [3], s: { i: 0, table: true, trap: true }, motion: 'chips' },
    { id: 'breakers', t: 'Chip breakers', ar: 'الـ chip breakers', kp: [6], motion: 'breaker' },
    { id: 'speed', t: 'What the cutting speed changes', ar: 'تأثير سرعة القطع', s: { i: 1, table: true }, motion: 'speeds' },
    { id: 'heat', t: 'Heat and the shear angle', ar: 'الحرارة وزاوية القص', kp: [4, 5], s: { i: 2 } }),
  L7: all(
    { id: 'where', t: 'Where the tool wears', ar: 'الـ tool بيتآكل فين', kp: [0, 1, 2], fig: 'wearmap' },
    { id: 'mech1', t: 'Abrasion, adhesion and diffusion', ar: 'أول 3 أسباب للتآكل', s: { i: 0 }, mechs: ['abrasion', 'adhesion', 'diffusion'], motion: 'mech', only: ['move-abrasion', 'move-adhesion', 'move-diffusion'] },
    { id: 'mech2', t: 'Oxidation, fatigue and chemical reaction', ar: 'تاني 3 أسباب للتآكل', mechs: ['oxidation', 'fatigue', 'chemical'], motion: 'mech', only: ['move-oxidation', 'move-fatigue', 'move-chemical'] },
    { id: 'compare', t: 'Flank, crater and notch wear', ar: 'قارن بين flank وcrater وnotch', s: { i: 1, e: [0, 0], a: [9, 9], table: true, trap: true }, fig: 'wearsec' },
    { id: 'measure', t: 'Wear grows with time', ar: 'التآكل بيزيد مع الوقت', s: { i: 1, e: [1, 1] }, motion: 'growth' },
    { id: 'types', t: 'The nine types of wear', ar: 'الـ 9 أنواع', wear: true, go: ['wear3d', 'See each type on the 3D tool'] }),
  L8: all(
    { id: 'curve', t: 'What tool life means', ar: 'يعني إيه tool life', kp: [0, 1], fig: 'wearcurve' },
    { id: 'speed', t: 'Faster cutting, shorter life', ar: 'سرعة أعلى = عمر أقل', kp: [2], motion: 'three' },
    { id: 'taylor', t: 'Taylor’s equation', ar: 'معادلة Taylor', kp: [3, 4], fig: 'taylorline' },
    { id: 'nc', t: 'Find n and C from two tests', ar: 'إزاي تجيب n وC', s: { i: 0, trap: true }, motion: 'taylor', go: ['taylor', 'Solve a new Taylor problem'] },
    { id: 'criteria', t: 'When is the tool finished?', ar: 'إمتى نقول الـ tool خلص', s: { i: 1 } },
    { id: 'order', t: 'What to increase first', ar: 'نزوّد إيه الأول', kp: [5, 6] }),
  L9: all(
    { id: 'jobs', t: 'What a cutting fluid does', ar: 'الـ cutting fluid بيعمل إيه', kp: [0, 1] },
    { id: 'compare', t: 'Soluble, semi-synthetic and synthetic', ar: 'قارن التلات أنواع', kp: [2], s: { i: 0, table: true, trap: true } },
    { id: 'graph', t: 'Cooling or lubrication: the graph', ar: 'رسمة الـ cooling والـ lubrication', kp: [3, 4], motion: 'fill' },
    { id: 'fast', t: 'Why lubrication fails at high speed', ar: 'ليه الـ lubrication بيفشل في السرعة العالية', s: { i: 1 } },
    { id: 'methods', t: 'How to apply the fluid', ar: 'طرق توصيل السائل', kp: [5, 6], motion: 'flood' }),
};

/** Lesson 1 of every chapter: what the student will be able to do. Taken from the sheet questions. */
export const can: Record<string, [en: string, ar: string][]> = {
  L1: [['Say what moves in each operation: the tool or the workpiece.', 'تقول مين بيتحرك في كل عملية: الـ tool ولا الشغلانة.'], ['Compare the machines by their movements and cutting edges.', 'تقارن بين الماكينات بالحركات وعدد حواف القطع.'], ['Sketch drilling, turning, milling, boring and grinding.', 'ترسم drilling وturning وmilling وboring وgrinding.']],
  L2: [['Name the parts of a machine tool on a sketch.', 'تسمّي أجزاء الماكينة على الرسمة.'], ['Define counterweight, loop stiffness and chatter.', 'تعرّف counterweight وloop stiffness وchatter.'], ['Choose between a welded frame and a cast frame.', 'تختار بين فريم ملحوم وفريم مسبوك.']],
  L4: [['Draw the Merchant circle and write the four force formulas.', 'ترسم دايرة Merchant وتكتب قوانين القوى الأربعة.'], ['Solve a full problem: forces, friction, chip and shear angle.', 'تحل مسألة كاملة: القوى والاحتكاك والـ chip وزاوية القص.'], ['Find the horsepower at the spindle and at the motor.', 'تحسب القدرة عند الـ spindle وعند الموتور.']],
  L5: [['Name the parts of a single-point tool.', 'تسمّي أجزاء الـ single-point tool.'], ['Draw the tool with its planes and angles.', 'ترسم الـ tool بالمستويات والزوايا.'], ['Say what you gain and lose when an angle changes.', 'تقول إيه الميزة وإيه العيب لما زاوية تتغير.']],
  L6: [['Explain the seven steps of chip formation.', 'تشرح الـ 7 خطوات لتكوين الـ chip.'], ['Compare the three types of chip.', 'تقارن بين أنواع الـ chip التلاتة.'], ['Say how a chip breaker works.', 'تقول الـ chip breaker بيشتغل إزاي.']],
  L7: [['Explain the mechanisms that wear a tool.', 'تشرح الأسباب اللي بتآكل الـ tool.'], ['Draw the types of wear in their right place.', 'ترسم أنواع التآكل في مكانها الصح.'], ['Compare flank, crater and notch wear.', 'تقارن بين flank وcrater وnotch.']],
  L8: [['Draw the wear curve with its three regions.', 'ترسم منحنى التآكل بمناطقه التلاتة.'], ['Find n and C from two tests.', 'تجيب n وC من اختبارين.'], ['Find the tool life at any speed.', 'تحسب عمر الـ tool عند أي سرعة.']],
  L9: [['Compare soluble oil, semi-synthetic and synthetic fluids.', 'تقارن بين soluble وsemi-synthetic وsynthetic.'], ['Draw the graph of cooling and lubrication.', 'ترسم رسمة الـ cooling والـ lubrication.'], ['Name the ways to apply a cutting fluid.', 'تعدّد طرق توصيل الـ cutting fluid.']],
};
