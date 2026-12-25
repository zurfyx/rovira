import { expect, test } from 'vitest';
import { merge, plain } from '../src/lib/sequence.ts';

const words = 'The meeting moves to Thursday because the room is booked.'.split(' ');
const cases = words
  .slice(1)
  .flatMap((_, a) => words.slice(1).map((_, t) => [a + 1, t + 1] as const));

test.each(cases)('Enter before word %i, typing before word %i', (enterAt, typeAt) => {
  const m = merge(words, enterAt, typeAt, 'small');
  expect(m.agree).toBe(true);
  // Flat storage always gives what both people meant.
  const meant = words.toSpliced(typeAt, 0, 'small').join(' ');
  expect(plain(m.flat).replace('\n', '')).toBe(meant);
  // A tree leaves the word behind when it was typed after the Enter.
  expect(plain(m.tree) === plain(m.flat)).toBe(typeAt <= enterAt);
});
