/*! Open Historia — his money as the one line on top says it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he has in the bank and in his pocket together, what a month leaves him by the sums of Business, Money (phoneLife.js moneyAYear), and how long it lasts where it runs short. Pure.
import { fortuneOf } from "../../../runtime/character.js";
import { personStatRow, personStatValue } from "../../../runtime/person.js";
import { moneyAYear } from "../../../runtime/phoneLife.js";
import { lastsFor } from "../moneyLasts.jsx";

/** { bank, cash, all, monthly, months, prefix, suffix }, or null where the game keeps no money of his, and until it is said how much he begins with (the start form). */
export const moneyOf = (world, { player = "", date = "" } = {}) => {
  const cash = Number(world?.character?.cash) || 0, key = world?.character?.settings?.fortuneStat || "fortune"; if (!world || (personStatRow(world.person, key) && personStatValue(world, key) === null && !cash)) return null;
  const bank = fortuneOf(world, player); if (bank === null) return null;
  const year = moneyAYear(world, player, { date }), row = personStatRow(world.person, key);
  return { bank, cash, all: bank + cash, monthly: (year.in - year.out) / 12, months: lastsFor(bank, cash, year).months, prefix: row?.prefix ?? "£", suffix: row?.suffix ?? "" };
};
