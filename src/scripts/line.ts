// The home page's line: it comes in from the left edge of the window, runs under the name, draws each thing
// on the way down, and ends under Contact.
// It follows the scroll, and never stops half way through a drawing.

// Its own module, so its names don't meet those of the other scripts.
export {};

const NS = 'http://www.w3.org/2000/svg';
/** How far behind the pen the ink is still wet, in pixels, in steps from nearly dry to just drawn. */
const WET = [1500, 1200, 950, 720, 500, 300];

const page = document.querySelector<HTMLElement>('.page')!;
const drawings = [...document.querySelectorAll<SVGSVGElement>('.drawing')];
const beside = matchMedia('(min-width: 1080px)');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const line = document.createElementNS(NS, 'svg');
line.setAttribute('class', 'line-between');
line.setAttribute('aria-hidden', 'true');
page.append(line);

/** A stretch of the line. `from` is how much line comes before it. */
type Piece = { from: number; length: number; ink: SVGPathElement; wet: SVGPathElement[] };
let pieces: Piece[] = [];
let total = 0;
/** How much line there is down to each height of the page. */
let depths: { y: number; at: number }[] = [];
/** Stretches that are drawn to their end once begun. */
let whole: { from: number; to: number }[] = [];
/** How much of the line is drawn. */
let drawn = 0;

// ---- Where the line goes, measured from the page as it is laid out

const origin = () => line.getBoundingClientRect();

/** Where the last line of a title starts and ends, and its bottom. */
function under(title: Element) {
  const range = document.createRange();
  range.selectNodeContents(title);
  const last = [...range.getClientRects()].at(-1)!;
  const { left, top } = origin();
  return { left: last.left - left, right: last.right - left, y: last.bottom - top };
}

/** Where the pen enters and leaves a drawing. */
function ends(drawing: SVGSVGElement) {
  const box = drawing.getBoundingClientRect();
  const { left, top } = origin();
  const path = drawing.querySelector('path')!;
  const scale = box.height / 100;
  const length = path.getTotalLength();
  const at = (p: DOMPoint) => ({
    x: box.left - left + p.x * scale,
    y: box.top - top + p.y * scale,
  });
  return {
    path,
    length: length * scale,
    enter: at(path.getPointAtLength(0)),
    leave: at(path.getPointAtLength(length)),
    top: box.top - top,
    bottom: box.bottom - top,
    left: box.left - left,
    width: box.width,
  };
}

function add(ink: SVGPathElement, length: number) {
  // From here on, dashes on this path are in pixels, whatever size it is drawn at.
  ink.setAttribute('pathLength', String(length));
  const wet = WET.map((_, i) => {
    const copy = ink.cloneNode() as SVGPathElement;
    copy.classList.add('wet');
    copy.style.setProperty('--wet', `${((i + 1) / WET.length) * 100}%`);
    ink.parentNode!.append(copy);
    return copy;
  });
  pieces.push({ from: total, length, ink, wet });
  total += length;
}

function connect(d: string) {
  const ink = document.createElementNS(NS, 'path');
  ink.setAttribute('d', d);
  line.append(ink);
  const length = ink.getTotalLength();
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const y = ink.getPointAtLength((length * i) / steps).y;
    depths.push({ y: Math.max(y, depths.at(-1)?.y ?? y), at: total + (length * i) / steps });
  }
  add(ink, length);
}

