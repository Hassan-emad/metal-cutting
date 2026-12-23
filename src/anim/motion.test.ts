// Every animation is drawn at many moments, and the physics of each one is measured.
import { describe, expect, it } from 'vitest';
import { motions } from '../lib/extra';
import { shearAngle } from '../lib/calc';
import { LIFE, wear3 } from './L8';
import { angleSum, chipSize, comma } from './L5';
import { amplitude, bend, chain, overhang } from './L2';
import { BREAK, bueSize } from './L6';
import { flow, loadMotion, type Anim } from './motion';

const ids = Object.keys(motions), sets = await Promise.all(ids.map(loadMotion));
const all: [string, Anim][] = sets.flatMap((s, i) => Object.values(s).flat().map(a => [`${ids[i]} ${a.id}`, a] as [string, Anim]));

it('has every animation that a chapter asks for', () => ids.forEach((id, i) => motions[id].forEach(m => expect(sets[i][m.id], `${id} ${m.id}`).toBeTruthy())));
describe.each(all)('%s', (_, a) => {
  it('draws every moment without a broken number, with its labels inside the picture', () => {
    const corners = (a.controls ?? []).reduce<Record<string, number>[]>((l, c) => l.flatMap(v => [c.min, c.start, c.max].map(x => ({ ...v, [c.k]: x }))), [{}]);
    for (const v of corners) for (let t = 0; t <= 1.0001; t += .02) {
      const s = a.draw(Math.min(t, 1), v); expect(s).not.toMatch(/NaN|undefined|Infinity/);
      for (const m of s.matchAll(/<text class="([sw])[^>]* x="([-\d.]+)" y="([-\d.]+)" text-anchor="(\w+)" style="font-size:([\d.]+)px">(.*?)<\/text>/g)) {
        if (m[6] === 'Cooling intensity') continue; // turned by 90°
        const w = m[6].replace(/<[^>]+>|&\w+;/g, 'x').length * +m[5] * (m[1] === 's' ? .45 : .5), l = +m[2] - (m[4] === 'end' ? w : m[4] === 'middle' ? w / 2 : 0);
        expect(l, `${m[6]} left at ${t.toFixed(2)}`).toBeGreaterThan(-3); expect(l + w, `${m[6]} right at ${t.toFixed(2)}`).toBeLessThan(a.w + 3); expect(+m[3]).toBeGreaterThan(8); expect(+m[3]).toBeLessThan(a.h + 2);
      }
    }
  });
  it('has captions in order, in English and Arabic', () => { expect(a.say[0].at).toBe(0); a.say.forEach((s, i) => { expect(s.en.length).toBeGreaterThan(12); expect(s.ar).toMatch(/[\u0600-\u06ff]/); expect(s.key).toBeGreaterThanOrEqual(s.at); expect(s.key).toBeLessThanOrEqual(a.say[i + 1]?.at ?? 1); }); });
  it('joins its end to its start', () => { if (!a.once) { const v = Object.fromEntries((a.controls ?? []).map(c => [c.k, c.start])), body = (s: string) => s.replace(/<text.*?<\/text>/g, '').length; expect(Math.abs(body(a.draw(0, v)) - body(a.draw(1, v))) / body(a.draw(0, v))).toBeLessThan(.45); } });
});
describe('chip on the shear plane', () => {
  it.each([[0, .35], [12, .5], [30, .9], [16, .62]])('α = %d, r = %d: v_f = r v_c, t_c = t / r, and the mark bends on the plane', (al, r) => {
    const f = flow({ T: [200, 200], al, r, t: 30, dist: 0 }), d = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    expect(d(f.at(-300, 10), f.at(-290, 10))).toBeCloseTo(10, 6); expect(d(f.at(40, 10), f.at(50, 10))).toBeCloseTo(10 * r, 6);
    const n = f.n, a = f.at(40, 0), b = f.at(40, 30); expect((b[0] - a[0]) * n[0] + (b[1] - a[1]) * n[1]).toBeCloseTo(30 / r, 6);
    const y = 12, on = f.at(-y * f.cot, y); expect(Math.atan2(200 - on[1], 200 - on[0]) * 180 / Math.PI).toBeCloseTo(shearAngle(r, al), 6);
  });
});
describe('facts from the lectures', () => {
  it('T3 < T2 < T1, and every tool reaches the permissible wear exactly at its life', () => { expect(LIFE[2]).toBeLessThan(LIFE[1]); expect(LIFE[1]).toBeLessThan(LIFE[0]); [0, 1, 2].forEach(i => expect(wear3(LIFE[i], i)).toBeCloseTo(1, 2)); for (let x = 4; x < 60; x += 4) { expect(wear3(x, 2)).toBeGreaterThan(wear3(x, 1)); expect(wear3(x, 1)).toBeGreaterThan(wear3(x, 0)); } });
  it('α + β + γ = 90° at every moment', () => { for (let t = 0; t <= 1; t += .01) { const { al, be, ga } = angleSum(t); expect(al + be + ga).toBeCloseTo(90, 9); } });
  it('a smaller κr gives a thinner and wider chip with the same area', () => { const a = chipSize(88), b = chipSize(32); expect(b.h).toBeLessThan(a.h); expect(b.b).toBeGreaterThan(a.b); expect(a.h * a.b).toBeCloseTo(b.h * b.b, 6); });
  it('up milling starts thin, down milling starts thick', () => { expect(comma(1, true)).toBeLessThan(comma(40, true)); expect(comma(1, false)).toBeGreaterThan(comma(40, false)); });
  it('the headstock and the counterweight move by the same distance, opposite ways', () => { for (let t = 0; t <= 1; t += .1) { const c = chain(t); expect(c.head + c.weight).toBeCloseTo(266, 9); } });
  it('the open frame deforms more, and a longer overhang vibrates more', () => { expect(bend(1).open).toBeGreaterThan(bend(1).closed * 3); expect(amplitude(overhang(.8))).toBeGreaterThan(amplitude(overhang(.2)) * 5); });
  it('the built-up edge grows until it breaks off', () => { expect(bueSize(.5)).toBeGreaterThan(bueSize(.2)); expect(bueSize(BREAK + .01)).toBeLessThan(.2); });
});
