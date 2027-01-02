/*! Open Historia — the weather of other planets © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It goes on by itself, whether anybody is there or not. Nothing of it runs, and nothing is kept: where every storm of a planet is at some hour is worked out from the planet, the dice of this game (fixedPlaces.js) and that
// hour alone, when somebody is there and asks. So another planet costs nothing, a skip of a hundred years costs nothing, and orbit, flight and somebody on foot all see the same storms.
//
// There are two sizes. A stormy REGION is hundreds of kilometres wide: it rises somewhere, drifts for days and dies away. It can be seen from orbit. Most rise along one belt of the planet, a few anywhere. Within it
// WALLS of dust (or whatever that planet's weather is made of) run over the ground, each with a width, a depth, a speed, a strength and a way of its own. How often one rises, how large, how strong, how long and
// which way is thrown, and there are quiet weeks with hardly any.
//
// Hours are those of the game's clock, counted from the year 1970 (hourOf). Whoever flies or walks sees an hour of it go by in a minute, so walls are told in metres for each second of his. Distances on the globe are kilometres.
// Another planet gets weather by a row in WEATHER: `kind` says what it is made of (Game/Space/made/finds/ draws it). Pure.
import { lot, placeOf, upOf, wordSeed } from "./fixedPlaces.js";

const RAD = Math.PI / 180, SLOT = 6, LANE = 9, FOOT = 60;
/** How far back the ends of a wall lie behind its middle, for half its width. */
export const BOW = 0.35;
/**
 * `belt`: how far from the equator its middle may lie, and how wide it is to each side, in degrees; `rises`: how many regions rise in six hours at a usual time, all over the planet; `strays`: which part of them rises anywhere; `wide`: how far a region reaches from its middle, in km;
 * `lives`: hours; `drifts`: km an hour; `walls`: { speed: km an hour, half: half as wide as one is, in km, fills: how many of the places for a wall have one }; `often`, `long`: how many hours lie between two walls and how many one takes to go by, on the whole (the Rules & AI page has its own for both).
 */
export const WEATHER = Object.freeze({
  "p:trappist-1:1": Object.freeze({ kind: "dust", belt: [28, 7], rises: 3.6, strays: 0.07, wide: [160, 820], lives: [40, 220], drifts: [4, 26], walls: { speed: [1, 5.2], half: [1.6, 8], fills: 0.72 }, often: 6, long: 2 }),
});
export const hourOf = (date, hour = 0) => Date.parse(`${date}T00:00:00Z`) / 36e5 + hour;

