/*! Open Historia — what countries take from him in space, and what help he carries them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Power gathered in orbit, metal from the asteroids, medicine from his colonies, and ships full of help: each makes a country the better for it while
// it lasts (countrySums.js), and all but the last make it need him (grip.js, takeover.js).
//
//   age.sells    [{ id, country, what, many, since, on }]
//     power        `many` stations over it, there from `on` on. One whose country he has stopped is still his, with no `country`, till he picks another
//     metal        as much as his Freighters bring from the asteroids and his colonies have over, shared out among all who buy it: nothing while none lands
//     medicine     what the laboratories in his colonies make, shared out the same way
//   age.helped   { <country>: { on, ships } }: who had help from his ships, from which day, and the most Freighters there were at once (fleets.js)
//
// Its money was played over twenty years: docs/integration/space-age/numbers.md. Nothing is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { withThe } from "../../withThe.js";
import { clean, fold } from "../atWork.js";
import { payBuilt } from "../program.js";
import { here, SALES } from "./aloft.js";
import { shipPart, three } from "./fleets.js";
import { moreBy } from "./gains.js";
import { knows } from "./knows.js";
import { MARKET, sold } from "./market.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "./record.js";

const STATION = Object.freeze({ price: 8e9, days: 60, month: MARKET.power });
export const priceOfStation = (world, date = "") => three(STATION.price * shipPart(world, date));
export const STATION_DAYS = STATION.days;
// What a country pays a month for so many stations of his: less for each, the more it has (market.js).
const powerMonth = (many) => sold(many * STATION.month, "power"), stationsOf = (world, country, date = "") => ageOf(world).sells.filter((row) => row.what === "power" && here(row, country) && (!date || row.on <= date)).reduce((sum, row) => sum + row.many, 0);
// The part of it that one row of his brings; and what so many more would, beside those it has or has coming.
export const saleMonth = (world, one, date, all = stationsOf(world, one.country, date)) => (all ? (powerMonth(all) * moreBy(world, "sunPower", date) * one.many) / all : 0);
export const moreMonth = (world, country, many = 1) => { const had = country ? stationsOf(world, country) : 0; return (powerMonth(had + many) - powerMonth(had)) * moreBy(world, "sunPower"); };

// --- Pressing a button -----------------------------------------------------------------------------------------------------------------------------
// A power station built for a country, or metal or medicine sold to it. { world, sale, cost } or { world, problem }.
export const withSale = (world, player, { country = "", what = "power", many = 1 } = {}, when) => {
  const kind = SALES[what], to = clean(country), { date } = when;
  if (!kind) return { world, problem: "Choose what to sell." };
  if (!knows(world, kind.tech, date)) return { world, problem: `You need ${kind.tech} first.` };
  if (!to) return { world, problem: "Choose which country." };
  const sells = ageOf(world).sells, had = sells.find((one) => one.what === what && here(one, to));
  if (what !== "power") {
    if (had) return { world, problem: `It buys your ${what} already.` };
    const sale = { id: newAgeId(world, "sale"), country: to, what, many: 1, since: date, on: date };
    return { world: withAgeOn(world, date, () => ({ sells: [...sells, sale] })), sale, cost: 0 };
  }
  const number = Math.max(1, Math.min(1000, Math.floor(Number(many)) || 1)), cost = priceOfStation(world, date) * number, done = payBuilt(world, player, cost, `Power from the Sun, for ${withThe(to)}`, date);
  if (done.problem) return { world, problem: done.problem };
  const sale = { id: newAgeId(world, "sale"), country: to, what, many: number, since: date, on: addGameDays(date, STATION.days) };
  return { world: withAgeOn(done.world, date, () => ({ sells: [...sells, sale] })), sale, cost };
};
// Sold to another country from today, or to nobody (""): a station stays his, and metal and medicine go to whoever else buys them.
export const withSaleTo = (world, id, country, when) => {
  const one = ageOf(world).sells.find((row) => row.id === id), to = clean(country);
  if (!one) return { world, problem: "That is not there any more." };
  return { world: withAgeOn(world, when.date, (age) => ({ sells: age.sells.flatMap((row) => (row !== one ? [row] : to ? [{ ...row, country: to }] : row.what === "power" ? [{ ...row, country: "" }] : [])) })) };
};
// All a country has from him up there, stopped: what he said he would do (standoff.js).
export const withSalesCut = (world, country, date) => ageOf(world).sells.filter((one) => here(one, country)).reduce((next, one) => withSaleTo(next, one.id, "", { date }).world, world);

// --- The part (parts.js) --------------------------------------------------------------------------------------------------------------------------------
const lineOf = (one) => (one.what === "power" ? `${one.many > 1 ? `${one.many} power stations` : "A power station"} for ${withThe(one.country)}` : `${one.what === "metal" ? "Metal" : "Medicine"} for ${withThe(one.country)}`);
const powered = new WeakMap();
export const salesPart = {
  key: "sales",
  nextDay: (age, from) => age.sells.map((one) => one.on).filter((on) => on > from).reduce((first, on) => (!first || on < first ? on : first), ""),
  onDay: (world, today, { from }) => {
    const rows = ageOf(world).sells.filter((one) => one.what === "power" && one.country && one.on > from && one.on <= today).map((one) => ({ on: one.on, what: "power", id: one.id, says: `Your power from the Sun reaches ${withThe(one.country)}` }));
    return rows.length ? { world: withAge(world, (age) => told(age, ...rows)), happened: rows } : { world };
  },
  month: (world, date) => {
    // (Every country's power, on every day a skip stops at: worked out once for as long as the same stations send it and nothing new is found that makes it worth more.)
    const { sells } = ageOf(world), more = moreBy(world, "sunPower", date), had = powered.get(sells); if (had && had.more === more && had.since <= date && (!had.till || date < had.till)) return had.rows;
    const on = sells.filter((one) => one.what === "power" && one.country && one.on <= date), all = new Map(); for (const one of on) all.set(fold(one.country), (all.get(fold(one.country)) || 0) + one.many);
    const rows = on.map((one) => ({ key: one.id, sale: one.id, name: `Power for ${withThe(one.country)}`, amount: saleMonth(world, one, date, all.get(fold(one.country))), home: true }));
    powered.set(sells, { more, since: date, till: sells.map((one) => one.on).filter((day) => day > date).sort()[0] || "", rows }); return rows;
  },
  moved: (was, now) => now.sells.flatMap((one) => { const old = was.sells.find((row) => row.id === one.id); return !old ? [lineOf(one)] : old.country === one.country ? [] : [one.country ? `${lineOf(one)}, instead` : `${withThe(old.country)} has no more power from you`.replace(/^./, (first) => first.toUpperCase())]; })
    .concat(was.sells.filter((one) => !now.sells.some((row) => row.id === one.id)).map((one) => `No longer: ${lineOf(one).toLowerCase().replace(fold(one.country), one.country)}`)),
};
