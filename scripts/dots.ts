// Writes src/data/dots.ts: which points of an even spiral over the sphere are on land, one bit
// each. The coastlines are Natural Earth's 1:50m land, which is in the public domain.
// Run: pnpm dots
import { writeFile } from 'node:fs/promises';

const SOURCE = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-50m.json';
const N = 60_000;

type Topology = {
  transform: { scale: [number, number]; translate: [number, number] };
  arcs: [number, number][][];
  objects: {
    land: {
      geometries: (
        { type: 'Polygon'; arcs: number[][] } | { type: 'MultiPolygon'; arcs: number[][][] }
      )[];
    };
  };
};
const { transform, arcs, objects } = (await (await fetch(SOURCE)).json()) as Topology;
const paths = arcs.map((arc) => {
  let x = 0;
  let y = 0;
  return arc.map(([dx, dy]) => [
    (x += dx) * transform.scale[0] + transform.translate[0],
    (y += dy) * transform.scale[1] + transform.translate[1],
  ]);
});
const rings = objects.land.geometries
  .flatMap((g) => (g.type === 'Polygon' ? g.arcs : g.arcs.flat()))
  .map((ring) => ring.flatMap((i) => (i < 0 ? paths[~i].toReversed() : paths[i])))
  .map((ring) => {
    const [xs, ys] = [ring.map((p) => p[0]), ring.map((p) => p[1])];
    return {
      ring,
      box: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)],
    };
  });

function onLand(x: number, y: number) {
  let inside = false;
  for (const { ring, box } of rings) {
    if (x < box[0] || x > box[1] || y < box[2] || y > box[3]) continue;
    ring.forEach(([ax, ay], i) => {
      const [bx, by] = ring.at(i - 1)!;
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    });
  }
  return inside;
}

const bits = Buffer.alloc(Math.ceil(N / 8));
for (let i = 0; i < N; i++) {
  const lat = (Math.asin(1 - (2 * i + 1) / N) * 180) / Math.PI;
  const lon = ((i * 137.50776405003785) % 360) - 180;
  if (onLand(lon, lat)) bits[i >> 3] |= 1 << (i & 7);
}
await writeFile(
  new URL('../src/data/dots.ts', import.meta.url),
  `// Land on an even spiral of ${N} points, one bit each. From Natural Earth, public domain.\n// Written by scripts/dots.ts.\nexport const N = ${N};\nexport default '${bits.toString('base64')}';\n`,
);