const clamp = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, t) => a + (b - a) * t, soft = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** `place`: a planet with a row; `dice`: fixedPlaces.js diceOf; `radius`: of the planet, in metres; `often`, `long`: as in the row, where a game has its own (`often` Infinity: no walls). Null where a planet has no weather. */
export const weatherOn = (place, { dice = "", radius, often, long } = {}) => {
  const row = WEATHER[place]; if (!row) return null; const seed = wordSeed(dice, place, "weather"), R = radius / 1000, gap = often ?? row.often, goes = long ?? row.long, middle = mix(-row.belt[0], row.belt[0], lot(seed, 1)), turns = lot(seed, 2) < 0.5 ? 90 : 270, [brief, old] = row.lives;
  // (Quiet weeks and wild ones: how many rise, against a usual time.)
  const mood = (slot) => { const t = slot / 46, n = Math.floor(t), k = soft(0, 1, t - n); return 0.12 + 1.76 * soft(0.12, 0.88, mix(lot(seed, n, 3), lot(seed, n + 1, 3), k)); };
  const rises = (slot, n) => {
    const own = (k) => lot(seed, slot, n, k), anywhere = own(1) < row.strays, lat = anywhere ? Math.asin(own(2) * 2 - 1) / RAD : middle + (own(2) + own(3) - 1) * row.belt[1] * 1.3, a = upOf(own(4) * 360 - 180, lat), way = (turns + (own(5) + own(6) - 1) * 75 + (own(7) < 0.08 ? 180 : 0)) * RAD;
    const east = [Math.cos((placeOf(a).lng) * RAD), 0, -Math.sin(placeOf(a).lng * RAD)], north = cross(a, east), d = east.map((v, k) => v * Math.sin(way) + north[k] * Math.cos(way));
    return { id: `${slot}.${n}`, seed: wordSeed(seed, slot, n), born: (slot + own(8)) * SLOT, lives: mix(brief, old, own(9) ** 1.6), wide: mix(...row.wide, own(10) ** 1.5), fast: mix(...row.drifts, own(11)), strong: mix(0.62, 1, own(12)), a, d, n: cross(a, d) };
  };
  let kept = { slot: null, all: [] }; const regions = (t) => {
    const slot = Math.floor(t / SLOT); if (kept.slot !== slot) { const all = []; for (let s = slot - Math.ceil(old / SLOT); s <= slot; s += 1) { const many = Math.floor(row.rises * mood(s) + lot(seed, s, 4)); for (let n = 0; n < many; n += 1) { const one = rises(s, n); if (one.born + one.lives > slot * SLOT) all.push(one); } } kept = { slot, all }; }
    return kept.all.filter((one) => t >= one.born && t < one.born + one.lives);
  };
  // Where a place lies in a region's own measure: so many km along its way and across it. And how much of the region there is there, 0 to 1.
  const inIt = (one, up) => ({ x: Math.atan2(dot(up, one.d), dot(up, one.a)) * R, y: Math.asin(Math.max(-1, Math.min(1, dot(up, one.n)))) * R });
  const much = (one, x, y, t) => { const age = (t - one.born) / one.lives; if (age < 0 || age > 1) return 0; const off = Math.hypot(x - one.fast * (t - one.born), y) / one.wide; return off >= 1 ? 0 : soft(0, 0.12, age) * (1 - soft(0.8, 1, age)) * (1 - soft(0.55, 1, off)) * one.strong; };
  const wallsOf = function* (one, x, y, t, reach) {
    if (!(gap > 0) || !Number.isFinite(gap)) return; const at = (j, k, n) => lot(one.seed, j, k, n), side = reach + row.walls.half[1] + LANE;
    for (let j = Math.floor((y - side) / LANE); j <= Math.floor((y + side) / LANE); j += 1) {
      const fast = mix(...row.walls.speed, at(j, 0, 1) ** 1.3), long_ = fast * gap, went = fast * (t - one.born); for (let k = Math.floor((x - went - reach - 3 * fast * goes) / long_) - 1; k <= Math.floor((x - went + reach) / long_) + 1; k += 1) {
        if (at(j, k, 2) >= row.walls.fills) continue; const deep = fast * goes * mix(0.45, 1.7, at(j, k, 3)), front = k * long_ + deep + at(j, k, 4) * Math.max(0, long_ - deep) + went, across = (j + 0.2 + 0.6 * at(j, k, 5)) * LANE, half = mix(...row.walls.half, at(j, k, 6) ** 1.4), strong = Math.min(1, much(one, front, across, t) * 1.35) * mix(0.75, 1, at(j, k, 7)); if (strong < 0.3) continue;
        const aside = across - y, off = x - front + BOW * half * (aside / half) ** 2; yield { id: `${one.id}/${j}.${k}`, own: at(j, k, 8), off, aside, half, deep, fast, strong };
      }
    }
  };
  // (How hard it blows in a wall, for somebody whom its front has passed by `-off` km: all at once at its front, less suddenly behind, and less at its ends.)
  const blowsIn = ({ off, aside, half, deep, fast, strong }) => { const passed = -off, end = Math.abs(aside) / half; return passed <= 0 || passed >= deep || end >= 1 ? 0 : Math.min(1, passed / (fast * 0.08)) * Math.min(1, (deep - passed) / (fast * 0.15)) * (1 - soft(0.82, 1, end)) * strong; };
  const strengthAt = (up, t) => { let most = 0; for (const one of regions(t)) { const { x, y } = inIt(one, up); if (Math.hypot(x - one.fast * (t - one.born), y) > one.wide + 30) continue; for (const wall of wallsOf(one, x, y, t, 0)) most = Math.max(most, blowsIn(wall)); } return most; };
  const coverAt = (up, t) => { let most = 0; for (const one of regions(t)) { const { x, y } = inIt(one, up); most = Math.max(most, much(one, x, y, t)); } return most; };
  return {
    kind: row.kind, /** The belt's middle and how far it reaches from it, in degrees. */ belt: { lat: middle, half: row.belt[1] }, regions, /** How hard it blows there, 0 to 1: over a half one is in a storm. */ strengthAt, /** How much of a stormy region is over a place, 0 to 1. */ coverAt,
    /** The regions as they are seen from space, each with the thin dust that hangs behind it: [{ up: where the middle of it is, wide: how far it reaches, as an angle, much: how thick it is, 0 to 1 }]. */
    seen: (t) => regions(t).flatMap((one) => { const a = (one.fast * (t - one.born)) / R, wide = one.wide / R, thick = much(one, one.fast * (t - one.born), 0, t), own = (k) => lot(one.seed, k, 77); return [[0, 0, 1, 1], ...[1, 2, 3].map((k) => [-(0.35 + 0.5 * k * (0.7 + 0.6 * own(k))), (own(k + 4) - 0.5) * (0.5 + 0.35 * k), 0.95 - 0.19 * k, 0.72 - 0.16 * k])].map(([on, off, size, part]) => { const b = a + on * wide, up = one.a.map((v, k) => v * Math.cos(b) + one.d[k] * Math.sin(b) + one.n[k] * off * wide), l = Math.hypot(...up); return { up: up.map((v) => v / l), wide: wide * size, much: thick * part }; }); }),
    /** The walls near a place: [{ id, off: metres till its front is there, under 0 once it has come; aside: metres its middle lies to the left of him, seen along its way; half; deep; fast: metres a second of his; strong; own: a number of its own, 0 to 1; way: which way it goes, an arrow one long with the same axes as `up` }], the nearest first. `reach`: metres. */
    near(up, t, reach = 16000) {
      const all = []; for (const one of regions(t)) { const { x, y } = inIt(one, up); if (Math.hypot(x - one.fast * (t - one.born), y) > one.wide + reach / 1000) continue; const a = x / R, way = one.d.map((v, k) => v * Math.cos(a) - one.a[k] * Math.sin(a)); for (const { off, aside, half, deep, fast, ...rest } of wallsOf(one, x, y, t, reach / 1000)) if (off * 1000 < reach && off * 1000 > -reach - deep * 1000) all.push({ ...rest, off: off * 1000, aside: aside * 1000, half: half * 1000, deep: deep * 1000, fast: (fast * 1000) / FOOT, way }); }
      const far = (one) => Math.hypot(Math.max(0, one.off, -one.off - one.deep), Math.max(0, Math.abs(one.aside) - one.half)); return all.sort((a, b) => far(a) - far(b));
    },
    /** How many hours until a storm reaches a place: 0 in one, null where none does within so many hours. */
    due(up, t, hours = 48) { if (!(gap > 0) || !Number.isFinite(gap)) return null; for (let n = 0; n <= hours; ) { if (strengthAt(up, t + n) > 0.5) return n; /* (Where no region is near, it looks only every hour or two: none comes faster, and a new one needs hours to grow.) */ let off = 60; for (const one of regions(t + n)) { const { x, y } = inIt(one, up); off = Math.min(off, Math.hypot(x - one.fast * (t + n - one.born), y) - one.wide); } n += Math.max(0.2, off / 30); } return null; },
    /** The last storm that has gone over a place within so many hours, by name, or "". */
    last(up, t, hours = 40) { for (let n = 0.1; n <= hours; n += 0.25) { let id = ""; for (const one of regions(t - n)) { const { x, y } = inIt(one, up); for (const wall of wallsOf(one, x, y, t - n, 0)) if (blowsIn(wall) > 0.5) id = wall.id; } if (id) return id; } return ""; },
  };
};
