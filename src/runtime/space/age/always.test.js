/*! Open Historia — tests: what he answers for good, and what his governors decide and say they did © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { spaceTechNamed } from "../places.js";
import { settleSpace, spaceMoved } from "../program.js";
import { alwaysAt, alwaysKey, alwaysOf, alwaysSaid, withAlways } from "./always.js";
import { choicesOf, FINDS, standingAnswer, withAskAlways, withChoice, withChoiceAlways } from "./choices.js";
import { colonyBy } from "./colony.js";
import { didAt, didLines, lookOf, sinceLook } from "./did.js";
import { fleetsOf } from "./fleets.js";
import { governorAt, postOf, ruleAt, sectorPost } from "./governed.js";
import { seesToPirates, ungoverned, withGovernor, withRule } from "./governors.js";
import { nextUp } from "./nextUp.js";
import { asksOf } from "./programmes.js";
import { ageOf, withAge } from "./record.js";
import { beenOn, hisStars } from "./starMap.js";
import { regionOfStar } from "./stars.js";
import { WANTS } from "./theirs.js";
import { choicesWaiting } from "./waits.js";

const HIM = "Zed Smith", DAY = "2040-01-02", when = { date: DAY }, HOMES = ["homes", "farm", "power", "mine", "water", "homes"], TAU = "p:tau-ceti:1";
const colony = (n, place, people, what = HOMES) => ({ id: `colony-${n}`, name: `Home ${n}`, place, land: "", site: "", spot: { lng: 0, lat: 0 }, since: "2030-01-01", base: "", calling: "", people, got: 1, plots: what.map((one, at) => ({ at, what: one, since: "2030-01-01", on: "2030-06-01" })), next: [] });
const world = (colonies, { money = 4e12, finds = ["Domes"], ...age } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Life Support", "Living off the Land", "Fusion Engine", ...finds.filter((name) => spaceTechNamed(name))].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: money / 1000, on: DAY, colonies, tree: { found: finds.filter((name) => !spaceTechNamed(name)).map((name) => ({ name, on: "2021-01-01" })) }, ...age } },
});
const json = (value) => JSON.parse(JSON.stringify(value)), ok = (done) => { assert.equal(done.problem, undefined); return done.world; };
const run = (from, end, step = 366) => { let next = from, at = from.hisSpace.on; while (at < end) { const day = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = json(settleSpace(next, HIM, at, day).world); at = day; } return next; };
const auto = (start, post = "mars", rule = {}) => ok(withRule(ok(withGovernor(start, post, "robots", when)), post, { mode: "auto", ...rule }, when));
const faction = (more) => ({ factions: [{ id: "faction-1", kind: "city", name: "", since: "2035-01-01", of: ["colony-1"], mood: 60, wants: "goods", on: DAY, asked: DAY, line: "people", loads: 40, ...more }], choices: { open: [{ id: `faction:faction-1:goods:${DAY}`, kind: "faction", on: DAY, about: "faction-1", name: "The people of Home 1", want: "goods", says: "The people of Home 1 want 40 loads of crops" }] } });

test("everything he is asked can be answered for good, but whether people leave him", () => {
  for (const all of Object.values(WANTS)) for (const want of Object.keys(all)) assert.equal(Boolean(alwaysKey({ kind: "faction", want })), want !== "go", want);
  for (const key of ["wish:green", "wish:star", "wish:spread", "wish:build", "dig", "rich", "runner", "sea", "country:ride", "country:seat", "country:power", "country:metal"]) { const one = alwaysSaid(key); assert.ok(one?.says && Object.keys(one.answers).length, key); }
  const now = world([]); assert.ok(withAlways(now, "faction:go", "no", when).problem && withAlways(now, "dig", "gold", when).problem && withAlways(now, "country:power", "give", when).problem);
  assert.equal(standingAnswer({ kind: "dig" }, "platinum"), "money"); assert.equal(standingAnswer({ kind: "rich" }, "colony-1"), ""); assert.equal(standingAnswer({ kind: "runner" }, "p1"), "");
});
test("what he answered for good is done the day it is asked, without a question and without counting as one, and he can take it back", () => {
  const start = world([colony(1, "mars", 6e4)], faction()), first = ok(withChoiceAlways(start, HIM, choicesOf(start).open[0].id, "trade", when)); assert.equal(alwaysAt(first, "faction:goods"), "trade"); assert.ok(spaceMoved(start.hisSpace, first.hisSpace).some((line) => /From now on: you always sell it/.test(line)));
  const end = "2052-01-01", then = run(first, end), often = alwaysOf(then).find(({ key }) => key === "faction:goods"); assert.ok(often.times >= 1 && often.last > DAY, `${often.times}`); assert.ok(!choicesOf(then).open.some(({ want }) => want === "goods"));
  const at = run(first, often.last); assert.ok(!choicesWaiting(at, { date: often.last }).some(({ id }) => id.startsWith("faction:faction-1:goods")));
  assert.deepEqual(run(first, end, 30).hisSpace, then.hisSpace, "one skip or many");
  const again = ok(withAlways(first, "faction:goods", "", when)); assert.equal(alwaysOf(again).length, 0); assert.ok(run(again, end).hisSpace.age.choices.open.some(({ want }) => want === "goods"));
});
test("whatever else of the same kind waits already is answered with it, and nothing of another kind", () => {
  const runner = (place) => ({ id: `runner:${place}`, kind: "runner", on: DAY, about: place, name: place }), dig = { id: "dig:1:colony-1", kind: "dig", on: DAY, about: "colony-1", name: "Home 1", finds: ["platinum", "caves"].filter((key) => FINDS[key]) };
  const start = world([colony(1, "mars", 6e4), colony(2, TAU, 6e4)], { stars: { "tau-ceti": { seen: "2029-01-01" } }, choices: { open: [runner("mars"), runner(TAU), dig] } }), now = ok(withChoiceAlways(start, HIM, "runner:mars", "robots", when));
  assert.deepEqual(choicesOf(now).open.map(({ id }) => id), [dig.id]); assert.equal(ruleAt(now, TAU).mode, "auto"); assert.ok(governorAt(now, TAU).ai);
  assert.deepEqual(choicesOf(ok(withChoice(start, HIM, "runner:mars", "robots", when))).open.map(({ id }) => id), [`runner:${TAU}`, dig.id], "one answer is one answer");
  // (The same for two countries that wish for the same, and not for a third that wishes for something else.)
  const ask = (country, kind) => ({ id: `ask:${DAY}:${kind}:${country}`, country, kind, on: DAY }), asked = world([colony(1, "mars", 6e4)], { countries: { asks: [ask("Canada", "ride"), ask("South Korea", "ride"), ask("Japan", "seat")] } });
  const sold = ok(withAskAlways(asked, HIM, `ask:${DAY}:ride:Canada`, "sell", when)); assert.deepEqual(asksOf(sold).map(({ country }) => country), ["Japan"]); assert.deepEqual(alwaysOf(sold).map(({ key, answer }) => [key, answer]), [["country:ride", "sell"]]);
});
test("where it can't be done he is asked after all", () => {
  const start = world([colony(1, "mars", 6e4)], { money: 0, ...faction({ loads: 90000 }) }), set = ok(withAlways(start, "faction:goods", "give", when)), then = run(set, "2040-02-20");
  assert.ok(choicesOf(then).open.some(({ want }) => want === "goods")); assert.equal(alwaysOf(then)[0].times, 0);
});
test("an AI on Automatic for one place and for every one after it", () => {
  const start = world([colony(1, "mars", 6e4), colony(2, "moon", 300), colony(3, TAU, 300)], { choices: { open: [{ id: "runner:mars", kind: "runner", on: DAY, about: "mars", name: "Mars" }] }, stars: { "tau-ceti": { seen: "2029-01-01" } } });
  const now = ok(withChoiceAlways(start, HIM, "runner:mars", "robots", when)); assert.ok(governorAt(now, "mars").ai); assert.equal(ruleAt(now, "mars").mode, "auto"); assert.deepEqual(ungoverned(now, DAY).sort(), ["moon", TAU].sort());
  const then = run(now, "2040-02-20"); assert.deepEqual(ungoverned(then, "2040-02-20"), []); assert.equal(ruleAt(then, TAU).mode, "auto"); assert.equal(postOf(then, "s:tau-ceti").run, "robots", "one over all of a star");
});
test("a new post is on Automatic where all the others are", () => {
  let now = world([colony(1, "mars", 6e4), colony(2, "moon", 300), colony(3, "ceres", 300), colony(4, "mercury", 300)]); for (const place of ["mars", "moon", "ceres"]) now = auto(now, place);
  assert.equal(ruleAt(ok(withGovernor(now, "mercury", "robots", when)), "mercury").mode, "auto"); assert.equal(ruleAt(ok(withGovernor(ok(withRule(now, "moon", { mode: "help" }, when)), "mercury", "robots", when)), "mercury").mode, "help");
});
test("which find is dug first is a governor's own to say on Automatic, by what they work towards, and his where they are not", () => {
  const start = world([colony(1, "mars", 6e4)]), dig = (now) => { const then = run(now, "2042-01-01"); return { asked: choicesOf(then).open.some(({ kind }) => kind === "dig") || choicesOf(then).done.some(({ id, self }) => id.startsWith("dig:") && !self), dug: ageOf(then).told.filter(({ what }) => what === "dug").map(({ find }) => FINDS[find].gives), did: didAt(then, "mars")?.n.find || 0, free: choicesOf(then).done.filter(({ self }) => self).every(({ id, on }) => !choicesWaiting(then, { date: on }).some((one) => one.id === id)) }; };
  const by = dig(auto(start, "mars", { goal: "money" })); assert.ok(!by.asked && by.free && by.did >= 2 && by.dug[0] === "money"); assert.ok(dig(auto(start, "mars", { goal: "people" })).dug.includes("room"));
  assert.ok(dig(start).asked); assert.ok(dig(ok(withRule(auto(start), "mars", { mode: "help" }, when))).asked);
});
test("a governor on Automatic ends pirates with a Cruiser of their own, within their limit, and never with one of his", () => {
  const finds = ["Domes", "Cruisers", "Orbital Dock", "Torch Engine", "Antimatter Engine", "Warp One"], his = { id: "fleet-1", name: "Home Guard", colour: "red", at: "earth", knew: "", ships: { cruiser: 2 } }, route = { id: "route-1", from: "sun", to: "tau-ceti", line: "people", on: "2030-01-01" };
  const start = world([colony(1, "mars", 6e4), colony(3, TAU, 6e4)], { finds, fleets: [his], routes: [route], pirates: { since: "2038-01-01", warned: "2039-01-01", base: "epsilon-eridani", found: "2039-12-01", taken: 2, took: { people: 100 } }, stars: { "tau-ceti": { seen: "2029-01-01" } } });
  const there = auto(start, "s:tau-ceti"), built = run(there, "2040-02-03"); assert.ok(seesToPirates(built, true, "2040-02-03")); assert.ok(!nextUp(built, HIM, "2040-02-03", 9).some(({ key }) => key.startsWith("pirates"))); assert.ok(nextUp(start, HIM, DAY, 9).some(({ key }) => key.startsWith("pirates")));
  const then = run(there, "2044-01-01"), own = postOf(then, "s:tau-ceti").guard; assert.ok(own && own !== "fleet-1"); assert.ok(ageOf(then).told.some(({ what, says }) => what === "pirates" && /took the pirates' base/.test(says))); assert.equal(fleetsOf(then).find(({ id }) => id === "fleet-1").order, null); assert.equal(didAt(then, "s:tau-ceti").n.ship, 1);
  for (const now of [auto(start, "s:tau-ceti", { spend: 1e6 }), ok(withRule(there, "s:tau-ceti", { mode: "help" }, when)), start]) assert.ok(!ageOf(run(now, "2041-01-01")).yards.length && !postOf(run(now, "2041-01-01"), "s:tau-ceti").guard);
});
test("what they did is told in three to six lines, for the world, its star and its region, since he last looked", () => {
  const start = auto(world([colony(1, "mars", 6e4), colony(2, "moon", 300)])), first = "2041-01-01", then = run(start, first); assert.equal(didAt(start, "mars"), null); assert.equal(didLines(start, "mars", DAY), null);
  for (const post of ["mars", "s:sun", sectorPost(regionOfStar("sun"))]) { const said = didLines(then, post, first); assert.ok(said.lines.length >= 3 && said.lines.length <= 6, said.lines.join("|")); assert.match(said.lines[0], /^They built \d+ districts, for £|^They built \d+ districts:/); assert.equal(said.looked, false); }
  assert.equal(didLines(then, "moon", first), null, "nobody governs the Moon");
  const look = lookOf(then, "mars", first), none = sinceLook(null, look); assert.equal(none.from, null); assert.equal(sinceLook(none.keep, look).from, null, "twice on one day is one look");
  const end = "2041-03-02", later = run(then, end), now = lookOf(later, "mars", end), seen = sinceLook(none.keep, now); assert.equal(seen.from.on, first); assert.equal(sinceLook(seen.keep, now).from.on, first);
  const said = didLines(later, "mars", end, seen.from), all = didLines(later, "mars", end); assert.equal(said.since, first); assert.ok(said.looked); assert.notDeepEqual(said.lines, all.lines);
  assert.equal(sinceLook(seen.keep, look).from, null, "what was seen on a day that was undone is forgotten"); assert.deepEqual(run(then, end, 1).hisSpace.age.did, later.hisSpace.age.did);
  assert.ok(JSON.stringify(ageOf(later).did).length < 700);
});
test("a star with a colony has been visited, however they came there", () => {
  const now = world([colony(3, TAU, 6e4)]); assert.equal(hisStars(now, DAY)["tau-ceti"].seen, "2030-01-01"); assert.ok(beenOn(now, "tau-ceti", DAY)); assert.equal(beenOn(now, "epsilon-eridani", DAY), ""); assert.equal(hisStars(now, DAY)["epsilon-eridani"].seen, "");
});
