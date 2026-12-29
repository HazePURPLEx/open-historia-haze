/*! Open Historia — what the great peoples make, need, carry and pay © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Once a month each power (powerRows.js) makes three goods in its regions, uses what it needs, and puts the rest in store. What it has in store sets its price: 100 with half a year's
// need in store, dearer with less. Between two at peace the cheaper sells to the dearer, and each pays with goods of its own, so that what goes there is worth what comes back.
// The power is changed in place: these are the working rows of powers.js, never the save. Every number: rules/numbers.js SPACE_OTHERS, "o-far-…". Pure.
import { besides, FAR_GOODS, POWER_ROWS, regionsApart, richesOf } from "./powerRows.js";

/** What a region makes of a good in a month, and what it needs of it, before anything makes it more or less. */
export const EACH = 10;
const round = (value) => Math.round(value * 10) / 10;
export const regionsOfPower = (now) => Object.values(now.parts).flatMap(({ regions }) => regions);
export const shipsOfPower = (now) => Object.values(now.parts).reduce((sum, { ships }) => sum + ships, 0);
/** { people, building, ships }: what they need in a month. A warship burns fuel. */
export const needsOf = (now, dials) => { const each = regionsOfPower(now).length * EACH; const all = { people: each, building: each, ships: each + shipsOfPower(now) * dials.burns }; for (const good of now.without || []) all[good] = 0; return all; };
/** What they make in a month. `idle`: the regions that are fought over, which make nothing. In a bad year they make less of one of the three; and of what they have a year's need of in store they make less, and more of what is shortest. */
export const makesOf = (id, now, idle, dials) => { const needs = needsOf(now, dials), all = { people: 0, building: 0, ships: 0 }; for (const n of regionsOfPower(now)) if (!idle.has(n)) { const rich = richesOf(n); for (const good of FAR_GOODS) all[good] += EACH * rich[good] * POWER_ROWS[id].good[good]; }
  if (now.bad) all[now.bad.good] *= 1 - dials.badLess / 100;
  const least = [...FAR_GOODS].sort((a, b) => monthsOf(now, a, needs) - monthsOf(now, b, needs))[0]; if (monthsOf(now, least, needs) < 6) for (const good of FAR_GOODS) if (good !== least && monthsOf(now, good, needs) >= 12) { const turns = (all[good] * dials.turns) / 100; all[good] -= turns; all[least] += turns / 2; }
  return all;
};
/** Their price for a good, 100 as the usual one, from a quarter of it to four times as much. */
export const priceOf = (now, good, needs) => Math.round(Math.max(25, Math.min(400, (100 * 6 * needs[good]) / Math.max(0.1, now.store[good]))));
/** For how many months what they have in store would last if nothing came in. */
export const monthsOf = (now, good, needs) => (needs[good] > 0 ? now.store[good] / needs[good] : 99);
/** The goods they are short of on a day: under a month's need in store. */
export const shortOf = (now, dials) => { const needs = needsOf(now, dials); return FAR_GOODS.filter((good) => monthsOf(now, good, needs) < 1); };

/** The month's goods. `road(a, b)`: how much can go each way between two of them in a month, 0 where nothing does. */
export const withMonth = (state, dials, idle, road) => {
  const ids = Object.keys(state.who), needs = Object.fromEntries(ids.map((id) => [id, needsOf(state.who[id], dials)]));
  for (const id of ids) { const now = state.who[id], made = makesOf(id, now, idle, dials); for (const good of FAR_GOODS) now.store[good] += made[good]; }
  state.sent = {};
  for (let i = 0; i < ids.length; i += 1) for (let k = i + 1; k < ids.length; k += 1) {
    const a = ids[i], b = ids[k], most = road(a, b); if (!(most > 0)) continue; const out = { [a]: {}, [b]: {} }, worth = { [a]: 0, [b]: 0 }, price = {};
    for (const good of FAR_GOODS) {
      const pa = priceOf(state.who[a], good, needs[a]), pb = priceOf(state.who[b], good, needs[b]); if (Math.max(pa, pb) < Math.min(pa, pb) * 1.1) continue; const [from, to] = pa < pb ? [a, b] : [b, a];
      // (Nobody sells below what it needs itself for three months, or buys past a year's need.)
      const many = Math.min(most, Math.max(0, state.who[from].store[good] - needs[from][good] * 4), Math.max(0, needs[to][good] * 13 - state.who[to].store[good])); if (many <= 0) continue;
      price[good] = (pa + pb) / 2; out[from][good] = many; worth[from] += many * price[good];
    }
    const deal = Math.min(worth[a], worth[b]); if (!(deal > 0)) continue; state.sent[`${a}>${b}`] = {}; state.sent[`${b}>${a}`] = {};
    for (const [from, to] of [[a, b], [b, a]]) for (const [good, many] of Object.entries(out[from])) { const goes = round((many * deal) / worth[from]); if (!goes) continue; state.who[from].store[good] -= goes; state.who[to].store[good] += goes; state.sent[`${from}>${to}`][good] = goes; }
  }
  // (They have room for so many months of it. With less than they need they go without, and it is counted for how many months.)
  for (const id of ids) { const now = state.who[id]; for (const good of FAR_GOODS) { const left = now.store[good] - needs[id][good]; now.store[good] = round(Math.max(0, Math.min(needs[id][good] * dials.holds, left))); if (now.store[good] < needs[id][good]) now.short[good] = (now.short[good] || 0) + 1; else delete now.short[good]; } }
};

/** The warships each part keeps when it wants for nothing; without fuel or metal, or hungry, fewer. */
export const keepsOf = (id, now, part) => Math.round(now.parts[part].regions.length * POWER_ROWS[id].keeps * (now.short.people ? 0.75 : 1));
/** Once a year each part builds, so many of every hundred it is short of, as far as their metal goes. */
export const withBuilt = (id, now, dials) => {
  for (const [part, one] of Object.entries(now.parts)) {
    const wants = keepsOf(id, now, part) - one.ships; if (wants <= 0) continue;
    const can = now.short.ships ? 0 : Math.floor(now.store.building / dials.shipTakes), many = Math.min(can, Math.ceil((wants * dials.builds) / 100)); if (many > 0) { one.ships += many; now.store.building = round(now.store.building - many * dials.shipTakes); }
  }
};
/** The free region they would go on to: beside one of theirs, and rich in what they are shortest of. { n, part } or null. */
export const nextRegion = (id, now, free, dials) => {
  const needs = needsOf(now, dials), wants = [...FAR_GOODS].sort((a, b) => monthsOf(now, a, needs) - monthsOf(now, b, needs))[0]; let best = null;
  for (const [part, { regions }] of Object.entries(now.parts)) for (const from of regions) for (const n of besides(from)) if (free(n)) { const worth = richesOf(n)[wants] * 10 - regionsApart(regions[0], n) - regions.length * 0.5; if (!best || worth > best.worth || (worth === best.worth && n < best.n)) best = { n, part, worth }; }
  return best;
};
