// The Practise step: a menu of activities, the most useful for the exam first and the quick quiz always last.
// Activity ids are saved on the student's device and used in links (#l4/practise/power). Do not rename one.
export interface Activity { id: string; name: string; en: string; ar: string; min: number; /** figure for the small picture */ pic: string }
const quiz = (n: number, pic: string): Activity => ({ id: 'quiz', name: 'Quick quiz', en: `${n} questions. You see the right answer after each one.`, ar: `${n} أسئلة، والإجابة بتظهر بعد كل سؤال.`, min: 5, pic });
export const activities: Record<string, Activity[]> = {
  L1: [
    { id: 'moves', name: 'What moves?', en: 'Watch an operation and say what moves: the tool or the workpiece.', ar: 'اتفرج على العملية وقول مين بيتحرك.', min: 3, pic: 'op-shaping' },
    { id: 'viewer', name: 'Operation viewer', en: 'Seven operations, with the movements and cutting edges of each.', ar: '7 عمليات، وكل واحدة بحركتها وعدد الحواف.', min: 4, pic: 'op-milling' }, quiz(8, 'op-drilling')],
  L2: [{ id: 'parts', name: 'Machine parts', en: 'Choose a part, find it on the machine and read its job.', ar: 'اختار جزء وشوف مكانه ووظيفته.', min: 3, pic: 'machine' }, quiz(8, 'counter')],
  L4: [
    { id: 'forces', name: 'Forces problem', en: 'A new problem each time, with a step-by-step solution.', ar: 'مسألة قوى جديدة كل مرة، بالحل خطوة خطوة.', min: 8, pic: 'cut' },
    { id: 'power', name: 'Power problem', en: 'New horsepower numbers each time, with the solution.', ar: 'مسألة قدرة (horsepower) جديدة، وحلها معاها.', min: 4, pic: 'turnforces' },
    { id: 'circle', name: 'Live Merchant circle', en: 'Move the values and watch the forces change.', ar: 'غيّر الأرقام وشوف القوى بتتغير إزاي.', min: 4, pic: 'merchant' },
    { id: 'forces3d', name: 'Three forces in 3D', en: 'Turn the tool and see where each force acts.', ar: 'لف الـ tool وشوف كل قوة بتأثر فين.', min: 2, pic: 'ortho' }, quiz(9, 'velocity')],
  L5: [{ id: 'tool3d', name: 'The tool in 3D', en: 'Parts, planes and angles on a tool you can turn. Then test yourself.', ar: 'الأجزاء والمستويات والزوايا على tool بتلفّه بإيدك.', min: 8, pic: 'toolparts' }, quiz(8, 'refplane')],
  L6: [
    { id: 'predict', name: 'Predict the chip', en: 'Read the cutting conditions and choose the chip type.', ar: 'اقرا ظروف القطع وقول نوع الـ chip.', min: 3, pic: 'chips3' },
    { id: 'order', name: 'Put the steps in order', en: 'The seven steps of chip formation.', ar: 'رتّب الـ 7 خطوات.', min: 2, pic: 'formation' },
    { id: 'speeds', name: 'Four cutting speeds', en: 'See the chip and the surface at each speed.', ar: 'شوف الـ chip والسطح عند كل سرعة.', min: 2, pic: 'speeds6' }, quiz(9, 'zones')],
  L7: [{ id: 'wear3d', name: 'Wear types in 3D', en: 'Choose a type and see its place on the tool.', ar: 'اختار نوع وشوف مكانه على الـ tool.', min: 5, pic: 'wear-crater' }, quiz(8, 'wearmap')],
  L8: [
    { id: 'taylor', name: 'Taylor problem', en: 'A new problem each time, with a step-by-step solution.', ar: 'مسألة Taylor جديدة كل مرة، بالحل خطوة خطوة.', min: 6, pic: 'taylorline' },
    { id: 'calculator', name: 'Taylor calculator', en: 'Enter two tests and get n, C, the life and the speed.', ar: 'اكتب اختبارين وهات n وC والعمر والسرعة.', min: 2, pic: 'speeds' }, quiz(8, 'wearcurve')],
  L9: [
    { id: 'sort', name: 'Whose property is it?', en: 'Send each property to the right fluid.', ar: 'كل خاصية بتاعة أنهي سائل؟', min: 4, pic: 'fluids' },
    { id: 'compare', name: 'Compare two fluids', en: 'Read two fluids side by side.', ar: 'اقرا نوعين جنب بعض.', min: 2, pic: 'apply' }, quiz(8, 'fluids')],
};
/** The problems of all chapters, for the page "Test yourself". */
export const problems: [chapter: string, id: string][] = [['L4', 'forces'], ['L4', 'power'], ['L8', 'taylor']];
