import { encode, ROOM, say } from '../lib/beacon.ts';

const still = matchMedia('(prefers-reduced-motion: reduce)');

for (const root of document.querySelectorAll<HTMLElement>('[data-beacon]')) {
  const input = root.querySelector('input')!;
  const list = root.querySelector('ol')!;
  const said = root.querySelector('p')!;
  const rings = [...root.querySelectorAll('.ring')];

  input.addEventListener('input', () => {
    const link = input.value.trim();
    const bytes = encode(link);
    list.replaceChildren(
      ...(bytes ?? []).map(({ hex, means }, i) => {
        const item = document.createElement('li');
        item.classList.toggle('short', means.length > 1);
        item.classList.toggle('over', i >= ROOM);
        const code = document.createElement('b');
        code.textContent = hex;
        const text = document.createElement('span');
        text.textContent = means;
        item.append(code, text);
        return item;
      }),
    );
    said.textContent = say(link, bytes);
    const sent = !!bytes && bytes.length <= ROOM;
    root.classList.toggle('off', !sent);
    // Each change goes out as one wave.
    if (!sent || still.matches) return;
    rings.forEach((ring, i) =>
      ring.animate([{ opacity: 1 }, { opacity: getComputedStyle(ring).opacity }], {
        duration: 500,
        delay: i * 60,
      }),
    );
  });
}
