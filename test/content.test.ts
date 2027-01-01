import { describe, expect, test } from 'vitest';
import {
  answerCount,
  answers,
  contact,
  events,
  more,
  type PageId,
  pages,
  person,
  places,
  projects,
  talk,
  work,
  years,
} from '../src/content/site.ts';
import { llms, markdown } from '../src/lib/markdown.ts';
import { schema } from '../src/lib/schema.ts';

const ids = Object.keys(pages) as PageId[];

test('events are in order, and so are the places they happened in', () => {
  const when = (y: string) => (y === 'Next' ? Infinity : Number(y));
  const order = events.map((e) => when(e.year));
  expect(order).toEqual(order.toSorted((a, b) => a - b));
  expect([...new Set(events.map((e) => e.place))]).toEqual(places.map((p) => p.id));
});

test('the home page has one row for each year, newest first', () => {
  expect(years.map((y) => y.year)).toEqual([...new Set(years.map((y) => y.year))]);
  expect(years[0].year).toBe('Next');
});

test('an event on the home page has one rank, and at most one feature a year', () => {
  expect(events.filter((e) => e.picture && e.short)).toEqual([]);
  for (const y of years) expect(y.events.filter((e) => e.picture).length).toBeLessThanOrEqual(1);
});

test('a year has at most three highlights', () => {
  for (const y of years) {
    const highlights = y.events.filter((e) => !e.picture && !e.short).map((e) => e.title);
    expect(highlights.length, `${y.year}: give one of ${highlights} a \`short\``).toBeLessThan(4);
  }
});

test('a company is beside its jobs, never the title of one', () => {
  for (const w of work) expect(w.title).not.toBe(w.company);
});

test('a link to a project names one that exists', () => {
  const known = [
    ...[...projects, ...more.items].map((p) => `/projects#${p.id}`),
    ...work.map((w) => `/work#${w.id}`),
  ];
  const used = events.flatMap((e) =>
    e.href?.includes('#') && e.href.startsWith('/') ? [e.href] : [],
  );
  expect(known).toEqual(expect.arrayContaining(used));
});

describe.each(ids)('%s', (id) => {
  test('has a title and description that search results show whole', () => {
    expect(pages[id].title.length).toBeLessThanOrEqual(70);
    expect(pages[id].description.length).toBeLessThanOrEqual(165);
  });
  test('has a Markdown version with absolute links', () => {
    expect(markdown(id)).toMatch(/^# .+\n/);
    expect(markdown(id)).not.toMatch(/\]\((?!https:\/\/|mailto:)/);
    expect(markdown(id)).not.toContain('undefined');
    expect(markdown(id)).toMatch(/\/rovira\/tree\/[0-9a-f]{40}\), \d+ \w+ \d{4}\.\n$/);
  });
});

test('llms.txt lists every page and project', () => {
  for (const id of ids) expect(llms()).toContain(pages[id].description);
  for (const p of [...projects, ...more.items]) {
    const url = p.source ?? ('site' in p ? p.site : undefined);
    expect(url).toBeDefined();
    expect(llms()).toContain(url);
  }
});

test('no em dashes in the text', () => {
  expect(ids.map(markdown).join('') + llms()).not.toContain('—');
});

test('every Stack Overflow topic has been counted, and links to no more answers than it has', () => {
  for (const t of answers.topics) {
    expect(answerCount(t.id), t.name).toBeGreaterThan(0);
    expect(t.picks.length, t.name).toBeLessThanOrEqual(answerCount(t.id));
  }
});

test('the title of every page is its name, then mine', () => {
  const { home, fosdem, ...rest } = pages;
  for (const p of Object.values(rest)) expect(p.title).toBe(`${p.name} · ${person.name}`);
  expect(home.title).toContain(person.name);
  expect(fosdem.title).toContain(talk.title);
});

test('a date and time in the structured data is a whole one, with its timezone', () => {
  // Google calls a day alone in these an "invalid datetime value".
  const whole = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(Z|[+-]\d\d:\d\d)$/;
  const found: string[] = [];
  JSON.stringify(schema, (key, value) => {
    if (['dateModified', 'uploadDate', 'startDate', 'endDate'].includes(key)) {
      expect(value, key).toMatch(whole);
      expect(Date.parse(value), key).not.toBeNaN();
      found.push(key);
    }
    return value;
  });
  expect(new Set(found).size).toBe(4);
});

test('the structured data has every profile of the contact line, and The Org', () => {
  const { sameAs } = schema.home.mainEntity;
  expect(sameAs).toEqual(expect.arrayContaining(contact.map((c) => c.url)));
  expect(sameAs).toContain('https://theorg.com/org/meta/person/gerard-rovira-sanchez');
});

test('the first job on the Work page is a sentence that stands alone', () => {
  const first = work.at(-1)!;
  expect(first.text).toMatch(/^My first job /);
  expect(first.text).toContain(`${first.company} in ${first.city}`);
});
