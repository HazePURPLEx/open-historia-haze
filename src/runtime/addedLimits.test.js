// What addedLimits.js holds. This file goes with it: delete both together.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { alwaysOnBox } from "./addedLimitsInUse.js";
import { canOffer, tookIt } from "./drugs.js";
import { agentsOf, issuePath } from "./pathOrders.js";
import { whoCanRun } from "./space/age/people.js";

const day = "2016-03-04", card = (id, name, more = {}) => ({ id, name, group: "friend", status: "active", ...more });

test("a drink, a smoke or a drug: only with somebody whose age is written down, and once his own birth date is", () => {
  const people = [card("a", "Mia Stone", { born: "1995" }), card("b", "Ned Frost"), card("c", "Lily Stone", { born: "2000" })];
  const world = { character: { born: "1990-01-01" }, circle: { people } };
  assert.deepEqual(people.filter((one) => canOffer(world, one.name, day)).map((one) => one.name), ["Mia Stone"]);
  assert.equal(tookIt(world, "Ned Frost", "whisky", day), world);
  assert.equal(canOffer({ person: { home: "United Kingdom" }, character: {}, circle: { people } }, "Mia Stone", day), false, "no birth date of his own");
});
test("an agent for his secret orders: only one whose age is known to be 18 or over", () => {
  const world = { circle: { people: [["a", "1987"], ["b", "2005"], ["c", ""]].map(([id, born]) => card(id, id.toUpperCase(), { group: "secret", deal: "Introductions", born })) } };
  assert.deepEqual(agentsOf(world, "2016-01-01", "architect").map((one) => one.name), ["A"]);
  assert.throws(() => issuePath(world, { id: "1", kind: "network", task: "access", target: "Guild", agent: "circle:b" }, "2016-01-01"));
});
test("a world, a fleet or a region: never run by anybody his records say is under 18, or by a child of his whose age they leave open", () => {
  const people = [card("a", "Ada Smith"), card("b", "Ivy Smith", { born: "2016-05-01" }), card("c", "Max Smith"), card("d", "Lily Smith"), card("e", "Mia Reed")];
  const household = { children: [{ name: "Max Smith", born: "2020-01-01" }, { name: "Ada Smith", born: "2005-01-01" }, { name: "Lily Smith" }] };
  assert.deepEqual(whoCanRun({ circle: { people }, household }, "2030-01-01").map((one) => one.name), ["Ada Smith", "Mia Reed"]);
});
test("the box on Fate scenes has its four lines and the words under them", () => {
  assert.equal(alwaysOnBox().rules.length, 4); assert.match(alwaysOnBox().note, /67 politicians/);
  const page = readFileSync(new URL("../Game/GameUI/DesignerRulesAIWorkspace.jsx", import.meta.url), "utf8");
  assert.match(page, /\{box\.note\}/);
});
