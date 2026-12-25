// Dots of land as seen from above a place, for drawings made when the site is built.
import bits, { N } from '../data/dots.ts';

const RAD = Math.PI / 180;

/** Where a place lands in a drawing centred on another one. */
export function spot(place: Point, centre: Point, radius: number, width: number, height: number) {
  const [lat, mid, turn] = [place.lat * RAD, centre.lat * RAD, (place.lon - centre.lon) * RAD];
  return {
    x: width / 2 + Math.cos(lat) * Math.sin(turn) * radius,
    y:
      height / 2 -
      (Math.sin(lat) * Math.cos(mid) - Math.cos(lat) * Math.cos(turn) * Math.sin(mid)) * radius,
  };
}

type Point = { lon: number; lat: number };

export function land({ lon, lat }: Point, radius: number, width: number, height: number) {
  const bytes = Uint8Array.from(atob(bits), (c) => c.charCodeAt(0));
  const [cp, sp] = [Math.cos(lat * RAD), Math.sin(lat * RAD)];
  const dots: string[] = [];
  for (let i = 0; i < N; i++) {
    if (!(bytes[i >> 3] & (1 << (i & 7)))) continue;
    const z = 1 - (2 * i + 1) / N;
    const flat = Math.sqrt(1 - z * z);
    const turn = (((i * 137.50776405003785) % 360) - 180 - lon) * RAD;
    const near = flat * Math.cos(turn);
    if (near * cp + z * sp < 0.05) continue;
    const x = width / 2 + flat * Math.sin(turn) * radius;
    const y = height / 2 - (z * cp - near * sp) * radius;
    if (x > 0 && x < width && y > 0 && y < height) dots.push(`M${x.toFixed(1)} ${y.toFixed(1)}h0`);
  }
  return dots.join('');
}
