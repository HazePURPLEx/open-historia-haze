/*! Open Historia — what pirates leave behind: which ship drops what, and what becomes of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the ships he brings down are worth as they are is paid as it always was (battles.js "b-left"), and so is what is in the stores of their base (pirates.js). This is beside it: containers that drift
// where a pirate ship broke up. In each is one THING:
//
//   { kind: "goods", key, many }      so many loads for the hold of the ship he flies (goods.js, hold.js)
//   { kind: "money", credits }        a strongbox (credits.js)
//   { kind: "gear", item, grade }     a weapon or an armor for his ship (gear.js)
//
// Flown by his own hand they are in the picture (Game/Space/fly/battle/loot.js), and he has what he comes near. Fought without him, or on after his own ship went down, his fleets bring a share of it home
// (withShare): the goods and the strongboxes as credits, and the best of the weapons and armors. How much there is of it all: rules/numbers.js "b-loot", "b-share". Nothing is told to the AI. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { ARMORS, GEAR, gearByChance, gearPrice, gearSaid, withGear } from "./gear.js";
import { creditsSaid, withCreditsIn } from "./credits.js";
import { goodBy } from "./goods.js";
import { holdOf, holdRoom, withLoaded, withUnloaded } from "./hold.js";
import { otherBy } from "./others.js";
import { partyRead, ROAD_PIRATES } from "./parties.js";
import { ageOf } from "./record.js";

// Of each kind of ship: `drops`, a row for each container: `chance` that it is there at all, and what is in it by odds (`goods`, `money`, `gear`). `goods`: which there may be; `loads`, `money` (credits): from and to; `luck`: how much likelier everything over common is (gear.js gearByChance).
export const DROPS = Object.freeze({
  raider: { drops: [{ chance: 0.35, goods: 78, money: 17, gear: 5 }], goods: ["scrap", "scrap", "ore-iron", "ore-copper", "parts"], loads: [1, 3], money: [100, 400], luck: 0.7 },
  gunboat: { drops: [{ chance: 1, goods: 60, money: 28, gear: 12 }], goods: ["scrap", "parts", "medicine", "electronics", "ore-titanium"], loads: [2, 4], money: [500, 1500], luck: 1 },
  warship: { drops: Array(2).fill({ chance: 1, goods: 50, money: 28, gear: 22 }), goods: ["parts", "medicine", "electronics", "luxuries", "ore-platinum", "helium3"], loads: [3, 6], money: [1500, 4000], luck: 1.5 },
  flagship: { drops: [{ chance: 1, goods: 0, money: 0, gear: 1 }, ...Array(2).fill({ chance: 1, goods: 55, money: 45, gear: 0 })], goods: ["electronics", "luxuries", "ore-platinum", "helium3", "curio"], loads: [4, 8], money: [5000, 12000], luck: 3 },
  // (Their base, once it is beaten.)
  base: { drops: [{ chance: 1, goods: 0, money: 0, gear: 1 }, { chance: 1, goods: 0, money: 1, gear: 0 }, ...Array(4).fill({ chance: 1, goods: 1, money: 0, gear: 0 })], goods: ["medicine", "electronics", "luxuries", "ore-platinum", "helium3", "curio"], loads: [5, 8], money: [6000, 15000], luck: 2.5 },
});
// (A ship of another make that pirates fly drops what theirs of about its size does. What stands on guard drops nothing.)
const LIKE = Object.freeze({ fighter: "raider", cruiser: "warship" }), dropsOf = (kind) => DROPS[kind] || DROPS[LIKE[kind]] || null;
const between = (dice, [low, high]) => low + (high - low) * dice();

/** Whether a side is one that drops loot: the pirates of the roads, or any other band. */
export const dropsLoot = (world, party) => party === ROAD_PIRATES || otherBy(world, partyRead(party)?.id)?.kind === "band";
/** The containers of one ship that was brought down, or of their base (`kind` "base"): [thing]. `dice`: gives 0 to 1. */
export const lootOf = (world, kind, dice) => {
  const row = dropsOf(kind), much = ruleNumber(world, "b-loot") / 100; if (!row || !(much > 0)) return [];
  return row.drops.flatMap(({ chance, ...odds }) => {
    if (dice() >= chance * Math.min(1, much)) return []; let left = dice() * (odds.goods + odds.money + odds.gear), what = "goods"; for (const [key, many] of Object.entries(odds)) { if (!many) continue; what = key; left -= many; if (left < 0) break; }
    if (what === "gear") return [{ kind: "gear", ...gearByChance(dice, { luck: row.luck }) }]; const more = Math.max(1, much);
    if (what === "money") return [{ kind: "money", credits: Math.round((between(dice, row.money) * more) / 10) * 10 }];
    return [{ kind: "goods", key: row.goods[Math.min(row.goods.length - 1, Math.floor(dice() * row.goods.length))], many: Math.max(1, Math.round(between(dice, row.loads) * more)) }];
  });
};

// --- What a thing is ------------------------------------------------------------------------------------------------------------------------------------------
/** What goods or a strongbox are worth, in credits. (What a weapon or an armor costs is gear.js's.) */
export const lootWorth = (one) => (one.kind === "goods" ? (goodBy(one.key)?.price || 0) * one.many : one.credits || 0);
/** "3 loads of medicine", "Rare rail gun". (Of a strongbox only that it is one: whoever says it adds the sum.) */
export const lootSaid = (one) => (one.kind === "goods" ? `${one.many} ${one.many === 1 ? "load" : "loads"} of ${(goodBy(one.key)?.name || one.key).toLowerCase()}` : one.kind === "money" ? "Strongbox" : gearSaid(one));
export const isArmor = (one) => Boolean(ARMORS[one?.item]);

