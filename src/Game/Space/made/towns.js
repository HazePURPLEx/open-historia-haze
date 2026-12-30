/*! Open Historia — made worlds: towns, what stands where in them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. A town is a plan (`say.towns.plan`) laid out from a seed: terraces, the ways between them and what stands on each. The first stands in the middle of the
// world, the others wherever the squares of `every` metres have one, and neighbours are joined by a long way. Paved ground lies at 0, x east and z south.
import { hash, mix, step } from "./noise.js";
import { PLACES } from "./quarter.js";

const TURN = Math.PI * 2, at = (r, a) => ({ x: Math.sin(a) * r, z: -Math.cos(a) * r }), away = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** How far outside a strip from a to b, so wide to each side (under 0: on it). */
export const strip = ({ ax, az, bx, bz }, half) => { const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l; return (x, z) => { const px = x - ax, pz = z - az, t = px * ux + pz * uz; return Math.max(-t, t - l, Math.abs(pz * ux - px * uz) - half); }; };

// Rings of terraces round an island with a square on it. (With seed 61 it is the tide city of the Liss as it has always stood.)
const rings = (say, seed, first) => {
  const one = (what, n, k, r, a) => ({ what, ...at(r, a), luck: hash(n, k, seed), n });
  const near = say.near.map((what, n) => { const deck = one(what, n, 2, 148 + 9 * (hash(n, 1, seed) - 0.5), (n / say.near.length + 0.03) * TURN); return { ...deck, r: what === "homes" ? 25 : 22 }; });
  const far = say.far.map((what, n) => { const deck = one(what, n, 6, 246 + 26 * (hash(n, 3, seed) - 0.5), ((n + 0.15 + 0.3 * hash(n, 4, seed)) / say.far.length) * TURN); return { ...deck, r: what === "port" ? 25 : 18 + 5 * hash(n, 5, seed) }; });
  const decks = [...near, ...far].map((deck, id) => ({ ...deck, id, turn: Math.atan2(-deck.x, deck.z) })), ring = decks.slice(0, near.length), outer = decks.slice(near.length), middle = { x: 0, z: 0, r: say.square, id: -1 };
  // (A place made with care stands where the first such terrace would be, a little further out; bridges and long ways end at its edges.)
  const places = []; if (first) for (const [what, name] of Object.entries(say.places || {})) { const deck = outer.find((one) => one.what === what); if (!deck) continue; const a = Math.atan2(deck.x, -deck.z), here = PLACES[name]({ ...at(262, a), turn: a, seed: seed + deck.id }); places.push(here); const [ix, iz] = here.world(here.back.p, here.back.q), [ox, oz] = here.world(here.out.p, here.out.q); Object.assign(deck, { place: here, x: ix, z: iz, r: 1, out: { x: ox, z: oz } }); }
  const between = (a, b) => { const l = away(a, b), x = (b.x - a.x) / l, z = (b.z - a.z) / l; return { from: a.id, to: b.id, ax: a.x + x * (a.r - 1), az: a.z + z * (a.r - 1), bx: b.x - x * (b.r - 1), bz: b.z - z * (b.r - 1) }; }, nearest = (deck) => ring.reduce((best, other) => (away(deck, other) < away(deck, best) ? other : best));
  const whole = [...ring.filter((_, n) => n % 2 === 0).map((deck) => between(middle, deck)), ...ring.map((deck, n) => between(deck, ring[(n + 1) % ring.length])), ...outer.map((deck) => between(nearest(deck), deck))], out = (way, r) => { const l = Math.hypot(way.ax, way.az); return { x: (way.ax / l) * r, z: (way.az / l) * r }; };
  const paths = whole.filter((way) => way.from < 0).map((way) => { const end = out(way, say.level); return { ...way, bx: end.x, bz: end.z }; }), bridges = whole.map((way) => { if (way.from >= 0) return way; const start = out(way, say.level - 1); return { ...way, ax: start.x, az: start.z }; });
  return { decks, paths, bridges, places, square: { x: 0, z: 0, r: say.square }, first };
};
const PLANS = { rings };

