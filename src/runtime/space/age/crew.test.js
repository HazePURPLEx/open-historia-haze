/*! Open Historia — tests: a ship's crew © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { afterFight, afterJob, afterMonth, crewTold, forHire, helpOf, JOBS, NUMBERS, riskOf, TASTES } from "./crew.js";

const one = (job, more = {}) => ({ id: job, name: job, who: "her", age: 40, from: "", job, skill: 50, pay: 9000, likes: ["rescue", "cargo"], hates: "smuggling", loyal: 50, why: [], hurt: 0, end: "", ...more }), all = () => Object.keys(JOBS).map((job) => one(job));

test("with nobody aboard nothing is worse, and whoever is hurt adds nothing", () => {
  assert.deepEqual(helpOf([]), { turn: 1, aim: 1, mend: 1, heal: 1 }); assert.equal(helpOf([one("pilot", { skill: 100 })]).turn, 1.2); assert.equal(helpOf([one("pilot", { skill: 100, hurt: 10 })]).turn, 1);
});
test("the same three are for hire however often he looks, all of them grown up and each with two likes and something else they can't stand", () => {
  const first = forHire("mars-1", "2041-02-03"); assert.deepEqual(first, forHire("mars-1", "2041-03-30")); assert.equal(first.length, NUMBERS.offers); assert.notDeepEqual(first, forHire("mars-1", "2041-04-01"));
  for (let n = 0; n < 200; n += 1) for (const { age, likes, hates, skill } of forHire(`at-${n}`, "2041-02-03")) { assert.ok(age >= 25); assert.equal(new Set([...likes, hates]).size, 3); assert.ok(TASTES[hates] && skill >= 15 && skill <= 75); }
});
test("they learn, slower the better they are", () => {
  const [green, good] = afterFight([one("pilot", { skill: 20 }), one("gunner", { skill: 90 })], { id: "b", won: true }).crew; assert.ok(green.skill - 20 > good.skill - 90 && good.skill > 90); assert.ok(afterJob([one("pilot", { skill: 100 })], { marks: [] })[0].skill <= 100);
});
test("each job counts by what they like, and every reason is written down", () => {
  const [now] = afterJob([one("pilot")], { marks: ["smuggling"] }); assert.equal(now.loyal, 38); assert.deepEqual(now.why, [{ key: "smuggling", worth: -12, name: "" }]); assert.equal(afterJob([one("pilot")], { marks: ["rescue"] })[0].loyal, 56);
});
test("only those whose place was hit are hurt, nobody by a light hit or dead of a first wound, and a doctor saves many", () => {
  const died = (crew) => { let many = 0; for (let n = 0; n < 2000; n += 1) many += afterFight(crew, { id: `b${n}`, won: true, hit: { hard: 95, where: ["guns"] } }).news.filter(({ what }) => what === "died").length; return many; };
  for (let n = 0; n < 200; n += 1) { assert.equal(afterFight(all(), { id: `b${n}`, won: false, hit: { hard: 20, where: ["guns", "bridge", "engines", "middle"] } }).news.length, 0); assert.ok(afterFight(all(), { id: `b${n}`, won: false, hit: { hard: 90, where: ["guns"] } }).news.every(({ id }) => id === "gunner")); }
  assert.equal(died([one("gunner")]), 0); assert.equal(riskOf(one("gunner", { hurt: 80 }), []), 40);
  assert.ok(died([one("gunner", { hurt: 80 }), one("doctor", { skill: 100 })]) < died([one("gunner", { hurt: 80 })]) * 0.45);
});
test("nobody turns on him who wasn't low the month before, and two of three make it a mutiny", () => {
  const seen = new Set(); for (let n = 0; n < 400; n += 1) { const date = `20${10 + (n % 80)}-0${1 + (n % 9)}-01`; assert.equal(afterMonth([one("pilot", { loyal: 30 })], { date, paid: false }).news.length, 0); for (const { what, money } of afterMonth([one("pilot", { loyal: 10 }), one("gunner", { loyal: 60 }), one("doctor", { loyal: 60 })], { date, money: 1000000 }).news) { seen.add(what); if (what === "robbed") assert.equal(money, 50000); } for (const { what } of afterMonth([one("pilot", { loyal: 10 }), one("gunner", { loyal: 5 }), one("doctor", { loyal: 60 })], { date }).news) seen.add(what); }
  assert.deepEqual([...seen].sort(), ["left", "mutiny", "robbed", "sold"]);
});
test("whoever is gone stays gone and adds nothing", () => { const dead = one("pilot", { end: "died" }); assert.deepEqual(afterJob([dead], { marks: ["cargo"] }), [dead]); assert.deepEqual(afterMonth([dead], { date: "2041-01-01" }).crew, [dead]); assert.equal(helpOf([dead]).turn, 1); });
test("the line for the AI says who they are aboard, and nothing when there is no reason yet", () => { const line = crewTold(one("gunner", { why: [{ key: "died", worth: -8, name: "Tess Moran" }] }), { ship: "Bastion", player: "Rowan Marsh", since: "March 2041" }); assert.match(line, /gunner aboard Rowan Marsh's ship, the Bastion, since March 2041.*a crew-mate died, Tess Moran/); assert.ok(!crewTold(one("gunner"), { ship: "B", player: "R", since: "x" }).includes("The latest")); });