// --- It is his -------------------------------------------------------------------------------------------------------------------------------------------------
const from = "Taken from pirates";
/** One thing comes aboard: { world, took (what of it he has now, or null), left (what of it didn't fit, or null), one (the row of gear.js it became) } or { world, problem }. */
export const withTaken = (world, thing, when) => {
  if (thing.kind === "money") return { world: withCreditsIn(world, thing.credits), took: thing, left: null };
  if (thing.kind === "gear") { if (!GEAR[thing.item]) return { world, problem: "There is no such thing." }; const got = withGear(world, { item: thing.item, grade: thing.grade, from }, when); return got.problem ? { world, problem: got.problem } : { world: got.world, took: thing, left: null, one: got.one }; }
  const many = Math.min(thing.many, Math.floor(holdRoom(world))); if (many < 1) return { world, took: null, left: thing };
  return { world: withLoaded(world, { key: thing.key, many, from: "pirates" }).world, took: { ...thing, many }, left: many < thing.many ? { ...thing, many: thing.many - many } : null };
};
const idOf = (row) => (row.job ? "" : `${row.key}|${row.hot || ""}`);
/** With his hold full: what he could leave behind for it. [{ id, key, many, each (what a load is worth in credits, or null where that isn't known), new }], what lies in the container last (`new`). What he carries for a job isn't among them. */
export const couldLeave = (world, thing) => [...Map.groupBy(holdOf(world).filter((row) => !row.job), idOf)].map(([id, rows]) => ({ id, key: rows[0].key, many: rows.reduce((sum, { many }) => sum + many, 0), each: goodBy(rows[0].key)?.price ?? null })).concat({ id: "new", key: thing.key, many: thing.many, each: goodBy(thing.key)?.price ?? null, new: true });
/** How many loads all of that may be together. */
export const roomForAll = (world) => holdRoom(world) + holdOf(world).filter((row) => !row.job).reduce((sum, { many }) => sum + many, 0);
/** The most valuable of it that fits, and first what he bought himself, whose worth isn't known: { id: how many he keeps }. */
export const bestKept = (world, thing) => { let room = roomForAll(world); const kept = {}; for (const one of [...couldLeave(world, thing)].sort((a, b) => (b.each ?? 1e12) - (a.each ?? 1e12))) { kept[one.id] = Math.min(one.many, room); room -= kept[one.id]; } return kept; };
/** He has chosen: { world, took, left } or { world, problem }. `kept`: { id: how many loads he keeps }; what he leaves is gone. */
export const withChosen = (world, thing, kept) => {
  const all = couldLeave(world, thing), many = (one) => Math.max(0, Math.min(one.many, Math.floor(Number(kept[one.id]) || 0))); if (all.reduce((sum, one) => sum + many(one), 0) > roomForAll(world)) return { world, problem: "That is more than your hold takes." };
  let next = world; for (const one of all) if (!one.new && many(one) < one.many) next = withUnloaded(next, (row) => idOf(row) === one.id, one.many - many(one)).world;
  const takes = many(all.at(-1)), left = thing.many - takes; if (takes) { const aboard = withLoaded(next, { key: thing.key, many: takes, from: "pirates" }); if (aboard.problem) return { world, problem: aboard.problem }; next = aboard.world; }
  return { world: next, took: takes ? { ...thing, many: takes } : null, left: left ? { ...thing, many: left } : null };
};

// --- What fleets bring home that won without him -------------------------------------------------------------------------------------------------------------------
const BEST = 3;
/** { world, share: { credits, gear: ["Rare rail gun"] } | null }. `downed`: { kind: how many } of theirs; `base`: their base fell too. */
export const withShare = (world, { downed, base = false }, dice, date) => {
  const part = ruleNumber(world, "b-share") / 100; if (!(part > 0)) return { world, share: null };
  const all = [...Object.entries(downed).flatMap(([kind, many]) => Array.from({ length: many }, () => lootOf(world, kind, dice)).flat()), ...(base ? lootOf(world, "base", dice) : [])], gear = all.filter((one) => one.kind === "gear" && dice() < part).sort((a, b) => gearPrice(b) - gearPrice(a)).slice(0, ageOf(world).pilot?.ships?.length ? BEST : 0);
  const credits = Math.round(all.filter((one) => one.kind !== "gear").reduce((sum, one) => sum + lootWorth(one), 0) * part); if (!credits && !gear.length) return { world, share: null };
  let next = withCreditsIn(world, credits); for (const { item, grade } of gear) next = withGear(next, { item, grade, from }, { date }).world;
  return { world: next, share: { credits, gear: gear.map(gearSaid) } };
};
/** As the end of a line: ". They brought home 3,400 cr of their goods and a rare rail gun". */
export const shareSaid = (share) => { if (!share) return ""; const all = [...(share.credits ? [`${creditsSaid(share.credits)} for their goods`] : []), ...share.gear.map((one) => `a ${one.toLowerCase()}`)]; return `. They brought home ${all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0]}`; };
