/*! Open Historia — weapons and armor for the ship he flies himself: what there is, what he has, what is fitted © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every weapon and every armor is a thing of its own, found, bought or sold, and fitted or not. A ship keeps its own gun; these come beside it.
//
//   age.pilot.gear     [{ id, item, grade, on, from }]     item   a key of WEAPONS or ARMORS     grade   a key of GRADES     on   the day he got it     from   where, in a few words ("" where that isn't known)
//   age.pilot.fitted   { weapons: [ids, up to slotsOf], armor: id or "" }                          What is fitted goes with him to whichever ship of his he flies.
//
// WEAPONS and ARMORS are lists of numbers and words: Game/Space/fly/arsenal/fire.js fires the first, and works out what the second does. Nothing here is told to the AI. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { ageOf, withAgeOn } from "./record.js";

const row = (all) => Object.freeze(Object.fromEntries(all.map((one) => [one.key, Object.freeze(one)]))), NONE = Object.freeze([]);

// How good one is. `more`: so much more of what it does; `quick`: so much of its time to load again; `price`: so many times the price; `odds`: how often one of these turns up beside the others.
export const GRADES = row([
  { key: "common", name: "Common", more: 1, quick: 1, price: 1, odds: 60, tint: "#c6ccd2" },
  { key: "fine", name: "Fine", more: 1.2, quick: 0.94, price: 2.2, odds: 27, tint: "#7fd18b" },
  { key: "rare", name: "Rare", more: 1.45, quick: 0.87, price: 5, odds: 10, tint: "#6fb4ff" },
  { key: "fabled", name: "Fabled", more: 1.8, quick: 0.78, price: 12, odds: 3, tint: "#f0b54a" },
]);

// `harm` is for a common one, in the numbers of a ship's hull (runtime/space/battleKinds.js), before the harm his own shots do more than others' (rule b-shots). `every`: seconds to load again. `price`: thousands of credits (credits.js), the money of the markets in space.
export const WEAPONS = row([
  { key: "rail", name: "Rail gun", many: "rail guns", what: "Hold to charge, let go to fire. It goes through everything in its line.", good: "Goes through a whole row of ships, a long way off", bad: "A moment to charge, and it has to be aimed exactly", price: 14, every: 3.5, harm: 130, charges: 1.3, reach: 1100 },
  { key: "swarm", name: "Swarm missiles", many: "swarm missiles", what: "Hold to mark up to eight ships, let go, and each gets a missile.", good: "Many small ships at once", bad: "Weak on large ships, slow to load", price: 12, every: 8, harm: 15, most: 8, marks: 0.16, quick: 250, lives: 5, reach: 700 },
  { key: "scatter", name: "Scatter gun", many: "scatter guns", what: "Sixteen hot pellets at once, spreading as they fly.", good: "Tears apart whatever is right in front of you", bad: "Does nothing further off", price: 6, every: 0.8, harm: 3.4, pellets: 16, quick: 420, reach: 190, wild: 0.055 },
  { key: "mines", name: "Mines", many: "mines", what: "Dropped behind you. They wait, and go after whoever comes near.", good: "Shakes off those on your tail", bad: "Of no use against what flies away", price: 7, every: 2.2, harm: 48, wide: 26, most: 5, arms: 0.9, lives: 40, reach: 75, quick: 55 },
  { key: "breaker", name: "Engine breaker", many: "engine breakers", what: "A ball of lightning. It leaps from ship to ship and shuts engines and guns down.", good: "Takes shields off, and stops ships where they are", bad: "Hardly scratches a hull", price: 10, every: 6, harm: 6, shields: 110, stalls: 5, leaps: 3, leap: 85, quick: 300, reach: 620 },
  { key: "torpedo", name: "Torpedo", many: "torpedoes", what: "One slow, heavy torpedo with a very large blast.", good: "Breaks large ships", bad: "Slow: small ships fly out of its way, and it needs room before it is live", price: 18, every: 14, harm: 420, wide: 42, quick: 150, lives: 7, arms: 0.7, reach: 900 },
  { key: "well", name: "Gravity well", many: "gravity wells", what: "It opens a hole for three seconds that drags ships in, then bursts.", good: "Pulls a crowd together for your other guns", bad: "Large ships only slow down, and it takes long to load", price: 20, every: 16, harm: 30, wide: 48, pull: 150, holds: 3.2, quick: 330, reach: 430 },
]);

// What each does to the ship that wears it: `hull`, `shield`: so much more of it; `turn`: so much of its turning is left; `takes`: how much of a kind of harm still gets through; `mends`: how much of its hull comes back in a second, once nobody has hit it for a while. A better grade does `more` of the good and none of the bad.
export const ARMORS = row([
  { key: "plate", name: "Plate armor", what: "Thick steel over the whole hull.", good: "Half as much hull again", bad: "Your ship turns a little slower", price: 8, hull: 0.5, turn: 0.92 },
  { key: "charged", name: "Charged armor", what: "Feeds your shield through the skin of the ship.", good: "Half as much shield again", bad: "Nothing for the hull", price: 10, shield: 0.5 },
  { key: "mirror", name: "Mirror armor", what: "Polished plates that throw light back.", good: "Beams do half the harm", bad: "Only a little against anything solid", price: 9, hull: 0.12, takes: { lance: 0.5, beam: 0.5 } },
  { key: "layered", name: "Layered armor", what: "Loose layers that burst outwards when they are hit.", good: "Missiles, heavy shells and blasts do a third less", bad: "Nothing against small guns", price: 9, hull: 0.12, takes: { missile: 0.67, slug: 0.67, blast: 0.67 } },
  { key: "mending", name: "Mending armor", what: "Metal that flows back into its own holes.", good: "Your hull mends itself between hits", bad: "Slow, and no stronger than bare hull", price: 16, mends: 0.02 },
]);
export const GEAR = Object.freeze({ ...WEAPONS, ...ARMORS });
/** How many weapons he can have fitted at once, beside the ship's own gun (rule b-fitted). */
export const slotsOf = (world) => Math.max(0, Math.round(ruleNumber(world, "b-fitted")));
export const isWeapon = (one) => Boolean(WEAPONS[one?.item]);

