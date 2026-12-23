// Drawing kit for all figures. Shapes return SVG strings, so a figure can be shown whole, step by step, or drawn stroke by stroke.
// Colour meaning: cf blue = cutting force or cutting speed; fr red = friction or feed; sh green = shear. Ink for objects.
export type P = [number, number];
export interface Step { do: string; draw: () => string; labels?: () => string; /** labels for the small panel when the normal ones do not fit */ small?: () => string }
export interface Fig { id: string; title: string; w: number; h: number; steps: Step[]; slide: string }

const D = Math.PI / 180;
export const r1 = (n: number) => Math.round(n * 10) / 10;
export const cosd = (a: number) => Math.cos(a * D), sind = (a: number) => Math.sin(a * D), tand = (a: number) => Math.tan(a * D);
/** Point at distance d from p, angle in degrees counter-clockwise from +x (y up). */
export const at = (p: P, a: number, d: number): P => [p[0] + d * cosd(a), p[1] - d * sind(a)];
export const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const off = (p: P, x: number, y: number): P => [p[0] + x, p[1] + y];

let scale = { head: 1, text: 1, w: 0 }, uid = 0;
/** In the small panels, labels are larger: keep them inside the picture. */
const fit = (x: number, an: string, w: number) => {
  if (!scale.w) return x;
  const l = an === 'start' ? 0 : an === 'end' ? w : w / 2, m = 5;
  return Math.max(m + l, Math.min(scale.w - m - (w - l), x));
};
export const pathOf = (p: P[], close = false) => 'M' + p.map(a => a.map(r1).join(' ')).join('L') + (close ? 'Z' : '');
export const path = (d: string, c = '') => `<path class="l ${c}" d="${d}"/>`;
export const line = (a: P, b: P, c = '') => path(pathOf([a, b]), c);
export const poly = (p: P[], c = '') => path(pathOf(p), c);
export const circle = (c: P, r: number, k = '') => `<circle class="l ${k}" cx="${r1(c[0])}" cy="${r1(c[1])}" r="${r1(r)}"/>`;
export const dot = (c: P, r = 3.2, k = '') => `<circle class="h ${k}" cx="${r1(c[0])}" cy="${r1(c[1])}" r="${r}"/>`;
/** Filled body: work, chip, tool, white, heat. */
export const body = (d: string | P[], c = 'work') => `<path class="b ${c}" d="${typeof d === 'string' ? d : pathOf(d, true)}"/>`;
export const rect = (x: number, y: number, w: number, h: number, c = 'work', r = 0) => `<rect class="b ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const headAt = (b: P, an: number, c: string, k: number) => {
  const h = 14 * k, w = 4.8 * k, q = (d: number, s: number): P => [b[0] - d * Math.cos(an) + s * Math.sin(an), b[1] - d * Math.sin(an) - s * Math.cos(an)];
  return `<path class="h ${c}" d="${pathOf([b, q(h, w), q(h, -w)], true)}"/>`;
};
export const arrow = (a: P, b: P, c = '', k = 1) => {
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]), s = k * scale.head, e: P = [b[0] - 11 * s * Math.cos(an), b[1] - 11 * s * Math.sin(an)];
  return `<g class="v ${c}">${line(a, e)}${headAt(b, an, '', s)}</g>`;
};
/** Thin dimension line with a small head at both ends. */
export const dim = (a: P, b: P, c = '') => {
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return `<g class="v ${c}">${line(a, b, 't')}${headAt(b, an, '', .62 * scale.head)}${headAt(a, an + Math.PI, '', .62 * scale.head)}</g>`;
};
/** Arc from angle a to b, counter-clockwise when b > a. */
export const arc = (p: P, r: number, a: number, b: number, c = '') => {
  const s = at(p, a, r), e = at(p, b, r);
  return path(`M${s.map(r1).join(' ')}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${e.map(r1).join(' ')}`, 'a ' + c);
};
/** Rotation arrow on an ellipse. */
export const spin = (p: P, rx: number, ry: number, a: number, b: number, c = 'cf') => {
  const q = (t: number): P => [p[0] + rx * cosd(t), p[1] - ry * sind(t)], s = q(a), dir = b > a ? 1 : -1, k = scale.head;
  const back = q(b - dir * (11 * k) / ((rx + ry) / 2) / D), e = q(b), an = Math.atan2(e[1] - back[1], e[0] - back[0]);
  return `<g class="v ${c}">${path(`M${s.map(r1).join(' ')}A${rx} ${ry} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${back.map(r1).join(' ')}`)}${headAt(e, an, '', k)}</g>`;
};
export const right = (p: P, a: number, b: number, s = 11) => { const u = at(p, a, s), w = at(p, b, s); return poly([u, [u[0] + w[0] - p[0], u[1] + w[1] - p[1]], w], 't'); };
/** Hatching clipped to a shape. */
export const hatch = (d: string | P[], angle = 45, gap = 9) => {
  const id = 'ht' + uid++;
  return `<defs><pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${-angle})"><path class="hatch" d="M0 ${gap / 2}H${gap}"/></pattern></defs><path d="${typeof d === 'string' ? d : pathOf(d, true)}" fill="url(#${id})"/>`;
};
/** Direction out of the page (dot) or into it (cross). */
export const outOf = (p: P, c = 'cf', r = 8) => `<g class="v ${c}">${`<circle class="l wf" cx="${p[0]}" cy="${p[1]}" r="${r}"/>`}${dot(p, 2.8)}</g>`;
export const into = (p: P, c = 'fr', r = 8) => { const k = r * .68; return `<g class="v ${c}"><circle class="l wf" cx="${p[0]}" cy="${p[1]}" r="${r}"/>${line(off(p, -k, -k), off(p, k, k))}${line(off(p, k, -k), off(p, -k, k))}</g>`; };

