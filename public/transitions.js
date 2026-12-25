// Going to another page, the title you clicked travels to its place there, and back again.
// The place is the heading of whatever the link points to, so a new page or section needs nothing.
// It runs before the first paint, so it is a plain script in the head. Browsers without
// view transitions between pages just load the page.
let clicked = null;
addEventListener('click', (e) => (clicked = e.target.closest?.('a') ?? null), true);

/** The element on this page that stands for the page at `other`. */
function counterpart(other) {
  // The menu goes to a page, not to something on this one.
  if (clicked && !clicked.closest('main')) return null;
  const link =
    clicked?.href === other
      ? clicked
      : [...document.querySelectorAll('main h3 a, main td a')].find((a) => a.href === other);
  if (link)
    return link.closest('li, td')?.querySelector('[data-travels]') ?? link.closest('h3') ?? link;
  const target = location.hash && document.getElementById(location.hash.slice(1));
  // The name on the home page travels to the corner instead (global.css).
  return target ? target.querySelector('h1, h2, h3') : document.querySelector('main h1:not(.name)');
}

async function travel(event, other) {
  const el = event.viewTransition && other && counterpart(other);
  if (!el) return;
  el.style.viewTransitionName = 'item';
  // Back in a list, the title is smaller than it was (global.css).
  if (event.type === 'pagereveal' && !el.matches('h1, h2'))
    event.viewTransition.types?.add('shrinks');
  await event.viewTransition.finished.catch(() => {});
  el.style.viewTransitionName = '';
}

addEventListener('pageswap', (e) => travel(e, e.activation?.entry.url));
addEventListener('pagereveal', (e) => travel(e, window.navigation?.activation?.from?.url));
