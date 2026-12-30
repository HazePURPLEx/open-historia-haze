/*! Open Historia — how long a colony waits for the next ship: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { priceOf, waysTo, withAdded, withBase } from "../program.js";
import { colonyBy, readyOn } from "./colony.js";
import { nextUp } from "./nextUp.js";
import { LONG, shipWait, soonerAt } from "./shipWait.js";
import { coloniesOf } from "./standing.js";

const DAY = "2021-06-01", HIM = "Zed Smith", when = { date: DAY, round: 3 }, site = { name: "Unst", lng: 0, lat: 60, own: true };
const colony = (n, place, people, ...what) => ({ id: `colony-${n}`, name: `Home ${n}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2020-01-01", base: "", calling: "", people, got: 1, plots: what.map((one, at) => ({ at, what: one, since: "2019-01-01", on: "2019-06-01" })), next: [] });
const world = (colonies, engines = []) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e10 } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", ...engines].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site, bases: [], age: { credits: 1e10 / 1000, on: DAY, colonies, goods: { sun: { people: 1 } } } },
});
const moon = colony(1, "moon", 40, "homes", "homes", "homes", "homes"), mars = colony(2, "mars", 40, "homes", "homes", "homes", "homes");

test("a small colony on Mars waits for the next ship, and says when it leaves; one on the Moon doesn't, nor one that builds for itself", () => {
  const now = world([moon, mars]), wait = shipWait(now, colonyBy(now, "colony-2"), DAY);
  assert.ok(wait.days > 365 && !wait.now, JSON.stringify(wait)); assert.equal(wait.leaves, waysTo(now, "mars", DAY, { people: true })[0].leaves); assert.equal(wait.own, 100);
  assert.equal(shipWait(now, colonyBy(now, "colony-1"), DAY), null);
  const large = world([{ ...mars, people: 400 }]); assert.equal(shipWait(large, colonyBy(large, "colony-2"), DAY), null);
});

test("what goes to all his colonies alike is offered where it stands sooner, and homes are not", () => {
  const now = world([moon, mars]), at = (what) => soonerAt(now, colonyBy(now, "colony-2"), what, coloniesOf(now, DAY), DAY);
  assert.equal(at("farm").id, "colony-1"); assert.ok(at("farm").days <= LONG); assert.equal(at("homes"), null);
  const alone = world([mars]); assert.equal(soonerAt(alone, colonyBy(alone, "colony-2"), "farm", coloniesOf(alone, DAY), DAY), null);
});

test("what he needs next leads to the Moon for food while Mars waits for its ship, and to Mars's better soil once nothing waits", () => {
  const food = (now) => nextUp(now, HIM, DAY, 40).find(({ key }) => key === "short:sun:people");
  assert.equal(food(world([moon, mars])).go.colony, "colony-1"); assert.doesNotMatch(food(world([moon, mars])).words, /next ship/);
  assert.match(food(world([mars])).words, /Build a farm in Home 2\. It takes .+: the next ship leaves on .+ 20\d\d\.$/);
  assert.equal(food(world([moon, mars], ["Nuclear Engine", "Fusion Engine"])).go.colony, "colony-2");
});

test("what is sent before a base has left goes on its own ship, and is there with its people", () => {
  const made = withBase(world([]), HIM, { place: "mars" }, when), sent = withAdded(made.world, HIM, { base: made.base.id, what: "farm" }, when), later = withAdded(made.world, HIM, { base: made.base.id, what: "farm" }, { date: made.base.since, round: 9 });
  assert.ok(made.base.left > DAY); assert.equal(sent.add.on, made.base.since); assert.equal(sent.cost, priceOf.part(made.world, "mars", "farm", DAY)); assert.ok(later.add.on > readyOn(world([moon]), moon, made.base.since) && later.add.on > sent.add.on);
});
