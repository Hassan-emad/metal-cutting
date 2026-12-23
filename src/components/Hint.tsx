import { useEffect, useId, useLayoutEffect, useState } from 'react';
import { set as save, useStored } from '../lib/store';
import { Icon } from './Icon';

const text = {
  figure: ['Tap the drawing to enlarge it. Play shows how to draw it.', 'اضغط على الرسمة تكبر. و Play بيرسمهالك خطوة خطوة.'],
  symbol: ['Tap any symbol in the text to read what it means.', 'اضغط على أي رمز في الكلام وهتعرف معناه.'],
  stage: ['Put your finger on the tool and move it. The tool turns.', 'حط صباعك على الـ tool وحركه، هيلف معاك.'],
} as const;
type Id = keyof typeof text;
const owner: Partial<Record<Id, string>> = {};
/** A hint is shown once, beside the first thing it is about, and never again after the first use. */
export function useHint(id: Id): [show: boolean, used: () => void] {
  const me = useId(), [used, set] = useStored('hint.' + id, false), [mine, setMine] = useState(false);
  useLayoutEffect(() => { if (!owner[id]) { owner[id] = me; setMine(true); } return () => { if (owner[id] === me) delete owner[id]; }; }, [id, me]);
  // Seen for a moment is enough: it does not come back on the next page.
  useEffect(() => { if (!mine || used) return; const t = Date.now(); return () => { if (Date.now() - t > 1500) save('hint.' + id, true); }; }, [mine, used, id]);
  return [mine && !used, () => { if (!used) set(true); }];
}
export const Hint = ({ id, onClose }: { id: Id; onClose: () => void }) => <div className="tip1" role="note"><div><p>{text[id][0]}</p><p className="ar" dir="rtl" lang="ar">{text[id][1]}</p></div><button onClick={onClose} aria-label="Close this hint"><Icon name="x" /></button></div>;
