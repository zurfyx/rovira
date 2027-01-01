import {
  alsoAt,
  answers,
  answerUrl,
  contact,
  ORIGIN,
  pages,
  person,
  projects,
  talk,
  UPDATED,
  videos,
  writing,
} from '../content/site.ts';

const ID = `${ORIGIN}/#gerard`;
const event = {
  '@type': 'Event',
  name: talk.title,
  startDate: talk.start,
  endDate: talk.end,
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: {
    '@type': 'Place',
    name: 'Room UB4.136, ULB Solbosch campus',
    address: 'Brussels, Belgium',
  },
  superEvent: { '@type': 'Event', name: talk.event },
  performer: { '@type': 'Person', '@id': ID, name: person.name },
  url: ORIGIN + pages.fosdem.path,
  sameAs: talk.url,
};
const context = { '@context': 'https://schema.org' };
const collection = (page: { title: string; path: string }, hasPart: object[]) => ({
  ...context,
  '@type': 'CollectionPage',
  name: page.title,
  url: ORIGIN + page.path,
  about: { '@id': ID },
  hasPart,
});

export const schema = {
  home: {
    ...context,
    '@type': 'ProfilePage',
    dateModified: UPDATED,
    mainEntity: {
      '@type': 'Person',
      '@id': ID,
      name: person.name,
      alternateName: ['zurfyx', person.fullName],
      url: `${ORIGIN}/`,
      jobTitle: 'Staff Front End Engineer',
      worksFor: { '@type': 'Organization', name: 'Meta' },
      description: person.description,
      knowsAbout: [
        'Web infrastructure',
        'npm',
        'Lexical',
        'Text editors',
        'Open source',
        'JavaScript',
      ],
      sameAs: [...contact.map((c) => c.url), ...alsoAt],
    },
  },
  projects: collection(
    pages.projects,
    projects.map((p) => ({
      '@type': 'SoftwareSourceCode',
      name: p.name,
      url: p.site ?? p.source,
      codeRepository: p.source,
    })),
  ),
  writing: collection(
    pages.writing,
    writing.map((w) => ({
      '@type': w.schema,
      name: w.title,
      datePublished: w.year,
      url: w.href,
      author: { '@id': ID },
    })),
  ),
  'stack-overflow': collection(
    pages['stack-overflow'],
    answers.topics.flatMap((t) =>
      t.picks.map((p) => ({
        '@type': 'Answer',
        url: answerUrl(p.id),
        about: t.name,
        author: { '@id': ID },
        parentItem: { '@type': 'Question', name: p.title },
      })),
    ),
  ),
  talks: collection(pages.talks, [
    event,
    ...videos.map((v) => ({
      '@type': 'VideoObject',
      name: v.title,
      description: v.text,
      uploadDate: v.published,
      url: v.url,
      embedUrl: `https://www.youtube.com/embed/${v.youtube}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${v.youtube}/hqdefault.jpg`,
    })),
  ]),
  work: {
    ...context,
    '@type': 'WebPage',
    name: pages.work.title,
    url: ORIGIN + pages.work.path,
    about: { '@id': ID },
  },
  map: {
    ...context,
    '@type': 'WebPage',
    name: pages.map.title,
    url: ORIGIN + pages.map.path,
    about: { '@id': ID },
  },
  fosdem: { ...context, ...event },
};
