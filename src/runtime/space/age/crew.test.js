/*! Open Historia — tests: a ship's crew © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addsOf, afterFight, afterJob, afterMonth, crewTold, forHire, JOBS, riskOf, TASTES, turnsOf } from "./crew.js";

const W = {}, one = (job, more = {}) => ({ id: job, name: job, job, skill: 50, pay: 9000, likes: ["rescue", "cargo"], hates: "smuggling", loyal: 50, why: [], hurt: 0, end: "", ...more }), all = () => Object.keys(JOBS).map((job) => one(job)), near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);

test("with nobody aboard nothing is worse; whoever is hurt works on; several at one job each add something", () => {
  assert.deepEqual(addsOf(W, []), { turn: 1, aim: 1, mend: 1, heal: 1 }); near(addsOf(W, [one("pilot", { skill: 100 })]).turn, 1.2); near(addsOf(W, [one("pilot", { skill: 100, hurt: 60 })]).turn, 1.2);
  near(addsOf(W, [one("gunner", { skill: 50, id: "a" }), one("gunner", { skill: 100, id: "b" })]).aim, 1 + 0.25 * 1.25); near(addsOf({ builtInRules: { "crew-turn": "40" } }, [one("pilot", { skill: 100 })]).turn, 1.4);
});
test("there is always somebody more for hire, the same ones however often he looks, grown up, each with two likes and something else they can't stand", () => {
  const first = forHire("mars-1", "2041-02-03"); assert.deepEqual(first, forHire("mars-1", "2041-03-30")); assert.equal(new Set(first.map(({ job }) => job)).size, 4); assert.notDeepEqual(first, forHire("mars-1", "2041-04-01")); assert.deepEqual(forHire("mars-1", "2041-02-03", { many: 8 }).slice(4), forHire("mars-1", "2041-02-03", { from: 4 }));
  assert.equal(new Set(Array.from({ length: 50 }, (_, n) => forHire("mars-1", "2041-02-03", { from: n * 4 })).flat().map(({ id }) => id)).size, 200);
  for (let n = 0; n < 200; n += 1) for (const { age, likes, hates, skill } of forHire(`at-${n}`, "2041-02-03")) { assert.ok(age >= 25); assert.equal(new Set([...likes, hates]).size, 3); assert.ok(TASTES[hates] && skill >= 15 && skill <= 75); }
});
test("they learn, slower the better they are", () => {
  const [green, good] = afterFight(W, [one("pilot", { skill: 20 }), one("gunner", { skill: 90 })], { id: "b", won: true }).crew; assert.ok(green.skill - 20 > good.skill - 90 && good.skill > 90); assert.ok(afterJob(W, [one("pilot", { skill: 100 })], [])[0].skill <= 100);
});
test("each job counts by what they like, and every reason is written down", () => {
  const [now] = afterJob(W, [one("pilot")], ["smuggling"]); assert.equal(now.loyal, 38); assert.deepEqual(now.why, [{ key: "smuggling", worth: -12, name: "" }]); assert.equal(afterJob(W, [one("pilot")], ["rescue", "for:you"])[0].loyal, 56);
});
test("only those whose place was hit are hurt, nobody by a light hit or dead of a first wound, and a doctor saves many", () => {
  const died = (crew) => { let many = 0; for (let n = 0; n < 2000; n += 1) many += afterFight(W, crew, { id: `b${n}`, won: true, hit: { hard: 95, where: ["guns"] } }).news.filter(({ what }) => what === "died").length; return many; };
  for (let n = 0; n < 200; n += 1) { assert.equal(afterFight(W, all(), { id: `b${n}`, won: false, hit: { hard: 20, where: ["guns", "bridge", "engines", "middle"] } }).news.length, 0); assert.ok(afterFight(W, all(), { id: `b${n}`, won: false, hit: { hard: 90, where: ["guns"] } }).news.every(({ id }) => id === "gunner")); }
  assert.equal(died([one("gunner")]), 0); assert.equal(riskOf(W, one("gunner", { hurt: 80 }), []), 40); assert.equal(riskOf(W, one("doctor", { hurt: 80, skill: 100 }), [one("doctor", { hurt: 80, skill: 100 })]), 40);
  assert.ok(died([one("gunner", { hurt: 80 }), one("doctor", { skill: 100 })]) < died([one("gunner", { hurt: 80 })]) * 0.45);
});
test("anybody can turn on him, the more likely the less they think of him, and in every way there is", () => {
  assert.equal(turnsOf(W, { loyal: 0 }), 20); assert.equal(turnsOf(W, { loyal: 50 }), 2.5); assert.equal(turnsOf(W, { loyal: 100 }), 0);
  const many = (loyal) => { let sum = 0; for (let n = 0; n < 6000; n += 1) sum += afterMonth(W, [one("pilot", { id: `p${n}`, loyal })], { date: "2041-01-01" }).news.length; return sum / 60; };
  assert.ok(Math.abs(many(10) - 14.4) < 2, String(many(10))); assert.ok(many(50) > 1 && many(50) < 4); assert.ok(many(90) < 0.2);
  const seen = new Set(); for (let n = 0; n < 900; n += 1) for (const { what } of afterMonth(W, all().map((it) => ({ ...it, id: `${it.id}${n}`, loyal: 12 })), { date: "2041-01-01" }).news) seen.add(what); assert.deepEqual([...seen].sort(), ["left", "mutiny", "robbed", "sold"]);
  for (let n = 0; n < 900; n += 1) { const { crew, news } = afterMonth(W, all().map((it) => ({ ...it, id: `${it.id}${n}`, loyal: 12 })), { date: "2041-01-01" }), rose = news.filter(({ what }) => what === "mutiny").length; assert.ok(!rose || rose >= 2); assert.equal(crew.filter(({ end }) => end).length, news.length); }
});
test("wages paid are thought of, up to a point, and wages not paid far more", () => { const after = (loyal, paid) => afterMonth(W, [one("pilot", { loyal })], { date: "2041-01-01", paid: () => paid }).crew[0].loyal; assert.equal(after(50, true), 51); assert.equal(after(70, true), 70); assert.equal(after(90, false), 75); });
test("whoever is gone stays gone and adds nothing", () => { const dead = one("pilot", { end: "died" }); assert.deepEqual(afterJob(W, [dead], ["cargo"]), [dead]); assert.deepEqual(afterMonth(W, [dead], { date: "2041-01-01" }).crew, [dead]); assert.equal(addsOf(W, [dead]).turn, 1); });
test("the line for the AI says who they are aboard, and nothing when there is no reason yet", () => { const line = crewTold(one("gunner", { why: [{ key: "died", worth: -8, name: "Tess Moran" }] }), { ship: "Bastion", player: "Rowan Marsh", since: "March 2041" }); assert.match(line, /gunner aboard Rowan Marsh's ship, the Bastion, since March 2041.*a crew-mate died, Tess Moran/); assert.ok(!crewTold(one("gunner"), { ship: "B", player: "R", since: "x" }).includes("The latest")); });