// --- What he has -------------------------------------------------------------------------------------------------------------------------------------------
export const gearOf = (world) => ageOf(world).pilot?.gear?.filter((one) => GEAR[one?.item] && GRADES[one.grade]) || NONE;
/** { weapons: [rows of gear], armor: a row or null }. */
export const fittedOf = (world) => { const all = gearOf(world), { weapons, armor } = ageOf(world).pilot?.fitted || {}, by = (id) => all.find((one) => one.id === id); return { weapons: (weapons || NONE).map(by).filter(isWeapon).slice(0, slotsOf(world)), armor: (ARMORS[by(armor)?.item] && by(armor)) || null }; };
export const isFitted = (world, id) => { const { weapons, armor } = fittedOf(world); return armor?.id === id || weapons.some((one) => one.id === id); };
/** "Rare rail gun". */
export const gearSaid = ({ item, grade }) => `${GRADES[grade].name} ${GEAR[item].name.toLowerCase()}`;
/** What one costs new, in credits. */
export const gearPrice = ({ item, grade }) => Math.round(GEAR[item].price * GRADES[grade].price * 10) * 100;
/** The numbers of one as good as it is: `harm` and `shields`, and how long it loads. */
export const weaponNow = ({ item, grade }) => { const one = WEAPONS[item], { more, quick } = GRADES[grade]; return { ...one, grade, harm: one.harm * more, ...(one.shields ? { shields: one.shields * more } : {}), every: one.every * quick }; };
export const armorNow = (one) => {
  if (!ARMORS[one?.item]) return null; const it = ARMORS[one.item], { more } = GRADES[one.grade];
  return { key: it.key, grade: one.grade, hull: 1 + (it.hull || 0) * more, shield: 1 + (it.shield || 0) * more, turn: it.turn || 1, mends: (it.mends || 0) * more, takes: Object.fromEntries(Object.entries(it.takes || {}).map(([kind, left]) => [kind, Math.max(0.15, 1 - (1 - left) * more)])) };
};
/** One picked by chance: { item, grade }. `dice`: gives 0 to 1; `luck`: 1 as usual, 2 makes everything over common twice as likely. */
export const gearByChance = (dice, { luck = 1, only = null } = {}) => {
  const items = only || Object.keys(GEAR), odds = Object.values(GRADES).map(({ key, odds: many }) => [key, key === "common" ? many : many * luck]); let left = dice() * odds.reduce((sum, [, many]) => sum + many, 0), grade = "common";
  for (const [key, many] of odds) { grade = key; left -= many; if (left < 0) break; } return { item: items[Math.min(items.length - 1, Math.floor(dice() * items.length))], grade };
};

