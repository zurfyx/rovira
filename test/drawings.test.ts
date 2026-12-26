import { describe, expect, test } from 'vitest';
import { events } from '../src/content/site.ts';
import { drawing, drawings } from '../src/lib/drawings.ts';
import { readFileSync } from 'node:fs';

const used = events.flatMap((e) => e.drawing ?? []);

test('every drawing is on the home page, once', () => {
  expect(used.toSorted()).toEqual(drawings.toSorted());
});

describe.each(drawings)('%s', (name) => {
  const { width, d } = drawing(name);
  const points = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);

  test('is one stroke, so the line never lifts', () => {
    expect(d.match(/M/g)).toHaveLength(1);
    expect(d).not.toMatch(/NaN|Z/);
  });
  test('comes in at the top, leaves lower down, and stays in its frame', () => {
    expect(points[0][1]).toBeLessThan(25);
    expect(points.at(-1)![1]).toBeGreaterThan(points[0][1] + 25);
    for (const [x, y] of points) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(width);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(100);
    }
  });
  test('has a place on the page', () => {
    expect(readFileSync('src/styles/line.css', 'utf8')).toContain(`[data-draws='${name}']`);
  });
});
