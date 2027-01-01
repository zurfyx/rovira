// Everything the site says. The pages, their Markdown versions and llms.txt are all made from
// this file, so they can't disagree. Text may hold Markdown links and nothing else.

import { checked, counts, reputation, top } from '../data/answers.ts';
import type { DrawingName } from '../lib/drawings.ts';

export const ORIGIN = 'https://rovira.sh';
/** When what the home page says about me last changed, with the timezone, as Google asks. */
export const UPDATED = '2027-01-01T10:38:45-05:00';

/** The code of this site. */
export const REPO = 'https://github.com/zurfyx/rovira';

export const person = {
  name: 'Gerard Rovira',
  fullName: 'Gerard Rovira Sanchez',
  handle: '@zurfyx',
  description:
    'Gerard Rovira (@zurfyx) is a staff front-end engineer at Meta in New York. Leads JavaScript package management, maintains Lexical, and builds open source for fun.',
  intro: [
    'I’m a staff front-end engineer at [Meta](/work) in New York, focused on web infrastructure.',
    'On the side, I build open source for fun.',
  ],
  /** The intro, on the picture shown when a link is shared. After changing it: pnpm images */
  card: 'Staff front-end engineer at Meta in New York, focused on web infrastructure.',
};

export const contact = [
  { name: 'GitHub', url: 'https://github.com/zurfyx' },
  { name: 'Reddit', url: 'https://www.reddit.com/user/zurfyx/submitted/' },
  { name: 'X', url: 'https://x.com/zurfyx' },
  { name: 'Stack Overflow', url: 'https://stackoverflow.com/users/2013580/gerard-rovira' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/gerard-rovira/' },
];
/** Pages about me elsewhere that only the structured data names: I don't answer there. */
export const alsoAt = ['https://theorg.com/org/meta/person/gerard-rovira-sanchez'];
const [github, reddit, x, stackOverflow, linkedin] = contact.map((c) => `[${c.name}](${c.url})`);
const EMAIL = 'gerard.rovira.sanchez@gmail.com';
/** The end of every page. */
export const findMe = `You can find me as ${person.handle} on ${github}, ${reddit} and ${x}, as ${person.name} on ${stackOverflow} and ${linkedin}, or by [email](mailto:${EMAIL}).`;

const FOSDEM =
  'https://fosdem.org/2027/schedule/event/fosdem-2027-11091-rebuilding-lexical-s-real-time-collaboration-on-yjs-14/';

export const talk = {
  title: 'Rebuilding Lexical’s real-time collaboration on Yjs 14',
  event: 'FOSDEM 2027',
  city: 'Brussels',
  date: '30 Jan 2027',
  /** The date on the Talks page, in the frame where its recording will go. */
  day: '30 Jan',
  when: 'Saturday 30 January 2027, 15:40 to 15:55, room UB4.136',
  start: '2027-01-30T15:40:00+01:00',
  end: '2027-01-30T15:55:00+01:00',
  lead: 'A talk by Gerard Rovira at FOSDEM 2027 in Brussels.',
  description:
    'Gerard Rovira’s FOSDEM 2027 talk on @lexical/y: why Lexical stores shared documents as flat text on Yjs 14, what it cost, and how old documents stay readable.',
  quick: [
    { name: 'FOSDEM page', url: FOSDEM },
    { name: 'Live demo', url: 'https://jot.rovira.sh' },
    { name: 'Code', url: 'https://github.com/meta/lexical/tree/main/packages/lexical-y' },
    { name: 'Docs', url: 'https://lexical.dev/docs/collaboration/y' },
  ],
  url: FOSDEM,
  problem: {
    id: 'demo',
    name: 'The problem',
    text: 'People and AI agents now write in the same document at the same time. An agent can split paragraphs, add links and change headings while you type, and your words have to stay where you typed them. @lexical/y rebuilds Lexical’s real-time collaboration for that.',
    /** Said above the demo. The Markdown version has no demo, so there it is told instead. */
    example:
      'One small example: someone presses Enter at the same moment that someone else types a word. Tap any gap to change where.',
    told: 'One small example: someone presses Enter at the same moment that someone else types a word further on. Stored as a tree, Enter copies the rest of the paragraph into a new one, so the word stays behind in the wrong paragraph. Stored as one line of text, Enter adds a marker, no text moves, and the word lands where it was typed.',
    demo: {
      text: 'The meeting moves to Thursday because the room is booked.',
      enter: 5,
      type: 7,
      word: 'small',
    },
  },
  sections: [
    {
      id: 'covers',
      name: 'In the talk',
      items: [
        {
          title: 'Why we changed how documents are stored',
          text: 'Lexical’s collaboration mapped the editor’s tree onto Yjs, so splitting a paragraph or adding a link deleted text and wrote it again. @lexical/y stores the text flat, and those edits no longer move it.',
        },
        {
          title: 'The trade-offs we accepted',
          text: 'Some edits still can’t merge the way both people meant.',
        },
        {
          title: 'How old documents stay readable',
          text: 'The format changes, and so do the apps that open it.',
        },
        { title: 'What we learned testing a collaborative editor at scale' },
      ],
    },
    {
      id: 'links',
      name: 'Links',
      items: [
        {
          title: '@lexical/y',
          text: 'The package. Experimental, MIT licensed.',
          href: 'https://github.com/meta/lexical/tree/main/packages/lexical-y',
        },
        {
          title: 'meta/lexical #9400',
          text: 'The pull request that added it, with the reasoning.',
          href: 'https://github.com/meta/lexical/pull/9400',
        },
        {
          title: 'zurfyx/jot',
          text: 'The source of the demo.',
          href: 'https://github.com/zurfyx/jot',
        },
        {
          title: 'Yjs',
          text: 'The library underneath. @lexical/y runs on any Yjs 14 provider.',
          href: 'https://github.com/yjs/yjs',
        },
        { title: 'Slides and video', text: 'Slides on the day, video after.' },
      ],
    },
  ] satisfies { id: string; name: string; items: Item[] }[],
};

const GSOC = 'https://summerofcode.withgoogle.com/archive/2017/projects/6203506612502528';

export type Item = { title: string; text?: string; href?: string };

// Recordings, newest first. The Talks page lists them under the next talk.
export const videos = [
  {
    event: 'Meta Open Source',
    title: '3 questions with the Lexical open source team',
    text: 'An interview about what a text editor does and how Lexical is designed, with Maksim Harbacheuski.',
    published: '2023-01-11T12:02:13-08:00',
    date: 'Jan 2023',
    where: 'Online',
    youtube: 'Vpv0BYhhlak',
  },
  {
    event: 'Google Summer of Code Demo Day',
    title: 'Geographical Memories',
    text: 'My project for the Physical Web, presented at the Liquid Galaxy LAB.',
    published: '2017-09-05T01:41:40-07:00',
    date: 'Sep 2017',
    where: 'Lleida',
    youtube: 'Ybi0d0ispVc',
  },
].map((v) => ({ ...v, url: `https://www.youtube.com/watch?v=${v.youtube}` }));

/** The links beside a project's own site. */
export const projectLinks = { source: 'Source', reddit: 'Reddit' } as const;

export type Project = {
  id: string;
  when: string;
  text: string;
  /** One of these, or both. */
  site?: string;
  source?: string;
  /** Where people talked about it. */
  reddit?: string;
  /** What its screenshot shows. The ones without have a drawing, in Figure.astro. */
  alt?: string;
};

export const projects: (Project & { name: string })[] = [
  {
    id: 'lexical',
    name: 'Lexical',
    when: 'Since 2021',
    text: 'A framework for building rich text editors. It’s behind the editors in [Ghost](https://ghost.org/help/using-the-editor/), [Payload](https://payloadcms.com/docs/rich-text/overview), [Proton Docs](https://proton.me/drive/docs) and [Basecamp](https://dev.37signals.com/lexxy-1-0/). I’m now working on [@lexical/y](https://lexical.dev/docs/collaboration/y), the next generation of its real-time collaboration.',
    site: 'https://lexical.dev',
    source: 'https://github.com/meta/lexical',
    alt: 'A Lexical editor with a toolbar, formatted text and a to-do list',
  },
  {
    id: 'minitart',
    name: 'minitart',
    when: 'November 2026',
    text: 'Runs your GitHub Actions on your own Mac mini. Every job gets a fresh virtual machine that can reach the internet and nothing of yours, and it’s deleted when the job ends.',
    site: 'https://minitart.dev',
    source: 'https://github.com/zurfyx/minitart',
    reddit: 'https://www.reddit.com/r/macmini/comments/1ymbf2w/my_mac_mini_has_a_day_job_now/',
    alt: 'The minitart dashboard, with a timeline of the last hour’s virtual machines',
  },
  {
    id: 'jot',
    name: 'jot',
    when: 'October 2026',
    text: 'Notes you write together, live, with no account. It’s also where I try out @lexical/y ahead of its releases.',
    site: 'https://jot.rovira.sh',
    source: 'https://github.com/zurfyx/jot',
    alt: 'An empty jot note, ready to type in',
  },
  {
    id: 'agentbox',
    name: 'agentbox',
    when: 'July 2026',
    text: 'Runs Claude Code and Codex inside a container on your Mac, with their configuration isolated from yours.',
    site: 'https://agentbox.rovira.sh',
    source: 'https://github.com/zurfyx/agentbox',
    alt: 'A terminal showing the output of agentbox info',
  },
  {
    id: 'stripdown',
    name: 'stripdown',
    when: 'May 2026',
    text: 'Turns Markdown into rich text with no styling, so it takes on the look of wherever you paste it.',
    site: 'https://stripdown.rovira.sh',
    source: 'https://github.com/zurfyx/stripdown',
    alt: 'Stripdown with Markdown on the left and the rich text on the right',
  },
  {
    id: 'eddystone-web-bluetooth',
    name: 'eddystone-web-bluetooth',
    when: `[Google Summer of Code](${GSOC}), 2017`,
    text: 'Sets up Eddystone beacons, a Bluetooth format by Google, from a web page with no app to install. A beacon then shares a link with the phones around it. That was the idea of the [Physical Web](https://google.github.io/physical-web/): walk up to anything and use it.',
    site: 'https://zurfyx.github.io/eddystone-web-bluetooth',
    source: 'https://github.com/zurfyx/eddystone-web-bluetooth',
  },
  {
    id: 'memories',
    name: 'Geographical Memories',
    when: `[Google Summer of Code](${GSOC}), 2017`,
    text: 'An app to show what the beacons could do. You write a travel story and save it to one, and people who walk past can open it. [Everything I built that summer](https://github.com/zurfyx/memories/wiki/GSoC-2017).',
    site: 'https://geographical-memories.firebaseapp.com',
    source: 'https://github.com/zurfyx/memories',
    alt: 'The app on a phone, showing a story’s photo of the old cathedral of Lleida at dusk',
  },
  {
    id: 'liquid-galaxy-api',
    name: 'liquid-galaxy-api',
    when: `[Google Summer of Code](${GSOC}), 2017`,
    text: 'Lets any app fly a Liquid Galaxy, which is Google Earth across several screens, from a phone or a browser.',
    source: 'https://github.com/LiquidGalaxyLAB/liquid-galaxy-api',
  },
  {
    id: 'angular',
    name: 'Angular libraries',
    when: '2017',
    text: 'A [table of contents](https://github.com/zurfyx/angular-contents) that follows you as you scroll, a [modal](https://github.com/zurfyx/angular-custom-modal) that grew out of a Stack Overflow answer, a [dropdown](https://github.com/zurfyx/angular-custom-dropdown) that doesn’t need a CSS framework, and a [starter kit](https://github.com/zurfyx/angular-library-starter-kit) for publishing your own.',
    site: 'https://zurfyx.github.io/angular-contents',
    alt: 'The table of contents beside a page, with the section being read marked',
  },
];

// Smaller things, with nothing to show but a link.
export const more = {
  id: 'more',
  name: 'Also from 2017',
  items: [
    {
      id: 'keibai',
      name: 'Keibai',
      text: 'An Android app for auctions held face to face, and its server. Built by a small team.',
      source: 'https://github.com/keibai/keibai-android',
    },
    {
      id: 'iso8601-duration',
      name: 'iso8601-duration',
      text: 'Someone else’s library for lengths of time. I added the function that finds the end date.',
      source: 'https://github.com/tolu/ISO8601-duration/pull/1',
    },
  ],
};

// Every position, newest first: what the product is and what I did.
// Meta is split by what I worked on, because the years there overlap.
// The title is what I worked on. The company goes beside it, so it is never the title too.
export type Job = Item & { when: string; id: string; company: string; city?: string; part: string };
export const work: Job[] = [
  {
    when: '2026–now',
    id: 'packages',
    title: 'JavaScript package management',
    company: 'Meta',
    city: 'New York',
    part: 'Creator and lead',
    text: 'Meta’s own npm registry, and how JavaScript packages are published, versioned and installed across the company.',
  },
  {
    when: '2021–now',
    id: 'lexical',
    title: 'Lexical',
    company: 'Meta',
    city: 'London and New York',
    part: 'Core maintainer',
    text: 'The rich text editor framework used across Meta’s family of apps, from [Muse](https://muse.ai) to WhatsApp. I led the company’s migration to it, and created its $\u00a0functions, node transforms and [real-time collaboration on Yjs 14](/fosdem). I host Lexical Heroes, where the companies that build on it meet.',
    href: '/projects#lexical',
  },
  {
    when: '2024–2025',
    id: 'meta-ai',
    title: 'Meta AI',
    company: 'Meta',
    city: 'New York',
    part: 'Rich text lead',
    text: 'I led the workstream for rich text on the web, which enabled Canvas, the document editor. It began as my prototype, and so did voice on the web, whose launch I co-led. I then led an in-house AI SDK: ready-made chat and voice for the Family of Apps.',
    href: 'https://www.meta.ai/',
  },
  {
    when: '2019–2021',
    id: 'workplace',
    title: 'Workplace',
    company: 'Meta',
    city: 'London',
    part: 'My first team',
    text: 'Meta’s product for companies. I was one of the engineers who built its free and paid plans, then led the rebuild of its sign-up flow.',
    href: 'https://en.wikipedia.org/wiki/Workplace_(software)',
  },
  {
    when: '2017–2019',
    id: 'invid',
    title: 'InVID',
    company: 'Universitat de Lleida',
    part: 'Front-end engineer',
    text: 'A European Union research project that helps journalists check and reuse video. I led the front end of its Rights Management Service, which we showed at IBC 2018 in Amsterdam.',
    href: 'https://www.invid-project.eu/',
  },
  {
    when: '2017',
    id: 'summer-of-code',
    title: 'Physical Web',
    company: 'Google Summer of Code',
    part: 'Full stack developer',
    text: 'I wrote [eddystone-web-bluetooth](/projects#eddystone-web-bluetooth), which sets up Google’s Eddystone Bluetooth beacons from a web page, and [Geographical Memories](/projects#memories), an app to show what they could do.',
    href: GSOC,
  },
  {
    when: '2016–2017',
    id: 'udl',
    title: 'Classroom computers',
    company: 'Universitat de Lleida',
    part: 'System administrator',
    text: 'I looked after them, and built a tool to install their software. I also wrote a desktop app for medical students to browse their files.',
  },
  {
    when: '2016',
    id: 'liquid-galaxy',
    title: 'Liquid Galaxy',
    company: 'Liquid Galaxy LAB',
    city: 'Lleida',
    part: 'Open source developer',
    text: 'Google Earth across several screens. I wrote its installer and redesigned its control page.',
    href: 'https://github.com/LiquidGalaxyLAB/liquid-galaxy',
  },
  {
    when: '2015–2016',
    id: 'serbert',
    title: 'CorusCloud',
    company: 'Serbert Informàtica',
    city: 'Lleida',
    part: 'Full stack developer',
    text: 'My first job was at Serbert Informàtica in Lleida, where I moved CorusCloud, an accounting app, from the desktop to the web.',
  },
];

/** Said under a company with several jobs, instead of the city of the only one. */
export const companies: Record<string, string[]> = {
  Meta: ['2019–now', 'London, then New York'],
};

const CHAPTER = 'https://doi.org/10.1007/978-3-030-26752-0_8';
const THESIS = 'https://hdl.handle.net/10459.1/65956';
const DEGREE = 'https://hdl.handle.net/10459.1/60232';
const ARTICLE = 'https://medium.com/@zurfyx/building-a-scalable-node-js-express-app-1be1a7134cfd';
const ANDROID = 'https://medium.com/@zurfyx/android-travis-ci-with-autodeploy-api-26-efb6c1863628';

// Newest first. `schema` is what search engines call each one.
export const writing = [
  {
    year: '2019',
    title:
      'Verification of Self-Sovereign Identities in Ethereum applied to a Media Reuse Smart Contracts Scenario',
    part: 'Master’s thesis, Universitat de Lleida',
    text: 'An Ethereum address doesn’t say who owns it. This is a way to check, deployed on InVID, so that permission to reuse a video can be trusted and not denied later.',
    href: THESIS,
    schema: 'Thesis',
  },
  {
    year: '2019',
    title: 'Copyright Management of User-Generated Video for Journalistic Reuse',
    part: 'Book chapter, Springer, one of seven authors',
    text: 'By Roberto García, Maria Teixidor, Paloma de Barrón, Denis Teyssou, Rosa Gil, Albert Berga and me. How journalists can reuse videos from social media and respect copyright.',
    href: CHAPTER,
    schema: 'Chapter',
  },
  {
    year: '2017',
    title: 'Android Travis CI with Autodeploy (API 26+)',
    part: 'Article on Medium',
    text: 'Testing an Android app and publishing it on every change.',
    href: ANDROID,
    schema: 'Article',
  },
  {
    year: '2017',
    title: 'Implementation of a chat application for developers',
    part: 'Degree thesis, Universitat de Lleida',
    text: 'Group chat for the people on a project, with shared code and news from their repositories.',
    href: DEGREE,
    schema: 'Thesis',
  },
  {
    year: '2017',
    title: 'Building a scalable Node.js Express app',
    part: 'Article on Medium',
    text: 'Where each piece of a server should go. It began as an answer on Stack Overflow.',
    href: ARTICLE,
    schema: 'Article',
  },
];

type Topic = {
  id: string;
  name: string;
  /** The Stack Overflow tags that count towards it. The last topic takes the rest. */
  tags?: string[];
  /** Only when it adds something the questions don't say. */
  text?: string;
  /** Answers worth reading, by their number on Stack Overflow. */
  picks: { id: number; title: string }[];
};
// The counts come from src/data/answers.ts. `pnpm answers` brings them up to date.
const total = Object.values(counts).reduce((a, b) => a + b, 0);
const points = `${Math.floor(reputation / 1000)},000 points`;
const rank = `top ${top}%`;
export const answers = {
  lead: `I’m in the ${rank} on ${stackOverflow}, with ${points} and ${total} answers. Here they are by topic, with the ones worth reading.`,
  /** Its row on the Writing page. */
  row: 'Answers',
  count: (n: number) => `${n} answers`,
  short: `In the ${rank}, with ${points} and ${total} answers.`,
  key: `Each dot is an answer. The blue ones are linked here. Counted in ${new Date(`${checked}-15`).toLocaleString('en', { month: 'long', year: 'numeric' })}.`,
  topics: [
    {
      id: 'lexical',
      name: 'Lexical',
      tags: ['lexicaljs'],
      picks: [
        { id: 72600278, title: 'Why do some of its functions start with a dollar sign?' },
        { id: 72197580, title: 'How do I set the text and keep the selection?' },
        { id: 72286161, title: 'Can I store data on every word?' },
        { id: 72378414, title: 'Is it OK to add my listeners again on every render?' },
      ],
    },
    {
      id: 'react',
      name: 'React',
      tags: ['reactjs', 'redux', 'react-redux', 'redux-form', 'react-native', 'react-router'],
      text: `The first one comes from the chat app I built for [my degree](${DEGREE}).`,
      picks: [
        { id: 41309189, title: 'Where do WebSockets fit in Redux?' },
        { id: 41232202, title: 'Where does the logic go when React runs on the server too?' },
        { id: 54343182, title: 'How do I start at the top when the page changes?' },
      ],
    },
    {
      id: 'angular',
      name: 'Angular',
      tags: ['angular', 'angularjs', 'angular-cli', 'ionic2'],
      text: 'The first one grew into a library, [angular-custom-modal](/projects#angular). The second is a wall I hit while publishing another.',
      picks: [
        { id: 46949848, title: 'How do I make a modal, without jQuery?' },
        {
          id: 43815411,
          title: 'Why does my library fail with “resolving symbol values statically”?',
        },
        { id: 44756997, title: 'How do I show a 404 page and keep the address?' },
      ],
    },
    {
      id: 'node',
      name: 'Node.js',
      tags: ['node.js', 'express', 'mongoose', 'mongodb', 'socket.io', 'npm'],
      text: `The first one is the longest I’ve written. It became [an article](${ARTICLE}).`,
      picks: [
        { id: 42164174, title: 'How do I organise a large Express app?' },
        { id: 40618103, title: 'How do I know who is on the other end of a socket?' },
        { id: 63234116, title: 'How do I download a file without a library?' },
      ],
    },
    {
      id: 'docker',
      name: 'Docker and CI',
      tags: ['docker', 'docker-compose', 'travis-ci', 'circleci'],
      text: `The last one is half of [another article](${ANDROID}).`,
      picks: [
        { id: 42302633, title: 'How do I deploy on every change with Docker Compose?' },
        { id: 42179585, title: 'How do I build an image here and download it there?' },
        { id: 47064652, title: 'How do I test an Android app on Travis?' },
      ],
    },
    {
      id: 'browser',
      name: 'The browser',
      tags: ['javascript', 'jquery', 'html', 'css', 'typescript', 'fetch-api', 'web-bluetooth'],
      text: 'JavaScript, HTML and CSS. The first one is what [eddystone-web-bluetooth](/projects#eddystone-web-bluetooth) is for.',
      picks: [
        { id: 45065226, title: 'Can a web page find Bluetooth beacons?' },
        { id: 72508428, title: 'How do I detect a swipe?' },
        { id: 41202430, title: 'How do I keep a chat scrolled to the bottom?' },
        { id: 38935838, title: 'How do I send cookies with fetch?' },
      ],
    },
    {
      id: 'rest',
      name: 'Everything else',
      text: 'PHP, MySQL, Python and C#, mostly from my early days on the site.',
      picks: [],
    },
  ] satisfies Topic[] as Topic[],
};
export const answerUrl = (id: number) => `https://stackoverflow.com/a/${id}`;
export const answerCount = (topic: string) => counts[topic] ?? 0;

// Where things happened, oldest first. The map visits them from the end. `zoom` is how close the globe comes.
export const places = [
  { id: 'lleida', name: 'Lleida', when: '2015 to 2019', lon: 0.62, lat: 41.62, zoom: 2.5 },
  { id: 'amsterdam', name: 'Amsterdam', when: 'September 2018', lon: 4.9, lat: 52.37, zoom: 2.7 },
  { id: 'london', name: 'London', when: '2019 to 2022', lon: -0.13, lat: 51.51, zoom: 2.6 },
  { id: 'new-york', name: 'New York', when: '2022 to now', lon: -74, lat: 40.71, zoom: 1.9 },
  { id: 'brussels', name: 'Brussels', when: '30 January 2027', lon: 4.35, lat: 50.85, zoom: 2.5 },
] as const;

// On the home page an event is a feature, a highlight or a line. docs/design.md says which gets what.
export type Event = Item & {
  year: string;
  place: (typeof places)[number]['id'];
  /** Makes it a line: these few words go next to the title, instead of `text`. */
  short?: string;
  /** What it was part of, under the title. May hold a Markdown link. */
  part?: string;
  /** `text` is a title that travels to the page the event opens. */
  travels?: true;
  /** Makes it a feature: a bigger title, this project's picture, and what follows. */
  picture?: string;
  more?: string;
  links?: { name: string; url: string }[];
  /** Said after `text`, on its own line. */
  then?: string;
  /** What the line on the home page draws beside it. */
  drawing?: DrawingName;
};

/** The university's page about the graduation of 2017. */
const GRADUATION =
  'https://www.eps.udl.cat/ca/info_per/alumnes/orles-academiques/orles-curs-2016-17/';
/** Its award for the best record of each degree, scrolled to the line that says so. */
const TOP_OF_CLASS =
  'https://www.udl.cat/ca/serveis/oficina/Noticies/The-UdL-recognizes-the-excellence-of-professors-Eduardo-Blanco-and-Gabriel-Perez/#:~:text=Premis%20Extraordinaris%20de%20M%C3%A0ster,Gerard%20Rovira';

// Written oldest first, shown newest first: the home page and the map read it from the end.
export const events: Event[] = [
  {
    year: '2015',
    place: 'lleida',
    title: 'First job',
    short: 'Serbert Informàtica, in Lleida',
    text: 'Moved a desktop accounting app to the web, in Lleida.',
    href: '/work#serbert',
    drawing: 'terminal',
  },
  {
    year: '2016',
    place: 'lleida',
    title: 'Universitat de Lleida',
    short: 'System administrator',
    text: 'Looked after its computers as a system administrator.',
    href: '/work#udl',
  },
  {
    year: '2016',
    place: 'lleida',
    title: 'Liquid Galaxy LAB',
    short: 'Google Earth across several screens',
    text: 'Google Earth across several screens. I wrote its installer and redesigned its control page, a year before my Summer of Code.',
    href: 'https://github.com/LiquidGalaxyLAB/liquid-galaxy',
    drawing: 'screens',
  },
  {
    year: '2017',
    place: 'lleida',
    title: 'Stack Overflow',
    short: '142 answers',
    text: 'I wrote 142 answers this year, more than in any other. The good ones have a page of their own.',
    href: '/stack-overflow',
  },
  {
    year: '2017',
    place: 'lleida',
    title: 'Building a scalable Node.js Express app',
    short: 'My first article',
    text: 'My first article on Medium. It began as [an answer on Stack Overflow](https://stackoverflow.com/a/42164174).',
    href: ARTICLE,
  },
  {
    year: '2017',
    place: 'lleida',
    title: 'Angular libraries',
    short: 'A modal, a dropdown and more',
    text: 'A table of contents, a modal, a dropdown, and a starter kit for publishing your own.',
    href: '/projects#angular',
  },
  {
    year: '2017',
    place: 'lleida',
    title: 'Degree in Computer Engineering',
    short: 'Universitat de Lleida',
    text: 'Universitat de Lleida.',
    href: GRADUATION,
  },
  {
    year: '2017',
    place: 'lleida',
    title: 'Liquid Galaxy API',
    short: 'Google Summer of Code',
    part: `[Google Summer of Code](${GSOC})`,
    text: 'Lets any app fly Google Earth across several screens.',
    href: '/projects#liquid-galaxy-api',
  },
  {
    year: '2017',
    place: 'lleida',
    title: 'Geographical Memories',
    short: 'Google Summer of Code',
    part: `[Google Summer of Code](${GSOC})`,
    text: 'The app I built to show what the beacons could do. You leave a travel story on one, and people who walk past can open it.',
    href: '/projects#memories',
    drawing: 'pin',
  },
  {
    year: '2017',
    place: 'lleida',
    title: 'InVID',
    text: 'A European Union project that helps journalists check and reuse video. I led the front end of its Rights Management Service.',
    href: 'https://www.invid-project.eu/',
    links: [
      { name: 'Master’s thesis', url: THESIS },
      { name: 'Book chapter', url: CHAPTER },
    ],
    drawing: 'book',
  },
  {
    year: '2017',
    place: 'lleida',
    title: 'eddystone-web-bluetooth',
    part: `[Google Summer of Code](${GSOC})`,
    text: 'A library that sets up Google’s Eddystone Bluetooth beacons from a web page, with no app to install.',
    more: 'Each beacon shares a link with the phones around it.',
    href: '/projects#eddystone-web-bluetooth',
    picture: 'eddystone-web-bluetooth',
    links: [
      { name: 'Watch the talk', url: videos[1].url },
      { name: 'Source', url: 'https://github.com/zurfyx/eddystone-web-bluetooth' },
    ],
  },
  {
    year: '2018',
    place: 'amsterdam',
    title: 'InVID at IBC',
    short: 'Our booth in Amsterdam',
    text: 'At our booth in the Future Zone. I had built the front end of the Rights Management Service.',
    href: 'https://www.invid-project.eu/a-wrap-up-of-the-invid-presence-at-ibc-2018/',
  },
  {
    year: '2019',
    place: 'lleida',
    title: 'Master’s in Computer Engineering',
    short: 'Universitat de Lleida, top of the class',
    text: 'Universitat de Lleida, top of the class.',
    href: TOP_OF_CLASS,
    drawing: 'cap',
  },
  {
    year: '2019',
    place: 'london',
    title: 'Facebook in London',
    text: 'Joined the company, now Meta, to work on Workplace.',
    href: '/work#workplace',
    drawing: 'wheel',
  },
  {
    year: '2021',
    place: 'london',
    title: 'Lexical',
    short: 'My first commits',
    text: 'My first commits to the editor framework.',
    href: '/projects#lexical',
  },
  {
    year: '2022',
    place: 'london',
    title: 'Lexical goes open source',
    text: 'Anyone can now build an editor with it.',
    href: 'https://github.com/meta/lexical',
    picture: 'lexical',
  },
  {
    year: '2022',
    place: 'new-york',
    title: 'Meta in New York',
    short: 'Moved from London',
    text: 'Moved from the London office.',
    drawing: 'bridge',
  },
  {
    year: '2023',
    place: 'new-york',
    title: '3 questions with the Lexical team',
    short: 'Video interview',
    text: 'A video interview for Meta Open Source.',
    href: videos[0].url,
    drawing: 'video',
  },
  {
    year: '2024',
    place: 'new-york',
    title: 'A rework of tables in Lexical',
    text: 'With [mergeable cells](https://github.com/meta/lexical/pull/4046) and a new [grid selection](https://github.com/meta/lexical/releases/tag/v0.13.0).',
    drawing: 'table',
  },
  {
    year: '2025',
    place: 'new-york',
    title: 'Rich text in Meta AI',
    text: 'I led the workstream that enabled Canvas, its document editor.',
    href: '/work#meta-ai',
    drawing: 'message',
  },
  {
    year: '2026',
    place: 'new-york',
    title: 'stripdown',
    short: 'Markdown to rich text',
    text: 'Markdown in, unstyled rich text out. Paste it anywhere.',
    href: '/projects#stripdown',
  },
  {
    year: '2026',
    place: 'new-york',
    title: 'agentbox',
    short: 'Coding agents in a container',
    text: 'Claude Code and Codex in a container, isolated from the rest of your Mac.',
    href: '/projects#agentbox',
  },
  {
    year: '2026',
    place: 'new-york',
    title: 'jot',
    short: 'Notes you write together',
    text: 'Notes you write together, live. Share the link and start typing.',
    href: '/projects#jot',
  },
  {
    year: '2026',
    place: 'new-york',
    title: 'minitart',
    text: 'GitHub Actions runners on your own Mac mini. Every job gets a fresh virtual machine.',
    href: '/projects#minitart',
    drawing: 'computer',
  },
  {
    year: '2026',
    place: 'new-york',
    title: '@lexical/y',
    text: 'The next generation of real-time collaboration in Lexical.',
    href: '/projects#lexical',
    drawing: 'page',
  },
  {
    year: '2026',
    place: 'new-york',
    title: 'Meta’s npm registry',
    text: 'Creator and lead of what is now the company-wide package registry.',
    href: '/work#packages',
    drawing: 'box',
  },
  {
    year: 'Next',
    place: 'brussels',
    title: 'Speaking at FOSDEM in Brussels',
    text: `${talk.title}.`,
    then: 'Saturday 30 January 2027, 15:40.',
    href: '/fosdem',
    travels: true,
    drawing: 'microphone',
  },
];

export const newest = events.toReversed();
/** The home page's rows: one per year, newest first. */
export const years = [...new Set(newest.map((e) => e.year))].map((year) => ({
  year,
  id: year === 'Next' ? 'next' : `y${year}`,
  events: newest.filter((e) => e.year === year),
}));

/** The title of a page, in a tab or a search result: what it is, then whose. */
const titled = (name: string) => `${name} · ${person.name}`;

export const pages = {
  home: {
    path: '/',
    name: 'Home',
    title: 'Gerard Rovira (@zurfyx)',
    description: person.description,
  },
  work: {
    path: '/work',
    name: 'Work',
    title: titled('Work'),
    heading: 'Work',
    description:
      'Gerard Rovira’s jobs: Meta since 2019, on JavaScript package management, Lexical, Meta AI and Workplace, and InVID and others before.',
  },
  projects: {
    path: '/projects',
    name: 'Projects',
    title: titled('Projects'),
    heading: 'Open source',
    description:
      'Open source by Gerard Rovira: Lexical, minitart, jot, agentbox, stripdown and eddystone-web-bluetooth, with links to each site and its source.',
  },
  writing: {
    path: '/writing',
    name: 'Writing',
    title: titled('Writing'),
    heading: 'Writing',
    description:
      'What Gerard Rovira has written: a master’s thesis on identity in Ethereum, articles, answers on Stack Overflow, and part of a Springer book on video.',
  },
  'stack-overflow': {
    path: '/stack-overflow',
    name: 'Stack Overflow',
    title: titled('Stack Overflow'),
    heading: 'Stack Overflow answers',
    description:
      'Stack Overflow answers by Gerard Rovira, by topic: Lexical, React, Angular, Node.js, Docker and CI, and the browser, with the ones worth reading.',
  },
  talks: {
    path: '/talks',
    name: 'Talks',
    title: titled('Talks'),
    heading: 'Talks',
    columns: ['Talk', 'Date', 'Where'],
    next: 'Next',
    description:
      'Talks and interviews by Gerard Rovira of Meta. Next: rebuilding Lexical’s real-time collaboration on Yjs 14, at FOSDEM in Brussels on 30 January 2027.',
  },
  map: {
    path: '/map',
    name: 'Map',
    title: titled('Map'),
    heading: 'From Lleida to New York',
    lead: 'Everything on this site, by where it happened. Scroll to travel.',
    places: 'Places',
    description:
      'Gerard Rovira’s work by place, newest first: Brussels for FOSDEM in January 2027, then New York, London, Amsterdam and Lleida. Scroll to travel.',
  },
  fosdem: {
    path: '/fosdem',
    name: 'FOSDEM 2027',
    title: `${talk.title} · FOSDEM 2027`,
    heading: talk.title,
    description: talk.description,
  },
} as const;
export type PageId = keyof typeof pages;

/** What a missing page says. */
export const notFound = {
  title: titled('Not found'),
  heading: 'This page isn’t on the map',
  lead: '[Start from the beginning](/), or [see where everything is](/map).',
};
