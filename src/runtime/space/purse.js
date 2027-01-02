/*! Open Historia — whose money pays for space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One person pays from their Fortune (character.js). A country has none: it pays from what its Projects leave over of their month's money (projectEngine.js
// ownerMeans: a share of its GDP by how its treasury stands), and what it doesn't spend is kept for later, on the record (`hisSpace.purse`, in pounds). What
// space earns goes in there too. Where a country's economy isn't known yet, or its Projects ask for time instead of money, nothing is asked of it, as for them.
// Whoever else has a book (owners/books.js) pays as a country does, from what its book says it has in a month.
// The first month's money is there on the first day. Everything in space asks for money here, by the same names as in character.js. Pure.
import { fortuneOf as hisFortune, withFortune as withHisFortune, withMoneyIn as intoHis, withMoneyOut as outOfHis } from "../character.js";
import { toDisplayCurrency } from "../../../server/economicDisplayCurrency.js";
import { playerIsPerson } from "../groups.js";
import { ownerMeans } from "../projectEngine.js";

const MONTH = 365 / 12, pennies = (value) => Math.round(value * 100) / 100;
const counts = (value) => value !== null && value !== undefined && Number.isFinite(Number(value));
// Whether the money for it is a country's: nobody's Fortune is there to ask, and whoever is played isn't one person.
export const isCountrys = (world, player) => Boolean(world?.spaceBook) || Boolean(player) && !counts(hisFortune(world, player)) && !playerIsPerson(world, player);
// What a country has for space in a month, in pounds; null where nothing is asked of it.
export const monthOf = (world, player) => {
  if (world?.spaceBook) return pennies(world.spaceBook.month);
  if (!isCountrys(world, player)) return null;
  const { budget, committed } = ownerMeans(world, player, world?.projects, player);
  return budget === null ? null : pennies(toDisplayCurrency(Math.max(0, budget - committed), "GBP"));
};
// What a day adds to it, in whole pence.
export const dayOf = (world, player) => Math.round(((monthOf(world, player) || 0) / MONTH) * 100);

export const fortuneOf = (world, player) => {
  if (!isCountrys(world, player)) return hisFortune(world, player);
  const month = monthOf(world, player), kept = world?.hisSpace?.purse;
  return month === null ? null : counts(kept) ? kept : month;
};
const withPurse = (world, value) => ({ ...world, hisSpace: { ...world?.hisSpace, purse: pennies(Math.max(0, value)) } });
export const withFortune = (world, player, delta, stat) => {
  if (!isCountrys(world, player)) return withHisFortune(world, player, delta, stat);
  const has = fortuneOf(world, player);
  return has === null || !delta ? { world, fortune: has } : { world: withPurse(world, has + delta), fortune: pennies(Math.max(0, has + delta)) };
};
export const withMoneyIn = (world, player, sum) => {
  if (!isCountrys(world, player)) return intoHis(world, player, sum);
  const paid = pennies(Number(sum?.amount) || 0), into = paid > 0 && fortuneOf(world, player) !== null;
  return into ? { world: withFortune(world, player, paid).world, paid, into: "space" } : { world, paid: 0, into: "" };
};
export const withMoneyOut = (world, player, sum) => {
  if (!isCountrys(world, player)) return outOfHis(world, player, sum);
  const paid = pennies(Number(sum?.amount) || 0), from = paid > 0 && fortuneOf(world, player) !== null;
  return from ? { world: withFortune(world, player, -paid).world, paid, from: "space" } : { world, paid: 0, from: "" };
};
// So many days' money put by, in a game that has nothing in space yet (program.js counts it by the day once it has).
export const withDaysSaved = (world, player, days) => (days > 0 && isCountrys(world, player) && fortuneOf(world, player) !== null ? withFortune(world, player, (dayOf(world, player) * days) / 100).world : world);
