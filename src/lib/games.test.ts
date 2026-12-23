import { describe, expect, it } from 'vitest';
import l1 from '../../content/L1.json';
import l6 from '../../content/L6.json';
import types from '../../content/wear-types.json';
import { depthLine, wearOn, type WearId } from '../three/wear';
import { chipCases, chipSteps, fluidFacts, fluidNames, moves } from './games';
import { buildTool, dot, start, sub } from './tool3d';

it('has the steps of chip formation in the order of the lecture', () => expect(JSON.stringify(l6)).toContain('Seven steps: ' + chipSteps.map(s => s.name.toLowerCase()).join(', ')));
it('agrees with the machine table of L1', () => {
  const t = l1.sections.map(s => (s as { table?: string[][] }).table).find(x => x?.[0][0] === 'Machine')!, m = { turning: 'Lathe', boring: 'Boring machine', drilling: 'Drill press', milling: 'Milling', shaping: 'Shaper', planing: 'Planer' } as Record<string, string>;
  const who = (s: string) => /^tool|drill/i.test(s) ? 'tool' : /work|table/i.test(s) ? 'work' : s;
  moves.forEach(x => { const r = t.find(q => q[0] === m[x.id])!; expect(who(r[1]), x.id).toBe(x.cut); expect(who(r[2]), x.id).toBe(x.feed); });
});
it('asks every chip type and every fluid, and no fluid card fits two fluids', () => { expect(new Set(chipCases.map(c => c.chip)).size).toBe(3); expect(fluidFacts).toHaveLength(15); expect(new Set(fluidFacts.map(f => f.row + f.text)).size).toBe(15); expect(Object.keys(fluidNames)).toHaveLength(3); });
describe('wear on the 3D tool', () => {
  const t = buildTool(start), rake = t.faces.find(f => f.id === 'rake')!, flank = t.faces.find(f => f.id === 'major')!, L = depthLine(t), high = (id: WearId, f: typeof rake) => wearOn(t, id).faces.map(q => q.pts.map(p => dot(f.n, sub(p, f.pts[0])))).flat();
  it.each(types.map(x => x.id as WearId))('%s has finite points close to the tool', id => { const w = wearOn(t, id); expect(w.lines.length).toBeGreaterThan(0); [...w.faces.flatMap(f => [...f.pts, f.n]), ...w.lines.flatMap(l => l.segs.flat()), w.at].forEach(p => p.forEach(v => expect(Number.isFinite(v)).toBe(true))); });
  it('puts the crater on the rake face, behind the edge', () => { high('crater', rake).forEach(h => expect(h).toBeCloseTo(.5, 0)); high('crater', flank).forEach(h => expect(h).toBeLessThan(-5)); });
  it('puts flank wear on the major flank face, under the edge', () => { high('flank', flank).forEach(h => expect(Math.abs(h)).toBeLessThan(1)); high('flank', rake).forEach(h => expect(h).toBeLessThan(1)); });
  it('puts the notch where the depth of cut ends', () => { const s = wearOn(t, 'notch').faces.flatMap(f => f.pts).map(p => Math.hypot(p[0] - t.p1[0], p[1] - t.p1[1])); expect(Math.min(...s)).toBeGreaterThan(L * .8); expect((L * Math.sin(start.kr * Math.PI / 180))).toBeCloseTo(46, 6); });
});
