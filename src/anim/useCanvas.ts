import { useEffect, useRef } from 'react';
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Runs draw(ctx, w, h, seconds) at screen speed. Stops off screen, when paused, and for reduced motion (one still picture). */
export function useCanvas(draw: (x: CanvasRenderingContext2D, w: number, h: number, t: number) => void, playing: boolean, start = 0) {
  const ref = useRef<HTMLCanvasElement>(null), d = useRef(draw), t = useRef(start); d.current = draw;
  const paint = () => { const c = ref.current, x = c?.getContext('2d'); if (!c || !x) return; const w = c.clientWidth, h = c.clientHeight, k = Math.min(devicePixelRatio || 1, 2); if (!w) return;
    if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); } x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h); d.current(x, w, h, t.current); };
  useEffect(() => { paint(); });
  useEffect(() => {
    const c = ref.current!, ro = new ResizeObserver(paint); ro.observe(c); document.fonts?.ready.then(paint);
    if (!playing || calm()) return () => ro.disconnect();
    let raf = 0, last = 0, on = false;
    const tick = (now: number) => { t.current += Math.min(.05, last ? (now - last) / 1000 : 0); last = now; paint(); raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(e => { const n = e[e.length - 1].isIntersecting; if (n && !on) { last = 0; raf = requestAnimationFrame(tick); } else if (!n) cancelAnimationFrame(raf); on = n; }); io.observe(c);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [playing]);
  return ref;
}
