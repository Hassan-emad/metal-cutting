// The 3D tool is measured on its own points and compared with the angles that were asked for.
import { describe, expect, it } from 'vitest';
import { render } from '../figures/kit';
import { refFig } from '../figures/L5';
import { buildTool, buildWork, cross, derived, dot, measure, plan, start, sub, unit, withAngle, type Angles, type Cut, type V3 } from './tool3d';
const sets: Angles[] = [start, { kr: 35, k1: 10, gf: 15, gp: -6, af: 5 }, { kr: 75, k1: 25, gf: -8, gp: 12, af: 12 }, { kr: 60, k1: 5, gf: 0, gp: 0, af: 6 }, { kr: 45, k1: 30, gf: -10, gp: -10, af: 15 }];
const near = (a: number, b: number) => expect(a).toBeCloseTo(b, 6), D = 180 / Math.PI;
describe.each(sets)('tool $kr $k1 $gf $gp $af', a => {
  const d = derived(a), t = buildTool(a), face = (id: string) => t.faces.find(f => f.id === id)!;
  it.each([['Pf', 'gf', 'af', 'bf'], ['Pp', 'gp', 'ap', 'bp'], ['Po', 'go', 'ao', 'bo']] as const)('section %s has the right angles on the cut face', (cut, g, al, b) => {
    const m = measure(buildTool(a, cut as Cut), cut as Cut); near(m.gamma, d[g]); near(m.alpha, d[al]); near(m.beta, d[b]); near(m.alpha + m.beta + m.gamma, 90);
  });
  it('has the edge angles in the reference plane', () => {
    near(Math.atan2(t.p1[1] - t.p2[1], t.p1[0] - t.p2[0]) * D, a.kr); near(Math.atan2(t.p1[1] - t.p3[1], t.p3[0] - t.p1[0]) * D, a.k1); near(d.kr + d.psi, 90);
  });
  it('has λs between the edge and the reference plane, with the nose highest when it is positive (L5-18)', () => { const e = sub(t.p1, t.p2); near(Math.atan2(e[2], Math.hypot(e[0], e[1])) * D, d.ls); });
  it('has the edges where the faces meet', () => { const n = unit(cross(face('rake').n, face('major').n)), e = unit(sub(t.p1, t.p2)); near(Math.abs(dot(n, e)), 1); });
  it('has a rake face that slopes down away from the edge when the rake is positive', () => { const o = t.rake(Math.sin(a.kr / D) * 10, -Math.cos(a.kr / D) * 10)[2]; expect(Math.sign(-Math.round(o * 1e6))).toBe(Math.sign(Math.round(d.go * 1e6))); });
  it('has flank faces that lean away from the work', () => { for (const id of ['major', 'minor', 'nose']) for (const f of t.faces.filter(x => x.id === id)) expect(f.n[2], id).toBeLessThan(0); });
  it('points the feed to the side of the major edge', () => { expect(dot(face('major').n, [-1, 0, 0])).toBeGreaterThan(0); expect(dot(face('minor').n, [-1, 0, 0])).toBeLessThan(0); });
  it('is a closed solid: the faces have no open side', () => { const sum = t.faces.reduce<V3>((s, f) => { let q: V3 = [0, 0, 0]; for (let i = 1; i < f.pts.length - 1; i++) { const c = cross(sub(f.pts[i], f.pts[0]), sub(f.pts[i + 1], f.pts[0])); q = [q[0] + c[0], q[1] + c[1], q[2] + c[2]]; } const k = Math.hypot(...q); return [s[0] + f.n[0] * k, s[1] + f.n[1] * k, s[2] + f.n[2] * k]; }, [0, 0, 0]); sum.forEach(v => expect(Math.abs(v)).toBeLessThan(.5)); });
  it('stays out of the machined work', () => { const w = buildWork(a); for (const p of t.faces.flatMap(f => f.pts)) if (p[0] > w.x1 && p[2] < 0 && p[2] > -60) expect(Math.hypot(p[1] - w.y0, p[2])).toBeGreaterThan(w.r - 1.5); });
  it('changes one angle to the value that was asked for', () => { for (const [k, v] of [['kr', 62], ['k1', 12], ['psi', 40], ['gf', 7], ['gp', -4], ['go', 11], ['af', 9], ['ao', 7], ['ap', 14], ['ls', 5]] as const) near(derived(withAngle(a, k, v))[k], v); near(derived(withAngle(a, 'go', 9)).ls, d.ls); near(derived(withAngle(a, 'ls', 3)).go, d.go); });
});
it('has a bar with every face turned outward', () => { for (const f of buildWork(start).faces) { const c = unit(cross(sub(f.pts[1], f.pts[0]), sub(f.pts[2], f.pts[0]))); expect(dot(c, f.n), f.id).toBeGreaterThan(.99); const m = f.pts[0]; if (f.id !== 'end') expect(f.n[1] * (m[1] - buildWork(start).y0) + f.n[2] * m[2], f.id).toBeGreaterThan(0); } });
it('from above it has the same points as the flat figure', () => {
  const s = render(refFig(50, 17)), { p1, p2, p3 } = plan(50, 17); for (const [x, y] of [p1, p2, p3]) { const r = (n: number) => String(Math.round(n * 10) / 10); expect(s).toContain(`cx="${r(186 + x)}" cy="${r(176 - y)}"`); }
});
