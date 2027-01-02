/*! Open Historia — the ships he flies himself: buying, going and coming home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { withDevMode } from "../../devMode.js";
import { FIRST_DESIGN, withDesign } from "./design.js";
import { daysByHand, straightDays } from "../orbits.js";
import { himOn, himPart, wayFor } from "./him.js";
import { fliesRound, flownShip, OWN_SHIPS, ownShipNeeds, ownShipPrice, ownShips, pilotPart, shipNamed, boundFor, wayToFly, shipAt, withShipAt, withLanding, withOwnArrival, withOwnCourse, withOwnTrip, withShipBought, withShipFlown } from "./pilot.js";
import { ageOf, normalizeAge } from "./record.js";
import { goingHome, settleSpaceOnly, stoppedOf } from "./stopped.js";

const ME = "Zed Smith", DAY = "2030-03-01", when = { date: DAY, round: 3, player: ME };
const world = ({ found = ["Life Support"], site = { name: "Sutherland", lng: -4.5, lat: 58.5, own: true }, money = 2e8, ...more } = {}) => ({
  person: { name: ME, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" }, builds: [], identities: [], businesses: [], movements: [] }, ventures: { ventures: [] }, schedule: { entries: [], plans: [] },
  hisSpace: { on: DAY, ...(site ? { site } : {}), age: { credits: money / 1000, on: DAY, tree: { found: found.map((name) => ({ name, on: "2029-01-01" })) } } }, ...more,
});
const owned = (more) => withShipBought(world(more), ME, "kestrel", when).world, NEAR = ["Life Support", "Living off the Land", "Orbital Dock", "Lift Engine", "Fusion Engine"];

test("he buys each of them once, for what the Rules & AI page says, and flies the last he bought", () => {
  assert.equal(ownShipPrice(world()), 5e7); let now = world({ money: 5e8 }); const had = spaceHolds(now, ME);
  for (const kind of Object.keys(OWN_SHIPS)) { const next = withShipBought(now, ME, kind, when); assert.equal(next.problem, undefined, kind); now = next.world; assert.equal(flownShip(now).kind, kind); }
  assert.equal(spaceHolds(now, ME), had - 5e7 * ownShips(now).length); assert.match(withShipBought(world({ money: 1e6 }), ME, "kestrel", when).problem, /It costs 50,000 cr, and you have 1,000 cr/); assert.match(withShipBought(now, ME, "kestrel", when).problem, /already/); assert.match(withShipBought(now, ME, "teapot", when).problem, /no such/);
  const back = withShipFlown(now, "own-1", when).world; assert.equal(flownShip(back).kind, "orionis"); assert.deepEqual(pilotPart.moved(ageOf(now), ageOf(back)), ["You fly the Orionis"]); assert.ok(withShipFlown(now, "own-9", when).problem);
  const cheap = { ...world({ money: 1e6 }), builtInRules: { "n-own-ship-price": "1" } }; assert.equal(ownShipPrice(cheap), 1e6); assert.equal(withShipBought(cheap, ME, "anvil", when).problem, undefined);
});
test("he needs Life Support and a launch site of his own, unless he takes that rule away", () => {
  assert.deepEqual(ownShipNeeds(world({ found: ["Rocketry"], site: null }), DAY), { tech: true, site: true }); assert.match(withShipBought(world({ found: ["Rocketry"] }), ME, "anvil", when).problem, /Life Support/); assert.match(withShipBought(world({ site: null }), ME, "anvil", when).problem, /launch site/);
  const free = world({ found: ["Rocketry"], site: null, builtInRules: { "n-own-ship-needs": "" } }); assert.equal(ownShipNeeds(free, DAY), null); assert.equal(withShipBought(free, ME, "anvil", when).problem, undefined);
});
test("what the history and \"Your last order\" say of a flight is where to", () => {
  const his = owned({ found: NEAR }), dev = withDevMode(his, true, DAY), said = (had, place) => himPart.moved(ageOf(had), ageOf(withOwnTrip(had, place, when).world), had);
  assert.deepEqual([said(his, "moon"), said(dev, "moon"), said(dev, "mars")], [["You are going to the Moon"], ["You went to the Moon"], ["You went to Mars"]]);
});
test("the record is as small as it can be, and nothing in it is lost", () => {
  const { pilot } = ageOf(owned()); assert.deepEqual(pilot, { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" });
  assert.equal(normalizeAge({ pilot: { ships: [] } }), null); assert.equal(ageOf(world()).pilot, null); assert.equal(normalizeAge({ pilot: { ships: [{ id: "own-1", kind: "later", on: DAY, gun: "x" }], flies: "own-1" } }).pilot.ships[0].gun, "x");
});
test("a ship of his own takes him where one of his fleets would, and the Earth goes on meanwhile", () => {
  assert.ok(wayFor(world({ found: NEAR }), "moon", DAY).ship); const his = owned({ found: NEAR }); assert.equal(fliesRound(his, DAY), "earth");
  const moon = wayToFly(his, "moon", DAY); assert.ok(wayToFly(his, "earth", DAY).here); assert.ok(!moon.here && moon.arrives > DAY); assert.equal(wayToFly(his, "mars", DAY).problem, undefined); assert.equal(wayToFly(his, "orbit", DAY), null);
  const gone = withOwnTrip(his, "moon", when); assert.equal(gone.problem, undefined); assert.equal(gone.due, moon.arrives); assert.equal(stoppedOf(gone.world), null); assert.equal(fliesRound(gone.world, DAY), "");
  const { world: there, to } = settleSpaceOnly(gone.world, ME, DAY, gone.due); assert.equal(to, gone.due); assert.equal(fliesRound(there, to), "moon"); assert.equal(himOn(there, to).state, "there"); assert.equal(ageOf(there).been.moon, to);
  // On to Mars from there, or home.
  const on = withOwnTrip(there, "mars", { ...when, date: to }); assert.equal(on.problem, undefined); assert.ok(on.due > to);
  assert.ok(goingHome(there, to).due > to); assert.equal(wayToFly(there, "earth", to).arrives, goingHome(there, to).due); assert.deepEqual(withOwnTrip(there, "earth", { ...when, date: to }), goingHome(there, to)); assert.ok(withOwnTrip(world({ found: NEAR }), "moon", when).problem);
});
test("where his ship is stays in the save, for the world he is at himself", () => {
  const his = owned({ found: NEAR }); assert.equal(shipAt(his, DAY), null); const none = world(); assert.equal(withShipAt(none, { place: "earth", lng: 1, lat: 2 }, when), none); assert.equal(withShipAt(his, { place: "earth" }, when), his);
  const over = withShipAt(his, { place: "earth", lng: 12.3456, lat: -7 }, when); assert.deepEqual(shipAt(over, DAY), { place: "earth", lng: 12.35, lat: -7, landed: false }); assert.deepEqual(shipAt(withShipAt(his, { place: "earth", lng: 12.3456789, lat: -7, landed: true, turn: 91.4 }, when), DAY), { place: "earth", lng: 12.34568, lat: -7, landed: true, turn: 91 }); assert.deepEqual(pilotPart.moved(ageOf(his), ageOf(over)), ["Your ship is over the Earth"]); assert.deepEqual(pilotPart.moved(ageOf(over), ageOf(withShipAt(over, { place: "earth", lng: 12, lat: -7, landed: true }, when))), ["Your ship stands on the Earth"]); assert.deepEqual(pilotPart.moved(ageOf(over), ageOf(over)), []);
  assert.deepEqual(normalizeAge(over.hisSpace.age).pilot.at, ageOf(over).pilot.at); assert.equal(normalizeAge({ pilot: { ...ageOf(over).pilot, at: { place: "earth" } } }).pilot.at, undefined);
  const gone = withOwnTrip(over, "moon", when), { world: there, to } = settleSpaceOnly(gone.world, ME, DAY, gone.due); assert.equal(shipAt(there, to), null);
});
test("he comes down at any place of his on the world he flies round, the same day", () => {
  const his = owned({ found: NEAR }), space = { ...his, hisSpace: { ...his.hisSpace, age: { ...his.hisSpace.age, colonies: [{ id: "col-1", name: "Ares", place: "mars", spot: 0, since: "2029-01-01", people: 400 }, { id: "col-2", name: "Vesta", place: "mars", spot: 1, since: "2029-02-01", people: 40 }] } } };
  const gone = withOwnTrip(space, "mars", when), { world: there, to } = settleSpaceOnly(gone.world, ME, DAY, gone.due); assert.equal(himOn(there, to).at, "col-1"); assert.equal(ageOf(withOwnTrip(space, "mars", when, "col-2").world).him.at, "col-2");
  const down = withLanding(there, "col-2", { ...when, date: to }); assert.equal(himOn(down.world, to).at, "col-2"); assert.equal(himOn(down.world, to).state, "there"); assert.equal(withLanding(down.world, "col-2", { ...when, date: to }).world, down.world); assert.equal(withLanding(his, "", when).world, his);
});
test("his own design is one more ship to fly, for nothing, once he has bought any", () => {
  const drawn = withDesign(world(), FIRST_DESIGN, when).world; assert.deepEqual(ownShips(drawn), []); assert.equal(flownShip(drawn), null); assert.equal(shipNamed(world(), "design"), null);
  const bought = withShipBought(drawn, ME, "anvil", when).world; assert.equal(flownShip(bought).kind, "anvil"); assert.deepEqual(ownShips(bought).map(({ kind }) => kind), ["anvil", "design"]);
  const flown = withShipFlown(bought, "design", when).world; assert.equal(flownShip(flown).kind, "design"); assert.equal(spaceHolds(flown, ME), spaceHolds(bought, ME)); assert.deepEqual(pilotPart.moved(ageOf(bought), ageOf(flown)), ["You fly your own design"]);
  assert.deepEqual(ageOf(flown).pilot.ships, ageOf(bought).pilot.ships); assert.equal(flownShip(withShipFlown(flown, "own-1", when).world).kind, "anvil");
});
test("a design he uses is the ship he flies from then on, and without one he flies what he bought", () => {
  const had = owned(), now = withDesign(had, FIRST_DESIGN, when).world; assert.equal(flownShip(now).kind, "design"); assert.equal(shipNamed(now, "design").name, "Your design");
  assert.equal(flownShip({ ...now, hisSpace: { ...now.hisSpace, age: { ...now.hisSpace.age, design: null } } }).kind, "kestrel");
});

test("a way he steers himself: he is bound for whichever world he points at, and is there when he has flown there", () => {
  const his = owned({ found: NEAR }), on = (date) => ({ ...when, date }); assert.equal(withOwnCourse(his, "earth", 3, when).world, his); assert.ok(withOwnCourse(world({ found: NEAR }), "mars", 3, when).problem);
  const mars = withOwnCourse(his, "mars", 5, when); assert.equal(mars.due, "2030-03-06"); assert.equal(boundFor(mars.world, DAY), "mars"); assert.equal(fliesRound(mars.world, DAY), ""); assert.equal(boundFor(his, DAY), "");
  // He turns to Jupiter on the way, then flies to Mars after all, sooner than was said.
  const jupiter = withOwnCourse(mars.world, "jupiter", 9.6, on("2030-03-03")); assert.equal(boundFor(jupiter.world, "2030-03-03"), "jupiter"); assert.equal(jupiter.due, "2030-03-13"); assert.equal(himOn(jupiter.world, "2030-03-03").left, DAY);
  const again = withOwnCourse(jupiter.world, "mars", 2, on("2030-03-04")), there = withOwnArrival(again.world, on("2030-03-05")).world; assert.equal(fliesRound(there, "2030-03-05"), "mars"); assert.equal(ageOf(there).been.mars, "2030-03-05"); assert.equal(ageOf(there).been.jupiter, undefined);
  // Home from there; and turned round on the way out he is home as well, and was never on Mars.
  const home = withOwnCourse(there, "earth", 4, on("2030-03-08")); assert.equal(himOn(home.world, "2030-03-09").state, "coming"); assert.equal(boundFor(home.world, "2030-03-09"), "earth"); assert.equal(fliesRound(withOwnArrival(home.world, on("2030-03-10")).world, "2030-03-10"), "earth");
  const back = withOwnCourse(mars.world, "earth", 2, on("2030-03-03")); assert.equal(himOn(back.world, "2030-03-03").state, "coming"); const { world: safe } = settleSpaceOnly(back.world, ME, "2030-03-03", "2030-03-08"); assert.equal(fliesRound(safe, "2030-03-08"), "earth"); assert.equal(ageOf(safe).been?.mars, undefined);
  assert.equal(boundFor(withOwnCourse(back.world, "mars", 2, on("2030-03-04")).world, "2030-03-04"), "mars"); assert.equal(fliesRound(withOwnArrival(his, when).world, DAY), "earth");
});
test("a way he steers takes every engine about as many days as a trip does", () => {
  for (const engine of ["torch", "antimatter", "warp1"]) assert.ok(Math.abs(daysByHand(engine, 2.25e8) - straightDays("earth", "mars", engine, "2030-01-01")) < 2.5, engine);
  assert.equal(Math.round(daysByHand("rocket", 384400)), 3); assert.equal(Math.round(daysByHand("rocket", 2.25e8)), 259); assert.equal(Math.round(daysByHand("nuclear", 2.25e8)), 166); assert.equal(Math.round(daysByHand("rocket", 2.25e8, { rocket: 30, nuclear: 0 })), 30); assert.equal(daysByHand("nuclear", 2.25e8, { rocket: 30, nuclear: 0 }), 0); assert.ok(daysByHand("rocket", 2.25e8, { rocket: 1, nuclear: 0 }) <= 1); const fusion = daysByHand("fusion", 2.25e8); assert.ok(fusion > 3 && fusion < 60, String(fusion)); assert.equal(daysByHand("rocket", 0), 0);
});

test("in Dev mode a ship of his own costs nothing and needs nothing first, as every other ship", () => {
  const bare = withDevMode({ character: { owner: "Kim Reed", stats: [] }, hisSpace: {} }, true, "2016-01-01"), when = { date: "2016-01-01", round: 1 };
  assert.ok(ownShipNeeds({ character: { owner: "Kim Reed", stats: [] }, hisSpace: {} }, when.date)); assert.equal(ownShipNeeds(bare, when.date), null);
  const { world, problem } = withShipBought(bare, "Kim Reed", "orionis", when); assert.equal(problem, undefined); assert.equal(flownShip(world).kind, "orionis"); assert.equal(fliesRound(world, when.date), "earth");
});
