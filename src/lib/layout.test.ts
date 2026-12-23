import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// The lesson text (.lsec) has the parts .say and .arb too, without named areas. An area on the bare class put the Arabic on top of the English on wide screens.
test('the areas say, pics and arb belong to .split only', () => {
  const css = readFileSync('src/index.css', 'utf8');
  for (const part of ['say', 'pics', 'arb']) expect(css).toMatch(new RegExp(`\\.split > \\.${part} \\{ grid-area: ${part};`));
  expect(css).not.toMatch(/(?:^|[{}])\s*\.(?:say|pics|arb) \{[^}]*grid-area/m);
});
