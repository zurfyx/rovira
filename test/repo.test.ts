// Rules about the repository itself that types and lint can't see. Each failure says what to do.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, test } from 'vitest';

const read = (file: string) => readFileSync(file, 'utf8');
const files = (dir: string, end: string) =>
  readdirSync(dir)
    .filter((f) => f.endsWith(end))
    .map((f) => join(dir, f));
const docs = ['AGENTS.md', 'README.md', ...files('docs', '.md')];

test('AGENTS.md stays small, because an agent loads all of it every time', () => {
  // About four characters to a token.
  const size = Math.ceil(Buffer.byteLength(read('AGENTS.md')) / 4);
  const fix =
    'Cut something, move it to docs/, or raise the ceiling here and say why in the pull request';
  expect(size, fix).toBeLessThanOrEqual(900);
  expect(read('CLAUDE.md').trim(), 'Rules go in AGENTS.md, for every agent').toBe('@AGENTS.md');
});

describe.each(docs)('%s', (file) => {
  const text = read(file);
  test('has no em dashes', () => {
    const at = text.split('\n').findIndex((l) => l.includes('—')) + 1;
    expect(at, `${file}:${at}: use a comma, a colon or a new sentence`).toBe(0);
  });
  test('names files and commands that exist', () => {
    const { scripts } = JSON.parse(read('package.json')) as { scripts: Record<string, string> };
    const commands = [...text.matchAll(/`pnpm ([a-z:0-9]+)`/g)].map((m) => m[1]);
    expect(commands.filter((c) => !(c in scripts) && c !== 'install')).toEqual([]);
    const links = [...text.matchAll(/\]\((?!https?:|#)([^)#]+)/g)].map((m) =>
      join(dirname(file), m[1]),
    );
    const named = [
      ...text.matchAll(/`((?:src|docs|public|scripts|test|e2e|\.github)\/[\w./-]+)`/g),
    ];
    const missing = [...links, ...named.map((m) => m[1])].filter((f) => !existsSync(f));
    expect(missing).toEqual([]);
  });
});

test('every component a page uses is in the list of parts, where the next page will look', () => {
  const list = read('docs/design.md').split('\n## Parts')[1].split('\n## ')[0];
  const used = files('src/pages', '.astro').flatMap((f) =>
    [...read(f).matchAll(/components\/(\w+)\.astro/g)].map((m) => m[1]),
  );
  const missing = [...new Set(used)].filter((c) => !list.includes(`\`${c}\``));
  expect(missing, 'Add it to "Parts" in docs/design.md').toEqual([]);
});

test.each(files('src/styles', '.css'))('%s names its colours', (file) => {
  // A colour is a token, so it has a dark version. In a mask, black only means visible.
  const raw = read(file)
    .split('\n')
    .flatMap((l, i) =>
      /#[\da-f]{3,8}\b|\b(?:rgb|hsl|oklch|lab)a?\(/i.test(l) &&
      !/^\s*--[\w-]+:/.test(l) &&
      !/linear-gradient\(.*#000/.test(l)
        ? [`${file}:${i + 1}`]
        : [],
    );
  expect(raw, 'Use a token from src/styles/global.css, or add one with its dark version').toEqual(
    [],
  );
});

test('the browser on GitHub is the one the tests were written with', () => {
  const { devDependencies } = JSON.parse(read('package.json')) as {
    devDependencies: Record<string, string>;
  };
  const image = /playwright:v([\d.]+)-/.exec(read('.github/workflows/ci.yml'))?.[1];
  const fix = 'Change the version and the hash of the image in .github/workflows/ci.yml';
  expect(image, fix).toBe(devDependencies['@playwright/test']);
});
