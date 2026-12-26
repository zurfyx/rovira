// The map page: a large dotted globe that travels from place to place as you scroll.
// It draws only when the scroll position or the window changes.
import bits, { N } from '../data/dots.ts';

type Vec = [number, number, number];
const RAD = Math.PI / 180;
const TURN = Math.PI * 2;
const { min, max, sin, cos, acos, hypot, floor, round, abs, exp, log } = Math;

const sky = document.querySelector<HTMLElement>('.sky')!;
const [dots, lines] = sky.querySelectorAll('canvas');
const ctx = lines.getContext('2d')!;
const gl = dots.getContext('webgl', { antialias: false });
const names = [...sky.querySelectorAll('a')];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const stops = [...document.querySelectorAll<HTMLElement>('.stop')].map((el) => ({
  el,
  lon: Number(el.dataset.lon),
  lat: Number(el.dataset.lat),
  zoom: Number(el.dataset.zoom),
  events: el.querySelectorAll('li').length,
}));

// ---- Geometry, on a sphere of radius 1

const at = (lon: number, lat: number): Vec => [
  cos(lat * RAD) * cos(lon * RAD),
  cos(lat * RAD) * sin(lon * RAD),
  sin(lat * RAD),
];
const angle = (a: Vec, b: Vec) => acos(min(1, max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
const scale = (v: Vec, k: number): Vec => [v[0] * k, v[1] * k, v[2] * k];
function between(a: Vec, b: Vec, t: number): Vec {
  const w = angle(a, b);
  if (w < 1e-4) return b;
  const p = sin((1 - t) * w) / sin(w);
  const q = sin(t * w) / sin(w);
  return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
}

const points = stops.map((s) => at(s.lon, s.lat));

/** From each place to the next, lifted off the ground in the middle. */
const routes = points.slice(1).map((to, i) => {
  const from = points[i];
  const lift = 0.012 + angle(from, to) * 0.11;
  return Array.from({ length: 65 }, (_, k) =>
    scale(between(from, to, k / 64), 1 + sin((k / 64) * Math.PI) * lift),
  );
});

/** One ring for each thing that happened there, so busy places have more of them. */
const rings = points.map((p, i) => {
  const flat = hypot(p[0], p[1]);
  const east: Vec = [-p[1] / flat, p[0] / flat, 0];
  const north: Vec = [-p[2] * east[1], p[2] * east[0], flat];
  return Array.from({ length: stops[i].events }, (_, k) => {
    const r = (k + 1) * 0.62 * RAD;
    return Array.from({ length: 49 }, (_, j): Vec => {
      const c = cos((j / 48) * TURN) * sin(r);
      const s = sin((j / 48) * TURN) * sin(r);
      const m = cos(r);
      return [
        p[0] * m + east[0] * c + north[0] * s,
        p[1] * m + east[1] * c + north[1] * s,
        p[2] * m + east[2] * c + north[2] * s,
      ];
    });
  });
});

// The whole globe first, then close to each place.
const cameras = [
  { aim: at(-34, 24), zoom: 1 },
  ...stops.map((s) => ({ aim: at(s.lon, s.lat - 6), zoom: s.zoom })),
];

// ---- The dots, drawn by the graphics chip: thousands of them, without slowing the scroll

function land() {
  const on = Uint8Array.from(atob(bits), (c) => c.charCodeAt(0));
  const out: number[] = [];
  for (let i = 0; i < N; i++) {
    if (!((on[i >> 3] >> (i & 7)) & 1)) continue;
    const z = 1 - (2 * i + 1) / N;
    const r = Math.sqrt(1 - z * z);
    const a = (((i * 137.50776405003785) % 360) - 180) * RAD;
    out.push(r * cos(a), r * sin(a), z);
  }
  return new Float32Array(out);
}

const VERTEX = `
attribute vec3 point;
uniform vec4 turn;   // cos and sin of the longitude, then of the latitude
uniform vec4 disc;   // centre x, centre y, radius, dot size
uniform vec2 size;
uniform float ratio;
varying float alpha;
varying float width;
void main() {
  float f = point.x * turn.x + point.y * turn.y;
  vec3 q = vec3(point.y * turn.x - point.x * turn.y, point.z * turn.z - f * turn.w, f * turn.z + point.z * turn.w);
  bool hidden = q.z < 0.02;
  vec2 at = vec2(disc.x + q.x * disc.z, disc.y - q.y * disc.z) / size * 2.0 - 1.0;
  gl_Position = hidden ? vec4(2.0, 2.0, 0.0, 1.0) : vec4(at.x, -at.y, 0.0, 1.0);
  width = 2.0 * disc.w * (0.55 + q.z * 0.6) * ratio;
  gl_PointSize = hidden ? 0.0 : width + 2.0;
  alpha = clamp((q.z * 0.62 - q.x * 0.22 + q.y * 0.3 + 0.1) * 1.35, 0.16, 0.95); // lit from the upper left
}`;
const FRAGMENT = `
precision mediump float;
uniform vec3 color;
varying float alpha;
varying float width;
void main() {
  float edge = length(gl_PointCoord - 0.5) * (width + 2.0);
  float a = alpha * clamp(width * 0.5 + 0.5 - edge, 0.0, 1.0);
  gl_FragColor = vec4(color * a, a);
}`;

function dotPainter(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  const data = land();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const point = gl.getAttribLocation(program, 'point');
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point, 3, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [turn, disc, size, ratio, color] = ['turn', 'disc', 'size', 'ratio', 'color'].map(uniform);
  return {
    resize(pixels: number, hex: string) {
      gl.viewport(0, 0, dots.width, dots.height);
      gl.uniform2f(size, dots.width / pixels, dots.height / pixels);
      gl.uniform1f(ratio, pixels);
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      gl.uniform3f(color, r, g, b);
    },
    paint(t: [number, number, number, number], x: number, y: number, radius: number) {
      gl.uniform4f(turn, ...t);
      gl.uniform4f(disc, x, y, radius, min(1.9, 0.62 + radius / 640));
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, data.length / 3);
    },
  };
}
let painter = gl && dotPainter(gl);
dots.addEventListener('webglcontextlost', (e) => e.preventDefault());
dots.addEventListener('webglcontextrestored', () => {
  painter = gl && dotPainter(gl);
  reset();
});

// ---- Layout

let W = 0;
let H = 0;
let R = 0;
let narrow = false;
/** What is drawn, so nothing is drawn again while the globe rests. */
let shown = -1;
/** Where the words of the opening end, which the whole globe stays under on a phone. */
let below = 0;
let colors = { ink: '', mark: '', paper: '' };
/** Where on the page each camera is reached. */
let marks: { start: number; end: number }[] = [];

function measure() {
  const pixels = min(devicePixelRatio || 1, 2);
  shown = -1;
  W = lines.clientWidth;
  H = lines.clientHeight;
  narrow = innerWidth < 900;
  R = narrow ? min(W * 0.46, H * 0.25) : min(H * 0.47, W * 0.31);
  for (const c of [dots, lines]) {
    c.width = W * pixels;
    c.height = H * pixels;
  }
  ctx.setTransform(pixels, 0, 0, pixels, 0, 0);
  const style = getComputedStyle(document.documentElement);
  const color = (name: string) => style.getPropertyValue(`--${name}`).trim();
  colors = { ink: color('ink'), mark: color('mark'), paper: color('paper') };
  painter?.resize(pixels, color('dot'));
  const tops = stops.map(({ el }) => el.getBoundingClientRect().top + scrollY);
  if (narrow) {
    // It leaves when the next place comes in at the bottom, and is there before that has crossed half the window.
    below = document.querySelector('.intro .lead')!.getBoundingClientRect().bottom + scrollY;
    marks = [-1, ...tops.keys()].map((i) => ({
      start: i < 0 ? 0 : tops[i] + innerHeight * 0.44,
      end: i < tops.length - 1 ? max(tops[i + 1], innerHeight) : Infinity,
    }));
    return;
  }
  // A place is "here" from where its link lands you until the end of its list, however long that is.
  const reach = innerHeight / 2;
  const stays = stops.map(({ el }, i) => {
    const start = tops[i] + min(reach, el.offsetHeight / 2);
    return { start, end: max(start, tops[i] + el.offsetHeight - reach) };
  });
  marks = [{ start: reach, end: reach }, ...stays];
}

/** How far along the trip the scroll is: 0 is the whole globe, 1 the first place. */
function progress() {
  const y = scrollY + innerHeight * (narrow ? 1 : 0.5);
  const i = marks.findLastIndex((m) => y >= m.start);
  if (i < 0) return 0;
  if (i === marks.length - 1 || y <= marks[i].end) return i;
  const t = (y - marks[i].end) / (marks[i + 1].start - marks[i].end);
  if (still.matches) return i + round(t);
  // Rest at each place before leaving for the next.
  const s = min(1, max(0, (t - 0.16) / 0.68));
  return i + s * s * (3 - 2 * s);
}

// ---- Drawing

function draw(now: number) {
  shown = now;
  const i = min(floor(now), cameras.length - 1);
  const t = now - i;
  const from = cameras[i];
  const to = cameras[min(i + 1, cameras.length - 1)];
  const [x, y, z] = between(from.aim, to.aim, t);
  // Pull back in the middle of a long trip.
  const back = i ? sin(t * Math.PI) * min(0.42, angle(from.aim, to.aim) * 0.5) : 0;
  const radius = R * exp(log(from.zoom) * (1 - t) + log(to.zoom) * t) * (1 - back);
  const cx = narrow ? W / 2 : W * 0.69;
  // On a phone the whole globe is under the opening words, and each place is above its own. On the way it dips
  // into the gap between them, so the trip is not behind the words.
  const low = max(H * 0.66, below + R + 16);
  const high = H * 0.28;
  const dip = i ? high + sin(t * Math.PI) * H * 0.3 : low + (high - low) * t;
  const cy = narrow ? dip : H / 2;
  const flat = hypot(x, y);
  const [cl, sl, cp, sp] = [x / flat, y / flat, flat, z];
  painter?.paint([cl, sl, cp, sp], cx, cy, radius);

  const project = (v: Vec) => {
    const f = v[0] * cl + v[1] * sl;
    const px = v[1] * cl - v[0] * sl;
    const py = v[2] * cp - f * sp;
    const depth = f * cp + v[2] * sp;
    return {
      x: cx + px * radius,
      y: cy - py * radius,
      depth,
      visible: depth >= 0 || hypot(px, py) >= 1,
    };
  };
  const trace = (path: Vec[], share = 1) => {
    ctx.beginPath();
    let drawing = false;
    for (const v of path.slice(0, floor((path.length - 1) * share) + 1)) {
      const p = project(v);
      if (p.visible) {
        if (drawing) ctx.lineTo(p.x, p.y);
        else ctx.moveTo(p.x, p.y);
      }
      drawing = p.visible;
    }
    ctx.stroke();
  };

  ctx.clearRect(0, 0, W, H);
  ctx.lineCap = 'round';
  rings.forEach((all, s) => {
    const near = max(0, 1 - abs(now - 1 - s) * 2);
    ctx.lineWidth = 1 + near * 0.25;
    ctx.strokeStyle = near ? colors.mark : colors.ink;
    all.forEach((ring, k) => {
      ctx.globalAlpha = max(0.2, near * (1 - k * 0.09));
      trace(ring);
    });
  });
  // The route is faint and dotted where it is still to come, and solid behind you.
  routes.forEach((route, k) => {
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = colors.ink;
    ctx.globalAlpha = 0.45;
    ctx.setLineDash([0.5, 5]);
    trace(route);
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    const done = min(1, max(0, now - 1 - k));
    if (!done) return;
    ctx.lineWidth = 2;
    ctx.strokeStyle = colors.mark;
    trace(route, done);
  });
  points.forEach((point, s) => {
    const p = project(point);
    const here = s === round(now) - 1;
    const left = narrow ? 0 : W * 0.4;
    const top = narrow ? 8 : 90;
    names[s].hidden = !(p.depth > 0.12 && p.x > left && p.x < W - 8 && p.y > top && p.y < H - 8);
    names[s].style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
    if (here) names[s].setAttribute('aria-current', 'true');
    else names[s].removeAttribute('aria-current');
    if (p.depth < 0) return;
    ctx.beginPath();
    ctx.arc(p.x, p.y, here ? 5.5 : 3.5, 0, TURN);
    ctx.fillStyle = here ? colors.mark : colors.ink;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = colors.paper;
    ctx.stroke();
  });
}

// ---- Following the scroll, a little behind it

let now = 0;
let goal = 0;
let frame = 0;

function step() {
  frame = 0;
  const left = goal - now;
  now = still.matches || abs(left) < 0.0008 ? goal : now + left * 0.16;
  if (now !== shown) draw(now);
  if (now !== goal) frame = requestAnimationFrame(step);
}
function follow() {
  goal = progress();
  frame ||= requestAnimationFrame(step);
}
function reset() {
  measure();
  now = goal = progress();
  draw(now);
}

addEventListener('scroll', follow, { passive: true });
addEventListener('resize', () => {
  // A phone's bars come and go while it scrolls. The globe is still the same size, so it carries on.
  const same = lines.clientWidth === W && lines.clientHeight === H;
  if (!same) return reset();
  measure();
  follow();
});
addEventListener('pageshow', reset);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reset);
new ResizeObserver(reset).observe(document.body);
reset();
