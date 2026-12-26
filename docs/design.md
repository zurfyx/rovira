# Design

One idea carries the site: a ruled list, with a narrow margin that says when and a wide column that
says what.

- **The name is the only huge thing.** On the home page it is exactly as wide as the list under it.
  Other pages open with a plain title, such as Talks.
- **Two fonts, by role.** Funnel Display for the title of a page, which on the home page is the name. Figtree
  for everything else, however big. A test checks it on every page.
- **Rows with hairlines, not cards.** No boxes, no tinted panels, no rows of statistics, no small
  capitals above headings.
- **Contact stands apart.** Every page ends with it, below the list and never as a row of it: no
  hairlines, room above, one sentence. The full name is in small print under it.
- **One accent, light blue, for what is next or where you are.** Everything else is ink on paper. Words
  use `--next`, which is darker because light blue can't be read on paper. Drawings use `--mark`. Colours
  are the tokens at the top of `src/styles/global.css`, and the dark ones are chosen, not inverted. A test
  stops any other colour.
- **Motion answers the reader.** The globe moves with the scroll. A title you click travels to its
  place on the next page, wherever it leads, and the menu only fades. Nothing moves by itself, and all
  of it stops for people who ask for less motion.
- **One line on the home page.** It comes in from the left edge of the window, runs under the name, draws
  a thing for some of the events, and ends under Contact. It is one pixel wide and follows the scroll. Behind
  the pen the ink is wet, which is the accent, and dries to black. It belongs to the home page: other pages have their own pictures.
- **Pictures show the product.** Real screenshots, light and dark.
- **Every talk starts with a still from its recording**, in its own colours. One that is still to come has an
  empty frame with its date, which the still replaces: `src/assets/talks/`, 16:9, named after the video.
- **Every project gets the same entry.** What has no good screenshot gets a drawing of what it does, in
  the map's dots and rings. Projects are never nested in one another.
- **Lines stay under about 70 characters.**

The Work page is one flat list. The title of a row is what I worked on. On a wide screen the column beside
it says which company that was, once, and the name stays while its jobs go by. The hairline reaches across
only where the company changes. With no room for the column, each row says the company itself.

On a phone the margin moves above its row, the side list goes away, and the words of the map
page pass over the globe, which travels in the gaps between places.

## Parts

Pages are put together from these, in `src/components/`. A page only writes its own markup for what no
other page has, such as the globe. `pnpm lint` stops a page that writes its own title, row or frame, or
holds words of its own, and `pnpm test` stops one that uses a part missing from this list.

| To show                                    | Use       |
| ------------------------------------------ | --------- |
| The title of a page                        | `Title`   |
| The frame of a page, and its side list     | `Columns` |
| A row of a ruled list, with its margin     | `Row`     |
| A title with what it is about, in any list | `Item`    |
| What a project looks like                  | `Figure`  |
| A small drawing beside an event            | `Drawing` |
| Smaller projects, two to a row             | `Parts`   |
| My face, in the header                     | `Face`    |
| What starts a row of the Talks page        | `Still`   |
| A number of things, as a dot for each      | `Crowd`   |
| The talk's demo of two edits at once       | `Merge`   |
| Nothing, but counts visits to every page   | `Visits`  |

`public/transitions.js` finds where a title travels to: the heading of what the link points to. A new page
needs nothing for it.

## Features, highlights and lines

The home page lists everything, newest first. How much room an event gets is its rank.

| Rank          | What it looks like                 | What gets it                                                    | In `events`                   |
| ------------- | ---------------------------------- | --------------------------------------------------------------- | ----------------------------- |
| **Feature**   | Bigger title, description, picture | The two or three things to remember me by. At most one per year | `picture`                     |
| **Highlight** | Bold title, description            | Something a stranger can open, or joining a company             | Neither `picture` nor `short` |
| **Line**      | Title and a few words, on one line | Everything else, and every job that isn't a highlight           | `short`                       |

- To add an event, start with a line. Move it up only if it beats something already there.
- On a phone, a year shows only the first of its drawings.
- An event doesn't need a drawing. To add one, draw it as a single stroke in `src/lib/drawings.ts`, say where it
  goes in `src/styles/line.css`, and name it in the event's `drawing`. Don't draw anyone's logo.
- If everything stands out, nothing does. When a year has four highlights, turn one into a line. A test counts them.
- Name the thing first, then what I did to it and where it ended up. Name what a team does, not the team:
  outsiders don't know team names.
- Rank is only for the home page. The map says the same amount about every event.
