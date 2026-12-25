// A lint rule that matches nothing looks the same as one that passes. So each is shown its mistake.
import { ESLint } from 'eslint';
import { expect, test } from 'vitest';

const eslint = new ESLint();
const lint = async (file: string, code: string) => {
  const [result] = await eslint.lintText(code, { filePath: file });
  return result.messages.map((m) => m.message).join('\n');
};

test.each([
  ['a title without its component', '<h1>{t}</h1>', '<Title>'],
  ['a row without its component', '<section class="row">{t}</section>', '<Row>'],
  ['a frame without its component', '<div class="cols">{t}</div>', '<Columns>'],
  ['words in a page', '<p>Hello there</p>', 'src/content/site.ts'],
  ['words in an attribute', '<Row title="Answers" />', 'src/content/site.ts'],
  ['words read out loud', '<nav aria-label="Places">{t}</nav>', 'src/content/site.ts'],
])('%s', async (_, code, fix) => {
  expect(await lint('src/pages/new.astro', code)).toContain(fix);
});

test.each([
  ['a style attribute', '<p style="color: red">{t}</p>', 'src/styles/'],
  ['a style element', '<style>p { margin: 0 }</style>', 'src/styles/'],
  ['an inline script', '<script is:inline>go()</script>', 'src/scripts/'],
  ['an inline handler', '<button onclick="go()">{t}</button>', 'src/scripts/'],
  ['a third-party file', '<img src="https://example.com/a.png" alt={t} />', 'src/assets/'],
  [
    'another file from the site that counts visits',
    '<script is:inline src="https://static.cloudflareinsights.com/other.js"></script>',
    'src/assets/',
  ],
])('%s, in a page or a component', async (_, code, fix) => {
  expect(await lint('src/components/New.astro', code)).toContain(fix);
  expect(await lint('src/pages/new.astro', code)).toContain(fix);
});

test('a page made the right way passes', async () => {
  const code = `---
import Row from '../components/Row.astro';
import Title from '../components/Title.astro';
import { pages } from '../content/site.ts';
---

<Title text={pages.work.heading} />
<Row title={pages.work.name}>
  <li class="feature">{pages.work.name}: 1</li>
</Row>
`;
  expect(await lint('src/pages/new.astro', code)).toBe('');
});
