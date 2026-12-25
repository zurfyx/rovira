import { expect, test } from 'vitest';
import { find, parse } from '../scripts/private.ts';

const words = parse('# made up\nBluebird\n\nred panda\nc++\n');
const lines = (text: string) => find(words, 'x', text).map((f) => Number(f.split('line ')[1]));

test('finds a word whatever its case, and names spelled as one word or with dashes', () => {
  expect(lines('the BLUEBIRD launch')).toEqual([2]);
  expect(lines('src/red-panda.ts')).toEqual([4]);
  expect(lines('RedPanda and red_panda')).toEqual([4]);
  expect(lines('written in C++.')).toEqual([5]);
});

test('leaves alone the words that only contain one', () => {
  expect(lines('bluebirds, credpanda, c')).toEqual([]);
});

test('never repeats the word it found', () => {
  expect(find(words, 'a.ts:3', 'bluebird').join()).toBe('a.ts:3: the word on line 2');
});
