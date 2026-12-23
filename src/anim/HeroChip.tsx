import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { drawChip, type Ink } from './chip';
import { calm, useCanvas } from './useCanvas';

const SPEED = 62;
/** The home page picture: a chip that forms, curls, breaks and starts again. */
export function HeroChip({ theme }: { theme: string }) {
  const [on, setOn] = useState(true);
  const ink = useMemo(() => { const s = getComputedStyle(document.documentElement), g = (k: string) => s.getPropertyValue('--c-' + k).trim(); return { line: g('line'), work: g('work'), chip: g('chip'), tool: g('tool'), mark: g('mark'), shear: g('shear'), text: g('text') } as Ink; }, [theme]);
  const ref = useCanvas((x, w, h, s) => { const wide = w > 860; drawChip(x, { w, h, tx: w * (wide ? .72 : .6), ty: h - (wide ? 92 : 62), t: wide ? 46 : 27, al: 14, r: .55, dist: s * SPEED * (wide ? 1 : .6), speed: SPEED * (wide ? 1 : .6), labels: true, line: wide ? 2.6 : 2 }, ink); }, on, 5);
  return <><canvas ref={ref} className="chipart" role="img" aria-label="A chip forming in front of a cutting tool. It slides up the tool face, curls and breaks." />
    {!calm() && <button className="hold" aria-label={on ? 'Pause the animation' : 'Play the animation'} onClick={() => setOn(!on)}><Icon name={on ? 'pause' : 'play'} /></button>}</>;
}
