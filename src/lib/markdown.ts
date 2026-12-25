// Each page as Markdown, for agents and for anyone who would rather read plain text.
import {
  answerCount,
  answers,
  answerUrl,
  type Event,
  newest,
  findMe,
  type Item,
  more,
  ORIGIN,
  type PageId,
  pages,
  person,
  places,
  projects,
  talk,
  videos,
  work,
  writing,
  years,
} from '../content/site.ts';
import { at } from './work.ts';

const absolute = (href: string) => (href.startsWith('/') ? ORIGIN + href : href);
const link = (name: string, href?: string) => (href ? `[${name}](${absolute(href)})` : name);
const line = (i: Item & Pick<Partial<Event>, 'then' | 'part'>) =>
  `- ${[link(i.title, i.href), i.part && ` (${i.part})`, i.text && `: ${i.text}`, i.then && ` ${i.then}`].filter(Boolean).join('')}`;
/** Features and highlights in full, and lines as a title and a few words. */
const full = (e: Event) =>
  e.short
    ? `- ${link(e.title, e.href)}: ${e.short}.`
    : [line(e), e.more, e.links && `${e.links.map((l) => link(l.name, l.url)).join(', ')}.`]
        .filter(Boolean)
        .join(' ');
const join = (...parts: string[]) => parts.join('\n\n');

const talkLine = `- ${link(talk.title, pages.fosdem.path)}: ${talk.event} in ${talk.city}. ${talk.when}.`;
const videoLines = videos.map(
  (v) => `- [${v.title}](${v.url}): ${v.event}, ${v.where}, ${v.date}. ${v.text}`,
);
const projectLines = [
  ...projects.map((p) =>
    [
      `- ${link(p.name, p.site ?? p.source)}: ${p.text} ${p.when}.`,
      p.site && p.source && link('Source', p.source),
      p.reddit && link('Reddit', p.reddit),
    ]
      .filter(Boolean)
      .join(' '),
  ),
  ...more.items.map((p) => `- ${link(p.name, p.source)}: ${p.text} 2017.`),
].join('\n');
const workLines = work
  .map((w) => line({ ...w, part: `${at(w)}, ${w.when}. ${w.part}` }))
  .join('\n');
const writingLines = [
  ...writing.map((w) => `- ${link(w.title, w.href)} (${w.part}, ${w.year}): ${w.text}`),
  `- ${link(pages['stack-overflow'].name, pages['stack-overflow'].path)}: ${answers.short}`,
].join('\n');
const answerLines = answers.topics.map((t) =>
  join(
    `## ${t.name}, ${answerCount(t.id)} answers`,
    ...(t.text ? [t.text] : []),
    t.picks.map((p) => `- ${link(p.title, answerUrl(p.id))}`).join('\n'),
  ),
);
const contacts = join('## Contact', findMe, `Full name: ${person.fullName}.`);

const bodies: Record<PageId, () => string> = {
  home: () =>
    join(
      `# ${person.name}`,
      ...person.intro,
      ...years.map((y) => join(`## ${y.year}`, y.events.map(full).join('\n'))),
    ),
  work: () => join(`# ${pages.work.heading}`, workLines),
  projects: () => join(`# ${pages.projects.heading}`, projectLines),
  writing: () => join(`# ${pages.writing.heading}`, writingLines),
  'stack-overflow': () =>
    join(`# ${pages['stack-overflow'].heading}`, answers.lead, ...answerLines),
  talks: () => join(`# ${pages.talks.heading}`, [talkLine, ...videoLines].join('\n')),
  map: () =>
    join(
      `# ${pages.map.heading}`,
      'Everything on this site, by where it happened.',
      ...places.toReversed().map((p) =>
        join(
          `## ${p.name}, ${p.when}`,
          newest
            .filter((e) => e.place === p.id)
            .map((e) => line({ ...e, title: `${e.year}, ${e.title}` }))
            .join('\n'),
        ),
      ),
    ),
  fosdem: () =>
    join(
      `# ${talk.title}`,
      `A talk by ${person.name} at ${talk.event} in ${talk.city}. ${talk.when}.`,
      [{ name: 'FOSDEM page', url: talk.url }, ...talk.quick]
        .map((l) => `- [${l.name}](${l.url})`)
        .join('\n'),
      '## The problem',
      talk.problem,
      'One small example: someone presses Enter at the same moment that someone else types a word further on. Stored as a tree, Enter copies the rest of the paragraph into a new one, so the word stays behind in the wrong paragraph. Stored as one line of text, Enter adds a marker, no text moves, and the word lands where it was typed.',
      ...talk.sections.map((s) => join(`## ${s.name}`, s.items.map(line).join('\n'))),
    ),
};

export const markdown = (id: PageId) =>
  `${join(bodies[id](), contacts)}\n`.replaceAll('](/', `](${ORIGIN}/`);

export const llms = () =>
  `${join(
    `# ${person.name}`,
    `> ${person.description}`,
    'Every page here has a Markdown version.',
    '## Pages',
    (Object.keys(pages) as PageId[])
      .map((id) => `- [${pages[id].name}](${ORIGIN}${mdPath(id)}): ${pages[id].description}`)
      .join('\n'),
    '## Next',
    talkLine,
    '## Recordings',
    videoLines.join('\n'),
    '## Work',
    workLines,
    '## Projects',
    projectLines,
    '## Writing',
    writingLines,
    contacts,
  )}\n`.replaceAll('](/', `](${ORIGIN}/`);

export const mdPath = (id: PageId) => (id === 'home' ? '/index.md' : `${pages[id].path}.md`);
