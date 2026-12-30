/*! Open Historia — homes to rent or buy where he lives © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The steps between a rented room and a warehouse, for You, Properties (GameUI/you/HomesNear.jsx). One he takes is an ordinary property of his
// (character.js): its rent is its upkeep, its mortgage is paid as any other. Pure.
import { livingHomeOf, normalizeCharacter, purseOf, withMoneyOut, withPropertyEdit } from "./character.js";
import { HOME_KINDS, homeKindOf } from "./homeRise.js";
import { withOwnChange } from "./ownChange.js";
import { moneyAYear } from "./phoneLife.js";
import { isProperty, monthlyPayment } from "./property.js";
import { countryOf, payLevel, placeOf, rounded } from "./workAndStudy.js";

// In Britain in 2016, about. `rent`: a year. `price`, and `upkeep` a year for one he owns.
const rented = (key, name, kind, rent) => Object.freeze({ key, name, kind, rent });
const sold = (key, name, kind, price, upkeep) => Object.freeze({ key, name, kind, price, upkeep });
export const HOMES = Object.freeze([
  rented("studio", "Studio flat", "studio", 11400),
  rented("one", "One-bedroom flat", "flat", 15000),
  rented("house", "Terraced house", "house", 30000),
  sold("own-studio", "Studio flat", "studio", 185000, 1800),
  sold("own-one", "One-bedroom flat", "flat", 240000, 2400),
  sold("own-house", "Terraced house", "house", 395000, 4200),
]);
/** What a mortgage here asks: a tenth down, the rest over the years at the rate a year. */
export const MORTGAGE = Object.freeze({ down: 0.1, years: 25, rate: 4 });

// A home he rents is worth nothing to him and costs him by the year. It is given up when he moves out.
const isRented = (item) => isProperty(item) && !item.heldBy && !item.value && !item.owed && !item.boughtFor && item.upkeep > 0;
const priced = (world, one) => {
  const level = payLevel(countryOf(world)), at = (sum) => rounded(sum * level);
  return one.rent ? { ...one, rent: at(one.rent / 12) * 12 } : { ...one, price: at(one.price), down: at(one.price * MORTGAGE.down), upkeep: at(one.upkeep) };
};
const moved = (world, one) => withOwnChange(world, (character) => {
  const was = livingHomeOf(character), have = new Set(character.possessions.map((item) => item.name.toLowerCase()));
  let name = one.name;
  for (let n = 2; have.has(name.toLowerCase()); n += 1) name = `${one.name} ${n}`;
  const owed = one.price ? one.price - one.down : 0, category = character.settings.categories.find((each) => isProperty({ category: each })) || "Properties";
  const next = withPropertyEdit(character, {
    name, category, location: placeOf(world), home: true, homeKind: one.kind, residents: was?.residents || "",
    ...(one.price ? { value: one.price, boughtFor: one.price, owed, rate: MORTGAGE.rate, years: MORTGAGE.years, upkeep: one.upkeep } : { upkeep: one.rent }),
  });
  return livingHomeOf(next)?.name === name && was && isRented(was) ? normalizeCharacter({ ...next, possessions: next.possessions.filter((item) => item.id !== was.id) }) : next;
});

/** The homes he can move into: [{ ...home, month, left, short }]. `month`: what it costs a month; `left`: what he would have over each month, living there. */
export const homesNear = (world, player = "", date = "") => {
  const { bank } = purseOf(world, player), here = livingHomeOf(world?.character);
  return HOMES.map((one) => priced(world, one)).filter((one) => !(one.rent && here && isRented(here) && here.name === one.name)).map((one) => {
    const sums = moneyAYear(moved(world, one), player, { date });
    return { ...one, month: one.rent ? one.rent / 12 : monthlyPayment(one.price - one.down, MORTGAGE.rate, MORTGAGE.years) + one.upkeep / 12, left: (sums.in - sums.out) / 12, short: Boolean(one.price) && !(Number(bank) >= one.down) };
  });
};
/** Whether his home is one of those these are steps between: past a house, only the greater ones are left. */
export const looksForHome = (world) => !HOME_KINDS[homeKindOf(world?.character)].cost;

/** The world with him living there: { world, gone } (`gone`: the rented home he gave up), or { world, problem }. */
export const withHomeTaken = (world, player, key, date) => {
  const found = HOMES.find((one) => one.key === key);
  if (!found) return { world, problem: "That home is gone." };
  const one = priced(world, found), was = livingHomeOf(world?.character);
  let paid = world;
  if (one.price) {
    const { name, bank } = purseOf(world, player);
    const out = Number(bank) >= one.down ? withMoneyOut(world, player, { amount: one.down, text: `Deposit, ${one.name.toLowerCase()}`, date, from: name }) : null;
    if (!(out?.paid > 0)) return { world, problem: "You don't have the deposit." };
    paid = out.world;
  }
  const next = moved(paid, one);
  if (livingHomeOf(next.character)?.id === was?.id) return { world, problem: "Your list of things is full." };
  return { world: next, gone: was && !next.character.possessions.some((item) => item.id === was.id) ? was.name : "" };
};
