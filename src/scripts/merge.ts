import { merge, plain, type Run } from '../lib/sequence.ts';

const element = (tag: string, text: string) => {
  const e = document.createElement(tag);
  e.textContent = text;
  return e;
};

function mount(root: HTMLElement) {
  const find = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const words = root.dataset.text!.split(' ');
  const state = {
    enterAt: Number(root.dataset.enter),
    typeAt: Number(root.dataset.type),
    word: root.dataset.word!,
  };
  const places = [
    { host: find('[data-enter-at]'), key: 'enterAt', label: 'Press Enter' },
    { host: find('[data-type-at]'), key: 'typeAt', label: 'Type the word' },
  ] as const;

  for (const { host, key, label } of places) {
    host.replaceChildren(
      ...words.flatMap((w, i) => {
        // Each gap stays on the line of the word before it.
        const pair = document.createElement('span');
        pair.className = 'word';
        pair.append(w);
        if (i + 1 === words.length) return [pair];
        const gap = element('button', '');
        gap.setAttribute('type', 'button');
        gap.className = 'gap';
        gap.dataset.i = String(i + 1);
        gap.dataset.label = `${label} before “${words[i + 1]}”`;
        gap.addEventListener('click', () => {
          state[key] = i + 1;
          draw();
        });
        pair.append(gap);
        return [pair, document.createElement('wbr')];
      }),
    );
  }

  const input = find<HTMLInputElement>('input');
  input.addEventListener('input', () => {
    state.word = input.value.replace(/\s+/g, ' ').trim() || '…';
    draw();
  });

  const paragraph = (runs: Run[]) => {
    const p = document.createElement('p');
    for (const r of runs) {
      if (r.kind === 'typed') p.append(element('mark', r.s.trimEnd()), ' ');
      else p.append(r.s);
    }
    if (!runs.length) p.append('\u00a0');
    return p;
  };
  const stored = (r: Run) => {
    if (r.kind === 'gap') return Object.assign(element('span', ' + '), { className: 'plus' });
    const tag = r.gone ? 'del' : { typed: 'mark', marker: 'b', text: 'span' }[r.kind];
    return element(tag, r.s);
  };

  function draw() {
    for (const { host, key } of places)
      for (const gap of host.querySelectorAll<HTMLElement>('.gap')) {
        const on = Number(gap.dataset.i) === state[key];
        gap.setAttribute('aria-pressed', String(on));
        gap.textContent = on ? (key === 'enterAt' ? '↵' : state.word) : '';
        // The name starts with what the button shows, so asking for it by voice works.
        gap.setAttribute('aria-label', `${on ? `${gap.textContent}: ` : ''}${gap.dataset.label}`);
      }
    const m = merge(words, state.enterAt, state.typeAt, state.word);
    for (const k of ['tree', 'flat'] as const) {
      find(`[data-result=${k}]`).replaceChildren(...m[k].lines.map(paragraph));
      find(`[data-stored=${k}]`).replaceChildren(...m[k].stored.map(stored));
    }
    find('[data-wrote=tree]').textContent = `Enter rewrote ${m.tree.wrote} characters`;
    find('[data-verdict]').textContent =
      plain(m.flat) === plain(m.tree)
        ? `Here both designs agree: “${state.word}” was typed in the half that didn’t move. Try typing after the Enter.`
        : `“${state.word}” was typed into text that was being copied somewhere else, so it stayed behind in the wrong paragraph.`;
  }
  input.value = state.word;
  draw();
}

document.querySelectorAll<HTMLElement>('[data-merge]').forEach(mount);
