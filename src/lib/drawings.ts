// The drawings on the home page. Each is one stroke that comes in at the top and leaves at the bottom, so
// src/scripts/line.ts can join them. A stroke may go back over itself, and never lifts the pen.
// Every drawing is 100 high, and as wide as it says.

/** Across, down, and whether it is part of a curve. Any other point is a corner, which gets rounded. */
type Point = [x: number, y: number, curve?: true];

const corners = (list: string) => list.split(' ').map((p) => p.split(',').map(Number) as Point);

function arc(x: number, y: number, r: number, from: number, to: number): Point[] {
  const steps = Math.max(6, Math.ceil(Math.abs(to - from) / 9));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r, true];
  });
}

/** A curve through the four numbers of each list: from, two that pull it, and to. */
const curve = (xs: number[], ys: number[], steps = 22): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const u = 1 - t;
    const mix = (p: number[]) =>
      u * u * u * p[0] + 3 * u * u * t * p[1] + 3 * u * t * t * p[2] + t * t * t * p[3];
    return [mix(xs), mix(ys), true];
  });

/** A row of loops, the way a pen fills a line of a page. */
const loops = (from: number, to: number, y: number, count: number, height = 5): Point[] =>
  Array.from({ length: count * 14 + 1 }, (_, i) => {
    const t = i / (count * 14);
    const turn = t * count * Math.PI * 2;
    // The first and last loops open and close, so the row begins and ends on its line.
    const size = height * Math.min(1, t * count * 2, (1 - t) * count * 2);
    return [
      from + (to - from) * t + Math.sin(turn) * size * 0.62 * Math.sign(to - from),
      y - (1 - Math.cos(turn)) * size * 0.72,
      true,
    ];
  });

/** The London Eye: round the rim, crossing to the other side at every spoke. */
function wheel(): Point[] {
  const out = arc(50, 44, 40, -90, 270);
  let from = -90;
  for (const to of [-60, -30, 0, 30, 60]) {
    const across = Math.cos((to * Math.PI) / 180) * 40;
    const down = Math.sin((to * Math.PI) / 180) * 40;
    out.push(...arc(50, 44, 40, from, to), [50 - across, 44 - down], [50 + across, 44 + down]);
    from = to;
  }
  return [...out, ...corners('50,44 26,98 74,98 50,44 50,98')];
}

