// Looks for private words in what is about to be pushed. This repository is public, so a push is
// already publishing, and a check on GitHub would be too late. The words are in a file outside it,
// one per line, because a list in here would publish them too. The output never repeats a word,
// only its line in that file, so it can be pasted anywhere.
//
//   pnpm private          what this branch would push
//   pnpm private --all    everything already pushed too, for after adding a word to the list
//   --push                the refs that git gives .husky/pre-push
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export type Word = { line: number; pattern: RegExp };

/** One word or name per line. Empty lines and lines that start with # don't count. */
export const parse = (list: string): Word[] =>
  list.split('\n').flatMap((raw, i) => {
    const word = raw.trim();
    if (!word || word.startsWith('#')) return [];
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[\s_-]+/g, '[\\s_-]*');
    return [{ line: i + 1, pattern: new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i') }];
  });

export const find = (words: Word[], where: string, text: string): string[] =>
  words.filter((w) => w.pattern.test(text)).map((w) => `${where}: the word on line ${w.line}`);

const git = (...args: string[]) =>
  execFileSync('git', args, { encoding: 'utf8', maxBuffer: 2 ** 28 });

/** Every line, file name and message in the commits that GitHub doesn't have yet, or in all. */
function unpushed(words: Word[], head: string): string[] {
  const range = process.argv.includes('--all') ? ['--all'] : [head, '--not', '--remotes'];
  const commits = git('rev-list', ...range)
    .split('\n')
    .filter(Boolean);
  return commits.flatMap((commit) => {
    const id = commit.slice(0, 7);
    const found = find(
      words,
      `${id}, its message`,
      git('log', '-1', '--format=%B%n%an%n%ae', commit),
    );
    let file = '';
    let line = 0;
    const diff = git(
      'show',
      '--format=',
      '--unified=0',
      '--no-color',
      '--no-ext-diff',
      '-m',
      commit,
    );
    for (const l of diff.split('\n')) {
      if (l.startsWith('diff --git ')) {
        file = l.slice(l.lastIndexOf(' b/') + 3);
        found.push(...find(words, `${id}, a file name`, file));
      } else if (l.startsWith('@@')) line = Number(/\+(\d+)/.exec(l)?.[1]);
      else if (l.startsWith('+') && !l.startsWith('+++ '))
        found.push(...find(words, `${id}, ${file}:${line++}`, l.slice(1)));
    }
    return found;
  });
}

function main() {
  const path = process.env['PRIVATE_WORDS'] ?? join(homedir(), '.config/private-words.txt');
  if (!existsSync(path)) {
    console.warn(`Private words: not checked, because ${path} isn't on this computer.`);
    return;
  }
  const words = parse(readFileSync(path, 'utf8'));
  // Each line git gives is "local-ref local-sha remote-ref remote-sha". A deleted branch is all zeros.
  const refs = process.argv.includes('--push')
    ? readFileSync(0, 'utf8')
        .split('\n')
        .map((l) => l.split(' '))
        .filter((r) => r.length === 4 && !/^0+$/.test(r[1]))
        .map(([, sha, name]) => ({ sha, name }))
    : [{ sha: 'HEAD', name: git('branch', '--show-current') }];
  const found = refs.flatMap(({ sha, name }) => [
    ...find(words, 'the branch name', name),
    ...unpushed(words, sha),
  ]);
  if (!found.length) {
    console.log(`Private words: none of the ${words.length} were found.`);
    return;
  }
  console.error(
    [
      `Private words found. The words are in ${path}.`,
      ...new Set(found.map((f) => `  ${f}`)),
      'Take them out of the commits themselves, not in a new commit on top: the old one is pushed too.',
    ].join('\n'),
  );
  process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