export const REACH = 390; // (How far from its middle a town goes.)
export const createTowns = (say, world) => {
  if (!say) return { near: () => [], at: () => null, link: () => [] };
  const made = new Map();
  const at_ = (i, j) => {
    const key = `${i},${j}`; if (made.has(key)) return made.get(key);
    const first = i === 0 && j === 0; let town = null;
    if (first || hash(i, j, world + 5) < say.chance) {
      const seed = first ? say.seed : 1000 + Math.floor(hash(i, j, world + 6) * 9e5), wander = first ? 0 : 0.18, plan = PLANS[say.plan](say, seed, first);
      town = { ...plan, i, j, seed, x: (i + wander * (hash(i, j, world + 7) - 0.5) * 2) * say.every, z: (j + wander * (hash(i, j, world + 8) - 0.5) * 2) * say.every };
      town.paved = [(x, z) => Math.hypot(x, z) - town.square.r, ...town.paths.map((way) => strip(way, say.path))]; town.high = [...town.bridges.map((way) => strip(way, say.bridge)), ...town.places.map((one) => one.off), ...town.decks.filter((deck) => !deck.place).map((deck) => (x, z) => Math.hypot(x - deck.x, z - deck.z) - deck.r)];
    }
    made.set(key, town); return town;
  };
  // The long ways to the next town east and south: from edge to edge of the terraces that lie nearest each other.
  const links = new Map(), link = (town) => {
    const key = `${town.i},${town.j}`; if (links.has(key)) return links.get(key); const out = [];
    for (const [di, dj] of [[1, 0], [0, 1]]) { const other = at_(town.i + di, town.j + dj); if (!other) continue; let best = null, least = Infinity; const ends = (it) => it.decks.map((deck) => (deck.out ? { ...deck.out, r: 1 } : deck)); for (const a of ends(town)) for (const b of ends(other)) { const l = Math.hypot(other.x + b.x - town.x - a.x, other.z + b.z - town.z - a.z); if (l < least) { least = l; best = [a, b]; } } const [a, b] = best, ax = town.x + a.x, az = town.z + a.z, bx = other.x + b.x, bz = other.z + b.z, ux = (bx - ax) / least, uz = (bz - az) / least; out.push({ ax: ax + ux * (a.r - 1), az: az + uz * (a.r - 1), bx: bx - ux * (b.r - 1), bz: bz - uz * (b.r - 1), long: least }); }
    for (const way of out) way.off = strip(way, 0); links.set(key, out); return out;
  };
  const near = (x, z, far = REACH) => { const out = [], span = Math.ceil(far / say.every), i = Math.round(x / say.every), j = Math.round(z / say.every); for (let a = -span; a <= span; a += 1) for (let b = -span; b <= span; b += 1) { const town = at_(i + a, j + b); if (town && Math.hypot(town.x - x, town.z - z) < far + (far > REACH ? REACH : 0)) out.push(town); } return out; };
  /** The long ways that pass near. */
  const linksNear = (x, z, far) => { const out = [], span = 1 + Math.ceil(far / say.every), i = Math.round(x / say.every), j = Math.round(z / say.every); for (let a = -span; a <= span; a += 1) for (let b = -span; b <= span; b += 1) { const town = at_(i + a, j + b); if (town) for (const way of link(town)) if (way.off(x, z) < far) out.push(way); } return out; };
  return { near, link, linksNear, say };
};
/** The land under a town: a level island for its square, a hill behind it, a beach and the shallows. `floor`: how low the land lies there without it. */
export const islandOf = (town, x, z, floor, sea, wave) => {
  const d = Math.hypot(x, z), { slow, mid, fine } = wave, e = d + (slow - 0.5) * 30 + (mid - 0.5) * 9; if (e >= 158) return floor;
  const shore = e < 104 ? mix(0, sea + 0.3, step(84, 104, e)) : mix(sea + 0.3, floor, step(104, 158, e)), rise = 21 * Math.exp(-(((x + 6) / 40) ** 2 + ((z + 61) / 19) ** 2)) * (0.62 + 0.75 * mid) + 1.7 * step(0.4, 0.8, slow) * mid + 0.22 * (fine - 0.5);
  let high = Math.max(floor, shore + Math.max(0, rise) * step(98, 72, e)); let off = 1e9; for (const one of town.paved) off = Math.min(off, one(x, z)); if (off < 9) high = off <= 0.4 ? -0.14 : mix(-0.03, high, step(0.4, 9, off)); return high;
};
