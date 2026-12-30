/*! Open Historia — the list of his ships and where each can go © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../../runtime/gameDates.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { OWN_SHIP } from "../../../runtime/space/age/ownWay.js";
import { withEarthStopped } from "../../../runtime/space/age/stopped.js";
import { boundFor, fliesRound, flownShip, withShipAt } from "../../../runtime/space/age/pilot.js";
import { settleSpace } from "../../../runtime/space/program.js";
import { hasShips } from "../waiting.js";
import { sentBy } from "./fleet.js";
import { ownSent } from "./ownShip.js";
import { asker, boundOn, pickOf, placesFor, placesNamed, sentTo, shipsHad } from "./whereTo.js";

const HIM = "Alex Carter", DAY = "2030-01-01", when = { date: DAY, round: 3 };
const world = (found = ["Torch Engine", "Warp One"], more = {}) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e10 } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: ["Rocketry", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, age: { tree: { found: found.map((name) => ({ name, on: "2020-01-01" })) }, colonies: [{ id: "colony-1", name: "Ares", place: "mars", people: 6, since: "2029-01-01" }], fleets: [{ id: "fleet-1", name: "First Fleet", ships: { cruiser: 2 }, at: "earth" }], pilot: { ships: [{ id: "own-1", kind: "raptor", on: DAY }, { id: "own-2", kind: "orionis", on: DAY }], flies: "own-2" }, ...more } },
});
const rowsOf = (groups, key) => groups.find((group) => group.key === key)?.rows ?? [], named = (rows, name) => rows.find((one) => one.name === name);
const sent = (from, ship, on, at = when) => { const its = sentTo(from, HIM, ship, on, at); assert.equal(its.state, "goes", its.problem); return { its, world: its.acts[0].change(from).world }; };

test("the button is there once he has a ship or a fleet, and not before", () => {
  assert.equal(hasShips(world()), true); assert.equal(hasShips(world([], { pilot: null })), true, "a fleet is enough"); assert.equal(hasShips(world([], { fleets: [] })), true, "and so is a ship of his own");
  assert.equal(hasShips(world([], { pilot: null, fleets: [] })), false); assert.equal(hasShips({}), false); assert.equal(hasShips(null), false);
});
test("the one he flies stands first, then his others, then his fleets, each with where it is", () => {
  const all = shipsHad(world(), DAY); assert.deepEqual(all.map(({ key }) => key), ["own-2", "own-1", "fleet-1"]); assert.deepEqual(all.map(({ at }) => at), ["earth", "earth", "earth"]); assert.deepEqual(all.map(pickOf), [OWN_SHIP, OWN_SHIP, "fleet-1"]);
  const off = sent(world(), all[0], { place: "mars" }), now = shipsHad(off.world, DAY); assert.deepEqual([now[0].at, now[0].to, now[0].due], ["", "mars", off.its.due]); assert.equal(shipsHad(off.world, off.its.due)[0].at, "mars");
});
test("it is on the ground only where it stands on the ground: at the end of its way it still flies round the world", () => {
  const off = sent(world(), shipsHad(world(), DAY)[0], { place: "mars" }), { due } = off.its, there = settleSpace(off.world, HIM, DAY, due).world; assert.equal(himOn(there, due).state, "there");
  assert.deepEqual([shipsHad(there, due)[0].at, shipsHad(there, due)[0].landed], ["mars", false]);
  const down = withShipAt(there, { place: "mars", lng: 10, lat: 20, landed: true }, { date: due, round: 4 }); assert.equal(shipsHad(down, due)[0].landed, true);
});
test("every place asked from the list is answered as a press on the map is", () => {
  const start = world(), [own, , fleet] = shipsHad(start, DAY), groups = placesFor(start, own, DAY), short = ({ state, due, days, problem }) => ({ state, due, days, problem });
  assert.deepEqual(groups.map(({ key }) => key), ["sun", "his", "stars"]); assert.equal(rowsOf(groups, "sun").length, 11);
  for (const { on } of [...rowsOf(groups, "sun"), ...rowsOf(groups, "stars").slice(0, 6)]) { assert.deepEqual(short(sentTo(start, HIM, own, on, when)), short(ownSent(start, on, when))); assert.deepEqual(short(sentTo(start, HIM, fleet, on, when)), short(sentBy(start, HIM, "fleet-1", on, when))); }
  assert.deepEqual(start, world(), "and asking changes nothing");
});
test("the stars that are nearest to the ship come first, and the worlds round it before all", () => {
  const start = world(), [own] = shipsHad(start, DAY), stars = rowsOf(placesFor(start, own, DAY), "stars"); assert.equal(stars[0].name, "Proxima Centauri");
  const off = sent(start, own, { star: "tau-ceti" }), there = shipsHad(off.world, off.its.due)[0], groups = placesFor(off.world, there, off.its.due); assert.equal(groups[0].key, "here"); assert.equal(groups[0].star, "Tau Ceti"); assert.ok(groups[0].rows.some(({ key }) => key === there.at)); assert.ok(!named(rowsOf(groups, "stars"), "Tau Ceti"));
});
test("to a place of his he comes to that very place", () => {
  const start = world(), [own] = shipsHad(start, DAY), ares = named(rowsOf(placesFor(start, own, DAY), "his"), "Ares"); assert.equal(ares.of, "mars"); const off = sent(start, own, ares.on);
  assert.equal(boundFor(off.world, DAY), "mars"); assert.equal(fliesRound(off.world, off.its.due), "mars"); const now = himOn(off.world, off.its.due); assert.match(now.to || now.name || "", /Ares/); assert.equal(sentTo(off.world, HIM, own, ares.on, { date: off.its.due, round: 4 }).state, "there");
});
test("another ship of his is the one he flies as soon as it sets off, and not before", () => {
  const start = world(), other = shipsHad(start, DAY)[1]; assert.equal(other.key, "own-1"); assert.equal(flownShip(start).id, "own-2"); const off = sent(start, other, { place: "mars" }); assert.equal(flownShip(start).id, "own-2"); assert.equal(flownShip(off.world).id, "own-1"); assert.equal(boundFor(off.world, DAY), "mars");
});
test("home to an Earth that is stopped is asked with its reason, and his other ship is taken first", () => {
  const off = sent(world(), shipsHad(world(), DAY)[0], { place: "mars" }), at = { date: off.its.due, round: 4 }, there = withEarthStopped(off.world, at); assert.equal(there.problem, undefined); const [own, other] = shipsHad(there.world, at.date), home = (ship) => sentTo(there.world, HIM, ship, { place: "orbit" }, at);
  assert.match(home(own).note, /catches up/); assert.equal(home(own).acts[0].home, true); assert.equal(home(own).acts[0].first, undefined); assert.equal(flownShip(home(other).acts[0].first(there.world).world).id, other.key);
});
test("out between two stars the one reason is given once, and what is left is home", () => {
  const start = world(), [own] = shipsHad(start, DAY), seen = (from, at) => { const [ship] = shipsHad(from, at.date); return boundOn(placesFor(from, ship, at.date), asker(from, HIM, ship, at)); }; assert.equal(seen(start, when), null);
  const off = sent(start, own, { star: "tau-ceti" }), mid = { date: addGameDays(DAY, 10), round: 4 }, out = seen(off.world, mid); assert.match(out.why, /on your way to Tau Ceti/); assert.ok(named(out.rows, "The Earth")); assert.ok(!named(out.rows, "Mars"));
  // Between the Sun's planets it can turn to any of them.
  const near = sent(start, own, { place: "neptune" }); assert.equal(seen(near.world, { date: addGameDays(DAY, 1), round: 4 }), null);
});
test("a name is found whatever its letters, the whole name first, and a world of a star far off too", () => {
  const start = world(), [own] = shipsHad(start, DAY), groups = placesFor(start, own, DAY), find = (words) => placesNamed(start, groups, words).map(({ name }) => name);
  assert.equal(find("mars")[0], "Mars"); assert.equal(find("  MOON ")[0], "The Moon"); assert.equal(find("the moon")[0], "The Moon"); assert.equal(find("tau ceti")[0], "Tau Ceti"); assert.ok(find("tau ceti").includes("Tau Ceti II")); assert.equal(find("ares")[0], "Ares");
  assert.deepEqual(find("no such place"), []); assert.deepEqual(find(" "), []); assert.ok(find("a").length <= 30);
});
test("a colony with the name of its world is found once", () => {
  const start = world(undefined, { colonies: [{ id: "colony-1", name: "Mars", place: "mars", people: 6, since: "2029-01-01" }] }), [own] = shipsHad(start, DAY); assert.equal(placesNamed(start, placesFor(start, own, DAY), "mars").filter(({ name }) => name === "Mars").length, 1);
});
test("docked in a station it is said to be there, and not on the ground of the world below", () => {
  const its = world(undefined, { stations: [{ id: "station-1", name: "Rust Port", size: "wheel", owner: "country:Nowhere", place: "mars", since: "2029-01-01", people: 900 }], him: { at: "station-1", since: DAY, left: DAY, due: DAY, there: true, flown: true } });
  const docked = { ...its, hisSpace: { ...its.hisSpace, age: { ...its.hisSpace.age, pilot: { ...its.hisSpace.age.pilot, at: { place: "mars", lng: 1, lat: 1, landed: true } } } } }, [first] = shipsHad(docked, DAY);
  assert.deepEqual([first.at, first.dock], ["mars", "Rust Port"]); assert.equal(shipsHad(world(), DAY)[0].dock, "");
});
