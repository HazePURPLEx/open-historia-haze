/*! Open Historia — what a seat of his in a parliament pays © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A seat paid nothing (BUGS.md B-419). It pays what it truly paid there that year, for the days he holds it, where the table below has it and his money
// is kept in that country's own. Anywhere else no figure is made up. (What he is shown as holding: posts.js.) Read by character.js, which the races need
// themselves, so his seats are read off the votes here, as races.js seatsOf reads them. Pure.
//
// The figures are public: IPSA's for the House of Commons (theipsa.org.uk/mps-pay-and-pensions), and the Congressional Research Service's for the
// House and the Senate (RL30064), which have paid the same since 2009. The last stands for the years after it.
import { compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { personStatRow } from "./person.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const cents = (value) => Math.round(value * 100) / 100;
const PAID = Object.freeze({
  "United Kingdom": { word: "MP", money: "£", years: [["2010-04-01", 65738], ["2013-04-01", 66396], ["2014-04-01", 67060], ["2015-05-08", 74000], ["2016-04-01", 74962], ["2017-04-01", 76011], ["2018-04-01", 77379], ["2019-04-01", 79468], ["2020-04-01", 81932], ["2022-04-01", 84144], ["2023-04-01", 86584], ["2024-04-01", 91346], ["2025-04-01", 93904], ["2026-04-01", 98599]] },
  "United States": { word: "Member of Congress", money: "$", years: [["2009-01-01", 174000]] },
});
const moneyOf = (world) => String(personStatRow(world?.person, world?.character?.settings?.fortuneStat || "Fortune")?.prefix || "").trim();
// What a seat in a country's parliament pays a year on a day, or 0 where that isn't known here.
export const seatPayOn = (country, date, money) => { const row = PAID[country]; return row && row.money === money && isGameDate(date) ? row.years.filter(([from]) => compareGameDates(from, date) <= 0).at(-1)?.[1] || 0 : 0; };
const parliaments = (world) => [
  ...list(world?.votes).flatMap(({ id, race, result } = {}) => (race?.kind === "parliament" && race.him === true && race.who && result?.side === race.who ? [{ id, country: race.country, title: race.title, since: result.date, left: isGameDate(race.left) ? race.left : "" }] : [])),
  // (One won in the days of the old career pages.)
  ...list(world?.domesticPolitics?.countries).flatMap((row) => list(row?.careers).filter((career) => career?.stage === "serving" && career.officeId !== "council").map((career) => ({ id: `career:${career.id || career.personId}`, country: row.polity, title: PAID[row.polity]?.word || "", since: "", left: "" }))),
];
// Those that pay, but for one he has as a job of his already, by its very title or by its very pay.
const paid = (world, date) => {
  const money = moneyOf(world), jobs = list(world?.character?.jobs).filter((job) => job?.status === "working");
  return parliaments(world).map((seat) => ({ ...seat, money, pay: seatPayOn(seat.country, date, money) })).filter((seat) => seat.pay > 0
    && !jobs.some((job) => [job.name, job.role].some((said) => fold(said) && fold(said) === fold(seat.title)) || Number(job.pay) === seat.pay));
};
// The seats of his that pay as they stand on `date`, one in each country: [{ id, country, title, pay a year }].
export const payingSeats = (world, date) => paid(world, date).filter((seat) => !seat.left).filter((seat, at, all) => all.findIndex((one) => one.country === seat.country) === at);
export const seatsAYear = (world, date) => payingSeats(world, date).reduce((sum, seat) => sum + seat.pay, 0);
// What they pay from one date to another, for the days each was held and no day of a country's twice (won again on the way, the old seat pays up to that
// day and the new one from it): [{ title, amount, days }]. A rise on the way counts from its own day.
export const seatPayFor = (world, from, to) => {
  if (!isGameDate(from) || !isGameDate(to) || !(diffGameDays(from, to) > 0)) return [];
  const upTo = new Map(), later = (a, b) => (compareGameDates(a, b) > 0 ? a : b);
  const start = (seat) => later(isGameDate(seat.since) ? seat.since : from, from);
  return paid(world, to).sort((a, b) => compareGameDates(start(a), start(b))).flatMap((seat) => {
    const begun = later(start(seat), upTo.get(seat.country) || from), end = seat.left && compareGameDates(seat.left, to) < 0 ? seat.left : to, days = diffGameDays(begun, end);
    if (!(days > 0)) return [];
    upTo.set(seat.country, end);
    const turns = [begun, ...PAID[seat.country].years.map(([on]) => on).filter((on) => compareGameDates(on, begun) > 0 && compareGameDates(on, end) < 0), end];
    return [{ title: seat.title, amount: cents(turns.slice(1).reduce((sum, until, at) => sum + (seatPayOn(seat.country, turns[at], seat.money) * diffGameDays(turns[at], until)) / 365, 0)), days }];
  });
};
