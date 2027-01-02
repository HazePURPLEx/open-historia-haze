/*! Open Historia — tests: nobody founds a colony on the home of another people, or anywhere in their space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { withColonyOn, withRegion, worldsFor } from "../../devTools.js";
import { addGameDays } from "../../gameDates.js";
import { withRule } from "../../rules/builtIn.js";
import { placeName } from "../places.js";
import { settleSpace } from "../program.js";
import { WORK_DIALS } from "./dials.js";
import { starsIn } from "./farStars.js";
import { fleetsOf, withOrder } from "./fleets.js";
import { withDoor } from "./galaxy.js";
import { besideRegion, REGIONS } from "./galaxyShape.js";
import { nextLand } from "./governors.js";
import { CALLED, GREAT_HOMES, homeWorldOf, homeWorlds, livedOn } from "./homes.js";
import { landsOn } from "./lands.js";
import { withOrders } from "./orders.js";
import { withKnown } from "./others.js";
import { peoples, youngId } from "./peoples.js";
import { heldSeen, withPowers } from "./powers.js";
import { ageOf, withAge } from "./record.js";
import { freeBest } from "./spread.js";
import { coloniesOf } from "./standing.js";
import { regionOfStar, starOf, STARS, worldsRound } from "./stars.js";
import { closedTo, heldBy, noColony, noRegion } from "./theirSpace.js";
import { TREE } from "./tree.js";

const HIM = "Alex Carter", DAY = "2060-01-01", when = { date: DAY }, HURN = "p:r212-3:3", KESSARI = "p:r258-3:3", [FIRST] = peoples();
const colony = (place, more = {}) => ({ id: "colony-1", name: "New Dover", place, land: landsOn(place)[0]?.id || "", site: "", spot: { lng: 0, lat: 0 }, since: "2050-01-01", people: 6e4, got: 1, plots: ["homes", "farm", "power", "mine", "water", "homes"].map((what, at) => ({ at, what, since: "2050-01-01", on: "2050-06-01" })), next: [], ...more });
const world = (age = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e13 } }, character: { settings: { fortuneStat: "fortune" } }, devMode: { on: true, since: DAY },
  hisSpace: { on: DAY, bases: [], age: { credits: 1e10, on: DAY, fleets: [{ id: "fleet-1", name: "First Fleet", ships: { ark: 2, cruiser: 1 }, at: "earth" }], tree: { found: ["Orbital Dock", "Warp One", "First Wormhole", "The Far Door"].map((name) => ({ name, on: "2050-01-01" })) }, ...age } },
});
const met = [...new Set(Object.values(GREAT_HOMES).flatMap(({ people }) => (people === "hurn" ? ["hurn", "hurn-3"] : [people])))].reduce((now, id) => withKnown(now, id, "met", "2055-01-01"), peoples().reduce((now, one) => withKnown(now, youngId(one), "met", "2055-01-01", "young"), world()));
const carry = (now, to, more = {}) => withOrder(now, HIM, "fleet-1", { do: "carry", from: "earth", to, ...more }, when), run = (now, days, step = 30) => { let next = now; for (let at = ageOf(now).on, done = 0; done < days; done += step) { const to = addGameDays(at, step); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
// (A world beside the Kessari's own.)
const BESIDE = "p:r258-3:1";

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

// How the map colours the regions of the galaxy (Game/Space/SpaceMap.jsx), and one free world in each region: the first it has that is nobody's home.
const coloured = (now, date) => Object.fromEntries(heldSeen(now, date).flatMap(({ id, regions }) => regions.map((n) => [n, id]))), worldIn = (n) => starsIn(n).flatMap(({ key }) => worldsRound(key)).find(({ key }) => !homeWorlds().includes(key)).key;

test("every region the map colours as another people's is closed in every way of founding, and every other region is open", () => {
  const colours = coloured(met, DAY); assert.ok(Object.keys(colours).length > 50); let shut = 0;
  for (const { n } of REGIONS) {
    const place = worldIn(n), people = colours[n], says = noColony(met, place, DAY); assert.equal(Boolean(says), Boolean(people), n); assert.equal(Boolean(noRegion(met, n, DAY)), Boolean(people), n); if (!people) continue;
    shut += 1; assert.equal(says, `${placeName(place)} is in ${CALLED[people]} space: no colony can be founded there.`); assert.equal(noRegion(met, n, DAY), `This is ${CALLED[people]} space: your people can't settle it.`);
    for (const land of ["", landsOn(place)[0].id]) { const done = carry(met, place, { land }); assert.equal(done.problem, says); assert.equal(done.world, met); }
    assert.equal(withColonyOn(met, place, DAY).problem, says); assert.deepEqual(freeBest(met, place, DAY), []); assert.equal(withDoor(met, HIM, n, when).problem, noRegion(met, n, DAY)); assert.equal(withRegion(met, n, DAY).problem, noRegion(met, n, DAY));
  }
  assert.equal(shut, Object.keys(colours).length);
  const free = REGIONS.find(({ n }) => !colours[n]).n; assert.equal(carry(met, worldIn(free)).problem, undefined); assert.ok(withColonyOn(met, worldIn(free), DAY).id); assert.equal(withDoor(met, HIM, free, when).problem, undefined);
  const { answers } = withOrders(met, HIM, `[SPACE] settle | world: ${placeName(BESIDE)} | with: First Fleet`, when); assert.equal(answers[0].done, false); assert.equal(answers[0].says, noColony(met, BESIDE, DAY));
});

test("a people he hasn't met holds its space as well, and is not named", () => {
  const start = world(), theirs = closedTo(start, DAY); assert.deepEqual(coloured(start, DAY), {}); assert.ok(Object.keys(theirs).length > 50);
  for (const n of Object.keys(theirs)) { assert.equal(heldBy(start, n, DAY).name, ""); assert.equal(noRegion(start, n, DAY), "A people you haven't met holds this region: your people can't settle it."); const place = worldIn(Number(n)); assert.equal(noColony(start, place, DAY), `${placeName(place)} is in the space of a people you haven't met: no colony can be founded there.`); assert.equal(carry(start, place).problem, noColony(start, place, DAY)); }
});

test("near the Earth everything is free, at the start and for centuries", () => {
  const start = world(), home = regionOfStar("sun"), beside = besideRegion(REGIONS[home - 1]);
  for (const date of ["2020-01-01", DAY, "2150-01-01", "2300-01-01"]) {
    for (const place of ["mars", "moon", "venus", "titan"]) assert.equal(noColony(start, place, date), ""); assert.equal(noRegion(start, home, date), "");
    for (const { key } of STARS) for (const one of worldsRound(key)) assert.equal(noColony(start, one.key, date), "", one.key); assert.ok(beside.filter(({ n }) => !noRegion(start, n, date)).length >= 5, date); assert.ok(Object.keys(closedTo(start, date)).length < 100, date);
  }
});

test("what a people loses is open from that day, what it gains is closed, and what is his stays his", () => {
  const now = withPowers(met, DAY), [lost] = ageOf(now).powers.who.liss.parts.liss.regions.filter((n) => regionOfStar(starOf("p:r165-3:3")) !== n), won = REGIONS.find(({ n }) => !closedTo(now, DAY)[n]).n;
  const next = withAge(now, ({ powers }) => ({ powers: { ...powers, who: { ...powers.who, liss: { ...powers.who.liss, parts: { liss: { ...powers.who.liss.parts.liss, regions: [...powers.who.liss.parts.liss.regions.filter((n) => n !== lost), won] } } } } } }));
  assert.match(noColony(now, worldIn(lost), DAY), /Liss space/); assert.equal(noColony(next, worldIn(lost), DAY), ""); assert.equal(carry(next, worldIn(lost)).problem, undefined); assert.equal(noColony(now, worldIn(won), DAY), ""); assert.match(noColony(next, worldIn(won), DAY), /Liss space/);
  const his = withAge(now, () => ({ regions: { [lost]: { begun: "2055-01-01", at: 0 } } })); assert.equal(heldBy(his, lost, DAY), null); assert.equal(noColony(his, worldIn(lost), DAY), ""); assert.equal(carry(his, worldIn(lost)).problem, undefined);
});

test("a colony that stands in their space from before lives on and takes people, and its region begins no filling", () => {
  const five = ["proxima-centauri:2", "vega:1", "sirius:1", "wolf-359:1"].map((key, n) => colony(`p:${key}`, { id: `colony-${n + 2}`, name: `Near ${n + 1}`, since: "2059-01-01" })), old = withAge(met, () => ({ colonies: [colony(BESIDE), ...five] })), later = run(old, 360), one = ageOf(later).colonies.find(({ id }) => id === "colony-1");
  assert.equal(carry(old, "colony-1").problem, undefined); assert.equal(one.place, BESIDE); assert.equal(one.plots.length, 6); assert.ok(one.people >= 5e4, one.people); const regions = Object.keys(ageOf(later).regions).map(Number); assert.ok(regions.includes(regionOfStar("sun"))); assert.ok(!regions.includes(regionOfStar(starOf(BESIDE)))); assert.match(withDoor(old, HIM, regionOfStar(starOf(BESIDE)), when).problem, /Kessari space/);
  const only = withAge(met, () => ({ colonies: Array.from({ length: 5 }, (_, n) => colony(worldsRound(starsIn(regionOfStar(starOf(BESIDE)))[n].key).find(({ key }) => key !== KESSARI).key, { id: `colony-${n + 1}`, name: `Old ${n + 1}` })) })); assert.deepEqual(ageOf(run(only, 120)).regions, {});
});

test("his people spread round the space of others, and a region of theirs is never among those that begin", () => {
  const near = Object.fromEntries([...REGIONS].sort((a, b) => a.fromSun - b.fromSun).filter(({ n }) => !closedTo(met, DAY)[n]).slice(0, 60).map(({ n }) => [n, { begun: "2050-01-01", at: 0 }])), found = TREE.map(({ name }) => ({ name, on: "2050-01-01" })), start = withAge(met, (age) => ({ regions: near, tree: { ...age.tree, found }, galaxy: { grown: 6.8e6, pace: 1, wait: 0, to: 0, brings: 0 } })), later = run(start, 360), day = ageOf(later).on;
  assert.ok(Object.keys(ageOf(later).regions).length > 110); assert.deepEqual(Object.keys(coloured(later, day)).filter((n) => ageOf(later).regions[n]), []);
});

test("a home that nobody of theirs lives on any more is a world like the others of its region", () => {
  const empty = withAge(met, () => ({ swept: { [HURN]: { all: "2059-01-01" } } })); assert.match(noColony(empty, HURN, "2058-01-01"), /is the home of the Hurn/); assert.match(noColony(empty, HURN, DAY), /is in Hurn space/); const his = withAge(empty, () => ({ regions: { [regionOfStar(starOf(HURN))]: { begun: "2055-01-01", at: 0 } } })); assert.equal(noColony(his, HURN, DAY), ""); assert.equal(carry(his, HURN).problem, undefined);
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