function build() {
  document.querySelectorAll('.wet').forEach((e) => e.remove());
  line.replaceChildren();
  pieces = [];
  depths = [];
  whole = [];
  total = 0;

  const title = document.querySelector('h1')!;
  const name = under(title);
  const size = parseFloat(getComputedStyle(title).fontSize);
  const y = name.y + size * (beside.matches ? -0.02 : 0.02);
  // It rises to the name in a wave, because a straight way in looks like a border. In the narrow margin of a
  // phone a wave would only be a kink.
  const edge = -origin().left;
  const margin = name.left - edge;
  const rise = margin < 48 ? 0 : Math.min(size * 0.9, margin * 0.26);
  const underline =
    `M${edge} ${y + rise}C${edge + margin * 0.45} ${y + rise * 1.2} ${name.left - margin * 0.4} ${y - 1} ${name.left} ${y}` +
    `L${(name.left + name.right) / 2} ${y + 2}`;

  if (beside.matches) {
    const contact = under(document.querySelector('#contact h2')!);
    // Past something tall, the line runs down here, just outside the list.
    const side =
      document.querySelector('.list')!.getBoundingClientRect().right - origin().left + 52;
    let pen = { x: name.right + 16, y: y - 1 };
    drawings.map(ends).forEach(({ path, length, enter, leave }, i) => {
      const down = enter.y - pen.y;
      if (!i) {
        connect(
          `${underline}L${pen.x} ${pen.y}C${pen.x + 150} ${pen.y - 8} ${enter.x} ${pen.y + 60} ${enter.x} ${enter.y}`,
        );
      } else if (down > 210) {
        const bend = Math.min(120, down * 0.3);
        connect(
          `M${pen.x} ${pen.y}C${pen.x} ${pen.y + bend * 0.6} ${side} ${pen.y + bend * 0.4} ${side} ${pen.y + bend}` +
            `V${enter.y - bend}C${side} ${enter.y - bend * 0.4} ${enter.x} ${enter.y - bend * 0.6} ${enter.x} ${enter.y}`,
        );
      } else {
        connect(
          `M${pen.x} ${pen.y}C${pen.x} ${pen.y + down * 0.6} ${enter.x} ${enter.y - down * 0.6} ${enter.x} ${enter.y}`,
        );
      }
      whole.push({ from: total, to: total + length });
      add(path, length);
      pen = leave;
    });
    const end = contact.y + 2;
    connect(
      `M${pen.x} ${pen.y}C${pen.x} ${pen.y + (end - pen.y) * 0.75} ${contact.right + 190} ${end} ${contact.right} ${end}L${contact.left + 1} ${end}`,
    );
  } else {
    // With no room beside the list, it comes in from the right edge for each drawing, and goes out.
    connect(`${underline}L${name.right} ${y - 1}`);
    const right = edge + document.documentElement.clientWidth;
    for (const { path, length, enter, leave, top, bottom, left, width } of drawings.map(ends)) {
      const from = total;
      connect(
        `M${right} ${top - 14}C${left + width * 0.8} ${top - 16} ${enter.x} ${top - 18} ${enter.x} ${enter.y}`,
      );
      add(path, length);
      connect(
        `M${leave.x} ${leave.y}C${leave.x} ${bottom + 16} ${left + width * 0.9} ${bottom + 14} ${right} ${bottom + 12}`,
      );
      whole.push({ from, to: total });
    }
  }
  drawn = still.matches ? total : Math.min(drawn, total);
  paint();
}

// ---- Drawing as much of it as the scroll has reached

/** Shows only what lies between two lengths of a path. */
function show(path: SVGPathElement, length: number, from: number, to: number) {
  const start = Math.max(0, from);
  const end = Math.min(length, to);
  path.style.visibility = end > start ? 'visible' : 'hidden';
  if (end <= start) return;
  // Adding up lengths leaves them a hair apart, so near enough is the end.
  const all = start === 0 && end > length - 0.01;
  path.style.strokeDasharray = all ? 'none' : `${end - start} ${length * 2}`;
  path.style.strokeDashoffset = all ? '0' : String(-start);
}

function paint() {
  for (const { from, length, ink, wet } of pieces) {
    show(ink, length, 0, drawn - from);
    wet.forEach((copy, i) => show(copy, length, drawn - WET[i] - from, drawn - from));
  }
}

/** How much should be drawn by now: down to about three quarters of the window, and no half drawings. */
function goal() {
  const root = document.documentElement;
  if (still.matches || innerHeight + scrollY >= root.scrollHeight - 6) return total;
  const y = innerHeight * 0.76 - origin().top;
  const at = depths.findLast((d) => d.y <= y)?.at ?? 0;
  const i = whole.findLastIndex((w) => w.from <= at);
  if (i < 0) return at;
  // Nor does it stop on a short way between two of them.
  const next = whole[i + 1];
  return at < whole[i].to || (next && next.from - whole[i].to < 230) ? whole[i].to : at;
}

let frame = 0;
let before = 0;
function step(now: number) {
  frame = 0;
  const target = goal();
  const time = Math.min(60, now - before);
  before = now;
  if (target <= drawn) return;
  const catchUp = (target - drawn) * (1 - Math.exp(-time / 190));
  drawn = still.matches ? target : Math.min(target, drawn + Math.max(time * 0.55, catchUp));
  paint();
  follow();
}
function follow() {
  frame ||= requestAnimationFrame(step);
}

/** The page as it was last measured, so it is only measured again when something moved. */
let layout = '';
function measure() {
  const { left, top } = origin();
  const now = [document.documentElement.clientWidth, page.offsetHeight]
    .concat(
      drawings.flatMap((d) => {
        const box = d.getBoundingClientRect();
        return [box.left - left, box.top - top].map(Math.round);
      }),
    )
    .join();
  if (now === layout) return;
  layout = now;
  build();
  follow();
}

addEventListener('scroll', follow, { passive: true });
addEventListener('resize', measure);
still.addEventListener('change', follow);
new ResizeObserver(measure).observe(page);
measure();
