# rovira.sh

A personal site: static pages, built by Astro, served as files by Cloudflare. `README.md` says how to
run it and where things go. Read `docs/design.md` before changing how anything looks.

## Rules

- **Agents are readers too.** The Markdown versions and `llms.txt` matter as much as the pages. After changing
  what a page says, read its `.md` as well.
- **All text lives in `src/content/site.ts`.** A page never holds words of its own. That is what keeps the
  pages, their Markdown versions and `llms.txt` the same. (lint)
- **Pages are put together from the parts** listed in `docs/design.md`. When two pages need the same thing,
  it becomes a part. (lint, test)
- **Only public facts.** Nothing goes in that isn't already public, and nothing that can't be checked:
  no internal numbers, no internal project or team names, no unannounced work. If a fact has no public
  source, ask. (the push stops on names it knows, and only on those)
- **The repository is public too.** Docs, comments, branch names, commit messages and pull requests explain
  the site, not the work it describes. Don't write how a role, a date or a credit was settled, what a
  private source said, or what was left out and why. Settle those with me, and only the final wording goes in.
- **Write decisions down.** When a choice about the site is made, or something was tried and dropped, add
  it to `docs/decisions.md` or `docs/design.md`, if it passes the rule above.
- **Write plainly.** Short sentences, everyday words, first person, no em dashes, no sales talk. (test, for
  the dashes)
- **Features, highlights and lines** are the three ranks on the home page. `docs/design.md` says what gets
  which. New events start as lines. (test)
- **Everything reads without scripts.** A script may move or draw things. It never adds content. (e2e)
- **Nothing inline.** The content security policy in `public/_headers` allows only the site's own
  files and the script that counts visits: no inline scripts or styles, no other third party. (lint)
- **One rule for alike cases.** Extend the part or the rule that is there before adding a special case, or a
  mark that someone has to remember.
- **A fix starts with a test that fails** without it. Never weaken or skip a test to pass.
- **Enforce a rule where an agent meets it:** types first, then lint, then a test. The message says what to
  do instead. A new rule is seen failing once before it is trusted.

## Commands

| You changed                         | Run                                           |
| ----------------------------------- | --------------------------------------------- |
| Anything                            | `pnpm verify` (types, lint, format and tests) |
| A page, a part, a style or a script | also `pnpm build`, then `pnpm e2e`            |
| `.github/`                          | also `zizmor --persona pedantic .github`      |

Pushing runs the first one, and looks for private words. Don't go around it with `--no-verify`. If it
finds a word, take it out of the commit itself, and never repeat it in a message or a pull request.
Say which checks you could not run.

`main` takes only pull requests whose checks pass. Commits and pull requests name no tool: no
`Co-Authored-By` for an agent, and no "generated with" line.

## What goes in this file

What every change needs, and nothing else: an agent loads all of it every time. A line is added when an
agent got something wrong without it. How things look goes in `docs/design.md`. A test holds the size.
