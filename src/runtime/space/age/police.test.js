/*! Open Historia — police at the dock, and a price on the player's own head: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { himOn, withHim } from "./him.js";
import { holdOf, withLoaded } from "./hold.js";
import { jobBy, jobsAt, jobsOf, withJobFlown, withJobTaken } from "./jobs.js";
import { partsOf } from "./parts.js";
import { policeAt, withCome, withDocked, withSearched, searchedOn } from "./police.js";
import { ageOf } from "./record.js";
import { letsIn } from "./stations.js";
import { pricesOn, withPricePaid, withPriceSet } from "./wanted.js";

const DAY = "2060-01-01", ME = "Zed Smith", RING = "other:carriers", when = { date: DAY, round: 1 };
const station = (id, name, owner, place, more = {}) => ({ id, name, size: "wheel", owner, place, since: "2050-01-01", people: 900, ...more });
const world = ({ money = 1e8, rules = {}, him = { at: "mars", since: DAY, left: DAY, due: DAY }, ...age } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } }, builtInRules: { "j-search": "1", "j-adrift": "", ...rules },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, bases: [], age: { credits: money / 1000,
    on: DAY, tree: { found: ["Orbital Dock"].map((name) => ({ name, on: "2050-01-01" })) }, others: { carriers: { kind: "firm", name: "The Ring Company" }, crows: { kind: "band", name: "The Crows" } }, laws: { [RING]: ["weed"], "other:crows": ["weed"], you: ["weed"] },
    stations: [station("s1", "Redwater", RING, "mars"), station("s2", "Open Dock", RING, "mars", { free: true }), station("s3", "Low Harbour", "other:crows", "mars"), station("s4", "Home", "you", "mars")],
    pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" }, him, ...age,
  } },
});
const loaded = (now, row = {}) => withLoaded(now, { key: "weed", many: 4, from: "s3", ...row }).world, price = (now) => pricesOn(now, DAY)[0]?.pays.money || 0;
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, ME, at, to).world)); at = to; } return next; };

test("police take what is banned there, and nothing else: no ship, no money, no prison", () => {
  const now = loaded(loaded(world()), { key: "metals", many: 3 }), { world: next, found, problem } = withDocked(now, "s1", when, ME);
  assert.equal(problem, undefined); assert.equal(found.length, 2); assert.match(found[0], /Redwater.*4 loads of/); assert.match(found[1], /The Ring Company put a price on your head, 2,500 cr$/); assert.doesNotMatch(found.join(), /undefined|other:/);
  assert.deepEqual(holdOf(next).map(({ key, many }) => [key, many]), [["metals", 3]]); assert.equal(spaceHolds(next, ME), 1e8); assert.equal(ageOf(next).pilot.ships.length, 1); assert.equal(himOn(next, DAY).at, "s1");
  assert.equal(price(next), 2.5e6); assert.ok(searchedOn(next, "s1", DAY)); assert.ok(!searchedOn(next, "s2", DAY)); assert.ok(!searchedOn(next, "s1", "2100-01-01")); assert.ok(!searchedOn(now, "s1", DAY));
});
test("nobody is searched with nothing to find, at a place without a law, at a band's or at the player's own", () => {
  assert.equal(withDocked(world(), "s1", when, ME).found, null); for (const at of ["s3", "s4"]) { assert.equal(policeAt(loaded(world()), at, DAY), null); assert.equal(holdOf(withDocked(loaded(world()), at, when, ME).world).length, 1); }
  assert.equal(policeAt(loaded(world({ laws: {} })), "s1", DAY), null); assert.equal(policeAt(loaded(world({ rules: { "j-search": "" } })), "s1", DAY), null);
  assert.equal(policeAt(loaded(world({ rules: { "j-search": "3" } })), "s1", DAY).oneIn, 3);
});
test("whoever steers himself to another world is looked through the day he is there, as anybody who comes, and once", () => {
  const his = { place: "mars", since: "2059-12-01", left: "2059-12-01", due: "2060-03-01", at: "s1" }, now = loaded(world({ him: his })), come = withCome(now, when); assert.equal(himOn(now, DAY).state, "going"); assert.equal(himOn(come.world, DAY).state, "there"); assert.equal(come.found.length, 2); assert.equal(holdOf(come.world).length, 0);
  assert.equal(holdOf(run(come.world, DAY, 5)).length, 0); assert.equal(pricesOn(run(come.world, DAY, 5), addGameDays(DAY, 5))[0].pays.money, price(come.world)); assert.equal(withCome(world({ him: his }), when).found, null); assert.equal(withCome(loaded(world()), when).found, undefined);
});
test("one ship in so many, the same however often it is tried, and once for each time he docks", () => {
  const now = loaded(world({ rules: { "j-search": "3" } })), days = Array.from({ length: 300 }, (_, n) => addGameDays(DAY, n)), hit = days.filter((date) => withSearched(now, "s1", date).found).length; assert.ok(hit > 70 && hit < 130, String(hit));
  for (const date of days.slice(0, 20)) assert.deepEqual(withSearched(now, "s1", date), withSearched(now, "s1", date));
  const there = withDocked(world(), "s1", when, ME).world; assert.equal(withDocked(loaded(there), "s1", when, ME).found, undefined);
});
test("what was stolen from the owner goes too, and a job its loads were for is lost", () => {
  assert.equal(withDocked(loaded(world(), { key: "metals", hot: RING }), "s1", when, ME).found.length, 2); assert.equal(withDocked(loaded(world(), { key: "metals", hot: "other:crows" }), "s1", when, ME).found, null);
  const job = { id: "job-1", kind: "smuggle", from: RING, at: "s3", why: { what: "ban", id: "weed" }, on: DAY, until: "2060-06-01", state: "open", by: "", goal: { do: "sneak", key: "weed", many: 5, to: "s1" }, pays: { money: 6e6 }, law: RING, marks: [] };
  const took = withJobTaken(world({ jobs: [job] }), "job-1", { date: DAY, at: "s3" }).world, docked = withDocked(took, "s1", when, ME).world; assert.equal(jobBy(docked, "job-1").state, "failed"); assert.equal(holdOf(docked).length, 0);
  const caught = withJobFlown(took, ME, "job-1", { ended: "lost" }, DAY).world; assert.equal(price(caught), 2.5e6); assert.equal(pricesOn(caught, DAY)[0].why.what, "caught"); assert.equal(price(withJobFlown(took, ME, "job-1", { ended: "done" }, DAY).world), 0);
});
test("bringing down a ship for pirates puts a price on his head, and for anybody else it doesn't", () => {
  const job = (id, law) => ({ id, kind: "hunt", from: law ? "other:crows" : RING, at: "s3", why: { what: "band", id: "carriers" }, on: DAY, until: "2060-06-01", state: "taken", by: "you", goal: { do: "down", target: `ship:${id}` }, pays: { money: 7e6 }, law, marks: [] }), vessel = (id) => ({ id: `ship:${id}`, name: "", kind: "", hold: [], since: DAY, till: "2060-06-01", party: RING, at: "mars", state: "flying" });
  const now = world({ jobs: [job("a", RING), job("b", "")], vessels: [vessel("a"), vessel("b")] }); assert.equal(price(withJobFlown(now, ME, "a", { ended: "done" }, DAY).world), 7.5e6); assert.equal(price(withJobFlown(now, ME, "b", { ended: "done" }, DAY).world), 0);
});
test("with a price on his head their stations are shut, and free ones and everybody else's are open; paid, all is well", () => {
  const now = withPriceSet(world(), RING, "found", DAY).world, more = withPriceSet(now, RING, "raid", DAY).world; assert.equal(price(more), 1e7); assert.equal(pricesOn(more, DAY).length, 1);
  assert.match(letsIn(now, "s1", DAY, ME).why, /^The Ring Company won't let you in while there is a price/); for (const id of ["s2", "s3", "s4"]) assert.ok(letsIn(now, id, DAY, ME).in, id);
  const paid = withPricePaid(now, ME, RING, when).world; assert.equal(spaceHolds(paid, ME), 1e8 - 2.5e6); assert.equal(price(paid), 0); assert.ok(letsIn(paid, "s1", DAY, ME).in);
  assert.ok(withPricePaid(withPriceSet(world({ money: 5 }), RING, "found", DAY).world, ME, RING, when).problem); assert.ok(withPricePaid(world(), ME, RING, when).problem);
  assert.equal(jobsAt(now, "s1", DAY).length, 0); assert.equal(jobsAt(now, "s4", DAY).length, 0);
});
test("it is forgotten in time, and never where that rule is taken out; without the others there is no price", () => {
  const now = withPriceSet(world(), RING, "found", DAY).world, after = addGameDays(DAY, 1827); assert.equal(pricesOn(run(now, DAY, 1820), addGameDays(DAY, 1820)).length, 1); assert.equal(jobsOf(run(now, DAY, 1827)).filter(({ goal }) => goal.target === "you").length, 0); assert.ok(letsIn(now, "s1", after, ME).in);
  assert.equal(withPriceSet(world({ rules: { "j-price-years": "" } }), RING, "found", DAY).world.hisSpace.age.jobs[0].until, "9999-12-31"); assert.equal(price(withPriceSet(world({ rules: { "j-price-caught": "" } }), RING, "found", DAY).world), 0);
  assert.equal(withPriceSet(world(), "you", "found", DAY).row, null);
});
test("whoever comes from another world docks as he arrives, the same in one skip and day by day", () => {
  const from = loaded(world({ him: null })), sent = withHim(from, { to: "s1" }, when); assert.equal(sent.problem, undefined); const { due } = ageOf(sent.world).him; assert.ok(due > DAY);
  const kept = (now) => { const { jobs, pilot, told } = ageOf(now); return { jobs, pilot, told }; }, one = run(sent.world, DAY, 700), many = run(sent.world, DAY, 700, 7); assert.equal(holdOf(one).length, 0); assert.equal(pricesOn(one, due)[0].on, due); assert.deepEqual(kept(one), kept(many));
});
test("the history of changes says what became of it", () => {
  const now = world(), set = withPriceSet(now, RING, "found", DAY).world, part = partsOf().find(({ key }) => key === "jobs"), moved = (a, b) => part.moved(ageOf(a), ageOf(b));
  assert.deepEqual(moved(now, set), ["There is a price on your head"]); assert.deepEqual(moved(set, withPriceSet(set, RING, "raid", DAY).world), ["The price on your head is higher"]); assert.deepEqual(moved(set, withPricePaid(set, ME, RING, when).world), ["A price on your head is gone"]);
});