const strokes = {
  /** A talk. */
  microphone: [
    52,
    [
      ...arc(26, 18, 14, -90, 0),
      ...corners('40,30 12,30 40,30 40,40 12,40 40,40'),
      ...arc(26, 48, 14, 0, 180),
      ...arc(26, 18, 14, 180, 360),
      ...arc(26, 48, 14, 0, 90),
      ...corners('26,72'),
      ...arc(26, 48, 24, 90, 180),
      ...corners('2,40'),
      ...arc(26, 48, 24, 180, 0),
      ...corners('50,40'),
      ...arc(26, 48, 24, 0, 90),
      ...corners('26,94 6,94 46,94 26,94 26,98'),
    ],
  ],
  /** A package. */
  box: [
    100,
    corners(
      '50,16 92,34 70,44.5 28,26 70,44.5 50,54 8,34 50,16 8,34 8,76 50,97 50,54 92,34 92,76 50,97',
    ),
  ],
  /** A page of writing, with two cursors in it. */
  page: [
    86,
    [
      ...corners('43,2 84,2 84,98 2,98 2,2 43,2 2,2 2,24'),
      ...loops(8, 72, 24, 7),
      ...curve([72, 80, 80, 70], [24, 24, 45, 45], 8),
      ...loops(68, 16, 45, 6),
      ...curve([16, 7, 7, 16], [45, 45, 66, 66], 8),
      ...loops(18, 48, 66, 4),
      ...corners('56,66 56,54 50,54 62,54 56,54 56,78 50,78 62,78 56,78 56,98'),
    ],
  ],
  /** A Mac mini, with virtual machines on top. */
  computer: [
    125,
    corners(
      '62,6 76,6 76,34 48,34 48,6 62,6 76,6 76,34 90,34 90,62 34,62 34,34 48,34 62,34 62,62 112,62 122,68 122,88 114,94 11,94 3,88 3,68 13,62 34,62 13,62 3,68 3,78 18,78 26,78 18,78 3,78 3,88 11,94 62,94',
    ),
  ],
  /** Something said in a chat. */
  message: [
    115,
    [
      ...corners('57,8 108,8 108,72 48,72 26,94 28,72 6,72 6,8 57,8 6,8 6,32'),
      ...loops(14, 92, 32, 8, 5.6),
      ...curve([92, 101, 101, 90], [32, 32, 54, 54], 8),
      ...loops(88, 58, 54, 4, 5.6),
      ...corners('57,54 57,72'),
    ],
  ],
  /** A table with merged cells. */
  table: [
    120,
    corners(
      '60,8 116,8 116,92 82,92 82,64 82,92 40,92 40,8 82,8 82,36 82,8 4,8 4,36 116,36 4,36 4,64 116,64 4,64 4,92 60,92',
    ),
  ],
  video: [
    130,
    [
      ...corners('65,6 124,6 124,80 6,80 6,6 65,6 6,6 6,66 46,66'),
      ...arc(50, 66, 4, 180, 270),
      ...corners('56,54 56,22 84,38 56,54 50,62'),
      ...arc(50, 66, 4, -90, 180),
      ...corners('54,66 124,66 124,80 65,80 65,95 42,95 88,95 65,95'),
    ],
  ],
  /** New York. */
  bridge: [
    210,
    [
      ...curve([210, 190, 170, 160], [4, 30, 20, 6]),
      ...corners('160,64 160,6'),
      ...curve([160, 140, 72, 52], [6, 56, 56, 6]),
      ...corners('52,64 52,6'),
      ...curve([52, 40, 20, 2], [6, 34, 42, 44]),
      ...corners('210,44 160,44 160,64'),
    ],
  ],
  /** London. */
  wheel: [100, wheel()],
  /** A degree. */
  cap: [
    120,
    [
      ...corners('58,6 114,30 114,64'),
      ...arc(114, 70, 5, -90, 270),
      ...corners('114,30 58,56 4,30 58,6 4,30 28,41 28,70'),
      ...curve([28, 40, 76, 88], [70, 86, 86, 70]),
      ...corners('88,42 88,70'),
      ...curve([88, 80, 68, 58], [70, 81, 82, 82], 10),
    ],
  ],
  book: [
    130,
    [
      ...curve([65, 50, 24, 6], [20, 4, 6, 12]),
      ...curve([6, 24, 50, 65], [84, 78, 78, 94]),
      ...curve([65, 80, 106, 124], [20, 4, 6, 12]),
      ...curve([124, 106, 80, 65], [84, 78, 78, 94]),
    ],
  ],
  /** A place on a map. */
  pin: [
    70,
    [
      ...arc(35, 34, 28, -90, 20),
      ...corners('35,98'),
      ...arc(35, 34, 28, 160, 380),
      ...corners('35,98'),
    ],
  ],
  /** Google Earth on five screens. */
  screens: [
    200,
    corners(
      '100,14 117,17 117,76 117,17 120,17 155,12 155,82 155,12 158,12 196,4 196,92 158,82 158,12 158,82 120,76 120,17 120,76 80,76 80,17 80,76 42,82 42,12 42,82 4,92 4,4 42,12 80,17 100,17 80,17 42,12 4,4 4,92 42,82 80,76 100,76',
    ),
  ],
  /** An old computer, for a first job. */
  terminal: [
    100,
    corners(
      '50,4 94,4 94,70 6,70 6,4 50,4 6,4 16,13 84,13 84,61 16,61 16,13 16,30 26,30 36,38 26,46 36,38 26,30 16,30 16,61 6,70 40,70 36,84 14,84 8,97 92,97 86,84 64,84 60,70 64,84 50,84 50,97',
    ),
  ],
} satisfies Record<string, [width: number, stroke: Point[]]>;

export type DrawingName = keyof typeof strokes;

const show = (...numbers: number[]) => numbers.map((n) => Number(n.toFixed(1))).join(' ');

/** One path through all the points. */
function path(points: Point[]): string {
  let d = `M${show(points[0][0], points[0][1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y, curved] = points[i];
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i + 1];
    const before = Math.hypot(x - ax, y - ay) || 1;
    const after = Math.hypot(bx - x, by - y) || 1;
    // Where the pen turns back on itself there is no corner to round.
    const back = (x - ax) * (bx - x) + (y - ay) * (by - y) < -0.95 * before * after;
    const r = curved || back ? 0 : Math.min(3.6, before / 2, after / 2);
    if (r < 0.3) d += `L${show(x, y)}`;
    else {
      const start = show(x - ((x - ax) / before) * r, y - ((y - ay) / before) * r);
      const end = show(x + ((bx - x) / after) * r, y + ((by - y) / after) * r);
      d += `L${start}Q${show(x, y)} ${end}`;
    }
  }
  return `${d}L${show(points.at(-1)![0], points.at(-1)![1])}`;
}

export function drawing(name: DrawingName): { width: number; d: string } {
  const [width, points] = strokes[name];
  return { width, d: path(points as Point[]) };
}
export const drawings = Object.keys(strokes) as DrawingName[];
