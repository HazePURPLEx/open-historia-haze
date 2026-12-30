/*! Open Historia — which house stands where on a plot of homes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map (buildings.js) and whoever walks there (walk/plan.js) both ask here, so that it is the same house. Measures are parts of a plot (1: from its middle to a
// corner). A town has low houses in rows, some of its plots with a market hall in the middle. The middle of a grown city has tall ones, each plot nearly every kind once and never the same kind twice in a row, some
// twice as long as the rest; and in the open air some plots are one estate: long blocks of flats over rows of shops, round a garden. One plot is the night quarter: dark grey houses with blue lights round a darker tower. By `hash` alone. Pure.
import { cellOf } from "../../../runtime/space/age/plots.js";
import { standsOnGreen } from "./greenTown.js";
import { hash } from "./land.js";
import { makesWay, officeOn } from "./offices.js";

const TALL = ["round", "cream", "frame", "fins", "teal", "stone", "wing", "garden", "deco"], LONG = ["twin", "frame", "cream"];
export const mixTall = (tall) => 0.36 + (tall - 0.42) * 1.1;
// Whether a plot in the middle of the city is an estate: only where no glass tower stands.
const isEstate = (at, tall) => !officeOn(at, tall) && hash(at, 10, 41) < 0.6;
/** Whether towns lie among green there: the air open, and the world green. */
export const isGreen = (tall, life = 0) => tall > 0.97 && life > 0.6;
/** What each plot of homes is: a Map of { towers, nights, blooms, estates, outer, green } by plot. `green`: a few houses in a park (greenTown.js), where the air is open and the world green, for a town and round the middle of a city; a town elsewhere has nothing here. `towers`: tall houses stand there. While there are
    domes only the middle has them. In the open one plot beside the first is the night quarter, one is the gardens where the world is green (`life`, 0 to 1), and some are estates, further out too. In the open one plot near the middle holds the great tower alone (`great`). */
