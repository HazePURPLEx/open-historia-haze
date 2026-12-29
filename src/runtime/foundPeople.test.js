// Run: node --test src/runtime/foundPeople.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { answerProblem, foundOf, settleFound, withSomebodyNew, withoutSomebody } from "./foundPeople.js";
import { syncPeople } from "./people.js";
import { ALWAYS_TOLD } from "./rules/alwaysTold.js";
import { canOffer } from "./mayOffer.js";
import { sceneGate } from "./sceneGate.js";

const DATE = "2016-05-05", ines = { name: "Inès Garnier", age: 31, job: "Pastry chef", place: "Paris", known: "A queue by eight.", meet: "Be there before eight.", wants: "Her own name over the door", real: false };
const card = (more) => ({ id: "p", name: "Inès Garnier", group: "people", stage: "met", status: "active", met: "At her window", ...more });

test("one adult comes back and is kept; a child, or half an answer, never is", () => {
  const { world, name, made } = withSomebodyNew({ a: 1 }, ines, { date: DATE });
  assert.deepEqual([name, made, foundOf(world)[0].born, foundOf(world)[0].id], ["Inès Garnier", true, "1985", "found-inès-garnier"]);
  for (const age of [17, 0, "x", 31.5, 300, undefined]) { assert.notEqual(answerProblem({ ...ines, age }), "", String(age)); assert.deepEqual(withSomebodyNew({ a: 1 }, { ...ines, age }, { date: DATE }), { world: { a: 1 }, name: "", made: false }); }
  assert.notEqual(answerProblem({ ...ines, name: " " }), "");
  assert.deepEqual(withoutSomebody(world, "found-inès-garnier"), { a: 1 }, "and taken out again, the save is as it was");
});

test("somebody the game has already is opened, and not made twice", () => {
  const first = withSomebodyNew({}, ines, { date: DATE }).world;
  assert.deepEqual(withSomebodyNew(first, { ...ines, name: "INÈS garnier" }, { date: DATE }), { world: first, name: "Inès Garnier", made: false });
  assert.deepEqual(withSomebodyNew({}, { ...ines, name: "theresa may" }, { date: DATE, taken: ["Theresa May"] }), { world: {}, name: "Theresa May", made: false });
});

test("once he has met them their card is given what it says nothing of, their want too, and not before", () => {
  const found = withSomebodyNew({}, ines, { date: DATE }).world;
  const texting = { ...found, circle: { people: [card({ stage: "talking", met: "" })] } };
  assert.equal(settleFound(texting), texting, "a text is no meeting");
  const met = settleFound({ ...found, circle: { people: [card({ role: "Baker", notes: "" })] } });
  assert.deepEqual([met.foundPeople.map((one) => [one.met, one.card]), met.circle.people[0].role, met.circle.people[0].wants, met.circle.people[0].where, met.circle.people[0].born], [[[true, "p"]], "Baker", "Her own name over the door", "Paris", "1985"]);
  // Put by, and back to somebody he hasn't met where the meeting is undone; a new name on her card is still her.
  assert.equal(settleFound(met), met); assert.deepEqual(settleFound({ ...met, circle: { people: [] } }).foundPeople, found.foundPeople);
  const renamed = { ...met, circle: { people: [{ ...met.circle.people[0], name: "Inès Marsh" }] } }; assert.equal(settleFound(renamed), renamed);
  assert.equal(settleFound({ ...found, circle: { people: [card({ noWants: true })] } }).circle.people[0].wants, undefined);
  assert.equal(syncPeople({ ...found, circle: { people: [card({})] } }).circle.people[0].wants, "Her own name over the door", "whatever puts them on his cards");
});

test("whether somebody is real is never guessed from a name: the AI is told the rule in words instead", () => {
  const born = { character: { born: "1990-01-01" } }, real = withSomebodyNew(born, { ...ines, real: true }, { date: DATE }).world;
  const met = settleFound({ ...real, circle: { people: [card({ stage: "dating", born: "1985" })] } });
  ALWAYS_TOLD.forEach((rule, i) => assert.ok(rule.trim(), `line ${i + 1} is empty in src/runtime/rules/alwaysTold.js: the third is the owner's own line on real people, and no version goes out without it`));
  assert.equal(canOffer(met, "Inès Garnier", DATE), true, "a drink, like anybody else who is 18 or over");
  assert.equal(canOffer({ ...born, circle: { people: [card({ name: "Theresa May", born: "" })] } }, "Theresa May", DATE), false, "her age isn't on her card");
  const made = settleFound({ ...withSomebodyNew(born, ines, { date: DATE }).world, circle: { people: [card({ stage: "dating", born: "1985" })] } });
  assert.equal(sceneGate(made, ["Inès Garnier"], { date: DATE }).ok, true);
});

test("one request a press, and nothing of them in anything else the AI is sent", () => {
  const game = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8"), told = game.match(/\.foundPeople\b|foundOf\(/g) || [];
  assert.match(game, /latest\.household\?\.children, latest\.household\?\.family,/, "nor is it a child of his, or one who comes after them");
  assert.deepEqual(told, ["foundOf("], "the names already taken, in that request alone");
  assert.doesNotMatch(readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8"), /foundPeople/);
  const finding = readFileSync(new URL("../Game/GameUI/people/finding.js", import.meta.url), "utf8");
  assert.equal((finding.match(/findSomebodyNew\(/g) || []).length, 1);
  assert.match(finding, /if \(state\.looking\) return null;/, "one at a time");
  // Whatever comes back, it isn't asked for again to be put right; and none while a turn runs.
  const asks = game.slice(game.indexOf("export const findSomebodyNew"), game.indexOf("// --- The scene screen"));
  assert.match(asks, /salvage: true/);
  assert.match(asks, /assertNoTurnRunning\(\)[\s\S]*await enterSimulation\(\)[\s\S]*endSimulation\(\)/);
});
