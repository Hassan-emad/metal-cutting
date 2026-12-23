// Finds the labels of a figure, so the "Name it" game can hide them and ask for them.
import type { Fig, P } from './kit';
export interface Label { name: string; at: P; html: string; symbol: boolean }
const TEXT = /<text class="([sw]) ?([^"]*)"([^>]*) x="([-\d.]+)" y="([-\d.]+)" text-anchor="(\w+)" style="font-size:([\d.]+)px">(.*?)<\/text>/g;
export function labelsOf(f: Fig): { labels: Label[]; rest: string } {
  const all = f.steps.map(s => s.labels?.() ?? '').join(''), out: (Label & { x: string; y: number; z: number; key: string; wide: number })[] = [];
  for (const m of all.matchAll(TEXT)) {
    const [html, kind, cls, attr, x, ys, an, zs, inner] = m, y = +ys, z = +zs, sym = kind === 's' ? /data-s="([^"]+)"/.exec(attr)?.[1] : undefined, text = sym ?? inner.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' '), last = out[out.length - 1];
    const w = (sym ? text.replace('_', '').length * .5 : text.length * .54) * z, cx = +x + (an === 'start' ? w / 2 : an === 'end' ? -w / 2 : 0);
    if (!sym && last && !last.symbol && last.key === cls + an && last.x === x && Math.abs(y - last.y - z * 1.18) < .3) { last.name += ' ' + text; last.html += html; last.at = [w > last.wide ? cx : last.at[0], last.at[1] + z * .59]; last.y = y; last.wide = Math.max(w, last.wide); continue; }
    out.push({ name: text, at: [cx, y - z * .34], html, symbol: !!sym, x, y, z, key: cls + an, wide: w });
  }
  return { labels: out.map(({ name, at, html, symbol }) => ({ name, at, html, symbol })), rest: all.replace(TEXT, '') };
}
export const nameable = new Set(['merchant', 'cut-a', 'cut-b', 'refplane', 'section-o', 'section-f', 'section-p', 'machine', 'zones', 'wearmap', 'wearcurve', 'fluids', 'toolparts']);