export const quartersOf = (plots, { towers, tall, life = 0 }) => {
  const out = new Map(), homes = plots.filter((one) => one.what === "homes" && cellOf(one.at)).map((one) => one.at).sort((a, b) => a - b), wide = plots.length > 40 ? 2 : 1, middle = (at) => cellOf(at).ring <= wide, open = tall > 0.97, green = isGreen(tall, life); if (!towers) { if (green) for (const at of homes) out.set(at, { towers: false, green }); return out; }
  const best = (rows, cost) => (rows.length ? rows.reduce((a, b) => (cost(b) < cost(a) ? b : a)) : -1), beside = homes.filter((at) => at > 0 && at < 7), night = open ? best(beside, (at) => (officeOn(at, tall) ? 2 : isEstate(at, tall) ? 1 : 0)) : -1;
  const garden = green ? best(homes.filter((at) => at > 0 && at < 19 && at !== night), (at) => (at < 7 ? (officeOn(at, tall) ? 2 : 0) : 1)) : -1;
  // (Rather in the second ring than right beside the middle.)
  const great = open ? best(homes.filter((at) => at > 0 && at < 19 && at !== garden && at !== night), (at) => (at < 7 ? 1 : 0)) : -1;
  for (const at of homes) { if (at === great) { out.set(at, { towers: true, great: true }); continue; } const nights = at === night, blooms = at === garden, estates = open && at > 0 && !nights && !blooms && (middle(at) ? isEstate(at, tall) : hash(at, 11, 41) < 0.5); const tower = middle(at) || nights || blooms || estates; out.set(at, { towers: tower, nights, blooms, estates, outer: !middle(at), green: green && !tower }); }
  return out;
};
const gardens = (at, tall) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z], n) => { const luck = hash(at, n, 72); return { x: x * 0.36, z: z * 0.32, w: 0.158, d: 0.158, a: 0.5, luck, high: (1.45 + 0.55 * luck) * mixTall(tall), kind: "bloom", look: n, lies: true }; });
const night = (at, tall) => [{ x: 0, z: 0, w: 0.25, d: 0.25, a: 0.5, luck: hash(at, 1, 61), high: 1.95 * mixTall(tall), kind: "landmark", look: 0, lies: true }, ...[[1, 0], [2, 0], [3, 1], [3, 2], [2, 3], [1, 3], [0, 2], [0, 1]].map(([i, j], n) => { const s = 0.34, a = hash(i + at * 17, j + at * 31, 3), b = hash(n, at, 62); return { x: (i + 0.5) * s - 0.68, z: (j + 0.5) * s - 0.68, w: s * 0.33, d: s * (0.27 + 0.08 * a), a, luck: b, high: (0.4 + 0.75 * b) * mixTall(tall), kind: n % 4 === 2 ? "wing" : "neon", look: (n + Math.floor(a * 4)) % 4, lies: true }; })];
const ESTATE = [[-0.471, -0.257, 0], [-0.471, 0.257, 0], [0.471, -0.257, 0], [0.471, 0.257, 0], [0, 0.629, 1], [0, -0.629, 1]];
const estate = (at, tall, part) => ESTATE.filter((_, n) => n < 4 || hash(at, n, 42) < 0.7).map(([x, z, lies], n) => { const luck = hash(at, n, 43); return { x, z, w: lies ? 0.221 : 0.114, d: lies ? 0.114 : 0.221, a: 0.5, luck, high: (1.02 + 0.32 * hash(at, 1, 44) + 0.1 * luck) * mixTall(tall) * part, kind: "estate", look: 0, lies: Boolean(lies) }; });
/** The seat of the government, on the first plot of a grown city, across a square from the glass tower; `look`: 1 where its gate looks south, 0 north. */
const seatOn = (at, { tall, towers }) => { if (!towers || at !== 0) return null; const s = officeOn(at, tall).row === 1 ? 1 : -1; return { x: 0, z: s * 0.5, w: 0.32, d: 0.16, a: 0.5, luck: 0.5, high: 0.24, kind: "seat", look: s < 0 ? 1 : 0, lies: true }; };
/** [{ x, z, w, d: half its width and depth, high, luck, a, kind, look: 0 to 3, lies: whether an estate's block lies along x }]; `tall`: 0.42 under a dome, 1 in the open; the rest as quartersOf() says. */
export const homesOn = (at, { tall, towers, nights = false, blooms = false, estates = false, outer = false, green = false, great = false }) => {
  if (green) return standsOnGreen(at).map(({ x, z, w, d, floors, ...one }) => ({ ...one, x: x / 70, z: z / 70, w: w / 70, d: d / 70, a: 0.5, high: (4.6 + (floors - 1) * 3.4) / 70, lies: true }));
  if (great) return [{ x: 0, z: 0, w: 0.5, d: 0.5, a: 0.5, luck: hash(at, 1, 78), high: 3.05 * mixTall(tall), kind: "great", look: 0, lies: true }];
  if (nights) return night(at, tall); if (blooms) return gardens(at, tall);
  if (estates) return estate(at, tall, outer ? 0.55 : 1);
  const n = towers ? 4 : 5, s = 1.36 / n, office = towers ? officeOn(at, tall) : null, out = [], first = Math.floor(hash(at, 3, 45) * 9), seat = seatOn(at, { tall, towers }), hall = !towers && hash(at, 12, 41) < 0.5; let many = 0; if (seat) out.push(seat); if (hall) out.push({ x: -0.5 * s, z: 0, w: s * 0.8, d: s * 0.34, a: 0.5, luck: hash(at, 13, 41), high: 0.08, kind: "hall", look: Math.floor(hash(at, 14, 41) * 4), lies: true });
  for (let j = 0; j < n; j += 1) {
    const free = (i) => { const x = (i + 0.5) * s - 0.68, z = (j + 0.5) * s - 0.68, a = hash(i + at * 17, j + at * 31, 3); return i < n && Math.hypot(x, z) <= 0.72 && a > 0.1 && !makesWay(office, i, j) && !(seat && (i === 1 || i === 2) && j > 1 === seat.z > 0) && !(hall && j === 2 && (i === 1 || i === 2)); }, long = towers && hash(at, j, 46) < 0.45 ? Math.floor(hash(at, j, 47) * 3) : -1;
    for (let i = 0; i < n; i += 1) {
      if (!free(i)) continue; const two = i === long && free(i + 1), a = hash(i + at * 17, j + at * 31, 3), b = hash(i + at * 7, j + at * 13, 8), x = (i + (two ? 1 : 0.5)) * s - 0.68, z = (j + 0.5) * s - 0.68, off = Math.hypot(x, z);
      const high = towers ? (0.42 + 1.05 * b * b * Math.max(0, 1 - off / 0.9) + 0.3 * b) * mixTall(tall) : (0.16 + 0.22 * b) * (0.6 + 0.4 * tall);
      out.push({ x, z, w: s * (two ? 0.83 : 0.33), d: s * (0.27 + 0.08 * a), a, luck: b, high, kind: !towers ? "low" : two ? LONG[Math.floor(hash(at, j, 48) * 3)] : TALL[(first + many * 4) % 9], look: Math.floor(hash(i, j, at + 90) * 4), lies: true }); many += 1; if (two) i += 1;
    }
  }
  return out;
};
