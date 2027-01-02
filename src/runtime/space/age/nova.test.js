/*! Open Historia — Nova Prime © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { roomOf } from "./colony.js";
import { fleetAt, withOrder, yardsOf } from "./fleets.js";
import { greenOn } from "./green.js";
import { himOn, spotSaid, spotsOn, withHim } from "./him.js";
import { knowsNova, NOVA, novaOn, withNovaCapital } from "./nova.js";
import { NOVA_WORLD } from "./novaWorld.js";
import { ageOf } from "./record.js";
import { hisStars, withGate } from "./starMap.js";
import { lightYears, STARS, worldsRound } from "./stars.js";
import { routeOf } from "../map/lanes.js";
import { withRule } from "../../rules/builtIn.js";
import { settleSpace } from "../program.js";

const DAY = "2020-01-01", HIM = "Alex Reed", when = { date: DAY, round: 3 };
const world = ({ opened = "2019-06-01", found = ["Warp Three", "Star Gates", "Arks"], ...age } = {}) => ({
  groups: { [HIM]: { kind: "person" } }, person: { values: { fortune: 9e12 } },
  household: { mirrors: [{ name: "First Woman", form: "warlord", knows: "yes", back: true }, { name: "Second Woman", form: "architect", knows: "suspects" }, { name: "Third Woman", form: "paragon", knows: "no" }] },
  hisSpace: { on: DAY, age: { credits: 9e12 / 1000, ...(opened === null ? {} : { vault: { place: "moon", lng: 1, lat: 2, ...(opened ? { opened } : {}) } }), tree: { found: found.map((name) => ({ name, on: "2019-01-01" })) }, fleets: [{ id: "fleet-1", name: "Red Sails", colour: "red", ships: { ark: 1, scout: 1 }, at: "earth" }], ...age } },
});
const home = { id: "colony-1", name: "Landfall", place: NOVA, since: "2019-07-01", people: 5000, plots: [] };

test("before the Vault, and in a game without one, nothing gives it away", () => {
  for (const opened of [null, "", "2020-01-02"]) {
    const now = world({ opened }); assert.equal(knowsNova(now, DAY), false); assert.equal(novaOn(now, DAY), null); assert.equal(hisStars(now, DAY).nova, undefined);
    for (const what of ["go", "carry"]) assert.equal(withOrder(now, HIM, "fleet-1", { do: what, to: NOVA }, when).problem, "Choose where.");
    assert.equal(withGate(now, HIM, "nova", when).problem, "Choose a star."); assert.ok(withNovaCapital(now, true, when).problem);
  }
  assert.ok(!STARS.some((one) => one.hidden || one.key === "nova")); assert.equal(STARS.length, 40);
});
test("from that day it is his to go to, as far as a hundred light years are, and as the lanes lead there where he goes by them", () => {
  const now = world(), seen = novaOn(now, DAY); assert.equal(seen.since, "2019-06-01"); assert.equal(seen.reached, ""); assert.equal(seen.here, false);
  const straight = withRule({}, "n-lanes", ""), days = (tech) => novaOn({ ...world({ found: [tech] }), builtInRules: straight }, DAY).road?.days, more = routeOf("sun", "nova").ly / lightYears("sun", "nova"); assert.ok(more > 1.2 && more < 1.35, String(more)); assert.ok(Math.abs(novaOn(world({ found: ["Warp One"] }), DAY).road.days / days("Warp One") - more) < 0.01); assert.ok(Math.abs(days("Warp One") / 365.25 - 10) < 0.6, String(days("Warp One"))); assert.ok(Math.abs(days("Warp Two") - 365) < 25); assert.ok(Math.abs(days("Warp Three") - 36) < 5); assert.equal(novaOn(world({ found: [] }), DAY).road, null);
  const sent = withOrder(now, HIM, "fleet-1", { do: "go", to: NOVA }, when); assert.ok(!sent.problem, sent.problem); const on = fleetAt(sent.world, "fleet-1", DAY).due; assert.equal(novaOn(sent.world, DAY).fleets[0].on, on);
  const there = settleSpace(sent.world, HIM, DAY, "2020-04-01"), then = novaOn(there.world || there, "2020-04-01"); assert.equal(then.reached, on); assert.ok(then.here && then.fleets[0].there);
});
test("it is a second Earth from the first, with nobody on it, and three places of his", () => {
  const now = world(), it = greenOn(now, NOVA, DAY); assert.equal(it.stage.key, "earth"); assert.equal(it.next, null); assert.equal(worldsRound("nova").length, 1);
  assert.equal(roomOf(world({ colonies: [home] }), home, DAY) > 0, true);
  assert.deepEqual(novaOn(now, DAY).places.map(({ key, her }) => [key, her?.name || ""]), [["headland", "First Woman"], ["river", ""], ["bay", ""]]);
});
test("he goes there himself, with whoever he likes, from the day he knows the way", () => {
  const card = { id: "mia", name: "Mia Reed", group: "people", stage: "dating", born: "1995-04-05" }, with_her = (more) => ({ ...world(more), circle: { people: [card] } });
  assert.equal(withHim(with_her({ opened: "" }), { to: NOVA, along: ["mia"], stay: "30" }, when).problem, "Choose where.");
  const gone = withHim(with_her(), { to: NOVA, along: ["mia"], stay: "30" }, when), on = ageOf(gone.world).him.due; assert.equal(gone.problem, undefined);
  assert.equal(himOn(gone.world, DAY).state, "going"); assert.deepEqual([himOn(gone.world, on).state, himOn(gone.world, on).where], ["there", "Nova Prime"]);
  // A city there that he hasn't named has the world's name: that is one place to go to, said once.
  const city = with_her({ colonies: [{ ...home, name: "Nova Prime" }] }); assert.deepEqual(spotsOn(city, NOVA, DAY), [{ key: "colony-1", name: "Nova Prime" }]); assert.equal(spotSaid(city, "colony-1", DAY), "Nova Prime"); assert.equal(spotSaid(with_her({ colonies: [home] }), "colony-1", DAY), "Landfall, on Nova Prime");
});
test("the first people build on the land behind the bay, not in the sea", () => {
  const sent = withOrder(world(), HIM, "fleet-1", { do: "carry", to: NOVA }, when), there = settleSpace(sent.world, HIM, DAY, "2020-06-01"); assert.deepEqual(ageOf(there.world || there).colonies[0].spot, NOVA_WORLD.town);
});
test("the capital: once somebody lives there, ships are built there with no Shipyard, and it can be taken back", () => {
  assert.equal(withNovaCapital(world(), true, when).problem, "Somebody has to live there first.");
  const lived = world({ colonies: [home] }), made = withNovaCapital(lived, true, when); assert.ok(!made.problem); assert.equal(novaOn(made.world, DAY).capital, DAY);
  assert.ok(!yardsOf(lived, DAY).some((one) => one.at === "colony-1")); assert.ok(yardsOf(made.world, DAY).some((one) => one.at === "colony-1"));
  const back = withNovaCapital(made.world, false, when); assert.equal(novaOn(back.world, DAY).capital, ""); assert.equal(ageOf(back.world).colonies.length, 1);
});
