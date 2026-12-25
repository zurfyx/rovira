# Decisions

## Files, with no server code

The site is static files on Cloudflare. There is nothing to keep running, and nothing that can fail
while a room full of people opens the talk page. A Worker script can be added later without moving the
site.

## The text is written by hand

Nothing is pulled in automatically, such as stars, releases or commits. Those go stale or fill the page
with noise. What is here was chosen.

## Every page has a Markdown version

`/projects.md` holds the same text as `/projects`, and each page links to its own. Agents that fetch
pages get plain text, and a reader can open it too. The Markdown is kept out of search results, so it
never competes with the page. `llms.txt` costs nothing extra because it comes from the same data.

## The home page lists everything, by rank

Leaving things out made people ask why, and describing everything buried what matters. So everything is
there, as a feature, a highlight or a line. `docs/design.md` says what each one is.

A highlight needs something to open: a project, a release, an article, a talk, a video. Meta’s npm registry
is the exception, because it says the most about what I do now.

## The Work page is one flat list

Every job is the same kind of row, newest first. Meta is split by product, because the years there
overlap. Putting those rows under one Meta entry was tried and looked worse: smaller titles, and a page
that no longer read as one list. The company beside the rows does the grouping instead.

That column held places first, with small globes and then skylines. The page is about employment, so the
company matters more, and a drawing beside the list took attention away from it.

## Projects are about the open source

The Projects page is titled Open source and says what each thing is and who can use it, not which company
it came from. Every project gets the same kind of entry. None is nested in another, or under the program
it was made in: a label says that.

## Titles are plain words

Employment, Open source, Writing, Talks. Titles that describe the page in a sentence read like
filler. If an opening line under a title is weak, there is none. The home page says who I am in two short
sentences, and leaves the rest to the list.

## A photo, not a logo

The site is about a person, so its icon is my face: the same photo as on GitHub, small in the header, and in
the pictures shown when a link is shared. It keeps the shoulders and some sky. A crop of only the face was
tried and was too close. To change it, replace `src/assets/face.jpg` and run `pnpm images`.

## Links have to earn their place

A link goes to something worth reading. A product is named without one when its page says little.

## Stack Overflow is told by topic

Votes and views change every day, and favour easy questions. Topics don't change much. Each has a dot for
every answer, and links to the few worth reading, chosen by hand. After writing new answers, run
`pnpm answers` to count them again. To feature one, add it to its topic in `src/content/site.ts`.

The rank is my place among everyone with 200 points or more, which is how Stack Overflow worked out the
“top %” it showed on profiles until 2024. It is rounded up. Counting every account would give a far
smaller number, but few of them have even 100 points.

## The map goes newest first, like every page

It opens on the whole globe, then goes from the next place back to the first. `places` and `events` are
written oldest first, and turned around when shown.

## The map is drawn here, not by a map service

It needs no key, sends nothing about the visitor to anyone, and downloads as a few kilobytes. The dots
come from Natural Earth's coastlines, which are in the public domain.
