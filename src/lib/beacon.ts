// How a link becomes the bytes a Bluetooth beacon sends, as in eddystone-web-bluetooth.
// https://github.com/google/eddystone/tree/master/eddystone-url
const STARTS = ['http://www.', 'https://www.', 'http://', 'https://'];
const ENDS = ['com', 'org', 'edu', 'net', 'info', 'biz', 'gov'];
const PARTS = [...ENDS.map((e) => `.${e}/`), ...ENDS.map((e) => `.${e}`)];

/** The library refuses links longer than this. */
export const ROOM = 18;

export type Byte = { hex: string; means: string };
const byte = (code: number, means: string): Byte => ({
  hex: code.toString(16).padStart(2, '0'),
  means,
});

/** One entry for each byte, or nothing if it isn't a full link. */
export function encode(link: string): Byte[] | undefined {
  const start = STARTS.findIndex((s) => link.startsWith(s));
  if (start < 0 || link === STARTS[start]) return undefined;
  const bytes = [byte(start, STARTS[start])];
  for (let rest = link.slice(STARTS[start].length); rest;) {
    const part = PARTS.findIndex((p) => rest.startsWith(p));
    if (part >= 0) {
      bytes.push(byte(part, PARTS[part]));
      rest = rest.slice(PARTS[part].length);
    } else {
      const [char] = rest;
      bytes.push(...[...new TextEncoder().encode(char)].map((b) => byte(b, char)));
      rest = rest.slice(char.length);
    }
  }
  return bytes;
}

export function say(link: string, bytes: Byte[] | undefined) {
  if (!bytes) return 'A beacon needs a full link, starting with https://';
  const n = `${bytes.length} bytes`;
  return bytes.length > ROOM
    ? `${n}, and a beacon only has room for ${ROOM}. Try a shorter link.`
    : `${[...link].length} characters, sent in ${n}. A beacon has room for ${ROOM}.`;
}
