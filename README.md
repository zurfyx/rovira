# rovira.sh

The personal site of Gerard Rovira: [rovira.sh](https://rovira.sh).

It is a static site made with [Astro](https://astro.build), served as files by Cloudflare. All the
text lives in one file, [`src/content/site.ts`](src/content/site.ts). The pages, a Markdown version
of each page and `llms.txt` are made from it.

## Develop

Node 24 and pnpm (the version in `package.json`).

```bash
pnpm install
pnpm dev                    # http://localhost:4321
pnpm build && pnpm preview  # the built site, as Cloudflare serves it
```

| Command        | What it does                                                              |
| -------------- | ------------------------------------------------------------------------- |
| `pnpm check`   | Checks the types                                                          |
| `pnpm lint`    | Checks the rules in `AGENTS.md` that a linter can see                     |
| `pnpm test`    | Tests the content, the figures, and the rules lint can't see              |
| `pnpm verify`  | The three above and the format, together                                  |
| `pnpm private` | Looks for private words in what would be pushed                           |
| `pnpm build`   | Builds the site into `dist/`                                              |
| `pnpm e2e`     | Tests the built site in Chrome: links, accessibility, widths, the map     |
| `pnpm format`  | Formats every file                                                        |
| `pnpm images`  | Redraws the share pictures and the icons                                  |
| `pnpm dots`    | Rebuilds the map's dots from Natural Earth's coastlines                   |
| `pnpm answers` | Recounts the Stack Overflow answers in each topic, and works out the rank |

One of the browser tests needs Safari's engine: `pnpm exec playwright install webkit`.

Pushing runs `pnpm private` and `pnpm verify` first. The private words are one per line in
`~/.config/private-words.txt`, and never in this repository: a list of them here would publish them.
Without that file the check says it was skipped.

## Change the site

- **Add an event:** add it to `events` in `src/content/site.ts`, oldest first. The home page and
  the map both show it. `docs/design.md` says how much room it gets.
- **Add a project:** add it to `projects`, and its picture to `src/assets/projects/` as
  `<id>-light.jpg`, with `<id>-dark.jpg` if it has a dark version.
- **Add a place:** add it to `places`, oldest first.

Why the site is the way it is: [design](docs/design.md) and [decisions](docs/decisions.md).
