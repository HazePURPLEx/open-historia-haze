/*! Open Historia — how a fleet flies: who is where in it, and where it is on its road © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The flagship leads, the Cruisers are a wedge behind it, the Scouts go ahead, the Arks and Builders keep to the near side and the Freighters come last
// in two lines, as docs/integration/space-age/fleets.webp has them. In lengths of a Cruiser: `along` its way, `side` to its right, `high`. Pure.
import { diffGameDays } from "../../../runtime/gameDates.js";
import { AGE_ENGINES, planetAt, shipAt } from "../../../runtime/space/orbits.js";

export const KINDS = Object.freeze(["flagship", "cruiser", "scout", "ark", "builder", "freighter"]);
const wedge = (n, step, wide) => { const row = Math.floor(n / 2) + 1, hand = n % 2 ? -1 : 1; return [-row * step, hand * row * wide]; };
const SEATS = {
  flagship: () => [0, 0, 0],
  cruiser: (n, led) => { if (!led && n === 0) return [0, 0, 0]; const k = led ? n : n - 1, wing = Math.floor(k / 8), [along, side] = wedge(k % 8, 0.55, 0.95); return [along - (led ? 0.45 : 0) - wing * 1.75, side * (led ? 1.15 : 1), 0.1 * (k % 2) - wing * 0.35]; },
  scout: (n, led) => { const [along, side] = wedge(n % 6, 0.45, 0.75); return [along + (led ? 2.3 : 1.7) - Math.floor(n / 6) * 0.9, side, 0.55 + Math.floor(n / 6) * 0.3]; },
  ark: (n) => [-0.9 - Math.floor(n / 3) * 1.7, 3.1 + (n % 3) * 1.15, -0.55 - (n % 3) * 0.1],
  builder: (n) => [-1.1 - Math.floor(n / 3) * 1.35, -3.0 - (n % 3) * 1.0, 0.75],
  freighter: (n) => [-4.1 - Math.floor(n / 2) * 1.35, n % 2 ? -0.55 : 0.55, 0.25 + 0.1 * (n % 2)],
};
const MOST = { flagship: 1, cruiser: 16, scout: 6, ark: 5, builder: 5, freighter: 8 };
const seatsOf = (many, led) => KINDS.flatMap((kind) => Array.from({ length: many[kind] || 0 }, (_, n) => { const [along, side, high] = SEATS[kind](n, led); return { kind, along, side, high }; }));
// Everybody that is drawn of a fleet: all of a small one, and of a big one as many of each as there is room for.
export const inFormation = (ships) => {
  const many = Object.fromEntries(KINDS.map((kind) => [kind, Math.min(MOST[kind], Math.max(0, ships?.[kind] || 0))])), all = seatsOf(many, many.flagship > 0);
  if (!all.length) return all;
  // (A fleet of one kind alone has its first ship in the lead, and not off where that kind would ride beside others.)
  const first = all[0].kind === "flagship" || all[0].kind === "cruiser" ? null : all[0];
  return first ? all.map((one) => ({ ...one, along: one.along - first.along, side: one.side - first.side, high: one.high - first.high })) : all;
};
// Three at most, to stand for a whole fleet from far off: the flagship if it is there, then of what there is most.
export const fewOf = (ships) => {
  const order = KINDS.filter((kind) => ships?.[kind] > 0).sort((a, b) => Number(b === "flagship") - Number(a === "flagship") || ships[b] - ships[a]), few = [];
  for (const kind of order) if (few.length < 3) few.push(...Array.from({ length: Math.min(3 - few.length, kind === "flagship" ? 1 : ships[kind]) }, () => kind));
  return few.map((kind, n) => ({ kind, along: -0.62 * n, side: [0, 0.8, -0.8][n], high: 0 }));
};
// Where a seat is on the screen for a fleet that flies `way` degrees round (0 to the right, 90 away) and is looked down on from `up` degrees: { x, y, near }.
const RAD = Math.PI / 180;
export const seatOn = ({ along, side, high }, way, up) => { const c = Math.cos(way * RAD), s = Math.sin(way * RAD), x = along * c + side * s, z = -along * s + side * c, e = up * RAD; return { x, y: z * Math.sin(e) - high * Math.cos(e), near: z * Math.cos(e) + high * Math.sin(e) }; };

// --- Its road -----------------------------------------------------------------------------------------------------------------------------------
const PLANET = (key) => (key === "moon" || key === "orbit" ? "earth" : key), STAR = /^p:([^:]+):/;
const angleOf = (text) => { let n = 7; for (const one of text) n = (n * 31 + one.charCodeAt(0)) % 3600; return n / 3600 * 2 * Math.PI; };
// (A star is far past everything drawn here: its road goes out over the edge, always the same way for the same star.)
const endOf = (place, date) => { const star = STAR.exec(place)?.[1]; if (!star) return planetAt(PLANET(place), date); const angle = angleOf(star); return { x: 62 * Math.cos(angle), y: 62 * Math.sin(angle) }; };
// Whether a leg is seen among the planets: not one between the Earth and its Moon, or from one world of a star to another.
export const onRoad = (leg) => Boolean(leg) && PLANET(leg.from) !== PLANET(leg.to) && !(STAR.test(leg.from) && STAR.test(leg.to));
// The road itself, from 0 to 1, in AU from the Sun. The engines of today take the roads orbits.js has for them; the new ones, and whatever is there the same day, fly nearly straight, a
// little out from the Sun, so that they are not drawn through it.
// (`by`: it runs from there, and not from a world.)
export const wayOf = (leg) => {
  if (!leg?.by && !onRoad(leg)) return null;
  const { from, to, engine, left: leaves, due: arrives, by } = leg;
  if (!by && !AGE_ENGINES[engine] && engine !== "fusion" && leaves !== arrives && !STAR.test(from) && !STAR.test(to)) { const trip = { from: PLANET(from), to: PLANET(to), engine, leaves, arrives }, days = Math.max(1, diffGameDays(leaves, arrives)); return (share) => shipAt(trip, leaves, days * share); }
  const a = by ? { x: by[0], y: by[1] } : endOf(from, leaves), b = endOf(to, arrives); if (!a || !b) return null;
  const dx = b.x - a.x, dy = b.y - a.y, mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, far = Math.hypot(dx, dy) || 1, hand = mid.x * -dy + mid.y * dx >= 0 ? 1 : -1;
  return (share) => { const bow = Math.sin(share * Math.PI) * 0.16 * far * hand; return { x: a.x + dx * share - dy / far * bow, y: a.y + dy * share + dx / far * bow }; };
};
// How much of it is behind it on a day (`part` of that gone), or null where it is not on it: as fleets.js has it, for the days before today too.
export const shareOn = (leg, date, part = 0) => {
  if (!leg || diffGameDays(leg.left, date) + part < 0 || diffGameDays(leg.due, date) + part >= 0) return null;
  const from = leg.on && leg.on <= date ? leg.on : leg.left, had = leg.on && leg.on <= date ? leg.had || 0 : 0, days = diffGameDays(from, leg.due);
  return Math.min(1, had + (1 - had) * (days > 0 ? (diffGameDays(from, date) + part) / days : 1));
};
