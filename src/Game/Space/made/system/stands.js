/*! Open Historia — made worlds: where the great portal and the works of the Liss stand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Plain data. Each in the turning frame of its world, whose middle is 0 and whose ground is 1 (`at`, `in`, `out`: in halves of the world's width; `KM`: how many kilometres of a ship's own scale that is, as large as the flight draws it).
// For the ships that go about there: `in` and `out` are where they come and leave, `size` how far they keep off, `does`: "dock" (they lie there a while), "low" (they pass over it), "ground" (they go down there), "door" (they go through).
import { hash } from "../noise.js";

const RAD = Math.PI / 180;
/** The way from the middle of a world to a place on it. */
export const wayTo = (lng, lat) => { const a = lng * RAD, b = lat * RAD; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
const times = (a, k) => a.map((v) => v * k), plus = (...all) => all[0].map((_, k) => all.reduce((sum, one) => sum + one[k], 0)), long = (a) => Math.hypot(...a), unit = (a) => times(a, 1 / (long(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Two ways across one: east and north of it. */
export const across = (up) => { const east = unit(cross([0, 1, 0], up)); return [east, cross(up, east)]; };
const over = (up, high, east, north) => { const [e, n] = across(up); return plus(times(up, high), times(e, east), times(n, north)); };

export const WORLDS = Object.freeze({ mirrors: "p:r165-3:1", yard: "p:r165-3:2", portal: "p:r165-3:3", towns: "p:r165-3:4", bells: "p:r165-3:5" });
/** Whether anything of theirs hangs round a world. */
export const hungAt = (place) => Object.values(WORLDS).includes(place);
export const KM = Object.freeze({ "p:r165-3:1": 8.32, "p:r165-3:2": 4.58, "p:r165-3:3": 7.1, "p:r165-3:4": 4.14, "p:r165-3:5": 14.2 });
const km = (key) => 1 / KM[WORLDS[key]];

// --- The great portal: beyond everything that belongs to the ring (which stays within 3).
const DOOR = unit(wayTo(-92, 16)), DOOR_AT = times(DOOR, 3.45), SIZE = 0.4;
export const PORTAL = Object.freeze({ at: DOOR_AT, /* Ships go out through it this way. */ forward: unit(plus(times(across(DOOR)[0], 0.90), times(DOOR, 0.32), times(across(DOOR)[1], 0.08))), size: SIZE, r: (2.9 * SIZE) / KM[WORLDS.portal] });

// --- The mirrors: rings of different sizes about a great one, bowed round the world; a ring has gaps, and the outer ones are small and many.
export const MIRRORS = (() => {
  const mid = wayTo(-88, 22), k = km("mirrors"), [east, north] = across(mid), HIGH = 1.62, rows = [{ at: times(mid, HIGH - 0.10), size: 2.3 }];
  for (const [r, many, size, from, gap] of [[3.1, 8, 1.25, 0.2, 0.10], [5.6, 15, 1.0, 0.9, 0.14], [7.9, 25, 0.78, 0.4, 0.22], [10.2, 38, 0.58, 1.3, 0.30], [12.1, 52, 0.42, 0.1, 0.42]]) for (let n = 0; n < many; n += 1) { if (hash(n, many, 6) < gap) continue; const a = from + (n / many) * Math.PI * 2 + 0.05 * (hash(n, many) - 0.5), w = r * k / HIGH, way = unit(plus(times(mid, Math.cos(w)), times(east, Math.sin(w) * Math.cos(a)), times(north, Math.sin(w) * Math.sin(a) * 0.86))); rows.push({ at: times(way, HIGH + 0.02 * (hash(n, many, 2) - 0.5)), size: size * (0.9 + 0.2 * hash(n, many, 3)) }); }
  return Object.freeze(rows);
})();
export const LENS = Object.freeze({ at: over(wayTo(-88, 22), 2.55, 0.62, 0.55), size: 1.5, sends: unit(over(wayTo(-88, 22), 0.35, 0.9, 0.42)) });

// --- The yard.
const YARD_UP = wayTo(-52, 16); export const YARD = Object.freeze({ at: times(YARD_UP, 1.62), /* Its ships leave this way. */ forward: unit(plus(times(across(YARD_UP)[0], -0.93), times(across(YARD_UP)[1], 0.36))), up: YARD_UP, size: 0.62 });

// --- Towns under glass: strings of domes along the cold shores, near the ice.
export const TOWNS = Object.freeze([[24, 58, 9], [44, 47, 5], [-94.5, 57, 7], [-60, 61, 5], [150, 63, 7], [112, 60, 4], [128, 22, 7], [152, 31, 4], [19.8, -55, 6], [-6, 66, 4], [-126, 18, 5]].flatMap(([lng, lat, many], t) => Array.from({ length: many }, (_, n) => { const up = wayTo(lng, lat), [e, no] = across(up), a = n * 2.4 + t, r = n ? 0.108 + 0.030 * Math.sqrt(n) : 0; return Object.freeze({ town: t, up: unit(plus(up, times(e, Math.cos(a) * r), times(no, Math.sin(a) * r))), size: 0.21 * (n ? 0.62 + 0.3 * hash(n, t) : 1), turn: hash(n, t, 4) * 6.283 }); })));

const HERD = [-150, 6];
// --- Gatherers over the clouds of the giant, in loose herds, their hoses hanging into them.
export const BELLS = Object.freeze([[-150, 6, 13], [-118, -14, 9], [-172, 24, 8], [172, -9, 9], [-20, 8, 8], [60, -12, 8], [112, 5, 9], [22, 26, 6], [-70, 17, 7]].flatMap(([lng, lat, many], h) => Array.from({ length: many }, (_, n) => { const up = wayTo(lng, lat), [e, no] = across(up), a = n * 2.4 + h, r = 0.075 * Math.sqrt(n + 0.3), way = unit(plus(up, times(e, Math.cos(a) * r * 1.5), times(no, Math.sin(a) * r))), size = 0.45 + 0.35 * hash(n, h, 8); return Object.freeze({ herd: h, up: way, high: 1 + ((2.35 + 0.9 * hash(n, h, 5)) * size) / 14.2, size, turn: hash(n, h, 2) * 6.283 }); })));

const row = (place, key, at, inn, out, size, does) => Object.freeze({ place, key, at, in: inn, out, size, does });
export const STANDS = Object.freeze([
  row(WORLDS.mirrors, "lens", LENS.at, plus(LENS.at, times(wayTo(-88, 22), 0.5)), plus(LENS.at, times(across(wayTo(-88, 22))[1], 0.5)), 0.26, "dock"),
  row(WORLDS.yard, "yard", YARD.at, plus(YARD.at, times(YARD.forward, -0.75)), plus(YARD.at, times(YARD.forward, 0.75)), 0.42, "dock"),
  row(WORLDS.portal, "portal", PORTAL.at, plus(PORTAL.at, times(PORTAL.forward, -0.6)), plus(PORTAL.at, times(PORTAL.forward, 0.6)), 0.44, "door"),
  ...[[24, 58], [-94.5, 57], [150, 63], [128, 22]].map(([lng, lat], n) => row(WORLDS.towns, `town-${n}`, wayTo(lng, lat), times(wayTo(lng - 9, lat - 4), 1.14), times(wayTo(lng + 9, lat - 4), 1.14), 0.07, "ground")),
  ...[[-150, 6], [-118, -14], [172, -9]].map(([lng, lat], n) => row(WORLDS.bells, `herd-${n}`, times(wayTo(lng, lat), 1.12), times(wayTo(lng - 14, lat + 4), 1.22), times(wayTo(lng + 14, lat - 4), 1.22), 0.16, "low")),
]);

/** How far open the great portal is while nobody says when it has to be: shut, then a while open, over and over. In seconds. */
const TURNS = 150, WAITS = 20, OPENS = 9, STAYS = 70;
export const openAt = (seconds) => { const t = ((seconds % TURNS) + TURNS) % TURNS - WAITS; return Math.max(0, Math.min(1, t < OPENS + STAYS ? t / OPENS : 1 - (t - OPENS - STAYS) / OPENS)); };
/** How the giant stands in the flight, where he comes to it from its moon: with its first herd half way between him and the suns. `middle`: where it is, seen from the moon; `sun`: which way the suns are. Gives its three axes. */
export const giantStands = (middle, sun) => { const to = unit(plus(times(unit(middle), -1), times(unit(sun), 0.75))), east = unit(cross([0, 1, 0], to)), north = cross(to, east), [lng, lat] = HERD, [e, n] = across(wayTo(lng, lat)), up = wayTo(lng, lat); return [0, 1, 2].map((k) => plus(times(east, e[k]), times(north, n[k]), times(to, up[k]))); };
