// The commit this site is being built from, for the line at the end of every page.
import { execFileSync } from 'node:child_process';
import { REPO } from '../content/site.ts';

const git = execFileSync('git', ['log', '-1', '--format=%H %cs'], { encoding: 'utf8' });
const [hash, day] = git.trim().split(' ');

export const source = {
  name: hash.slice(0, 7),
  /** The code as it was then, not the latest. */
  url: `${REPO}/tree/${hash}`,
  date: new Date(day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }),
};
