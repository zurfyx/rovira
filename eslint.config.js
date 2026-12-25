// The rules of AGENTS.md and docs/design.md that a linter can hold. Each message says what to do
// instead, because it is what a coding agent reads when it gets one wrong.
import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const restrict = (...rules) => [
  'error',
  ...rules.map(([selector, message]) => ({ selector, message })),
];

/** The content security policy in public/_headers would block all of these. */
const nothingInline = [
  [
    'JSXAttribute[name.name="style"]',
    'Nothing inline: the content security policy blocks it. Put the style in src/styles/ behind a class.',
  ],
  [
    'JSXOpeningElement[name.name="style"]',
    'Nothing inline: put the styles in a file in src/styles/ and import it.',
  ],
  [
    'JSXAttribute[name.name=/^on[a-z]+$/]',
    'Nothing inline: the content security policy blocks it. Add the listener in src/scripts/.',
  ],
  [
    'JSXOpeningElement[name.name="script"]:has(JSXNamespacedName[name.name="inline"]):not(:has(JSXAttribute[name.name="src"])):not(:has(Literal[value="application/ld+json"]))',
    'Nothing inline: put the script in src/scripts/ and import it, or in public/ with a src.',
  ],
  // Except the one script that counts visits, in src/components/Visits.astro.
  [
    'JSXAttribute[name.name=/^(src|srcset|poster)$/] > Literal[value=/^(https?:)?\\u002F\\u002F(?!static\\.cloudflareinsights\\.com\\u002Fbeacon\\.min\\.js$)/]',
    'No other third-party requests: the content security policy blocks them. Keep a copy in src/assets/ or public/.',
  ],
];

const text =
  'All text lives in src/content/site.ts, so the Markdown version and llms.txt say it too.';
/** A page is put together from src/components/, and holds no words of its own. */
const pages = [
  [
    'JSXOpeningElement[name.name="h1"]',
    'Use <Title>: it is what travels when someone clicks a link to this page. See "Parts" in docs/design.md.',
  ],
  [
    'JSXAttribute[name.name="class"] > Literal[value=/(^| )row( |$)/]',
    'Use <Row> for a row of the ruled list. See "Parts" in docs/design.md.',
  ],
  [
    'JSXAttribute[name.name="class"] > Literal[value=/(^| )cols?( |$)/]',
    'Use <Columns> for the frame of a page. See "Parts" in docs/design.md.',
  ],
  ['JSXText[value=/\\p{L}{2}/u]', `${text} Add it there and use it here.`],
  [
    'JSXAttribute[name.name=/^(text|title|alt|label|placeholder|aria-label)$/] > Literal',
    `${text} Add it there and use it here.`,
  ],
];

export default defineConfig(
  { ignores: ['dist', '.astro', '.wrangler', 'src/data/dots.ts', 'test-results'] },
  js.configs.recommended,
  ts.configs.recommended,
  astro.configs.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  // TypeScript finds these itself, and knows Astro's own names.
  { files: ['**/*.{ts,astro}'], rules: { 'no-undef': 'off' } },
  { files: ['**/*.astro'], rules: { 'no-restricted-syntax': restrict(...nothingInline) } },
  {
    files: ['src/pages/**/*.astro'],
    rules: { 'no-restricted-syntax': restrict(...nothingInline, ...pages) },
  },
);
