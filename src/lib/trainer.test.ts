import { describe, expect, it } from 'vitest';
import { check, newProblem, type Kind, type Trap } from './trainer';
const seeded = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
describe.each(['forces', 'power', 'taylor'] as Kind[])('trainer %s', k => {
  it('gives sensible numbers 500 times', () => { for (let i = 1; i <= 500; i++) { const p = newProblem(k, seeded(i * 7919)); expect(p.text + p.steps.map(s => s.tex).join()).not.toMatch(/NaN|Infinity|undefined|\d\.\d{5,}/);
    for (const s of p.steps) { expect(s.v, s.sym).toBeGreaterThan(0); expect(check(s, +s.v.toFixed(s.dp)), s.sym).toBe('right'); expect(s.tex, s.sym).toContain(s.v.toFixed(s.dp)); for (const t of s.traps ?? []) { const c = check(s, t.v); if (c !== 'right') expect((c as Trap).en).toBeTruthy(); } }
    const v = (s: string) => p.steps.find(x => x.sym === s)?.v; if (k === 'forces') { expect(v('r')).toBeLessThan(1); expect(v('μ')).toBeLessThan(1.8); expect(v('φ')).toBeLessThan(70); } if (k === 'taylor') { const [T1, T2] = [...p.text.matchAll(/life is (\d+) min/g)].map(m => +m[1]); expect(v('T')).toBeLessThan(T1); expect(v('T')).toBeGreaterThan(T2); } } });
});
it('recognises the plus in N', () => { const p = newProblem('forces', seeded(99)), mu = p.steps.find(s => s.sym === 'μ')!, c = check(mu, mu.traps![0].v) as Trap; expect(c.en).toContain('minus'); });
