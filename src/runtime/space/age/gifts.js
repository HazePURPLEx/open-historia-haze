/*! Open Historia — the wonders he has found, and what they come to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A wonder (wonders.js) is found in one of two ways, and nothing is kept of it that isn't kept already. His people come upon those of a region as they fill
// it: the first on the day it begins, the others one after another as it fills (`FOUND`). Or a ship of his gets to its star, in any region, his or not
// (`age.stars`). So what he has found follows from how far his regions are and where his ships have been. What each kind gives is added up here and read by whatever
// it moves: tree.js, galaxy.js, fleets.js, aloft.js, green.js, colony.js. It asks for the record alone, so that any of them may ask it. Pure.
import { WONDER_DIALS as DIALS } from "./dials.js";
import { farStar } from "./farStars.js";
import { GALAXIES, galaxyOfRegion, partOfAge } from "./galaxies.js";
import { ageOf } from "./record.js";
import { GIVES, wonderAt, wondersIn } from "./wonders.js";

// How far along its own time a region is when it is full, and how many of the clock's steps are one of that (galaxy.js).
export const FULL = 12, MILLION = 1e6;
// How far along it is, in millionths, when his people come upon the one of that number of so many.
export const foundAt = (n, many) => Math.round((FULL * MILLION * n) / many);

// --- Which ---------------------------------------------------------------------------------------------------------------------------------------------------
const byShip = (age, one) => age.stars[one.key]?.seen || "";
// Those of a region with whether he has found each: [{ ...wonder, found }], in the order his people come upon them.
export const wondersOf = (world, n) => {
  const age = ageOf(world), all = wondersIn(Number(n)), part = partOfAge(age, galaxyOfRegion(n)), row = part.regions[n];
  return all.map((one, at) => ({ ...one, found: Boolean(byShip(age, one)) || Boolean(row && (part.galaxy.grown || 0) - (row.at || 0) >= foundAt(at, all.length)) }));
};
export const wonderFound = (world, star) => { const one = wonderAt(star); return Boolean(one && wondersOf(world, one.region).find(({ key }) => key === star)?.found); };

// --- What they come to ------------------------------------------------------------------------------------------------------------------------------------------
// Counted once for a record as it stands, and again only when one more is found: { all: how many, kinds: { research: 3, … }, seers: [how many bring visitors, by galaxy] }.
const counted = new WeakMap(), lasting = new WeakMap(), NOTHING = Object.freeze({ all: 0, kinds: Object.freeze({}), seers: Object.freeze([]) });
const countOf = (age) => {
  if (counted.has(age)) return counted.get(age);
  const clocks = GALAXIES.map((one) => partOfAge(age, one)), had = lasting.get(age.regions);
  // (The same regions and stars, and no clock past where the next is found: the same.)
  if (had && had.stars === age.stars && had.clocks.every((one, n) => one.regions === clocks[n].regions && (clocks[n].galaxy.grown || 0) >= one.from && (clocks[n].galaxy.grown || 0) < one.until)) { counted.set(age, had.count); return had.count; }
  const kinds = {}, seers = GALAXIES.map(() => 0); let all = 0, any = false;
  const count = (one, at) => { all += 1; kinds[one.gives] = (kinds[one.gives] || 0) + 1; if (one.gives === "visitors") seers[at] += 1; };
  const marks = clocks.map((part, at) => {
    const grown = part.galaxy.grown || 0; let until = Infinity;
    for (const [n, row] of Object.entries(part.regions)) { any = true; const list = wondersIn(Number(n)); list.forEach((one, k) => { const on = (row.at || 0) + foundAt(k, list.length); if (on > grown) until = Math.min(until, on); if (on <= grown || byShip(age, one)) count(one, at); }); }
    return { regions: part.regions, from: grown, until };
  });
  // (And those his ships have found where none of his people live yet.)
  for (const star of Object.keys(age.stars)) { const one = byShip(age, { key: star }) && farStar(star) ? wonderAt(star) : null, at = one ? galaxyOfRegion(one.region).index : 0; if (one && !clocks[at].regions[one.region]) { any = true; count(one, at); } }
  const made = any ? { all, kinds, seers } : NOTHING; counted.set(age, made); lasting.set(age.regions, { stars: age.stars, clocks: marks, count: made }); return made;
};
export const wondersFound = (world) => countOf(ageOf(world)).all;
// How much more of something he has for them: 1 with none, 1.03 with three that give a hundredth each. What he pays for something is divided by it.
export const giftIn = (age, gives) => 1 + (countOf(age).kinds[gives] || 0) * DIALS[gives];
export const giftOf = (world, gives) => giftIn(ageOf(world), gives);
// What visitors would pay a month at the full price, in one galaxy.
export const visitorsPay = (world, index) => (countOf(ageOf(world)).seers[index] || 0) * DIALS.visitors;
// All they come to, a line for each kind he has one of: [{ gives, many, says }]. `pounds`: how money is written.
const part = (by) => `${Number((by * 100).toFixed(1))}%`, LESS = new Set(["ships", "doors"]);
export const giftsSaid = (world, pounds) => { const { kinds } = countOf(ageOf(world)); return Object.keys(GIVES).filter((gives) => kinds[gives]).map((gives) => ({ gives, many: kinds[gives], says: GIVES[gives].sum(gives === "visitors" ? pounds(kinds[gives] * DIALS.visitors) : part(LESS.has(gives) ? 1 - 1 / giftOf(world, gives) : giftOf(world, gives) - 1)) })); };
