// Remembers the place on the page. Back and reload return to it, and so does "Continue".
import { get, set } from './store';
export interface Last { id: string; tab: string; item?: string; y?: number }
let back = false, busy = 0, timer = 0, resume: number | undefined, moves = 0;
const stop = () => { cancelAnimationFrame(busy); busy = 0; };
/** Called when the student presses Continue: the next page opens at the saved place. */
export const resumeAt = (y?: number) => { resume = y; };
/** True when the page before this one is also a page of this site. */
export const canGoBack = () => moves > 0;
/** After a page opens: go back to the saved place, or to the top. */
export function goToPlace() {
  clearTimeout(timer); stop(); const y = (history.state as { y?: number } | null)?.y ?? resume ?? 0; resume = undefined; back = y > 0;
  if (!y) { scrollTo(0, 0); return; }
  const end = performance.now() + 2500, tick = () => { const room = document.documentElement.scrollHeight - innerHeight; if (room >= y || performance.now() > end) { scrollTo(0, y); busy = 0; } else busy = requestAnimationFrame(tick); };
  busy = requestAnimationFrame(tick);
}
/** True when this page opened at a saved place. */
export const restored = () => back;
const save = () => { if (busy) return; const y = Math.round(scrollY); try { history.replaceState({ ...history.state, y }, ''); } catch { /* too many calls in a short time: the next one will do */ } const l = get<Last | null>('last', null); if (l && document.querySelector('main[data-ch]:not([data-ch=""])')) set('last', { ...l, y }); };
export function watchPlace() {
  history.scrollRestoration = 'manual';
  let was = 0; const root = document.documentElement;
  // On a phone the header comes back as soon as the page moves up.
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - was) > 6 || y < 64) { root.classList.toggle('down', y > was && y > 64); was = y; } clearTimeout(timer); timer = window.setTimeout(save, 200); }, { passive: true });
  addEventListener('hashchange', () => { clearTimeout(timer); moves++; });
  (['wheel', 'touchstart', 'keydown'] as const).forEach(e => addEventListener(e, stop, { passive: true }));
}
/** A new chapter, step or lesson: saved at once. */
export const setLast = (l: Last) => { const o = get<Last | null>('last', null); set('last', o && o.id === l.id && o.tab === l.tab && o.item === l.item ? o : l); };
