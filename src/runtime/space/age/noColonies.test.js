/*! Open Historia — tests: nobody founds a colony on the home of another people © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { withColonyOn, worldsFor } from "../../devTools.js";
import { addGameDays } from "../../gameDates.js";
import { withRule } from "../../rules/builtIn.js";
import { placeName } from "../places.js";
import { settleSpace } from "../program.js";
import { WORK_DIALS } from "./dials.js";
import { fleetsOf, withOrder } from "./fleets.js";
import { nextLand } from "./governors.js";
import { GREAT_HOMES, homeWorldOf, homeWorlds, livedOn, noColony } from "./homes.js";
import { landsOn } from "./lands.js";
import { withOrders } from "./orders.js";
import { withKnown } from "./others.js";
import { peoples, youngId } from "./peoples.js";
import { ageOf, withAge } from "./record.js";
import { freeBest } from "./spread.js";
import { coloniesOf } from "./standing.js";
import { regionOfStar, starOf, worldsRound } from "./stars.js";

const HIM = "Alex Carter", DAY = "2060-01-01", when = { date: DAY }, HURN = "p:r212-3:3", KESSARI = "p:r258-3:3", [FIRST] = peoples();
const colony = (place, more = {}) => ({ id: "colony-1", name: "New Dover", place, land: landsOn(place)[0]?.id || "", site: "", spot: { lng: 0, lat: 0 }, since: "2050-01-01", people: 6e4, got: 1, plots: ["homes", "farm", "power", "mine", "water", "homes"].map((what, at) => ({ at, what, since: "2050-01-01", on: "2050-06-01" })), next: [], ...more });
const world = (age = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e13 } }, character: { settings: { fortuneStat: "fortune" } }, devMode: { on: true, since: DAY },
  hisSpace: { on: DAY, bases: [], age: { credits: 1e10, on: DAY, fleets: [{ id: "fleet-1", name: "First Fleet", ships: { ark: 2, cruiser: 1 }, at: "earth" }], tree: { found: ["Orbital Dock", "Warp One", "First Wormhole", "The Far Door"].map((name) => ({ name, on: "2050-01-01" })) }, ...age } },
});
const met = [...new Set(Object.values(GREAT_HOMES).map(({ people }) => (people === "hurn" ? "hurn-3" : people)))].reduce((now, id) => withKnown(now, id, "met", "2055-01-01"), peoples().reduce((now, one) => withKnown(now, youngId(one), "met", "2055-01-01", "young"), world()));
const carry = (now, to, more = {}) => withOrder(now, HIM, "fleet-1", { do: "carry", from: "earth", to, ...more }, when), run = (now, days, step = 30) => { let next = now; for (let at = ageOf(now).on, done = 0; done < days; done += step) { const to = addGameDays(at, step); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
const others = homeWorlds().flatMap((place) => worldsRound(starOf(place)).map(({ key }) => key).filter((key) => !homeWorlds().includes(key)).slice(0, 1));

test("no way of founding a colony works on any people's home, met or not, and one line says why", () => {
  assert.equal(homeWorlds().length, 41);
  for (const now of [world(), met]) for (const place of homeWorlds()) {
    const name = homeWorldOf(now, place, DAY)?.name || "", says = name ? `${placeName(place)} is the home of the ${name}: no colony can be founded there.` : `Somebody lives on ${placeName(place)} already: no colony can be founded there.`; assert.equal(Boolean(name), now === met, place);
    assert.equal(noColony(now, place, DAY), says);
    for (const land of ["", landsOn(place)[0].id]) { const done = carry(now, place, { land }); assert.equal(done.problem, says); assert.equal(done.world, now); }
    const pressed = withColonyOn(now, place, DAY); assert.equal(pressed.problem, says); assert.equal(pressed.world, now); assert.deepEqual(freeBest(now, place, DAY), []);
    assert.ok(worldsFor(now, starOf(place), DAY).includes(place), "he can still go there");
  }
});

test("the Advisor's order to settle one is turned down with the same line", () => {
  const { world: after, answers } = withOrders(met, HIM, `[SPACE] settle | world: ${placeName(HURN)} | with: First Fleet`, when); assert.equal(answers.length, 1); assert.equal(answers[0].done, false); assert.equal(answers[0].says, noColony(met, HURN, DAY)); assert.equal(after, met);
});

test("another world of the same star can be settled as ever, and so can everywhere else", () => {
  assert.ok(others.length > 30); for (const place of others) { assert.equal(livedOn(met, place, DAY), null); assert.equal(carry(met, place).problem, undefined, place); assert.ok(withColonyOn(met, place, DAY).id, place); }
  for (const place of ["mars", "moon"]) assert.equal(noColony(met, place, DAY), "");
  const place = others.find((one) => starOf(one) === starOf(KESSARI)), near = withColonyOn(met, place, DAY).world; assert.equal(homeWorldOf(near, KESSARI, DAY).look, "kessari", "a colony beside it leaves it their home");
});

test("a home that nobody of theirs lives on any more can be settled", () => {
  const empty = withAge(met, () => ({ swept: { [HURN]: { all: "2059-01-01" } } })); assert.equal(noColony(empty, HURN, "2058-01-01") !== "", true); assert.equal(noColony(empty, HURN, DAY), ""); assert.equal(carry(empty, HURN).problem, undefined);
  // (And where the rules say fewer young peoples live in the galaxy, the others' worlds are nobody's.)
  const last = peoples().at(-1), few = { ...world(), builtInRules: withRule(world(), "o-young-many", "3") }; assert.equal(livedOn(few, last.world, DAY), null); assert.ok(livedOn(few, FIRST.world, DAY)); assert.equal(carry(few, last.world).problem, undefined);
});

test("a colony that stands on one from before loads as it was, lives on and takes people, and does not spread", () => {
  const old = withAge(met, () => ({ colonies: [colony(HURN)] })), before = JSON.stringify(old); assert.equal(coloniesOf(old, DAY)[0].place, HURN); assert.equal(homeWorldOf(old, HURN, DAY).name, "Hurn"); assert.equal(JSON.stringify(old), before);
  assert.equal(carry(old, "colony-1").problem, undefined); assert.equal(carry(old, HURN).problem, undefined); assert.equal(carry(old, HURN, { land: landsOn(HURN)[0].id }).problem, undefined);
  const elsewhere = landsOn(HURN)[1]; assert.equal(carry(old, HURN, { land: elsewhere.id }).problem, noColony(old, HURN, DAY)); assert.equal(nextLand(old, HURN, DAY), null);
  const later = run(old, 720), [one] = ageOf(later).colonies; assert.equal(ageOf(later).colonies.length, 1); assert.equal(one.name, "New Dover"); assert.equal(one.plots.length, 6); assert.ok(one.people >= 6e4);
});

test("an Ark already under way in an old save founds nothing there: its people stay aboard and it waits for an order", () => {
  const [fleet] = fleetsOf(met), sent = withAge(met, () => ({ fleets: [{ ...fleet, at: "earth", aboard: 2000, order: { do: "carry", from: "earth", to: HURN }, leg: { from: "earth", to: HURN, left: DAY, due: "2060-01-20", engine: "warp1+antimatter" } }] })), after = run(sent, 60), [now] = fleetsOf(after);
  assert.equal(ageOf(after).colonies.length, 0); assert.equal(now.at, HURN); assert.equal(now.aboard, 2000); assert.equal(now.order, null);
  assert.deepEqual(ageOf(after).told.filter(({ what }) => what === "reached").map(({ says }) => says), [`First Fleet reached ${placeName(HURN)}. The Hurn live there, so nobody got off`]);
});

test("the Mother Yard's Worldships leave a home alone, and take the world beside it", () => {
  const n = regionOfStar(FIRST.star), start = world({ colonies: [colony("mars")], regions: { [n]: { since: "2050-01-01", way: "door", people: 1e6 } } }), yard = withAge(start, () => ({ works: { yard: { at: FIRST.star, since: "2050-01-01", on: "2058-01-01" } } }));
  const made = ageOf(run(yard, 365 * WORK_DIALS.yard.every + 60, 73)).colonies.slice(1); for (const one of made) assert.equal(livedOn(yard, one.place, DAY), null, one.name); assert.ok(made.length, "it went somewhere");
});
