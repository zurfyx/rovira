// Writes src/data/answers.ts: the reputation, the rank, and how many Stack Overflow answers there are
// in each topic of src/content/site.ts. An answer counts once, in the first topic that has one of its
// tags. Run it when there are new answers: pnpm answers
import { writeFile } from 'node:fs/promises';
import { answers, contact } from '../src/content/site.ts';

const user = contact.find((c) => c.name === 'Stack Overflow')!.url.match(/\d+/)![0];

async function get<T>(path: string): Promise<T[]> {
  const all: T[] = [];
  for (let page = 1; ; page++) {
    const url = `https://api.stackexchange.com/2.3/${path}?site=stackoverflow&pagesize=100&page=${page}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status} from ${url}`);
    const { items, has_more } = (await response.json()) as { items: T[]; has_more: boolean };
    all.push(...items);
    if (!has_more) return all;
  }
}

const [[{ reputation }], mine] = await Promise.all([
  get<{ reputation: number }>(`users/${user}`),
  get<{ answer_id: number; question_id: number }>(`users/${user}/answers`),
]);

// The rank Stack Overflow used to show: a place among everyone with 200 points or more.
async function people(points: number) {
  const url = `https://api.stackexchange.com/2.3/users?site=stackoverflow&sort=reputation&min=${points}&filter=total`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return ((await response.json()) as { total: number }).total;
}
const [place, everyone] = await Promise.all([people(reputation), people(200)]);
// Rounded up, so it never says more than is true.
const top = Math.ceil((1000 * place) / everyone) / 10;

const tags = new Map<number, string[]>();
const ids = [...new Set(mine.map((a) => a.question_id))];
for (let i = 0; i < ids.length; i += 100) {
  const path = `questions/${ids.slice(i, i + 100).join(';')}`;
  for (const q of await get<{ question_id: number; tags: string[] }>(path))
    tags.set(q.question_id, q.tags);
}

const topicOf = (question: number) =>
  answers.topics.find((t) => t.tags?.some((tag) => tags.get(question)?.includes(tag))) ??
  answers.topics.at(-1)!;
const counts = Object.fromEntries(answers.topics.map((t) => [t.id, 0]));
for (const a of mine) counts[topicOf(a.question_id).id]++;

// A link in the wrong topic, or to someone else's answer, stops here.
for (const t of answers.topics)
  for (const p of t.picks) {
    const answer = mine.find((a) => a.answer_id === p.id);
    if (!answer) throw new Error(`${p.id} (${p.title}) is not one of these answers`);
    const topic = topicOf(answer.question_id);
    if (topic !== t) throw new Error(`${p.id} (${p.title}) belongs in ${topic.name}`);
  }

await writeFile(
  'src/data/answers.ts',
  `// Written by scripts/answers.ts. Run: pnpm answers
export const checked = '${new Date().toISOString().slice(0, 7)}';
export const reputation = ${reputation};
/** In the top this many percent: number ${place} of ${everyone} people with 200 points or more. */
export const top = ${top};
export const counts: Record<string, number> = ${JSON.stringify(counts, null, 2).replaceAll('"', "'")};
`,
);
console.log(mine.length, 'answers', counts);
