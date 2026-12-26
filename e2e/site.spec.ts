import { readdirSync, readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const counter = 'https://static.cloudflareinsights.com/beacon.min.js';

const paths = [
  '/',
  '/work',
  '/projects',
  '/writing',
  '/stack-overflow',
  '/talks',
  '/map',
  '/fosdem',
];

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => expect.soft(e.message, 'script error').toBe(''));
  page.on('console', (m) => {
    // The script that counts visits can't load here: playwright.config.ts says why.
    if (m.type() === 'error' && m.location().url !== counter)
      expect.soft(m.text(), 'console error').toBe('');
  });
});

for (const path of paths) {
  test(`${path} is sound`, async ({ page, request }) => {
    const response = await page.goto(path);
    expect(response!.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('footer').getByRole('heading', { name: 'Contact' })).toHaveCount(1);
    await expect(page.locator('footer')).toContainText('@zurfyx');
    await expect(page.locator('footer a[href^="mailto:"]')).toHaveText('email');
    await expect(page.locator('footer')).toContainText('Gerard Rovira Sanchez');
    await expect(page.locator('footer a[href*="/rovira/tree/"]')).toHaveText(/^[0-9a-f]{7}$/);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(wide, 'scrolls sideways').toBeLessThanOrEqual(0);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${scheme}: ${v.help}, ${v.nodes[0].html}`)).toEqual([]);
    }
    // Every link inside the site leads to a page, and to a place on it.
    const links = await page
      .locator('a')
      .evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
    for (const link of new Set(
      links.filter((l) => new URL(l).origin === new URL(page.url()).origin),
    )) {
      const target = await request.get(link);
      expect(target.status(), link).toBe(200);
      const id = new URL(link).hash.slice(1);
      if (id) expect(await target.text(), link).toContain(`id="${id}"`);
    }
  });
}

for (const path of paths) {
  test(`the header works on ${path}`, async ({ page }) => {
    await page.goto(path);
    // A trial click fails if anything lies on top of the link.
    for (const link of await page.locator('header a').all()) await link.click({ trial: true });
  });
}

for (const path of paths) {
  test(`only the title is in the title font on ${path}`, async ({ page }) => {
    await page.goto(path);
    const inTitleFont = await page
      .locator('body *')
      .evaluateAll((all) =>
        all
          .filter((e) => getComputedStyle(e).fontFamily.startsWith('"Funnel Display"'))
          .map((e) => (e.closest('h1') ? 'h1' : e.outerHTML.slice(0, 80))),
      );
    expect([...new Set(inTitleFont)]).toEqual(['h1']);
  });
}

test('the name is as wide as the list under it', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const [name, list] = await page
    .locator('h1, main .list')
    .evaluateAll((all) => all.map((e) => e.getBoundingClientRect().width));
  expect(Math.abs(name - list) / list).toBeLessThan(0.01);
});

test('without scripts, everything is still there to read', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('/map');
  await expect(page.getByRole('heading', { name: 'Brussels', exact: true })).toBeVisible();
  await page.goto('/fosdem');
  await expect(page.locator('[data-result=flat]')).toContainText(
    'because the small room is booked.',
  );
});

test('without scripts, the home page still has its drawings', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('/');
  for (const path of await page.locator('.drawing path').all())
    await expect(path).toHaveCSS('visibility', 'visible');
});

/** The parts of the home page's line that are not drawn in full. A phone hides some of the drawings. */
const unfinished = (page: Page) =>
  page
    .locator('.line-between path:not(.wet), .drawing path:not(.wet)')
    .evaluateAll(
      (all) =>
        (all as SVGPathElement[]).filter(
          (p) =>
            p.getClientRects().length &&
            (p.style.visibility !== 'visible' || p.style.strokeDasharray !== 'none'),
        ).length,
    );

test('the line follows the scroll, and never stops inside a drawing', async ({ page }) => {
  await page.goto('/');
  const half = () =>
    page
      .locator('.drawing path:not(.wet)')
      .evaluateAll(
        (all) =>
          (all as SVGPathElement[]).filter(
            (p) => p.style.visibility === 'visible' && p.style.strokeDasharray !== 'none',
          ).length,
      );
  const started = await unfinished(page);
  expect(started).toBeGreaterThan(0);
  for (const part of [0.25, 0.5, 0.75]) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), part * 3000);
    await page.waitForTimeout(300);
    await expect.poll(half).toBe(0);
  }
  await page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' }));
  await expect.poll(() => unfinished(page), { timeout: 15_000 }).toBe(0);
});

test('for people who ask for less motion, the line is already drawn', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect.poll(() => unfinished(page)).toBe(0);
});

test('the line comes in from the left edge of the window', async ({ page }) => {
  await page.goto('/');
  const start = () =>
    page
      .locator('.line-between path')
      .first()
      .evaluate((path: SVGPathElement) => {
        const { x, y } = path.getPointAtLength(0).matrixTransform(path.getScreenCTM()!);
        return { x: Math.round(x), below: y > document.querySelector('h1')!.offsetTop };
      });
  await expect.poll(start).toEqual({ x: 0, below: true });
  // It still does when the window changes, because the margin does too.
  await page.setViewportSize({ width: 1728, height: 900 });
  await expect.poll(start).toEqual({ x: 0, below: true });
});

test('on a phone, the drawings add no height', async ({ page }) => {
  for (const width of [320, 390, 768, 899]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const [before, after] = await page.evaluate(() => {
      const height = () => document.querySelector<HTMLElement>('.list')!.offsetHeight;
      const drawn = height();
      document.querySelectorAll('.drawing').forEach((e) => e.remove());
      return [drawn, height()];
    });
    expect(before, `${width} wide`).toBe(after);
  }
});

test('no drawing lies over words', async ({ page }) => {
  for (const width of [320, 390, 768, 899, 900, 1024, 1080, 1280, 1728]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const over = await page.evaluate(() => {
      const words = [...document.querySelectorAll('main :is(h2, h3, p), .toc a')].map((e) => {
        const range = document.createRange();
        range.selectNodeContents(e);
        return { text: e.textContent, boxes: [...range.getClientRects()] };
      });
      return [...document.querySelectorAll('.drawing')].flatMap((drawing) => {
        const a = drawing.getBoundingClientRect();
        return words
          .filter(({ boxes }) =>
            boxes.some(
              (b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom,
            ),
          )
          .map(({ text }) => `${(drawing as SVGElement).dataset.draws} over “${text}”`);
      });
    });
    expect(over, `${width} wide`).toEqual([]);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(wide, `${width} wide: scrolls sideways`).toBeLessThanOrEqual(0);
  }
});

test('the side list jumps to the contact links', async ({ page, isMobile }) => {
  test.skip(isMobile || page.viewportSize()!.width < 1080, 'only shown where there is room');
  await page.goto('/');
  const list = page.getByRole('navigation', { name: 'On this page' });
  await expect(list.getByRole('link', { name: 'Next' })).toHaveAttribute('aria-current', 'true');
  await list.getByRole('link', { name: 'Contact' }).click();
  await expect(page.locator('#contact')).toBeInViewport();
  await expect(list.getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'true');
});

test('in Safari, the side list has its colour from the start', async ({ playwright, baseURL }, {
  project,
}) => {
  test.skip(project.name !== 'desktop', 'only shown where there is room');
  const browser = await playwright.webkit.launch({ channel: undefined, args: [] });
  const page = await browser.newPage({ baseURL, viewport: { width: 1280, height: 800 } });
  // The setting that keeps tests from counting as visits is only for Chrome.
  await page.route(/cloudflareinsights\.com/, (route) => route.abort());
  // Safari fades a colour in from the blue of a plain link, if it may. It shows when the styles come a
  // moment after the page, as they do anywhere but on this computer.
  await page.route('**/*.css', async (route) => {
    await new Promise((r) => setTimeout(r, 300));
    await route.continue();
  });
  await page.addInitScript(() => {
    const seen = new Set<string>();
    Object.assign(window, { seen });
    const look = () => {
      const link = document.querySelector('.toc a:not([aria-current])');
      if (link) seen.add(getComputedStyle(link).color);
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await page.goto('/');
  await expect(page.locator('.toc a').first()).toHaveAttribute('aria-current', 'true');
  await page.waitForTimeout(400);
  const seen = await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen]);
  expect(seen).toEqual(['rgb(102, 106, 114)']);
  await browser.close();
});

/** Chrome can drop a jump made while the last one is still scrolling, so this lets it finish. */
const settled = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(async () => {
        const before = scrollY;
        await new Promise((r) => setTimeout(r, 120));
        return scrollY - before;
      }),
    )
    .toBe(0);

test('the map travels to the place being read', async ({ page }) => {
  await page.goto('/map');
  const names = page.getByRole('navigation', { name: 'Places' });
  for (const place of ['brussels', 'new-york', 'london', 'amsterdam', 'lleida']) {
    await page.goto(`/map#${place}`);
    await expect(names.locator('[aria-current]')).toHaveAttribute('href', `#${place}`);
    await settled(page);
  }
});

