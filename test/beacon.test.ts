import { expect, test } from 'vitest';
import { encode, ROOM, say } from '../src/lib/beacon.ts';

const sent = (link: string) => encode(link)?.map((b) => b.hex);

test('sends the same number of bytes as the library, for the links in its own tests', () => {
  expect(sent('https://example.com')).toHaveLength(9);
  expect(sent('https://www.npmjs.com/features')).toHaveLength(15);
});

test('common starts and ends take one byte', () => {
  expect(sent('https://web.org/')).toEqual(['03', '77', '65', '62', '01']);
  expect(sent('http://www.a.info')).toEqual(['00', '61', '0b']);
});

test('says when a link is unfinished or too long', () => {
  expect(encode('fosdem.org')).toBeUndefined();
  expect(encode('https://')).toBeUndefined();
  const long = 'https://a-link-that-is-far-too-long.example';
  expect(encode(long)!.length).toBeGreaterThan(ROOM);
  expect(say(long, encode(long))).toContain('shorter');
});
