import { expect, it } from 'vitest';
import { loadFigures } from './index';
import type { Fig } from './kit';
import { labelsOf, nameable } from './labels';
const all: Fig[] = (await Promise.all(['L2', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9'].map(loadFigures))).flatMap(m => Object.values(m as Record<string, Fig[]>).flat()).filter(f => nameable.has(f.id));
it('covers every figure of the game', () => expect(new Set(all.map(f => f.id))).toEqual(nameable));
it.each(all.map(f => [f.id, f] as const))('%s has labels inside the picture, apart from each other', (_, f) => {
  const { labels, rest } = labelsOf(f); expect(labels.length).toBeGreaterThan(2); expect(rest).not.toContain('<text');
  labels.forEach((l, i) => { expect(l.name).not.toMatch(/[<>&]/); expect(l.at[0]).toBeGreaterThan(0); expect(l.at[0]).toBeLessThan(f.w); labels.slice(i + 1).forEach(m => { if (m.name !== l.name) expect(Math.hypot(l.at[0] - m.at[0], l.at[1] - m.at[1]), l.name + ' / ' + m.name).toBeGreaterThan(18); }); });
});