test('on a phone, the words pass over the map, and it shows between places', async ({ page }) => {
  for (const [width, height] of [
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/map');
    const names = page.getByRole('navigation', { name: 'Places' });
    // The whole globe first, with every place on it and no words over it.
    const lead = (await page.locator('.map .lead').boundingBox())!;
    for (const name of await names.locator('a span').all()) {
      await expect(name).toBeInViewport({ ratio: 1 });
      expect((await name.boundingBox())!.y).toBeGreaterThan(lead.y + lead.height);
    }
    for (const place of ['new-york', 'london', 'amsterdam', 'lleida']) {
      await page.goto(`/map#${place}`);
      const here = names.locator('[aria-current]');
      await expect(here).toHaveAttribute('href', `#${place}`);
      const words = page.locator(`#${place}`);
      await settled(page);
      await expect(words.locator('h2')).toBeInViewport({ ratio: 1 });
      // Its name on the globe is above its words, not behind them.
      await expect
        .poll(async () => {
          const [dot, top] = [await here.locator('span').boundingBox(), await words.boundingBox()];
          return dot!.y > 0 && dot!.y + dot!.height < top!.y;
        })
        .toBe(true);
    }
  }
});

test('every talk starts with a picture that opens what its title opens', async ({ page }) => {
  await page.goto('/talks');
  const rows = page.locator('tbody tr');
  for (const row of await rows.all()) {
    const [picture, title] = [row.locator('.still'), row.locator('p a')];
    await expect(picture).toBeVisible();
    expect(await picture.getAttribute('href')).toBe(await title.getAttribute('href'));
    for (const image of await picture.locator('img').all())
      await expect
        .poll(() => image.evaluate((i: HTMLImageElement) => i.naturalWidth))
        .toBeGreaterThan(0);
    const [a, b] = [(await picture.boundingBox())!, (await title.boundingBox())!];
    const apart = a.x + a.width <= b.x || a.y + a.height <= b.y;
    expect(apart, 'the picture lies over the title').toBe(true);
  }
  await expect(rows.first().locator('.still')).toHaveText(/30 Jan\s*15:40/);
});

test('the figure answers a tap and a typed word', async ({ page }) => {
  await page.goto('/fosdem');
  await page.getByLabel('Someone else types').fill('big');
  await expect(page.locator('[data-result=flat]')).toContainText('the big room');
  await page.getByRole('button', { name: 'Type the word before “meeting”' }).click();
  await expect(page.locator('[data-verdict]')).toContainText('Here both designs agree');
});

test('the beacon sends the link you type', async ({ page }) => {
  await page.goto('/projects');
  const beacon = page.locator('[data-beacon]');
  const input = beacon.getByLabel('Put a link on the beacon');
  await expect(beacon.getByRole('listitem')).toHaveCount(10);
  await input.fill('https://www.npmjs.com/');
  await expect(beacon.getByRole('listitem')).toHaveCount(7);
  await input.fill('https://this-one-is-much-too-long.com');
  await expect(beacon).toContainText('Try a shorter link');
});

test('a project opens in its place on the projects page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'agentbox' }).click();
  await expect(page).toHaveURL(/\/projects#agentbox$/);
  await expect(page.locator('#agentbox h2')).toBeInViewport();
});

/** Whether a title travelled into the page now open: the browser animates its old and its new place. */
const watchTravel = (page: Page) =>
  page.addInitScript(() =>
    addEventListener('pagereveal', async (e) => {
      const travelling = e.viewTransition?.ready.then(() => {
        const moving = document
          .getAnimations()
          .map((a) => (a.effect as KeyframeEffect | null)?.pseudoElement);
        return ['old', 'new'].every((side) => moving.includes(`::view-transition-${side}(item)`));
      });
      document.documentElement.dataset.travelled = String((await travelling) ?? 'no transition');
    }),
  );

for (const path of paths) {
  test(`every title clicked on ${path} travels to its place`, async ({ page }, { project }) => {
    test.skip(project.name !== 'desktop', 'the same on every width');
    await watchTravel(page);
    await page.goto(path);
    const titles = page.locator('main h3 a[href^="/"], main td a[href^="/"]');
    const links = await titles.evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
    for (const href of new Set(links)) {
      if (new URL(href, page.url()).pathname === path) continue;
      await page.goto(path);
      await titles
        .and(page.locator(`[href="${href}"]`))
        .first()
        .click();
      await expect(page).toHaveURL(href);
      await expect(page.locator('html'), href).toHaveAttribute('data-travelled', 'true');
    }
  });
}

/** Freezes the change to the next page part way, and measures the old and new picture of what travels. */
const freezeTravel = (page: Page) =>
  page.addInitScript(() =>
    addEventListener('pagereveal', async (e) => {
      if (!e.viewTransition) return;
      await e.viewTransition.ready;
      for (const a of document.getAnimations()) {
        a.pause();
        a.currentTime = 150;
      }
      const width = (part: string) =>
        getComputedStyle(document.documentElement, `::view-transition-${part}`).width;
      document.documentElement.dataset.widths = JSON.stringify(
        ['me', 'item'].map((name) => [width(`old(${name})`), width(`new(${name})`)]),
      );
    }),
  );

test('what travels is one size at a time, never two', async ({ page }, { project }) => {
  test.skip(project.name !== 'desktop', 'the same on every width');
  await freezeTravel(page);
  await page.goto('/');
  await page.locator('main').getByRole('link', { name: 'agentbox' }).click();
  await expect(page).toHaveURL(/\/projects#agentbox$/);
  const widths = page.locator('html');
  await expect(widths).toHaveAttribute('data-widths', /px/);
  const [me, item] = JSON.parse((await widths.getAttribute('data-widths'))!) as string[][];
  expect(me[0], 'the name').toBe(me[1]);
  expect(item[0], 'the title').toBe(item[1]);
});

test('a page opened from the menu fades in, and no title travels', async ({ page }) => {
  await watchTravel(page);
  await page.goto('/work');
  await page.locator('header').getByRole('link', { name: 'Talks' }).click();
  await expect(page).toHaveURL('/talks');
  await expect(page.locator('html')).toHaveAttribute('data-travelled', 'false');
});

test('Markdown, llms.txt, headers and the missing page', async ({ request }) => {
  const markdown = await request.get('/projects.md');
  expect(markdown.headers()['content-type']).toBe('text/markdown; charset=utf-8');
  expect((await request.get('/llms.txt')).headers()['content-type']).toContain('text/plain');
  const home = await request.get('/');
  expect(home.headers()['content-security-policy']).toContain("default-src 'none'");
  expect((await request.get('/nowhere')).status()).toBe(404);
  const slash = await request.get('/projects/', { maxRedirects: 0 });
  expect(slash.headers().location).toBe('/projects');
});

test('every page counts its visits once, and no other file mentions it', () => {
  const files = readdirSync('dist').filter((f) => /\.(html|md|txt|xml)$/.test(f));
  expect(files).toEqual(expect.arrayContaining(['404.html', 'index.html', 'index.md', 'llms.txt']));
  for (const file of files) {
    const text = readFileSync(`dist/${file}`, 'utf8');
    const page = file.endsWith('.html');
    expect(text.split('cloudflareinsights').length - 1, file).toBe(page ? 1 : 0);
    if (!page) continue;
    // Scripts run in order, so one after it would wait for Cloudflare.
    const last = text.slice(text.lastIndexOf('<script'));
    expect(last, `${file}: use <Visits />, after every other script`).toMatch(
      /^<script type="module" src="[^"]+" data-cf-beacon="[^"]+"><\/script>\s*<\/body>/,
    );
  }
});

test('the content security policy lets a visit be counted', async ({ page }) => {
  // Stands in for Cloudflare, with a script that reports as theirs does. A blocked request gets no response.
  const report = 'https://cloudflareinsights.com/cdn-cgi/rum';
  const body = `fetch('${report}', { method: 'POST', body: '{}' });`;
  await page.route(/cloudflareinsights\.com/, (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      headers: { 'access-control-allow-origin': '*' },
      body,
    }),
  );
  const answers = [counter, report].map((url) =>
    page.waitForResponse((r) => r.url() === url, { timeout: 5000 }),
  );
  await page.goto('/');
  const settings = await page.locator(`script[src="${counter}"]`).getAttribute('data-cf-beacon');
  // Without `spa: false`, every click on the side list would count as one more page.
  expect(JSON.parse(settings!)).toEqual({
    token: expect.stringMatching(/^[0-9a-f]{32}$/),
    spa: false,
  });
  const [script, sent] = await Promise.all(answers);
  expect(script.status()).toBe(200);
  expect(sent.request().method()).toBe('POST');
});