type Anchor = 'start' | 'middle' | 'end';
/** Math symbol: "F_c" puts c as a subscript. */
export const sym = (x: number, y: number, t: string, c = '', an: Anchor = 'middle', size = 21) => {
  const z = size * scale.text, [b, s] = t.split('_');
  x = fit(x, an, (b.length * .62 + (s?.length ?? 0) * .45) * z);
  return `<text class="s ${c}" data-s="${t}" x="${r1(x)}" y="${r1(y)}" text-anchor="${an}" style="font-size:${r1(z)}px">${b}${s ? `<tspan${/^\d/.test(s) ? ' class="d"' : ''} dy="${r1(z * .24)}" style="font-size:${r1(z * .7)}px">${s}</tspan>` : ''}</text>`;
};
/** Word label. "|" starts a new line. */
export const word = (x: number, y: number, t: string, an: Anchor = 'middle', c = '', size = 16) => {
  const z = size * scale.text;
  return t.split('|').map((s, i) => `<text class="w ${c}" x="${r1(fit(x, an, s.replace(/<[^>]+>|&\w+;/g, 'x').length * z * .54))}" y="${r1(y + i * z * 1.18)}" text-anchor="${an}" style="font-size:${r1(z)}px">${s}</text>`).join('');
};
export const lead = (a: P, b: P) => line(a, b, 't lead');

export const render = (f: Fig) => f.steps.map((s, i) => `<g data-s="${i}">${s.draw()}</g>`).join('') + `<g class="labels">${f.steps.map((s, i) => `<g data-s="${i}">${s.labels?.() ?? ''}</g>`).join('')}</g>`;
export const renderPanel = (f: Fig, k: number) => {
  scale = { head: 1.5, text: f.w > 320 ? 1.5 : 1.25, w: f.w };
  try {
    const s = f.steps[k];
    return `<g class="old">${f.steps.slice(0, k).map(x => x.draw()).join('')}</g><g class="new">${s.draw()}</g>${(s.small ?? s.labels)?.() ?? ''}`;
  } finally { scale = { head: 1, text: 1, w: 0 }; }
};
