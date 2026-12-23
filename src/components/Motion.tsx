import { useCallback, useEffect, useRef, useState } from 'react';
import { calm } from '../anim/useCanvas';
import type { Anim, Values } from '../anim/motion';
import { Cap, Rich } from '../lib/text';
import { Choice, Slider } from './Slider';
import { Icon } from './Icon';

const sayAt = (a: Anim, t: number) => a.say.reduce((k, s, i) => t >= s.at ? i : k, 0);
const Caption = ({ a, i }: { a: Anim; i: number }) => <><p><Cap>{a.say[i].en}</Cap></p><p className="ar" dir="rtl" lang="ar"><Cap>{a.say[i].ar}</Cap></p></>;
const Still = ({ a, v, t }: { a: Anim; v: Values; t: number }) => <div className="paper"><svg className="fig" viewBox={`0 0 ${a.w} ${a.h}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: a.draw(t, v) }} /></div>;

/** A process that really moves. It starts when the student presses play and stops off screen. With reduced motion it shows its key pictures. */
export function Motion({ title, anims, plain = false }: { title: string; anims: Anim[]; /** the page already has this title */ plain?: boolean }) {
  const [k, setK] = useState(0), a = anims[k];
  return <figure className="motion" data-nosym><figcaption className={plain ? 'sr-only' : ''}><Icon name="play" />{title}</figcaption>{anims.length > 1 && <Choice label={title} value={a.id} options={anims.map(x => [x.id, x.title] as const)} onChange={id => setK(anims.findIndex(x => x.id === id))} />}<One key={a.id} a={a} auto={false} /></figure>;
}
function One({ a }: { a: Anim; auto: boolean }) {
  const still = calm(), first = a.say[0].key, svg = useRef<SVGSVGElement>(null), bar = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null), t = useRef(first), started = useRef(false);
  const [on, setOn] = useState(false), [slow, setSlow] = useState(false), [i, setI] = useState(0), [v, setV] = useState<Values>(() => Object.fromEntries((a.controls ?? []).map(c => [c.k, c.start]))), vals = useRef(v); vals.current = v;
  const paint = useCallback(() => { if (svg.current) svg.current.innerHTML = a.draw(t.current, vals.current); if (bar.current) bar.current.value = String(Math.round(t.current * 1000)); setI(sayAt(a, t.current)); }, [a]);
  useEffect(paint, [paint, v]);
  useEffect(() => {
    if (!on) return; let raf = 0, last = 0, seen = true;
    const tick = (now: number) => { raf = requestAnimationFrame(tick); const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; if (!seen) return;
      t.current += dt / a.time / (slow ? 2.5 : 1); if (t.current >= 1) { if (a.once) { t.current = 1; setOn(false); } else t.current %= 1; } paint(); };
    const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }); io.observe(box.current!); raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [on, slow, a, paint]);
  const toggle = () => { if (!on && (!started.current || t.current >= 1)) { t.current = 0; started.current = true; } setOn(!on); };
  const sliders = a.controls && <div className="mctl">{a.controls.map(c => <Slider key={c.k} label={c.label} value={v[c.k]} min={c.min} max={c.max} step={c.step} unit={c.unit} digits={c.digits} onChange={x => setV({ ...v, [c.k]: x })} />)}{a.note && <p className="sum" aria-live="polite">{a.note(v).map(n => <span key={n}><Rich>{`$${n}$`}</Rich></span>)}</p>}</div>;
  if (still) return <><ol className="keys">{a.say.map((s, j) => <li key={j}><Still a={a} v={v} t={s.key} /><div className="said"><Caption a={a} i={j} /></div></li>)}</ol>{sliders}</>;
  return <div ref={box}><div className="sheet"><button className="paper" onClick={toggle} aria-label={on ? 'Pause' : 'Play'}><svg ref={svg} className="fig" viewBox={`0 0 ${a.w} ${a.h}`} aria-hidden="true" /></button></div>
    <div className="ctl"><button className="main" aria-label={on ? 'Pause' : 'Play'} onClick={toggle}><Icon name={on ? 'pause' : 'play'} /></button><input ref={bar} type="range" min={0} max={1000} defaultValue={first * 1000} aria-label="Move through the animation" onChange={e => { setOn(false); started.current = true; t.current = +e.target.value / 1000; paint(); }} /><button className="slow" aria-pressed={slow} onClick={() => setSlow(!slow)}>Slow</button></div>
    <div className="said"><Caption a={a} i={i} /></div>{sliders}</div>;
}
