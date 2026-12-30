/*! Open Historia — a weapon or an armor beside what his ship carries, in numbers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For whoever finds or buys one: what it does, and what the one he would put it in place of does. The numbers are gear.js's own. Nothing is told to the AI. Pure.
import { METRES } from "../shipSizes.js";
import { armorNow, fittedOf, GEAR, gearPrice, gearSaid, isWeapon, slotsOf, weaponNow } from "./gear.js";

const some = (value) => (value >= 100 ? `${Math.round(value)}` : `${Number(value.toFixed(1))}`), more = (times) => (times === 1 ? "as it is" : `${times > 1 ? "+" : "−"}${Math.abs(Math.round((times - 1) * 100))}%`);
const KINDS_OF_HARM = Object.freeze({ lance: "Harm from great beams", missile: "Harm from missiles", slug: "Harm from heavy shells", blast: "Harm from blasts" });
// Each: [what, its number, how it is said, whether less is better].
const ofWeapon = (one) => { const it = weaponNow(one), harm = it.harm * (it.many_ || (one.item === "swarm" ? it.most : 1)); return [["Harm", harm, some(harm)], ...(it.shields ? [["Off a shield", it.shields, some(it.shields)]] : []), ["Loads again in", it.every, `${some(it.every)} s`, true], ["Reaches", it.reach, `${((it.reach * METRES) / 1000).toFixed(1)} km`]]; };
const ofArmor = (one) => { const it = armorNow(one); return [["Hull", it.hull, more(it.hull)], ["Shield", it.shield, more(it.shield)], ["Turning", it.turn, more(it.turn)], ["Mends in a second", it.mends, `${some(it.mends * 100)}%`], ...Object.entries(KINDS_OF_HARM).map(([key, says]) => [says, it.takes[key] ?? 1, more(it.takes[key] ?? 1), true])]; };
/** Which of those fitted he would compare it with: the same kind first, or else, with no room left, the one that is worth least. Null where its place is empty. */
export const besideOf = (world, one) => { const { weapons, armor } = fittedOf(world); if (!isWeapon(one)) return armor; return weapons.find(({ item }) => item === one.item) || (weapons.length < slotsOf(world) ? null : [...weapons].sort((a, b) => gearPrice(a) - gearPrice(b))[0]); };
/** { name, what, good, bad, against: "Common rail gun" or "", empty: its place is free, rows: [{ says, now, was: "" or its number, better: 1, 0 or -1 }] }. */
export const gearBeside = (world, one) => {
  const of = isWeapon(one) ? ofWeapon : ofArmor, had = besideOf(world, one), was = new Map((had ? of(had) : []).map((row) => [row[0], row])), { what, good, bad } = GEAR[one.item], { weapons, armor } = fittedOf(world);
  const rows = of(one).map(([says, value, now, less]) => { const old = was.get(says); return { says, now, was: old?.[2] || "", better: old && old[2] !== now ? ((value > old[1]) !== Boolean(less) ? 1 : -1) : 0, plain: value === (says === "Mends in a second" ? 0 : 1) }; });
  // (Of an armor only what it, or the one he has, changes.)
  return { name: gearSaid(one), what, good, bad, against: had ? gearSaid(had) : "", empty: isWeapon(one) ? weapons.length < slotsOf(world) : !armor, rows: rows.filter((row) => isWeapon(one) || !row.plain || (row.was && row.was !== row.now)).map(({ plain: _plain, ...row }) => row) };
};
