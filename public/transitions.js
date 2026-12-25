// Going to another page, the title you clicked travels to its place there, and back again.
// It runs before the first paint, so it is a plain script in the head. Browsers without
// view transitions between pages just load the page.
let clicked = null;
addEventListener('click', (e) => (clicked = e.target.closest?.('a') ?? null), true);

/** The element on this page that stands for the page at `other`. */
function counterpart(other) {
  const link =
    clicked?.href === other && clicked.closest('main')
      ? clicked
      : [...document.querySelectorAll('main h3 a, main td a')].find((a) => a.href === other);
  if (link)
    return link.closest('li, td')?.querySelector('[data-travels]') ?? link.closest('h3') ?? link;
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target && 'item' in target.dataset) return target.querySelector('h2, h3');
  return document.querySelector('h1[data-item]');
}

async function travel(event, other) {
  const el = event.viewTransition && other && counterpart(other);
  if (!el) return;
  el.style.viewTransitionName = 'item';
  await event.viewTransition.finished.catch(() => {});
  el.style.viewTransitionName = '';
}

addEventListener('pageswap', (e) => travel(e, e.activation?.entry.url));
addEventListener('pagereveal', (e) => travel(e, window.navigation?.activation?.from?.url));
