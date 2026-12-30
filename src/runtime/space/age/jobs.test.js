/*! Open Historia — jobs and bounties: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { addGameDays } from "../../gameDates.js";
import { settleSpace, spaceMoved } from "../program.js";
import { holdOf, withHoldLost, withLoaded, withThrownOut } from "./hold.js";
import { jobBy, JOB_KINDS, jobSaid, jobsAt, jobsOf, jobsTaken, ROAD_PIRATES, vesselBy, withJobGiven, withJobLeft, withJobLost, withJobFlown, withJobTaken, jobPlay, jobsHere, jobGoal, withVesselNow } from "./jobs.js";
import { lawAt } from "./law.js";
import { ageOf } from "./record.js";
import { roadOn } from "./roads.js";
import { worldsRound } from "./stars.js";

const DAY = "2060-01-01", ME = "Zed Smith", FAR = worldsRound("tau-ceti")[0].key;
const world = ({ money = 1e6, finds = ["Orbital Dock", "Antimatter Engine", "Warp One"], rules = {}, ...age } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } }, builtInRules: rules,
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, bases: [], age: { credits: money / 1000, on: DAY, tree: { found: finds.map((name) => ({ name, on: "2050-01-01" })) }, ...age } },
});
// Somebody with one ship and nothing else, among people who have nothing to do with them.
const holds = (id, name, place, people) => ({ id, name, place, since: "2050-01-01", people });
const OTHERS = { carriers: { kind: "firm", name: "The Ring Company", holds: [holds("h1", "Tethys Yard", "saturn", 4000), holds("h2", "Redwater", "mars", 90000)] }, crows: { kind: "band", name: "The Crows", holds: [holds("h3", "Low Harbour", "jupiter", 300)] } };
const drifter = (more = {}) => world({ others: OTHERS, laws: { "other:carriers": ["weed"] }, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" }, rules: { "j-adrift": 1, "j-banned": 1 }, ...more });
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, ME, at, to).world)); at = to; } return next; };
const month = (from = drifter()) => run(from, DAY, 31), NOW = "2060-02-01", of = (now, kind, fits = () => true) => jobsOf(now).find((one) => one.kind === kind && fits(one));

test("somebody with one ship finds all four kinds of work, and nobody asks what they are", () => {
  const now = month(); for (const kind of Object.keys(JOB_KINDS)) assert.ok(of(now, kind), kind);
  assert.equal(ageOf(now).colonies.length, 0);
  assert.ok(jobsAt(now, "h1", NOW).length); assert.ok(jobsAt(now, "h3", NOW).some(({ kind }) => kind === "hunt"));
  for (const one of jobsOf(now)) { const { title, says } = jobSaid(now, one, NOW); assert.ok(title && says, one.id); assert.doesNotMatch(title + says, /undefined|other:|\bh\d\b/); assert.ok(one.pays.money > 0); assert.ok(one.until > NOW); }
});
test("nothing hangs there twice, and a game with nobody out there has no jobs", () => {
  const now = run(drifter(), DAY, 120), seen = jobsOf(now).filter(({ state }) => state === "open").map(({ kind, at, why }) => `${kind} ${at} ${why.what} ${why.id}`); assert.equal(new Set(seen).size, seen.length);
  assert.equal(jobsOf(run(world(), DAY, 120)).length, 0);
});
test("a year in one skip and in 365 comes to the same", () => { const kept = (now) => { const { jobs, vessels, others, pilot } = ageOf(now); return { jobs, vessels, others, pilot }; }; assert.deepEqual(kept(run(drifter(), DAY, 365)), kept(run(drifter(), DAY, 365, 1))); });
test("loads are taken aboard where they lie, and paid for where they go", () => {
  const now = month(), job = of(now, "deliver"), far = withJobTaken(now, job.id, { date: NOW, at: "elsewhere" }); assert.ok(far.problem); assert.equal(far.world, now);
  const { world: next } = withJobTaken(now, job.id, { date: NOW, at: job.at }); assert.equal(holdOf(next)[0].many, 10); assert.equal(jobsTaken(next).length, 1);
  assert.ok(withJobGiven(next, ME, job.id, { date: NOW, at: job.at }).problem);
  const done = withJobGiven(next, ME, job.id, { date: NOW, at: job.goal.to }); assert.equal(done.money, job.pays.money); assert.equal(spaceHolds(done.world, ME), 1e6 + job.pays.money); assert.equal(holdOf(done.world).length, 0); assert.deepEqual(jobBy(done.world, job.id).marks, ["cargo", `for:${job.from}`]);
  assert.equal(ageOf(done.world).others.carriers.marks.at(-1).worth, 2);
});
test("a job given back hangs there again; one that is lost takes only its loads", () => {
  const now = month(), job = of(now, "smuggle"), { world: next } = withJobTaken(now, job.id, { date: NOW, at: job.at }); assert.equal(job.law, "other:carriers"); assert.equal(job.at, "h3");
  assert.equal(jobBy(withJobLeft(next, job.id, NOW).world, job.id).state, "open"); assert.equal(holdOf(withJobLeft(next, job.id, NOW).world).length, 0);
  const less = jobBy(withJobLeft(withJobFlown(next, ME, job.id, { ended: "again", loads: 4 }, NOW).world, job.id, NOW).world, job.id); assert.equal(less.goal.many, 4); assert.equal(less.pays.money, Math.round(job.pays.money * 0.4));
  const lost = withJobLost(next, job.id, NOW).world; assert.equal(jobBy(lost, job.id).state, "failed"); assert.equal(holdOf(lost).length, 0); assert.equal(spaceHolds(lost, ME), 1e6); assert.equal(ageOf(lost).pilot.ships.length, 1);
});
test("a bounty is paid once its ship is down, by a battle or by its own row, and only once", () => {
  const now = month(), job = of(now, "hunt"), { world: next } = withJobTaken(now, job.id, { date: NOW, at: "" }), battle = { id: "battle-1", on: NOW, downed: [{ party: "other:crows", vessel: job.goal.target }] };
  const down = { ...next, hisSpace: { ...next.hisSpace, age: { ...next.hisSpace.age, battles: [battle] } } }, paid = (from) => spaceHolds(run(from, NOW, 3), ME) - 1e6;
  assert.equal(paid(next), 0); assert.equal(paid(down), job.pays.money); assert.equal(paid(withVesselNow(next, job.goal.target, "wreck")), job.pays.money);
  const save = of(now, "rescue"), helped = withVesselNow(withJobTaken(now, save.id, { date: NOW, at: "" }).world, save.goal.target, "flying"); assert.equal(paid(helped), save.pays.money);
});
test("whoever sets off the day a job comes up is there before its last day", () => {
  const now = month(drifter({ hisSpace: undefined, tree: undefined })); for (const one of jobsOf(now)) { const at = one.at === "earth" ? "earth" : { h1: "saturn", h2: "mars", h3: "jupiter" }[one.at], road = roadOn(now, "earth", at, one.on); assert.ok(!road || road.arrives < one.until, one.id); }
});
test("too late: an offer is gone, and loads that never came are stolen", () => {
  const now = month(), job = of(now, "deliver"), { world: next } = withJobTaken(now, job.id, { date: NOW, at: job.at }), late = run(next, NOW, 400);
  assert.equal(jobBy(late, job.id).state, "failed"); assert.equal(holdOf(late)[0].hot, job.from); assert.equal(holdOf(late)[0].job, "");
  assert.ok(jobsOf(late).every((one) => one.state !== "open" || one.until > addGameDays(NOW, 400))); assert.ok((ageOf(late).vessels || []).every(({ id }) => jobsOf(late).some(({ goal }) => goal.target === id)));
});
test("the hold: so much goes in, and beaten it is empty", () => {
  const now = drifter(), full = withLoaded(now, { key: "people", many: 20, from: "h1" }).world; assert.ok(withLoaded(full, { key: "ships", many: 1 }).problem); assert.equal(holdOf(withHoldLost(full)).length, 0);
  assert.equal(withLoaded(drifter({ rules: { "n-hold": "" } }), { key: "people", many: 5000 }).problem, undefined);
});
test("the law is the scenario's, and a band has none", () => { const now = drifter(); assert.deepEqual(lawAt(now, "h1", NOW).bans, ["weed"]); assert.equal(lawAt(now, "h3", NOW), null); assert.equal(lawAt(world({ others: OTHERS }), "h1", NOW).bans.length, 0); });
test("a leader's own trouble makes work too: pirates on the road, and people going short", () => {
  const colony = (id, place, people) => ({ id, name: `Home ${id.at(-1)}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2050-01-01", people, plots: [], next: [], got: 1, own: true, calling: "" });
  const now = run(world({ money: 1e13, colonies: [colony("colony-1", "moon", 6e4), colony("colony-2", FAR, 2000)], routes: [{ id: "route-1", from: "sun", to: "tau-ceti", line: "people", on: "2059-01-01" }], pirates: { since: "2059-01-01", warned: "2059-07-01", base: "sirius" } }), DAY, 31);
  assert.ok(of(now, "hunt", ({ why }) => why.what === "raid")); assert.equal(vesselBy(now, of(now, "hunt").goal.target).party, ROAD_PIRATES); assert.ok(of(now, "deliver", ({ why }) => why.what === "short"));
});
test("what came of flying a job is written down once: paid, lost, or to be tried again", () => {
  const now = month(), taken = (kind) => { const job = of(now, kind); return { job, world: withJobTaken(now, job.id, { date: NOW, at: job.at }).world }; };
  const load = taken("deliver"); assert.equal(jobPlay(load.world, load.job).loads, 10); assert.equal(jobPlay(load.world, load.job).seconds, 80);
  const less = withJobFlown(load.world, ME, load.job.id, { ended: "done", loads: 7 }, NOW); assert.equal(less.money, Math.round(load.job.pays.money * 0.7)); assert.equal(holdOf(less.world).length, 0);
  const late = withJobFlown(load.world, ME, load.job.id, { ended: "again", loads: 6 }, NOW).world; assert.equal(jobBy(late, load.job.id).state, "taken"); assert.equal(jobPlay(late, load.job).loads, 6);
  assert.equal(jobBy(withJobFlown(late, ME, load.job.id, { ended: "again", loads: 0 }, NOW).world, load.job.id).state, "failed");
  const run2 = taken("smuggle"), caught = withJobFlown(run2.world, ME, run2.job.id, { ended: "lost", loads: 10 }, NOW).world; assert.equal(jobBy(caught, run2.job.id).state, "failed"); assert.equal(holdOf(caught).length, 0); assert.equal(spaceHolds(caught, ME), 1e6);
  for (const kind of ["hunt", "rescue"]) { const one = taken(kind), done = withJobFlown(one.world, ME, one.job.id, { ended: "done" }, NOW); assert.equal(done.money, one.job.pays.money); assert.equal(jobBy(done.world, one.job.id).state, "done"); assert.ok(withJobFlown(done.world, ME, one.job.id, { ended: "done" }, NOW).problem); assert.equal(spaceHolds(run(done.world, NOW, 3), ME), 1e6 + one.job.pays.money); }
  const hunt = taken("hunt"); assert.equal(jobBy(withJobFlown(hunt.world, ME, hunt.job.id, { ended: "again" }, NOW).world, hunt.job.id).state, "taken");
});
test("a job is flown at the world it is about, and only by somebody with a ship", () => {
  const now = month(), hunt = of(now, "hunt"), { world: next } = withJobTaken(now, hunt.id, { date: NOW, at: "" }); assert.equal(jobGoal(next, hunt, NOW).world, vesselBy(next, hunt.goal.target).at); assert.equal(jobsHere(next, NOW).length, 0);
  assert.ok(withJobTaken({ ...now, hisSpace: { ...now.hisSpace, age: { ...now.hisSpace.age, pilot: null } } }, hunt.id, { date: NOW, at: "" }).problem);
});
test("a band that lives by the player's people asks nobody to bring down one of theirs", () => {
  const colony = { id: "colony-1", name: "Home", place: "jupiter", site: "", spot: { lng: 0, lat: 0 }, since: "2050-01-01", people: 9000, plots: [], next: [], got: 1, own: true, calling: "" }, now = month(drifter({ colonies: [colony] })), theirs = jobsOf(now).filter(({ kind, at }) => kind === "hunt" && at === "h3");
  assert.ok(theirs.length); assert.ok(theirs.every(({ goal }) => vesselBy(now, goal.target).party !== "you")); assert.ok(of(now, "hunt", ({ at }) => at === "colony-1"));
});
test("loads for no job can be thrown out, one kind at a time, and those of a job can't", () => {
  const now = withLoaded(withLoaded(drifter(), { key: "people", many: 6, from: "h1", hot: "other:crows" }).world, { key: "people", many: 3, from: "h1" }).world, [stolen, own] = holdOf(now), less = withThrownOut(now, stolen).world;
  assert.deepEqual(holdOf(less), [own]); assert.deepEqual(spaceMoved(now.hisSpace, less.hisSpace), ["Fewer loads in your ship"]); assert.equal(holdOf(withThrownOut(less, own).world).length, 0); assert.ok(withThrownOut(less, stolen).problem); assert.equal(spaceHolds(less, ME), 1e6);
  const job = of(month(), "deliver"), took = withJobTaken(month(), job.id, { date: NOW, at: job.at }).world; assert.ok(withThrownOut(took, holdOf(took)[0]).problem); assert.equal(holdOf(took).length, 1);
});
