// Figures that content/ does not attach to a chapter list or a question.
// Key: chapter id (extra group on the Figures tab) or question id (figures added to the answer).
const wear = ['flank', 'crater', 'plastic', 'notch', 'thermal', 'mech', 'chipping', 'fracture', 'bue'].map(k => 'wear-' + k);
const mech = ['abrasion', 'diffusion', 'oxidation', 'fatigue', 'adhesion', 'chemical'].map(k => 'mech-' + k);
export const extraFigures: Record<string, { title: string; ids: string[] }[]> = {
  L7: [{ title: 'The nine types of wear', ids: wear }, { title: 'The six wear mechanisms', ids: mech }],
  L8: [{ title: 'Taylor tool-life line', ids: ['taylorline'] }],
  L5: [{ title: 'Parts of the tool, and the planes around it', ids: ['toolparts', 'planes3d'] }],
  L6: [{ title: 'Effect of cutting speed on the chip', ids: ['speeds6'] }],
  L1: [{ title: 'Operations and their motions', ids: ['op-turning', 'op-boring', 'op-drilling', 'op-milling', 'op-shaping', 'op-planing', 'op-grinding'] }],
  'l7-q1': [{ title: '', ids: wear }], 'l7-q2': [{ title: '', ids: mech }], 'l8-q3': [{ title: '', ids: ['taylorline'] }],
};

// The picture at the top of the Learn tab, the figures beside each section, and those after the key points.
export const learn: Record<string, { main: string; key?: string[]; sections: (string[] | undefined)[]; /** short picture guide before the key points */ guide?: { title: string; figs: string[]; en: string; ar: string }[] }> = {
  L1: { main: 'op-turning', key: ['mill2'], sections: [['shapeplan'], ['drillream']] },
  L2: { main: 'machine', key: ['counter', 'collets'], sections: [['frames']] },
  L4: { main: 'merchant', key: ['ortho'], sections: [['cut'], ['chipmodel'], ['velocity'], ['turnforces']] },
  L5: { main: 'refplane', sections: [undefined, ['kr2', 'rake2', 'flank2'], ['motions']], guide: [
    { title: '1. The parts', figs: ['toolparts'], en: 'Learn the names first: the rake face on top, two flank faces under it, two cutting edges, and the nose between them.', ar: 'احفظ الأسماء الأول: الـ rake face فوق، ووشّين flank تحته، وحافتين قطع، والـ nose بينهم.' },
    { title: '2. The planes', figs: ['planes3d'], en: 'We cannot measure an angle in the air. First we choose a plane that cuts the tool. $P_r$ is the view from above, and every other plane stands on it at 90°.', ar: 'مش هنعرف نقيس زاوية في الهوا. الأول بنختار مستوى بيقطع الـ tool. $P_r$ هو المنظر من فوق، وكل المستويات التانية واقفة عليه عمودي.' },
    { title: '3. The angles', figs: ['section'], en: 'Cut the tool with one of these planes and look at the cut. The rake angle γ is on top, the flank angle α (also called the relief or clearance angle) is at the side, and the wedge angle β is the metal between them.', ar: 'اقطع الـ tool بواحد من المستويات دي وبص على القطع. الـ rake γ فوق، والـ flank α (اسمها كمان relief أو clearance) على الجنب، والـ wedge β هو المعدن اللي بينهم.' },
  ] },
  L6: { main: 'formation', sections: [['chips3'], ['speeds6'], ['zones']] },
  L7: { main: 'wearmap', sections: [undefined, ['wearsec']] },
  L8: { main: 'speeds', sections: [['taylorline'], ['wearcurve']] },
  L9: { main: 'fluids', sections: [undefined, ['apply']] },
};
/** The small picture of each chapter in the chapter list. */
export const cover: Record<string, string> = { L1: 'op-milling', L2: 'machine', L4: 'merchant', L5: 'refplane', L6: 'chips3', L7: 'wearmap', L8: 'speeds', L9: 'fluids' };
/** Process animations: which one, its title, and where it stands on the Learn tab (after the key points, or in section 0, 1, 2...). */
export const motions: Record<string, { id: string; title: string; at: 'key' | number }[]> = {
  L1: [{ id: 'ops', title: 'What moves in each operation', at: 'key' }],
  L2: [{ id: 'counter', title: 'The counterweight', at: 'key' }, { id: 'collet', title: 'How the two collets close', at: 'key' }, { id: 'frame', title: 'Open and closed frame under load', at: 0 }, { id: 'chatter', title: 'Tool overhang and chatter', at: 2 }],
  L4: [{ id: 'shear', title: 'How the chip forms', at: 1 }],
  L5: [{ id: 'angles', title: 'What happens when an angle changes', at: 1 }, { id: 'milling', title: 'Up and down milling', at: 2 }],
  L6: [{ id: 'chips', title: 'Watch the three chips form', at: 0 }, { id: 'breaker', title: 'What a chip breaker does', at: 0 }, { id: 'speeds', title: 'The same cut at four speeds (m/min)', at: 1 }],
  L7: [{ id: 'mech', title: 'Watch the mechanisms', at: 0 }, { id: 'growth', title: 'Flank wear and crater wear grow with time', at: 1 }],
  L8: [{ id: 'taylor', title: 'From two tests to the Taylor line', at: 0 }, { id: 'three', title: 'Three tools, three speeds', at: 1 }],
  L9: [{ id: 'fill', title: 'Build the graph, one fluid at a time', at: 0 }, { id: 'flood', title: 'Two ways to flood the cut', at: 1 }],
};
