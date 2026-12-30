/*! Open Historia — what has to be done out there before a great find can begin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { SPACE_CLIMB } from "../../rules/numbers.js";
import { settleSpace } from "../program.js";
import { DEED_TECHS, deedLacking, deedSaid, starsLived } from "./deeds.js";
import { RESEARCH } from "./dials.js";
import { doorPrice } from "./galaxy.js";
import { nextUp } from "./nextUp.js";
import { ageOf, withAge } from "./record.js";
import { ageTechs, dayOf, techNamed, TREE, treeOf, withAllLines, withGoal, withResearch } from "./tree.js";
import { leastOf } from "./techs.js";
import { worksOf } from "./works.js";

const DAY = "2030-01-01", HIM = "Rowan Marsh", when = { date: DAY, round: 3 }, json = (value) => JSON.parse(JSON.stringify(value));
const NEAR = ["tau-ceti:3", "proxima-centauri:2", "vega:1", "sirius:1", "wolf-359:1"].map((key, n) => ({ id: `colony-${n + 1}`, name: `Near ${n + 1}`, place: `p:${key}`, since: "2029-12-01", people: 100 }));
const world = (without = [], more = {}, rules = null) => ({ person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e14 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: [] }, ...(rules ? { builtInRules: rules } : {}),
  hisSpace: { on: DAY, bases: [], age: { credits: 9e14 / 1000, on: DAY, tree: { found: TREE.map(({ name }) => name).filter((name) => !without.includes(name)).map((name) => ({ name, on: "2029-01-01" })) }, ...more } } });
const run = (from, days, step = days) => { let at = DAY, next = from; const end = addGameDays(DAY, days); while (at < end) { const to = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = json(settleSpace(next, HIM, at, to).world); at = to; } return next; };
const city = (people, place = "mars") => ({ id: `c-${place}`, name: "Ares", place, since: "2029-01-01", people });

test("each great find waits for what it takes, says so, and can begin once it is done", () => {
  const cases = [["Warp One", { colonies: [city(49999)] }, { colonies: [city(50000)] }], ["Warp Two", { colonies: NEAR.slice(0, 2) }, { colonies: NEAR.slice(0, 3) }], ["First Wormhole", { colonies: NEAR.slice(0, 4) }, { colonies: NEAR }],
    ["Antimatter Engine", { colonies: [city(1000), city(999, "moon")] }, { colonies: [city(1000), city(1000, "moon")] }], ["City Seeds", { colonies: [city(9e6)] }, { colonies: [city(1e7)] }], ["Star Gates", {}, { regions: { 5: { begun: DAY } } }], ["Second Earths", {}, { worlds: { mars: { bars: [100, 100, 100, 100] } } }]];
  for (const [name, few, enough] of cases) {
    const not = world([name], few), can = world([name], enough), lacks = deedLacking(not, name, DAY); assert.ok(lacks.has < lacks.need, name); assert.equal(deedLacking(can, name, DAY), null, name);
    assert.equal(withResearch(not, name, when).problem, `${name} needs ${deedSaid(lacks)}`); assert.equal(withResearch(can, name, when).problem, undefined, name);
    const row = ageTechs(not).find((one) => one.name === name); assert.ok(row.nobody && row.deed.need === lacks.need); assert.equal(dayOf(not, HIM, name, when), "", "no day is promised"); assert.notEqual(dayOf(can, HIM, name, when), "", name);
    // Deleted on the Rules & AI page, it takes nothing.
    const { id } = SPACE_CLIMB.find((one) => one.text.includes(name) && !/people$/.test(one.id)); assert.equal(deedLacking({ ...not, builtInRules: { [id]: "" } }, name, DAY), null, name);
  }
  assert.equal(deedSaid(deedLacking(world(["Warp Two"], { colonies: NEAR.slice(0, 1) }), "Warp Two", DAY)), "people at 3 other stars first. You have 1 so far."); assert.equal(starsLived(world([], { colonies: [city(9), ...NEAR] }), DAY), 5);
  assert.ok(DEED_TECHS.every((name) => TREE.some((one) => one.name === name)));
});

test("what he is after begins by itself once that is done, the same in one skip, in weeks and in 365 days", () => {
  const coming = { colonies: [...NEAR.slice(0, 2), { ...NEAR[2], since: "2030-03-17" }] }, start = withGoal(world(["Warp Two", "Warp Three"], coming), "Warp Two", when).world; assert.deepEqual(treeOf(start).going, []);
  const whole = run(start, 365); assert.equal(treeOf(whole).going[0]?.since ?? ageOf(whole).tree.found.find((one) => one.name === "Warp Two").on, "2030-04-01");
  for (const step of [1, 7, 30]) assert.deepEqual(treeOf(run(start, 365, step)), treeOf(whole), `${step} days at a time`);
  const all = withAllLines(world(["Warp Two", "Warp Three", "Seed Ships", "Star Gates", "Worldmaker"], coming), true, when).world, one = run(all, 365); for (const step of [1, 9]) assert.deepEqual(treeOf(run(all, 365, step)), treeOf(one), `every line, ${step} days at a time`);
});

test("one begun before goes on, whatever becomes of what it took", () => {
  const begun = withResearch(world(["Warp Two"], { colonies: NEAR.slice(0, 3) }), "Warp Two", when).world, fewer = withAge(begun, () => ({ colonies: NEAR.slice(0, 1) }));
  assert.equal(ageTechs(fewer).find((one) => one.name === "Warp Two").deed, undefined); assert.ok(treeOf(run(fewer, 60)).going[0].done > 0); assert.notEqual(dayOf(fewer, HIM, "Warp Two", when), "");
});

test("the numbers are his to change on the Rules & AI page", () => {
  const quick = world([], {}, { "c-least-10": "30", "c-door": "2", "c-works-0": "1" }), ten = TREE.find((one) => one.level === 10); assert.ok(Math.abs(leastOf(ten) / RESEARCH.least[9] - leastOf(ten, quick) / 30) < 1e-9);
  assert.equal(doorPrice(quick, 5, DAY), 1e9, "half of two, with A Thousand Doors"); assert.equal(doorPrice(world(), 5, DAY), 2.5e10);
  const one = { regions: { 5: { begun: DAY } } }, open = (of) => worksOf(withAge(of, () => one), DAY).filter(({ status }) => status === "open").length; assert.equal(open(world()), 0); assert.ok(open(quick) > 0);
  assert.ok(techNamed("Warp One"));
});

test("the short list says what his first region still takes", () => {
  const said = (without, many) => nextUp(world(without, { colonies: NEAR.slice(0, many) }), HIM, DAY, 30).map(({ words }) => words).join("\n");
  assert.match(said([], 2), /Your first region of the galaxy needs people at 5 other stars first\. You have 2 so far\. Send an Ark to another\./); assert.doesNotMatch(said([], 5), /first region/);
});
