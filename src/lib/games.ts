// Facts for the quick games. Everything comes from the lectures: L1-08 to L1-11, L6-02 to L6-13 and the fluid table of L9.
import l9 from '../../content/L9.json';

/** The seven steps in the order of slides L6-03 and L6-04. */
export const chipSteps = [
  { name: 'Relative motion', en: 'The tool and the workpiece move toward each other.' }, { name: 'Contact', en: 'The tool touches the metal and compresses it.' }, { name: 'Penetration', en: 'The cutting edge shears the metal.' },
  { name: 'Separation', en: 'The metal slips along the shear plane and the chip forms.' }, { name: 'Sliding', en: 'The chip moves up the tool face.' }, { name: 'Deformation', en: 'The crystals become longer.' }, { name: 'Friction', en: 'The chip presses and rubs on the tool face.' },
] as const;

export type Chip = 'cont' | 'bue' | 'disc';
export const chipCases: { chip: Chip; facts: [string, string][]; en: string; ar: string }[] = [
  { chip: 'cont', facts: [['Material', 'Aluminium'], ['Speed', 'High'], ['Rake angle', 'High']], en: 'A ductile metal at high speed with a high rake angle gives a continuous chip.', ar: 'معدن ductile بسرعة عالية و rake كبيرة: chip متصل.' },
  { chip: 'cont', facts: [['Material', 'Copper'], ['Speed', 'High'], ['Rake angle', 'High'], ['Feed and depth of cut', 'Low']], en: 'Ductile metal, high speed, high rake, low feed and depth: these are the conditions of a continuous chip.', ar: 'معدن ductile وسرعة عالية و rake كبيرة و feed وعمق قليلين: دي ظروف الـ continuous chip.' },
  { chip: 'cont', facts: [['Material', 'Mild steel'], ['Speed', 'High'], ['Rake angle', 'High'], ['Cutting fluid', 'Effective']], en: 'High speed, high rake and an effective fluid keep the friction low, so no edge builds up.', ar: 'السرعة العالية والـ rake الكبيرة والـ fluid الفعّال بيقللوا الاحتكاك، فمفيش built-up edge.' },
  { chip: 'bue', facts: [['Material', 'Ductile, fairly high friction'], ['Speed', 'Low'], ['Rake angle', 'Low']], en: 'Ductile metal with fairly high friction, at lower speed and lower rake, welds to the tip: a built-up edge.', ar: 'معدن ductile واحتكاك عالي شوية وسرعة أقل و rake أقل: المعدن بيلحم في الطرف ويعمل BUE.' },
  { chip: 'bue', facts: [['Material', 'Steel'], ['Speed', '20 m/min']], en: 'Slide 13: at 20 m/min steel builds an edge, and its fragments stay on the surface.', ar: 'شريحة 13: عند 20 m/min الـ steel بيعمل BUE، وقطع منها بتفضل على السطح.' },
  { chip: 'disc', facts: [['Material', 'Cast iron'], ['Rake angle', 'Low'], ['Depth of cut', 'Large']], en: 'A brittle metal with a low rake angle and a large depth of cut breaks into pieces.', ar: 'معدن brittle مع rake قليلة وعمق كبير: الـ chip بيتكسر قطع.' },
  { chip: 'disc', facts: [['Material', 'Bronze'], ['Rake angle', 'Low'], ['Depth of cut', 'Large']], en: 'Bronze is in the brittle group of the lecture, so the chip is discontinuous.', ar: 'الـ bronze في المحاضرة مع المعادن الـ brittle، فالـ chip متقطع.' },
  { chip: 'disc', facts: [['Material', 'Steel'], ['Speed', 'Below 2 m/min']], en: 'Slide 13: even steel gives a discontinuous chip below 2 m/min, with a scalloped surface.', ar: 'شريحة 13: حتى الـ steel تحت 2 m/min بيدي chip متقطع وسطح مموّج.' },
];

export type Mover = 'tool' | 'work';
export const moves: { id: string; name: string; cut: Mover; feed: Mover; en: string; ar: string }[] = [
  { id: 'turning', name: 'Turning', cut: 'work', feed: 'tool', en: 'On the lathe the work rotates and the tool feeds.', ar: 'في الـ lathe الشغلانة بتلف والـ tool بيعمل feed.' },
  { id: 'boring', name: 'Boring', cut: 'tool', feed: 'work', en: 'On the boring machine the tool rotates and the table feeds the work.', ar: 'في الـ boring machine الـ tool بيلف والـ table بيعمل feed للشغلانة.' },
  { id: 'drilling', name: 'Drilling', cut: 'tool', feed: 'tool', en: 'The drill makes both movements: it rotates and it feeds down.', ar: 'الـ drill بيعمل الحركتين: بيلف وبينزل.' },
  { id: 'milling', name: 'Milling', cut: 'tool', feed: 'work', en: 'The cutter rotates and the table feeds the work.', ar: 'الـ cutter بيلف والـ table بيعمل feed للشغلانة.' },
  { id: 'shaping', name: 'Shaping', cut: 'tool', feed: 'work', en: 'In the shaper the tool goes forward and back. The table feeds the work.', ar: 'في الـ shaper الـ tool رايح جاي، والـ table بيعمل feed للشغلانة.' },
  { id: 'planing', name: 'Planing', cut: 'work', feed: 'tool', en: 'In the planer the table with the work goes forward and back. The tool feeds.', ar: 'في الـ planer الـ table بالشغلانة رايح جاي، والـ tool بيعمل feed.' },
];

export const fluidNames = { soluble: 'Soluble oil', semi: 'Semi-synthetic', synthetic: 'Synthetic' } as const;
export type Fluid = keyof typeof fluidNames;
const table = l9.sections.find(s => 'table' in s)!.table as string[][], keys = Object.keys(fluidNames) as Fluid[];
/** One card for each cell of the lecture table that fits only one fluid. */
export const fluidFacts: { row: string; text: string; fluid: Fluid }[] = table.slice(1).flatMap(r => keys.map((fluid, i) => ({ row: r[0], text: r[i + 1], fluid })));
