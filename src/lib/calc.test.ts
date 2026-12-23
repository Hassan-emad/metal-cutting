import { describe, expect, it } from 'vitest';
import cases from '../../content/test-cases.json';
import { liveRange, moveLive, problem1, stops, type Live, removalRate, rpm, solveOrthogonal, taylorFromPoints, taylorLife, taylorSpeed } from './calc';

const near = (got: number, want: number) => expect(Math.abs(got - want)).toBeLessThanOrEqual(Math.max(6e-6, Math.abs(want) * 2e-5));

describe.each(cases.orthogonal)('$name', ({ given, expected }) => {
  const res = solveOrthogonal(given) as unknown as Record<string, number>;
  it.each(Object.entries(expected))('%s', (key, want) => near(res[key], want as number));
  it('both force pairs have the same resultant', () => {
    near(Math.hypot(res.F, res.N), res.R);
    near(Math.hypot(res.Fs, res.Fn), res.R);
  });
});

describe('Taylor tool life', () => {
  const [a, b] = cases.taylor.points as [number, number][];
  const { n, C } = taylorFromPoints(a, b);
  it('n and C', () => { near(n, cases.taylor.n); near(C, cases.taylor.C); });
  it('life at 167 m/min', () => near(taylorLife(167, n, C), cases.taylor.lifeAt167));
  it('speed for 25 min', () => near(taylorSpeed(25, n, C), cases.taylor.speedAt25));
  it('lecture example 1', () => expect(taylorSpeed(60, 0.15, 150)).toBeCloseTo(81.16, 2));
  it('lecture example 2', () => { expect(taylorSpeed(30, 0.08, 170)).toBeCloseTo(129.5, 1); expect(taylorSpeed(30, 0.16, 400)).toBeCloseTo(232.1, 1); });
});

describe('Sheet 2 problem 3', () => {
  it('rpm uses the diameter', () => expect(Math.round(rpm(175, 3.5))).toBe(191));
  it('removal rate', () => expect(removalRate(0.2, 0.01, 175)).toBeCloseTo(4.2, 6));
});

describe('live Merchant circle', () => {
  it('starts with the exact numbers of sheet problem 1', () => {
    const got = solveOrthogonal(problem1) as unknown as Record<string, number>, want = cases.orthogonal[0].expected as Record<string, number>;
    for (const k of ['F', 'N', 'mu', 'beta', 'phi', 'Fs', 'Fn']) expect(got[k], k).toBeCloseTo(want[k], 1);
  });
});

describe('live Merchant circle limits', () => {
  const keys = ['al', 'Fc', 'Ft', 'r'] as const, orders = keys.flatMap(a => keys.filter(b => b !== a).flatMap(b => keys.filter(c => c !== a && c !== b).map(c => [a, b, c, keys.find(d => d !== a && d !== b && d !== c)!] as const)));
  it('every corner of the sliders, reached in every order, shows a state that can exist', () => {
    let stopped = 0;
    for (let bits = 0; bits < 16; bits++) for (const order of orders) {
      let p: Live = problem1;
      for (const k of order) { const m = moveLive(p, k, bits >> keys.indexOf(k) & 1 ? liveRange[k].max : liveRange[k].min); p = m.p; if (m.stop) stopped++; const s = solveOrthogonal(p); expect(s.N).toBeGreaterThan(0); expect(s.Fs).toBeGreaterThan(0); expect(s.mu).toBeGreaterThan(0); expect(s.r).toBeLessThan(1); expect(stops(p)).toBeUndefined(); }
    }
    expect(stopped).toBeGreaterThan(0);
  });
  it('says what stopped it', () => { const a = moveLive({ ...problem1, Fc: 300, Ft: 315 }, 'al', 40); expect(a.stop).toBe(stops({ ...a.p, al: a.p.al + 1 })); expect(moveLive(problem1, 'al', 12)).toEqual({ p: { ...problem1, al: 12 } }); });
});
