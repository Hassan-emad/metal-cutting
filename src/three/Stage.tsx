import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { calm } from '../anim/useCanvas';
import { Hint, useHint } from '../components/Hint';
import type { P } from '../figures/kit';
import { camera, type Camera, type Scene, type View } from './view';
import type { Viewer } from './viewer';

interface Props { scene: Scene; view: View; /** labels and angle arcs, drawn over the picture */ over: (c: Camera) => string; label: string; onTap?: (p: P, c: Camera) => void; onFail?: () => void; /** plain SVG of the same picture, shown while 3D loads and if it cannot start */ still: (c: Camera) => string; hint?: string }
/** A 3D picture the student can turn: drag, arrow keys, or the buttons. */
export function Stage({ scene, view, over, label, onTap, still, hint = 'Drag to turn.' }: Props) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), svg = useRef<SVGSVGElement>(null), gl = useRef<Viewer | null>(null), v = useRef(view), raf = useRef(0), fn = useRef(over), st = useRef(still); fn.current = over; st.current = still;
  const [on, setOn] = useState<'wait' | 'yes' | 'no'>('wait'), size = useRef<[number, number]>([1, 1]);
  const paint = useCallback(() => { const [w, h] = size.current, s = svg.current; if (!s || w < 2) return; const c = camera(v.current, w, h); s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = (gl.current ? '' : st.current(c)) + fn.current(c); gl.current?.draw(v.current); }, []);
  useEffect(() => {
    let dead = false; const b = box.current!, ro = new ResizeObserver(() => { size.current = [b.clientWidth, b.clientHeight]; gl.current?.size(...size.current); paint(); }); ro.observe(b);
    import('./viewer').then(m => { if (dead) return; try { gl.current = new m.Viewer(cv.current!); gl.current.size(...size.current); gl.current.set(sc.current); setOn('yes'); } catch { setOn('no'); } paint(); }, () => { if (!dead) setOn('no'); });
    return () => { dead = true; ro.disconnect(); cancelAnimationFrame(raf.current); gl.current?.dispose(); gl.current = null; };
  }, [paint]);
  const sc = useRef(scene);
  useLayoutEffect(() => { sc.current = scene; gl.current?.set(scene); paint(); }, [scene, paint]);
  useLayoutEffect(paint);
  const glide = useCallback((to: View) => {
    cancelAnimationFrame(raf.current); const from = v.current; if (calm() || !gl.current) { v.current = to; paint(); return; }
    let t0 = 0; const turn = ((to.yaw - from.yaw + 540) % 360 + 360) % 360 - 180, mix = (a: number, b: number, k: number) => a + (b - a) * k;
    const tick = (t: number) => { t0 ||= t; const q = Math.min(1, (t - t0) / 650), k = q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2; v.current = q === 1 ? to : { yaw: from.yaw + turn * k, pitch: mix(from.pitch, to.pitch, k), r: mix(from.r, to.r, k), c: from.c.map((x, i) => mix(x, to.c[i], k)) as View['c'] }; paint(); if (q < 1) raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
  }, [paint]);
  const key = JSON.stringify(view); useEffect(() => { glide(JSON.parse(key)); }, [key, glide]);
  const turn = (x: number, y: number) => { cancelAnimationFrame(raf.current); v.current = { ...v.current, yaw: v.current.yaw + x, pitch: Math.max(-25, Math.min(90, v.current.pitch + y)) }; paint(); };
  const zoom = (k: number) => { v.current = { ...v.current, r: Math.max(50, Math.min(view.r * 1.6, v.current.r * k)) }; paint(); };
  const [tip, used] = useHint('stage');
  const fingers = useRef(new Map<number, P>()), moved = useRef(0);
  return <div className="stage" data-nosym>
    <div ref={box} className="view3d" tabIndex={0} role="application" aria-label={label + (on === 'yes' ? '. Use the arrow keys to turn it.' : '')}
      onKeyDown={e => { const m = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key]; if (m) { e.preventDefault(); if (tip) used(); turn(m[0], m[1]); } else if (e.key === '+' || e.key === '=') zoom(.88); else if (e.key === '-') zoom(1.14); }}
      onPointerDown={e => { if (fingers.current.size === 0) moved.current = 0; fingers.current.set(e.pointerId, [e.clientX, e.clientY]); e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => { const f = fingers.current, a = f.get(e.pointerId); if (!a) return; const b: P = [e.clientX, e.clientY], dx = b[0] - a[0], dy = b[1] - a[1];
        if (f.size > 1) { const o = [...f].find(x => x[0] !== e.pointerId)![1], d = (p: P) => Math.hypot(p[0] - o[0], p[1] - o[1]); zoom(d(a) / Math.max(1, d(b))); moved.current = 99; } else { moved.current += Math.hypot(dx, dy); if (moved.current > 5 && gl.current) { if (tip && moved.current > 40) used(); turn(-dx * .45, dy * .4); } }
        f.set(e.pointerId, b); }}
      onPointerUp={e => { fingers.current.delete(e.pointerId); if (moved.current <= 5 && onTap) { const r = box.current!.getBoundingClientRect(); onTap([e.clientX - r.left, e.clientY - r.top], camera(v.current, ...size.current)); } }} onPointerCancel={e => fingers.current.delete(e.pointerId)}>
      <canvas ref={cv} style={{ visibility: on === 'yes' ? 'visible' : 'hidden' }} /><svg ref={svg} className="fig" aria-hidden="true" /></div>
    {tip && on === 'yes' && <Hint id="stage" onClose={used} />}
    <div className="stagebar"><span>{on === 'no' ? 'This device cannot show 3D, so this is a still drawing.' : on === 'wait' ? 'Loading 3D…' : hint}</span>{on === 'yes' && <><button onClick={() => zoom(.84)} aria-label="Zoom in">+</button><button onClick={() => zoom(1.19)} aria-label="Zoom out">−</button><button onClick={() => glide(view)}>Reset</button></>}</div>
  </div>;
}
