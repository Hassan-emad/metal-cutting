import { memo, useMemo, useRef, useState } from 'react';
import { stepsAr } from '../figures/ar';
import { chapterOf } from '../figures';
import { notice } from '../figures/notice';
import { render, renderPanel, type Fig } from '../figures/kit';
import { link } from '../lib/route';
import { Cap } from '../lib/text';
import { Hint, useHint } from './Hint';
import { Icon } from './Icon';
import { Player } from './Player';

export const alt = (f: Fig) => f.title.replace(/_/g, '');
export const FigSvg = memo(({ fig }: { fig: Fig }) => { const h = useMemo(() => render(fig), [fig]); return <svg className="fig" viewBox={`0 0 ${fig.w} ${fig.h}`} role="img" aria-label={alt(fig)} dangerouslySetInnerHTML={{ __html: h }} />; });
export const Panel = memo(({ fig, k }: { fig: Fig; k: number }) => { const h = useMemo(() => renderPanel(fig, k), [fig, k]); return <svg className="fig" viewBox={`0 0 ${fig.w} ${fig.h}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: h }} />; });
/** A figure step: the English line, and the Arabic beside it or below it. */
export const Step = ({ fig, i }: { fig: Fig; i: number }) => <><p><b>{i + 1}</b><span><Cap>{fig.steps[i].do}</Cap></span></p>{stepsAr[fig.id]?.[i] && <p className="ar" dir="rtl" lang="ar"><Cap>{stepsAr[fig.id][i]}</Cap></p>}</>;

/** A figure with two actions: Play, and Practise drawing (a page of its own). Tap the figure to enlarge it. */
export function FigureCard({ fig, quiet = false }: { fig: Fig; /** no buttons: inside an activity that is not about drawing */ quiet?: boolean }) {
  const [play, setPlay] = useState(false), dlg = useRef<HTMLDialogElement>(null), [open, setOpen] = useState(false), [hint, used] = useHint('figure'), ch = chapterOf(fig.id);
  return (
    <figure className="figure">
      {play ? <Player fig={fig} label={alt(fig)} /> : <div className="sheet"><button className="paper" onClick={() => { used(); setOpen(true); dlg.current?.showModal(); }} aria-label={'Enlarge: ' + alt(fig)}><FigSvg fig={fig} /></button></div>}
      {hint && !quiet && <Hint id="figure" onClose={used} />}
      <figcaption><Cap>{fig.title}</Cap></figcaption>
      {!play && notice[fig.id] && <div className="notice"><p><b>What to notice.</b> <Cap>{notice[fig.id][0]}</Cap></p><p className="ar" dir="rtl" lang="ar"><Cap>{notice[fig.id][1]}</Cap></p></div>}
      {!quiet && <div className="acts">{fig.steps.length > 1 && <button className="btn" aria-pressed={play} onClick={() => { used(); setPlay(!play); }}><Icon name={play ? 'x' : 'play'} /><span>{play ? 'Stop' : 'Play'}<small dir="rtl" lang="ar">{play ? 'ارجع للرسمة' : 'شغّل الرسم'}</small></span></button>}
        {ch && <a className="btn" href={link(ch, 'draw', fig.id)} onClick={used}><Icon name="pen" /><span>Practise drawing<small dir="rtl" lang="ar">اتدرب ترسمها</small></span></a>}</div>}
      <dialog ref={dlg} className="full" aria-label={alt(fig)} onClose={() => setOpen(false)} onClick={e => { if (e.target === dlg.current) dlg.current?.close(); }}>
        <button className="btn sq" aria-label="Close" onClick={() => dlg.current?.close()}><Icon name="x" /></button>{open && <FigSvg fig={fig} />}
      </dialog>
    </figure>);
}
