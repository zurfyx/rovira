# Decisions

## Files, with no server code

The site is static files on Cloudflare. There is nothing to keep running, and nothing that can fail
while a room full of people opens the talk page. A Worker script can be added later without moving the
site.

## The text is written by hand

Nothing is pulled in automatically, such as stars, releases or commits. Those go stale or fill the page
with noise. What is here was chosen.

The one exception is the last line of every page, which says which commit the page was built from and links
to the code as it was then. It is small, and anyone curious can see how the site is made.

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

Work, Open source, Writing, Talks. Titles that describe the page in a sentence read like
filler. If an opening line under a title is weak, there is none. The home page says who I am in two short
sentences, and leaves the rest to the list.

In a tab or a search result a title is the page's name in the menu, then mine: "Work · Gerard Rovira". The name
of the page comes first, because a tab only has room for the start.

## A photo, not a logo

The site is about a person, so its icon is my face: the same photo as on GitHub, small in the header, and in
the pictures shown when a link is shared. It keeps the shoulders and some sky. A crop of only the face was
tried and was too close. To change it, replace `src/assets/face.jpg` and run `pnpm images`.

## Funnel Display for titles, Figtree for the rest

The site began in Inter, which is easy to read and is everywhere, so it said little at the size of a name.
About 45 open fonts were compared, and the best ten or so tried on the real pages. Funnel Display has small
feet and notches on letters like a, d and r, which are half of my name, and it stays plain enough for a page
this simple.

It is only for page titles. On the small titles in lists the feet looked like stray dots, and on the
projects alone it looked like a mistake. Figtree's round letters go with it, and read well in long lines.
Inter, Funnel Sans, Geist and Schibsted Grotesk were tried there too.

Words that travel between pages change font on the way, so they do it while they are small. Both fonts are
under the Open Font License, in `src/assets/OFL.txt`.

## One line draws the home page

With only words the home page was easy to read and hard to remember. Patterns behind the list, blocks of
colour, photos and rendered objects were tried. They either said nothing or took over. One line that draws
things from the timeline keeps the page white, and gives a reason to scroll.

The drawings are in the page itself, so they are there without scripts. The script adds what joins them, because
where that goes depends on how the words wrap. The other pages don't repeat it.

It used to start under the name, which left the margins of a wide window empty. Now it comes in from the left
edge, flat. A wave and a loop were tried, and both took attention from the name.

On a phone every drawing had a place of its own under its event, and the page was almost half as long again. Now
there is one for each year, small, in the empty space beside the year, and the line runs down the edge of the screen.
A drawing never makes a phone scroll further.

## Talks start with a picture

The Talks page was a table of words, for the one thing here that people watch. The stills are kept in the
repository, because the content security policy allows no images from YouTube, and a visit to this page is
nobody else's business. They go to YouTube when clicked. Tinting them to match the page was tried, and
looked worse than leaving them alone.

## Links have to earn their place

The contact line has the places I use, and an email address for anyone without an account. npm is not in
it, because it adds little to GitHub, nor Medium, because both articles there are on the Writing page. The
Reddit link opens my posts. The structured data of the home page also names my page on The Org, so that
search engines tell me from others with my name. It is not in the line, because nobody reaches me there.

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

On a phone the globe used to stay at the top, on almost half of the screen, with the words in what was left. Now it
has the whole screen in the gaps between places, and the words have it the rest of the time. Titles without their
sentences, a place at a time to swipe, and places that open and close were tried. The first two lost what the page
is for, and the last moved everything around, more so with every new entry.

## The map is drawn here, not by a map service

It needs no key, sends nothing about the visitor to a map service, and downloads as a few kilobytes. The dots
come from Natural Earth's coastlines, which are in the public domain.

## Visits are counted by one script from Cloudflare

Every page loads Cloudflare Web Analytics, and it is the only thing that comes from outside the site. The
content security policy allows that one script and the one address it reports to. It is the last script on
a page, because scripts run in order and the others shouldn't wait for it. The Markdown versions and
`llms.txt` have no script, so an agent that reads those is not counted.

The tag is written by hand in `src/components/Visits.astro`. Cloudflare can add it by itself, but on the
free plan it then goes on [every subdomain](https://developers.cloudflare.com/web-analytics/limits/) of
rovira.sh, and what runs on a page should be what this repository says. The token in the tag is public: it
only says which site is counted. jot.rovira.sh has the same one, and the dashboard tells them apart by
their address.

Cloudflare changes the script when it likes, so the tag
[can't have an integrity hash](https://developers.cloudflare.com/web-analytics/faq/). The page trusts
whatever that address serves.

The script also counts a move inside a page as a new page, which suits apps that never load a second one.
Here it would count every click on the side list, so the tag
[turns that off](https://developers.cloudflare.com/web-analytics/get-started/web-analytics-spa/).
