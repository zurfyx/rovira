const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

/** Text with Markdown links, as HTML. */
export const html = (text: string) =>
  escape(text).replace(LINK, (_, name: string, url: string) => `<a href="${url}">${name}</a>`);
