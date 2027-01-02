/*! Open Historia — the lanes between the stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every star is linked, and fleets follow the lanes (HazePURPLEx, 2027-01-01). Inside a region each star has lanes to its nearest neighbours. Between regions nearly every border
// has one lane, but into the space of a great people there are only two to five, by the borders they begin with: those stars are their gates. Lanes never move; borders do.
// Round the Sun lies the first map: the forty near stars and every small one within 60 light years (farStars.js starsOfSquare), 266 in all. They have lanes of their own, and a few long ones out
// to the other stars of the Sun's region, 800 light years off: so the first map has gates as well. Every length is stars.js lightYears, so the map, an order and a flight say the same.
//
//   lanesFrom(star)             [{ to, ly }], the shortest first. Stars by their key, the Sun "sun"
//   wayBetween(a, b, { shut, closed })  { stars: [a, …, b], ly }, or null. `shut(star)`: a star that may be the end of the way and never the middle of it. `closed(from, to)`: a lane nobody can take
//   routeOf(a, b)               the same for a whole trip, kept once found: a star with no lane of its own, as an odd sun, is reached from the star with lanes nearest to it
//   gatesOf(regions)            the stars of those regions with a lane that leaves them
//   waysOut()                   the three long lanes out of the first map: [[from, to]], the star of the first map first. (Whoever decides that each needs a gate closes them by `closed`)
//   FIRST_MAP                   the keys of the first map, the Sun's first
//   lanesOn(n)                  the lanes of a region, its borders' too: [[from, to]], each once, for whoever draws them
//
// The same in every game, made once when first asked for (about 0.1 s), kept in no save. Asks nobody whose anything is. Nothing is told to the AI. Pure.
import { besideRegion, REGIONS, SUN } from "../age/galaxyShape.js";
import { SQUARE, starsIn, starsOfSquare } from "../age/farStars.js";
import { NOVA_STAR } from "../age/novaWorld.js";
import { beginsWith } from "../age/powerRows.js";
import { throwOf } from "../age/throws.js";
import { lightYears, regionOfStar, STARS } from "../age/stars.js";

// EVERY SIZE HERE IS A FIRST GUESS: how many lanes a star has at the most, how many more a region has than it needs to hang together, how far the first map goes, how many parts it has, how many times as far two neighbours may be from each other by lane, how many long ones leave it, and the ways into a people's space.
const MOST = 5, MORE = 8, FIRST_LY = 60, PARTS = 12, ROUND = 4, OUT = 3, WAYS_IN = Object.freeze([2, 5]);
const SUN_KEY = "sun", flat = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const small = () => { const all = [], wide = Math.ceil(FIRST_LY / SQUARE) + 1, [a, b] = [Math.floor(SUN.x / SQUARE), Math.floor(SUN.y / SQUARE)]; for (let i = -wide; i <= wide; i += 1) for (let j = -wide; j <= wide; j += 1) for (const { key, ly } of starsOfSquare(a + i, b + j)) if (ly <= FIRST_LY) all.push(key); return all.sort(); };
export const FIRST_MAP = Object.freeze([SUN_KEY, ...STARS.map(({ key }) => key), ...small()]);

const HIDDEN = new Set([NOVA_STAR.key]);

// Joins that hang things together with the shortest links: `join(a, b)` says whether they were still apart.
const joiner = () => { const up = new Map(), top = (x) => { let at = x; while (up.has(at)) at = up.get(at); return at; }; return (a, b) => { const p = top(a), q = top(b); if (p === q) return false; up.set(p, q); return true; }; };

const made = () => {
  const lanes = new Map(), link = (a, b, ly) => { for (const [from, to] of [[a, b], [b, a]]) { if (!lanes.has(from)) lanes.set(from, new Map()); lanes.get(from).set(to, ly); } }, has = (key) => lanes.get(key)?.size || 0;
  // So many stars among themselves: the shortest lanes that join them all, and then the shortest that are left.
  const among = (rows, apart, more) => {
    const pairs = [], join = joiner(); for (let i = 0; i < rows.length; i += 1) for (let j = i + 1; j < rows.length; j += 1) pairs.push([apart(rows[i], rows[j]), rows[i].key, rows[j].key]);
    pairs.sort((p, q) => p[0] - q[0] || (p[1] + p[2] < q[1] + q[2] ? -1 : 1)); const rest = pairs.filter(([ly, a, b]) => { if (!join(a, b)) return true; link(a, b, ly); return false; });
    let left = more; for (const [ly, a, b] of rest) { if (!left) break; if (has(a) < MOST && has(b) < MOST) { link(a, b, ly); left -= 1; } }
  };
  // The first map falls into a dozen parts, each round a star of its own. In a part there is a lane between two stars wherever no third is nearer to both, so that there is a way round nearly everywhere.
  // Over the border of two parts there is one lane, the shortest, and seldom a second: whoever holds the star at its end holds the way in.
  const gap = FIRST_MAP.map((a) => FIRST_MAP.map((b) => (a === b ? 0 : lightYears(a, b)))), every = FIRST_MAP.map((_, n) => n), centres = [0]; while (centres.length < PARTS) centres.push(every.reduce((best, n) => (Math.min(...centres.map((at) => gap[n][at])) > Math.min(...centres.map((at) => gap[best][at])) ? n : best), 0));
  const partOf = every.map((n) => centres.reduce((best, at) => (gap[n][at] < gap[n][best] ? at : best), 0)), over = new Set(), between = [];
  for (const i of every) for (const j of every) if (i < j) {
    if (partOf[i] === partOf[j]) { if (!every.some((k) => partOf[k] === partOf[i] && k !== i && k !== j && gap[i][k] < gap[i][j] && gap[j][k] < gap[i][j])) link(FIRST_MAP[i], FIRST_MAP[j], gap[i][j]); }
    else if (!every.some((k) => k !== i && k !== j && gap[i][k] < gap[i][j] && gap[j][k] < gap[i][j])) between.push([gap[i][j], i, j]);
  }
  const rest = between.sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]).filter(([ly, i, j]) => { const id = [partOf[i], partOf[j]].sort((p, q) => p - q).join(" "); if (over.has(id)) return true; over.add(id); link(FIRST_MAP[i], FIRST_MAP[j], ly); return false; });
  // And a second one where two neighbours would be too far round from each other without it.
  const round = (from, to, most) => { const far = new Map([[from, 0]]), open = new Set([from]); while (open.size) { const at = [...open].reduce((p, q) => (far.get(q) < far.get(p) ? q : p)); open.delete(at); if (at === to) return far.get(at); for (const [next, ly] of lanes.get(at)) { const sum = far.get(at) + ly; if (sum < (far.get(next) ?? most)) { far.set(next, sum); open.add(next); } } } return Infinity; };
  for (const [ly, i, j] of rest) if (round(FIRST_MAP[i], FIRST_MAP[j], ly * ROUND) >= ly * ROUND) link(FIRST_MAP[i], FIRST_MAP[j], ly);
  const by = new Map(REGIONS.map(({ n }) => [n, starsIn(n).map(({ key, spot }) => ({ key, x: spot.x, y: spot.y }))])); for (const rows of by.values()) among(rows, flat, MORE);
  // Out of the first map: from stars at its edge, as far from each other as they can be, each to a star of its own in the Sun's region.
  const home = by.get(regionOfStar(SUN_KEY)), out = [], far = [...home].sort((a, b) => lightYears(SUN_KEY, a.key) - lightYears(SUN_KEY, b.key));
  while (out.length < OUT) out.push(every.reduce((best, n) => (Math.min(...[0, ...out].map((at) => gap[n][at])) > Math.min(...[0, ...out].map((at) => gap[best][at])) ? n : best), 0));
  for (let n = 0; n < OUT; n += 1) { link(FIRST_MAP[out[n]], far[n].key, lightYears(FIRST_MAP[out[n]], far[n].key)); OUTER.push(Object.freeze([FIRST_MAP[out[n]], far[n].key])); };
  // Between regions: the two stars nearest each other over each border, as many as whoever lives there has room for.
  const whose = new Map(Object.entries(beginsWith()).flatMap(([id, parts]) => Object.values(parts).flat().map((n) => [n, id]))), ways = {}, room = {}, [least, most] = WAYS_IN;
  for (const id of new Set(whose.values())) { ways[id] = 0; room[id] = least + Math.floor(throwOf("lanes", id) * (most - least + 1)); }
  const borders = REGIONS.flatMap((one) => besideRegion(one).filter(({ n }) => n > one.n).map(({ n }) => { let best = null; for (const a of by.get(one.n)) for (const b of by.get(n)) { const ly = flat(a, b); if (!best || ly < best.ly) best = { ly, a: a.key, b: b.key }; } return { ...best, from: one.n, to: n, sides: whose.get(one.n) === whose.get(n) ? [] : [whose.get(one.n), whose.get(n)].filter(Boolean) }; })).sort((p, q) => p.ly - q.ly || p.from - q.from || p.to - q.to);
  const join = joiner(), open = (one) => { link(one.a, one.b, one.ly); one.open = true; for (const id of one.sides) ways[id] += 1; };
  for (const one of borders) if (!one.sides.length && join(one.from, one.to)) open(one);
  for (const one of borders) if (!one.open && one.sides.every((id) => ways[id] < room[id]) && join(one.from, one.to)) open(one);
  for (const one of borders) if (!one.open && one.sides.every((id) => ways[id] < room[id])) open(one);
  // A star nobody can see (the one that only the Vault shows) hangs on the nearest star of its region: a fleet that is there has a way home. It is on no map by this (sight.js, and `lanesOn` leaves it out).
  for (const key of HIDDEN) { const near = [...FIRST_MAP, ...by.get(regionOfStar(key)).map((one) => one.key)].filter((to) => regionOfStar(to) === regionOfStar(key)).map((to) => [lightYears(key, to), to]).sort((p, q) => p[0] - q[0])[0]; link(key, near[1], near[0]); }
  return new Map([...lanes].map(([key, to]) => [key, Object.freeze([...to].map(([star, ly]) => Object.freeze({ to: star, ly })).sort((a, b) => a.ly - b.ly))]));
};
let kept = null;
export const waysOut = () => { all(); return [...OUTER]; };
const all = () => (kept ||= made()), OUTER = [], NONE = Object.freeze([]);
export const lanesFrom = (star) => all().get(star || SUN_KEY) || NONE;

export const wayBetween = (from, to, { shut = () => false, closed = () => false } = {}) => {
  const a = from || SUN_KEY, b = to || SUN_KEY, lanes = all(); if (!lanes.has(a) || !lanes.has(b)) return null;
  const far = new Map([[a, 0]]), came = new Map(), done = new Set(), heap = [[0, a]];
  const push = (row) => { let i = heap.push(row) - 1; while (i) { const up = (i - 1) >> 1; if (heap[up][0] <= heap[i][0]) break; [heap[up], heap[i]] = [heap[i], heap[up]]; i = up; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; for (let i = 0; ;) { let low = 2 * i + 1; if (low >= heap.length) break; if (low + 1 < heap.length && heap[low + 1][0] < heap[low][0]) low += 1; if (heap[i][0] <= heap[low][0]) break; [heap[i], heap[low]] = [heap[low], heap[i]]; i = low; } } return top; };
  while (heap.length) {
    const [ly, star] = pop(); if (done.has(star)) continue; done.add(star); if (star === b) break; if (star !== a && shut(star)) continue;
    for (const lane of lanes.get(star)) { const sum = ly + lane.ly; if (!done.has(lane.to) && !closed(star, lane.to) && sum < (far.get(lane.to) ?? Infinity)) { far.set(lane.to, sum); came.set(lane.to, star); push([sum, lane.to]); } }
  }
  if (!done.has(b)) return null; const stars = [b]; while (stars[0] !== a) stars.unshift(came.get(stars[0])); return { stars, ly: far.get(b) };
};
// (Hundreds of fleets and trades ask for the same few, day after day.)
const routes = new Map(), ends = new Map();
const endOf = (key) => {
  if (all().has(key)) return { key, ly: 0 }; if (ends.has(key)) return ends.get(key);
  const n = regionOfStar(key); let best = null; for (const to of n ? [...(regionOfStar(SUN_KEY) === n ? FIRST_MAP : []), ...starsIn(n).map((one) => one.key)] : []) { const ly = HIDDEN.has(to) ? null : lightYears(key, to); if (ly !== null && (!best || ly < best.ly)) best = { key: to, ly }; }
  ends.set(key, best); return best;
};
export const routeOf = (from, to) => {
  const a = from || SUN_KEY, b = to || SUN_KEY, back = a > b, id = back ? `${b} ${a}` : `${a} ${b}`; if (!routes.has(id)) {
    const [p, q] = (back ? [b, a] : [a, b]), one = endOf(p), two = endOf(q), way = one && two && wayBetween(one.key, two.key);
    if (routes.size > 4000) routes.clear();
    routes.set(id, way ? Object.freeze({ stars: Object.freeze([...(one.ly ? [p] : []), ...way.stars, ...(two.ly ? [q] : [])]), ly: one.ly + way.ly + two.ly }) : null);
  }
  const way = routes.get(id); return way && back ? { ...way, stars: [...way.stars].reverse() } : way;
};
export const gatesOf = (regions) => { const its = new Set([...regions].map(Number)); return [...its].flatMap((n) => starsIn(n).map(({ key }) => key)).filter((key) => lanesFrom(key).some(({ to }) => !its.has(regionOfStar(to)))); };
export const lanesOn = (n) => { const had = new Set(), stars = [...(regionOfStar(SUN_KEY) === Number(n) ? FIRST_MAP : []), ...starsIn(Number(n)).map(({ key }) => key)]; return stars.flatMap((a) => lanesFrom(a).filter(({ to }) => !HIDDEN.has(to)).filter(({ to }) => { const id = a < to ? `${a} ${to}` : `${to} ${a}`; return !had.has(id) && had.add(id); }).map(({ to }) => [a, to])); };
