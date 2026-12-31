/*! Open Historia — the trial of a colony one walks in: its numbers, by the game's own rules © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. A town of five thousand on TRAPPIST-1 b, as the game would keep it; what a glasshouse costs, how long it takes and what it brings are worked out by the very functions the game uses today. Only where it stands is new.
import { addGameDays } from "../../../../../src/runtime/gameDates.js";
import { colonyBy, colonyOn, freePlots, gainOf, plotFor, priceOfDistrict, readyOn, roomOf, withColony, withDistrict } from "../../../../../src/runtime/space/age/colony.js";
import { spaceHolds } from "../../../../../src/runtime/space/age/credits.js";
import { withAge } from "../../../../../src/runtime/space/age/record.js";
import { settleSpace } from "../../../../../src/runtime/space/program.js";

const HIM = "The founder", FIRST = "2094-03-01", BUILT = ["homes", "water", "power", "works", "park"], TECHS = ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine", "Domes"];
export const begin = () => {
  const world = { person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 0 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: TECHS.map((name) => ({ name, date: "2090-01-01" })) }, hisSpace: { on: FIRST, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: 400_000 } } };
  const { world: now, id } = withColony(world, { name: "First Light", place: "p:trappist-1:1", site: "" }, "2092-01-01"); return { id, world: withAge(now, (age) => ({ colonies: age.colonies.map((one) => ({ ...one, people: 5000, plots: BUILT.map((what, at) => ({ at, what, since: "2093-01-01", on: "2093-06-01" })) })) })) };
};
/** The colony's book: what the card and the line at the top say, building, and the days going by. */
export const createBook = () => {
  let { world, id } = begin(), day = FIRST, before = null; const own = () => colonyBy(world, id), spot = () => plotFor(world, own(), "farm", day)?.at ?? freePlots(world, own(), day)[0];
  return {
    get day() { return day; }, get credits() { return spaceHolds(world); }, get people() { return own().people; }, get room() { return roomOf(world, own(), day); }, get state() { return colonyOn(world, own(), day); }, get farms() { return own().plots.filter((one) => one.what === "farm"); },
    offer() { const at = spot(); if (at === undefined) return null; const on = readyOn(world, own(), day); let days = 0; while (addGameDays(day, days) < on) days += 1; return { at, price: priceOfDistrict(world, own(), "farm", day), days, gain: gainOf(world, own(), at, "farm", day) }; },
    build() { const at = spot(), got = withDistrict(world, HIM, { colony: id, at, what: "farm" }, { date: day }); if (got.problem) return { problem: got.problem }; before = { world, day }; world = got.world; return { on: got.on, cost: got.cost, at }; },
    /** So many days go by, as in a skip. */
    pass(days) { const to = addGameDays(day, days), done = settleSpace(world, HIM, day, to); world = done.world; day = to; return done; },
    back() { if (!before) return false; ({ world, day } = before); before = null; return true; },
  };
};
