import { useEffect, useState } from 'react';
import { set as save } from '../lib/store';
import { symbolOf, symbols } from '../lib/symbols';
import { Ar, Cap, Rich } from '../lib/text';
import { Icon } from './Icon';
import { usePop } from './usePop';

const nice = (k: string) => k.replace(/^(HP|VB)_(\w+)$/, '$1_$2');
/** One card for the whole site. Tap a symbol, in text or in a figure, to read what it means in this chapter. */
export function Symbols() {
  const pop = usePop(), [now, set] = useState<{ ch: string; key?: string }>();
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const t = e.target as Element, all = t.closest('[data-symbols]'), hit = t.closest<HTMLElement>('[data-s]'), ch = (hit ?? all)?.closest<HTMLElement>('[data-ch]')?.dataset.ch ?? '';
      if (all) { set({ ch }); pop.show(); return; }
      if (!hit || !hit.dataset.s || /^\d+$/.test(hit.dataset.s) || t.closest('[data-nosym], .quiz button, .thumb, .qh, .choice, label, a') || !symbolOf(ch, hit.dataset.s)) return;
      e.preventDefault(); e.stopPropagation(); save('hint.symbol', true); set({ ch, key: hit.dataset.s }); pop.show();
    };
    document.addEventListener('click', click, true); return () => document.removeEventListener('click', click, true);
  }, []);
  const one = now?.key ? symbolOf(now.ch, now.key) : undefined, list = now && !now.key ? Object.entries(symbols[now.ch] ?? {}) : [];
  return <div ref={pop.box} {...pop.props} className={'symcard' + (list.length ? ' all' : '')} role="dialog" aria-label="Symbol" data-nosym>
    <button className="btn sq" aria-label="Close" onClick={() => pop.hide()}><Icon name="x" /></button>
    {one && <><p className="symh"><b><Cap>{now!.key!.replace(/[{}]/g, '')}</Cap></b><strong>{one.name}</strong><small>in {now!.ch}</small></p><p><Rich>{one.en}</Rich></p><Ar>{one.ar}</Ar>{one.warn && <div className="symw"><p><b>Watch out.</b> <Rich>{one.warn[0]}</Rich></p><Ar>{one.warn[1]}</Ar></div>}</>}
    {list.length > 0 && <><h2>Symbols in {now!.ch}</h2><dl>{list.map(([k, v]) => <div key={k}><dt><Cap>{nice(k)}</Cap></dt><dd><strong>{v.name}</strong><span><Rich>{v.en}</Rich></span>{v.warn && <span className="symw2"><Rich>{v.warn[0]}</Rich></span>}<Ar>{v.ar}</Ar></dd></div>)}</dl></>}
  </div>;
}