// --- What he does with it ---------------------------------------------------------------------------------------------------------------------------------
const write = (world, date, does) => withAgeOn(world, date, ({ pilot }) => ({ pilot: { ...pilot, ...does(pilot) } }));
const NOT = "You don't have that."; const idsOf = (world) => { const { weapons, armor } = fittedOf(world); return { weapons: weapons.map(({ id }) => id), armor: armor?.id || "" }; };
/** One more, found or bought (whoever sells it takes the money): { world, one }, or { world, problem }. A slot that is empty takes it at once. */
export const withGear = (world, { item, grade = "common", from = "" }, when) => {
  if (!GEAR[item] || !GRADES[grade]) return { world, problem: "There is no such thing." }; if (!ageOf(world).pilot?.ships?.length) return { world, problem: "You need a ship of your own first." };
  const all = ageOf(world).pilot.gear || NONE, id = `gear-${Math.max(0, ...all.map((one) => Number(String(one?.id).replace("gear-", "")) || 0), ageOf(world).pilot.gears || 0) + 1}`, one = { id, item, grade, on: when.date, from }, had = idsOf(world);
  const fitted = isWeapon(one) ? (had.weapons.length < slotsOf(world) ? { ...had, weapons: [...had.weapons, id] } : had) : had.armor ? had : { ...had, armor: id };
  return { world: write(world, when.date, () => ({ gear: [...all, one], gears: Number(id.slice(5)), fitted })), one };
};
/** Fitted: a weapon in the place of `out` (an id), or in one that is empty; an armor in the place of the one he has. */
export const withGearFitted = (world, id, when, out = "") => {
  const one = gearOf(world).find((it) => it.id === id), had = idsOf(world); if (!one) return { world, problem: NOT }; if (isFitted(world, id)) return { world };
  if (!isWeapon(one)) return { world: write(world, when.date, () => ({ fitted: { ...had, armor: id } })) };
  if (out && had.weapons.includes(out)) return { world: write(world, when.date, () => ({ fitted: { ...had, weapons: had.weapons.map((it) => (it === out ? id : it)) } })) };
  return had.weapons.length < slotsOf(world) ? { world: write(world, when.date, () => ({ fitted: { ...had, weapons: [...had.weapons, id] } })) } : { world, problem: `Your ship has room for ${slotsOf(world)} weapons. Take one off first.` };
};
export const withGearOff = (world, id, when) => { const had = idsOf(world); return isFitted(world, id) ? { world: write(world, when.date, () => ({ fitted: { weapons: had.weapons.filter((it) => it !== id), armor: had.armor === id ? "" : had.armor } })) } : { world }; };
/** Sold, or lost: it is gone, off the ship too. Whoever buys it pays for it. */
export const withoutGear = (world, id, when) => { const had = idsOf(world); return gearOf(world).some((one) => one.id === id) ? { world: write(world, when.date, ({ gear }) => ({ gear: gear.filter((one) => one.id !== id), fitted: { weapons: had.weapons.filter((it) => it !== id), armor: had.armor === id ? "" : had.armor } })) } : { world, problem: NOT }; };
