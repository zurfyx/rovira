// The list of sections follows the scroll.
const links = [...document.querySelectorAll<HTMLAnchorElement>('.toc a')];
const sections = links.map((a) => document.getElementById(a.hash.slice(1))!);
let held: number | null = null;
let shown = -1;

function show(i: number) {
  if (i === shown) return;
  shown = i;
  links.forEach((a, k) => {
    if (k === i) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
}

// The reading line moves down the window as you scroll, so the last sections get their turn too.
function read() {
  if (held !== null) return show(held);
  const max = document.documentElement.scrollHeight - innerHeight;
  const y = max > 0 ? Math.min(1, scrollY / max) * innerHeight : 0;
  show(
    Math.max(
      0,
      sections.findLastIndex((s) => s.getBoundingClientRect().top <= y + 1),
    ),
  );
}

// A clicked link stays marked until the reader scrolls: near the end, several share one position.
links.forEach((a, i) =>
  a.addEventListener('click', () => {
    held = i;
    show(i);
  }),
);
const release = () => (held = null);
addEventListener('wheel', release, { passive: true });
addEventListener('touchmove', release, { passive: true });
addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== 'Tab') release();
});
addEventListener('scroll', read, { passive: true });
addEventListener('resize', read);
read();
// From here on, a change of colour fades (global.css).
addEventListener('load', () =>
  requestAnimationFrame(() => document.querySelector('.toc')!.classList.add('loaded')),
);
