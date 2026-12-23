import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { calm } from '../anim/useCanvas';
import { stepsAr } from '../figures/ar';
import type { Fig } from '../figures/kit';
import { Cap } from '../lib/text';
import { Icon } from './Icon';

const shapes = 'path,circle,rect,ellipse', cl = (v: number) => Math.max(0, Math.min(1, v)), ease = (p: number) => p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
/** Sets how much of one step is drawn: lines run from start to end, fills and arrow heads fade in. */
function drawStep(g: Element, labels: Element, p: number) {
  const all = [...g.querySelectorAll<SVGElement>(shapes)].filter(e => !e.classList.contains('hatch') && !e.closest('defs,clipPath')), span = 1 / (1 + (all.length - 1) * .55);
  all.forEach((e, i) => {
    const q = cl((p - i * span * .55) / span), solid = /^[lb]\b/.test(e.getAttribute('class') ?? '') && !/\b(d|dsh|ghost)\b/.test(e.getAttribute('class')!);
    if (q >= 1) { e.removeAttribute('pathLength'); e.removeAttribute('style'); return; }
    if (!solid || q <= 0) { e.style.cssText = `opacity:${q}`; return; }
    e.setAttribute('pathLength', '1'); e.style.cssText = `stroke-dasharray:1 1;stroke-dashoffset:${1 - q};fill-opacity:${q * q}`;
  });
  g.querySelectorAll<SVGElement>('.hatch').forEach(e => { e.style.opacity = String(cl(p * 2 - 1)); });
  (labels as SVGElement).style.opacity = String(cl((p - .45) * 5));
}

/** The figure draws itself, one step at a time, with the English line and the Arabic under it. */
export function Player({ fig, label }: { fig: Fig; label: string }) {
  const n = fig.steps.length, box = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), bar = useRef<HTMLSpanElement>(null), at = useRef({ i: 0, s: 0 });
  const [i, setI] = useState(0), [on, setOn] = useState(true), [slow, setSlow] = useState(false), ar = stepsAr[fig.id];
  const html = useMemo(() => fig.steps.map(s => `<g>${s.draw()}</g>`).join('') + `<g class="labels">${fig.steps.map(s => `<g>${s.labels?.() ?? ''}</g>`).join('')}</g>`, [fig]);
  const len = slow ? 5 : 3;
  const paint = useCallback(() => {
    const root = svg.current; if (!root) return; const { i: k, s } = at.current, gs = root.children, ls = gs[n].children;
    for (let j = 0; j < n; j++) { const show = j <= k; (gs[j] as SVGElement).style.display = (ls[j] as SVGElement).style.display = show ? '' : 'none'; if (show) { const count = gs[j].querySelectorAll(shapes).length; drawStep(gs[j], ls[j], j < k || calm() ? 1 : ease(cl(s / (Math.min(.8, .35 + count * .05) * len)))); } }
    if (bar.current) bar.current.style.transform = `scaleX(${(k + cl(s / len)) / n})`;
  }, [n, len]);
  const go = (k: number, run = on) => { at.current = { i: Math.max(0, Math.min(n - 1, k)), s: run ? 0 : len }; setI(at.current.i); setOn(run); paint(); };
  useEffect(paint, [paint, html]);
  useEffect(() => {
    if (!on) return; let raf = 0, last = 0, seen = true;
    const tick = (now: number) => { raf = requestAnimationFrame(tick); const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; if (!seen) return;
      const a = at.current; a.s += dt; if (a.s >= len) { if (a.i < n - 1) { a.i++; a.s = 0; setI(a.i); } else { a.s = len; setOn(false); } } paint(); };
    const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }); io.observe(box.current!); raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [on, len, n, paint]);
  const end = i === n - 1 && !on;
  return <div className="player" ref={box}>
    <div className="sheet"><svg ref={svg} className="fig" viewBox={`0 0 ${fig.w} ${fig.h}`} role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: html }} /></div>
    <span className="line" aria-hidden="true"><span ref={bar} /></span>
    <div className="said" aria-live="polite"><p><b>{i + 1}</b> <Cap>{fig.steps[i].do}</Cap></p>{ar && <p className="ar" dir="rtl" lang="ar"><Cap>{ar[i]}</Cap></p>}</div>
    <div className="ctl"><button aria-label="Previous step" disabled={i === 0} onClick={() => go(i - 1)}><Icon name="prev" /></button>
      <button className="main" aria-label={on ? 'Pause' : 'Play'} onClick={() => end || (i === n - 1 && at.current.s >= len) ? go(0, true) : setOn(!on)}><Icon name={on ? 'pause' : 'play'} /></button>
      <button aria-label="Next step" disabled={i === n - 1} onClick={() => go(i + 1)}><Icon name="next" /></button>
      <button className="slow" aria-pressed={slow} onClick={() => setSlow(!slow)}>Slow</button></div>
  </div>;
}
