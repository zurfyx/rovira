# rovira.sh

A personal site: static pages, built by Astro, served as files by Cloudflare. `README.md` says how to
run it and where things go. Read `docs/design.md` before changing how anything looks.

## Rules

- **All text lives in `src/content/site.ts`.** A page never holds a fact of its own. That is what
  keeps the pages, their Markdown versions and `llms.txt` the same.
- **Only public facts.** Nothing goes in that isn't already public, and nothing that can't be checked:
  no internal numbers, no internal project or team names, no unannounced work. If a fact has no public
  source, ask.
- **The repository is public too.** Docs, comments, commit messages and pull requests explain the site,
  not the work it describes. Don't write how a role, a date or a credit was settled, what a private source
  said, or what was left out and why. Settle those with me, and only the final wording goes in.
- **Write decisions down.** When a choice about the site is made, or something was tried and dropped, add
  it to `docs/decisions.md` or `docs/design.md`, if it passes the rule above.
- **Write plainly.** Short sentences, everyday words, first person, no em dashes, no sales talk.
- **Features, highlights and lines** are the three ranks on the home page. `docs/design.md` says what gets
  which. New events start as lines.
- **Everything reads without scripts.** A script may move or draw things. It never adds content.
- **Nothing inline.** The content security policy in `public/_headers` allows only the site's own
  files, so there are no inline scripts, no inline styles and no third-party requests.

## Before pushing

`pnpm check`, `pnpm format:check`, `pnpm test`, `pnpm build`, `pnpm e2e`. Say which ones you could not
run.
