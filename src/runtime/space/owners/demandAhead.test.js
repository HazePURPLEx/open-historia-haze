// A demand made in the middle of a skip is found before the skip begins, on the very day the skip itself makes it, and nothing of looking ahead is kept.
import assert from "node:assert/strict";
import test from "node:test";
import { settleSpace } from "../program.js";
import { withRule } from "../../rules/builtIn.js";
import { closeBook, openBook, withOwners } from "./books.js";
import { demandAhead } from "./demandAhead.js";
import { quarrelOpen } from "./quarrels.js";

const HIM = "Rowan Vale", DAY = "2040-01-10", found = ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Domes", "Orbital Dock"].map((name) => ({ name, on: "2030-01-02" })), site = { name: "Kourou", lng: -52.77, lat: 5.24, own: true };
const colony = (id, name, land, people, spot) => ({ id, name, place: "moon", land, good: "ice", site: name, spot, since: "2032-01-01", people, plots: [], next: [], calling: "" });
const game = (score = -40) => {
  const him = { person: { home: "United Kingdom", name: HIM, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5e9 } }, character: { settings: { fortuneStat: "fortune" } }, relations: [{ a: HIM, b: "China", score }], hisSpace: { on: DAY, site, craft: [], bases: [], age: { on: DAY, tree: { found }, colonies: [colony("colony-1", "Halley", "shackleton", 900, { lng: 69.9, lat: -80.6 })] } } };
  const world = withOwners(him, { refs: ["country:China"], date: DAY, seed: "q", rivals: true }), open = openBook(world, "country:China");
  return closeBook(world, "country:China", { ...open, hisSpace: { on: DAY, site, craft: [], bases: [], purse: 2e8, age: { on: DAY, tree: { found }, colonies: [colony("colony-1-cn", "Yutu", "peary", 1200, { lng: -158.1, lat: 78.4 })], fleets: [{ id: "fleet-1-cn", name: "First Fleet", ships: { cruiser: 4 }, at: "earth", since: DAY }] } } });
};
const ahead = (world, to) => { const look = demandAhead(world, HIM, { from: DAY, to }); let at = look.next(); while (!at.done) at = look.next(); return at.value; };

test("a skip of years finds the day China makes its demand, and the skip to that day has it, still unanswered", () => {
  const world = game(), before = JSON.stringify(world), one = ahead(world, "2044-01-10"); assert.equal(one.date, "2040-02-01"); assert.match(one.name, /^China wants Shackleton/); assert.equal(JSON.stringify(world), before);
  const then = quarrelOpen(settleSpace(world, HIM, DAY, one.date).world); assert.equal(then.since, one.date); assert.equal(then.answer, undefined);
});
test("one that ends before it, one that only asks, or the rule taken out, find nothing", () => {
  assert.equal(ahead(game(), "2040-01-31"), null); assert.equal(ahead(game(40), "2040-06-01"), null); assert.equal(ahead({ ...game(), builtInRules: withRule({}, "n-due", "") }, "2044-01-10"), null);
});
test("whoever has nothing up there is asked for nothing, without any of it being worked out", () => { const world = game(); assert.equal(ahead({ ...world, hisSpace: { on: DAY, bases: [], age: { on: DAY } } }, "2060-01-10"), null); });
