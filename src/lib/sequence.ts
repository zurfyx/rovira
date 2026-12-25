// A small, real sequence CRDT (insert after an id, delete by id), used to show one edit under two
// ways of storing a paragraph. It is a model of the idea, not code from @lexical/y or @lexical/yjs.
type Insert = { id: string; ch: string; left: string | null };
type Op = Insert | { del: string };
type Char = Insert & { gone?: boolean };

export class Sequence {
  chars: Char[];
  constructor(chars: Char[] = []) {
    this.chars = chars.map((c) => ({ ...c }));
  }
  apply(ops: Op[]) {
    for (const op of ops) {
      if ('del' in op) this.#delete(op.del);
      else this.#insert(op);
    }
    return this;
  }
  copy() {
    return new Sequence(this.chars);
  }
  #insert({ id, ch, left }: Insert) {
    let i = left ? this.chars.findIndex((c) => c.id === left) + 1 : 0;
    // Concurrent inserts after the same character: the higher id goes first, on every replica.
    // What was typed after a skipped one moves with it, so a word is never split.
    const skipped = new Set<string | null>();
    for (; i < this.chars.length; i++) {
      const c = this.chars[i];
      if (!skipped.has(c.left) && !(c.left === left && c.id > id)) break;
      skipped.add(c.id);
    }
    this.chars.splice(i, 0, { id, ch, left });
  }
  #delete(id: string) {
    const c = this.chars.find((x) => x.id === id);
    if (c) c.gone = true;
  }
}

const MARKER = '¶';
export type Run = { kind: 'text' | 'typed' | 'marker' | 'gap'; gone: boolean; s: string };
export type Result = { lines: Run[][]; stored: Run[]; wrote: number };

function typing(text: string, who: string, left: string | null): Insert[] {
  return [...text].map((ch, i) => {
    const op = { id: `${who}${String(i).padStart(4, '0')}`, ch, left };
    left = op.id;
    return op;
  });
}

function runs(sequence: Sequence): Run[] {
  const out: Run[] = [];
  for (const c of sequence.chars) {
    const kind = c.ch === MARKER ? 'marker' : c.id.startsWith('c') ? 'typed' : 'text';
    const last = out.at(-1);
    if (last && kind !== 'marker' && last.kind === kind && last.gone === !!c.gone) last.s += c.ch;
    else out.push({ kind, gone: !!c.gone, s: c.ch });
  }
  return out;
}

function lines(all: Run[]) {
  const out: Run[][] = [[]];
  for (const r of all) {
    if (r.kind === 'marker') out.push([]);
    else if (!r.gone) out.at(-1)!.push(r);
  }
  return out;
}

export const plain = (r: Result) => r.lines.map((l) => l.map((x) => x.s).join('')).join('\n');

/**
 * One person presses Enter before `words[enterAt]` while another types `word` before
 * `words[typeAt]`. `agree` says whether both replicas ended the same, whichever edit came first.
 */
export function merge(words: string[], enterAt: number, typeAt: number, word: string) {
  const offset = (n: number) => words.slice(0, n).join(' ').length + (n ? 1 : 0);
  const base = new Sequence().apply(typing(words.join(' '), 'a', null));
  const before = (n: number) => (n ? base.chars[offset(n) - 1].id : null);
  const typed = typing(`${word} `, 'c', before(typeAt));
  const both = (enter: Op[]) => {
    const a = runs(base.copy().apply(enter).apply(typed));
    const b = runs(base.copy().apply(typed).apply(enter));
    return { result: a, agree: JSON.stringify(a) === JSON.stringify(b) };
  };

  // Flat: Enter inserts one marker, and nothing else changes.
  const flat = both([{ id: 'b0000', ch: MARKER, left: before(enterAt) }]);
  // Tree: Enter deletes the second half and writes it again in a new paragraph.
  const tail = base.chars.slice(offset(enterAt));
  const tree = both(tail.map((c) => ({ del: c.id })));
  const copy = runs(new Sequence().apply(typing(tail.map((c) => c.ch).join(''), 'b', null)));

  return {
    flat: { lines: lines(flat.result), stored: flat.result, wrote: 1 } satisfies Result,
    tree: {
      lines: [...lines(tree.result), ...lines(copy)],
      stored: [...tree.result, { kind: 'gap', gone: false, s: '' }, ...copy],
      wrote: tail.length,
    } satisfies Result,
    agree: flat.agree && tree.agree,
  };
}
