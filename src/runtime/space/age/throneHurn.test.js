/*! Open Historia — the five houses of the Hurn and their throne: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { moodOf, monthsOn, withKnown } from "./others.js";
import { ageOf } from "./record.js";
import { THRONE, throneOf, votesOf, withRule } from "./rule.js";
import { HOUSES, hurnPart, quarrelsOn, spareCruisers, throneOn, withCruisersFor, withQuarrelEnded, withSide } from "./throneHurn.js";

const DAY = "2060-01-01", HIM = "Zed Smith", when = (date) => ({ date, round: 1 });
const world = (cruisers = 0, rules = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e15 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: 1e15 / 1000, on: DAY, colonies: [], fleets: cruisers ? [{ id: "fleet-1", name: "First", colour: "gold", lead: "", ships: { cruiser: cruisers }, at: "earth", order: null, leg: null }] : [] } }, builtInRules: JSON.stringify({ "o-young-year": "2060", ...Object.fromEntries(Object.entries(rules).map(([id, said]) => [`o-hurn-${id}`, said])) }),
});
const met = (cruisers, rules, on = DAY) => withKnown(world(cruisers, rules), "hurn", "met", on), voice = (now, id, date = DAY) => throneOn(now, date).voices.find((one) => one.id === id);
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
// (Only their own days: the years of a whole game in a moment.)
const alone = (from, years, each = null) => { let next = from, at = DAY; const end = monthsOn(DAY, years * 12); for (;;) { const on = hurnPart.nextDay(ageOf(next), at); if (!on || on > end) return next; next = hurnPart.onDay(next, on).world; if (each) next = each(next, on) || next; at = on; } };
const still = { swing: "", quarrel: "" }, rule = (now) => ageOf(now).others.hurn.rule || {};

test("the two ways of deciding: votes, and warships", () => {
  assert.equal(votesOf([{ lean: 60 }, { lean: 59 }], { from: 60, takes: 1 }).passes, true); assert.equal(votesOf([{ lean: 60 }, { lean: 59 }], { from: 60, takes: 2 }).passes, false);
  const houses = [{ id: "a", lean: 50, weight: 10 }, { id: "b", lean: 10, weight: 10 }], how = { from: 40, half: 50 }; assert.equal(throneOf(houses, how).holds, false, "half is not more than half"); assert.equal(throneOf(houses, { ...how, side: THRONE, mine: 1 }).holds, true); assert.equal(throneOf(houses, { ...how, side: "b", mine: 1 }).holds, false); assert.equal(throneOf(houses, { ...how, half: null }).holds, true);
});

test("nothing before they have met; then Vharenne has the throne and every house but Tharsika's stands by it", () => {
  assert.equal(throneOn(world(), DAY), null); for (const done of [withSide(world(), THRONE, when(DAY)), withCruisersFor(world(5), "keld", 1, when(DAY)), withQuarrelEnded(world(), 1, when(DAY))]) assert.ok(done.problem); assert.equal(hurnPart.nextDay(ageOf(world()), DAY), "");
  const now = throneOn(met(), DAY); assert.equal(now.name, "Vharenne"); assert.deepEqual(now.voices.filter(({ stands }) => !stands).map(({ id }) => id), ["ovrane"]); assert.equal(now.holds, true); for (const one of now.voices) assert.equal(one.lean, one.reasons.reduce((sum, { worth }) => sum + worth, 0));
});

test("his Cruisers win houses for Tharsika; she says so a year ahead, and then they meet in the ring", () => {
  assert.match(withCruisersFor(met(50), "keld", 1, when(DAY)).problem, /back first/); assert.ok(withSide(met(), "keld", when(DAY)).problem);
  let now = withSide(met(50, { ...still, ring: "100" }), "ovrane", when(DAY)).world; assert.equal(throneOn(now, DAY).mine, 50); assert.ok(withCruisersFor(now, "keld", 50, when(DAY)).problem, "a fleet keeps one ship");
  const before = voice(now, "keld"); for (const id of ["keld", "durrow", "varr"]) { const done = withCruisersFor(now, id, 6, when(DAY)); assert.ok(!done.problem, done.problem); now = done.world; } const after = voice(now, "keld"); assert.equal(after.lean, before.lean - 24); assert.equal(after.weight, before.weight + 6); assert.equal(spareCruisers(now, DAY), 31); assert.equal(throneOn(now, DAY).holds, false);
  const warned = run(now, DAY, 366); assert.deepEqual(rule(warned).claim, { by: "ovrane", on: "2061-01-01", due: "2062-01-01" }); assert.match(ageOf(warned).told.at(-1).says, /Tharsika of House Ovrane wants the throne/); assert.equal(throneOn(warned, "2061-01-01").name, "Vharenne");
  const fought = run(warned, "2061-01-01", 365), then = throneOn(fought, "2062-01-01"); assert.equal(then.name, "Tharsika"); assert.equal(then.claim, null); assert.equal(then.side, THRONE); assert.deepEqual(then.fell, [{ who: "", on: "2062-01-01", his: true }]); assert.equal(moodOf(fought, "hurn", "2062-01-01").mood, 70); assert.equal(voice(fought, "ovrane", "2062-01-01").stands, true); assert.ok(!then.backs.includes("ovrane"));
  const kept = run(run({ ...now, builtInRules: JSON.stringify({ "o-young-year": "2060", "o-hurn-swing": "", "o-hurn-quarrel": "", "o-hurn-ring": "0" }) }, DAY, 366), "2061-01-01", 365); assert.equal(throneOn(kept, "2062-01-01").name, "Vharenne"); assert.equal(moodOf(kept, "hurn", "2062-01-01").mood, 40);
  const back = withCruisersFor(withSide(warned, THRONE, when("2061-06-01")).world, "varr", 10, when("2061-06-01")).world, calmed = run(back, "2061-06-01", 214); assert.equal(rule(calmed).claim, undefined); assert.match(ageOf(calmed).told.at(-1).says, /stand by Vharenne again/);
});

test("Dhorn and Varr are the two largest, and a house whose head lost the throne stands against the next", () => {
  // (As they begin, and for as long as no war has cost them their ships: what comes of the houses later is their own affair, powers.js.)
  for (let game = 0; game < 40; game += 1) { const on = addGameDays("2040-01-01", game * 31), many = (id) => throneOn(withKnown(world(), "hurn", "met", on), on).voices.find((one) => one.id === id).weight; assert.ok(Math.min(many("dhorn"), many("varr")) > Math.max(many("ovrane"), many("keld"), many("durrow"))); }
  const on = met(0, still), lost = withRule(on, "hurn", () => ({ who: "varr", since: DAY, claim: { by: "ovrane", on: DAY, due: "2061-01-01" }, marks: ["dhorn", "keld", "durrow"].map((voice) => ({ voice, kind: "ships-against", worth: -30, on: DAY, till: "2070-01-01" })) })), end = hurnPart.onDay({ ...lost, builtInRules: JSON.stringify({ "o-young-year": "2060", "o-hurn-swing": "", "o-hurn-quarrel": "", "o-hurn-ring": "100" }) }, "2061-01-01").world;
  assert.equal(throneOn(end, "2061-01-01").name, "Tharsika"); assert.deepEqual(voice(end, "varr", "2061-01-01").reasons.map(({ kind, worth }) => [kind, worth]), [["start", 57], ["lost", -30]]);
});

test("a quarrel he ends brings both houses to his side, and is over", () => {
  const now = met(0, { quarrel: "100", swing: "" }), day = "2061-01-01", [one] = quarrelsOn(now, day); assert.ok(one); const [a, b] = one.houses, lean = (it, id) => voice(it, id, day).lean, plain = met(0, still);
  for (const id of [a, b]) assert.equal(lean(now, id), lean(plain, id) - 10); const done = withQuarrelEnded(now, one.year, when(day)).world; assert.equal(quarrelsOn(done, day).length, 0); for (const id of [a, b]) assert.equal(lean(done, id), lean(plain, id) + 8); assert.ok(withQuarrelEnded(done, one.year, when(day)).problem);
  const against = withQuarrelEnded(withSide(now, "ovrane", when(day)).world, one.year, when(day)).world; for (const id of [a, b]) assert.equal(lean(against, id), Math.max(0, lean(plain, id) - 8));
});

test("the same two houses never have two quarrels at once", () => {
  const now = met(0, { quarrel: "100" }); for (let year = 2061; year < 2110; year += 1) { const pairs = quarrelsOn(now, `${year}-06-01`).map(({ houses }) => [...houses].sort().join()); assert.equal(new Set(pairs).size, pairs.length); }
});

test("a skip is the same however it is cut", () => {
  const now = withCruisersFor(withSide(met(40), "varr", when(DAY)).world, "varr", 8, when(DAY)).world; assert.deepEqual(run(now, DAY, 1500, 37).hisSpace.age.others, run(now, DAY, 1500).hisSpace.age.others); assert.deepEqual(run(now, DAY, 1500, 37).hisSpace.age.told, run(now, DAY, 1500).hisSpace.age.told);
});

test("deleted on the Rules & AI page: the throne never falls; no warning, and they fight at once", () => {
  const push = (rules) => ["keld", "durrow", "varr"].reduce((now, id) => withCruisersFor(now, id, 6, when(DAY)).world, withSide(met(50, { ...still, ...rules }), "ovrane", when(DAY)).world);
  assert.equal(rule(alone(push({ half: "" }), 5)).claim, undefined); const once = alone(push({ warns: "", ring: "100" }), 1); assert.equal(throneOn(once, "2061-01-01").name, "Tharsika");
});

test("by itself the throne changes hands about once in a long life, in any game, and always goes to somebody else who can be shown", () => {
  const first = []; for (let game = 0; game < 60; game += 1) { const on = addGameDays(DAY, game * 31), end = alone(withKnown(world(), "hurn", "met", on), 150), { fell = [], who } = rule(end); first.push(fell[0] ? Number(fell[0].on.slice(0, 4)) - 2060 : Infinity); if (who) assert.ok(HOUSES.find(({ id }) => id === who).head); fell.forEach((one, i) => assert.notEqual(one.who, fell[i + 1]?.who ?? who)); }
  first.sort((a, b) => a - b); const middle = first[30]; if (process.env.SHOW) console.log(first.join(" ")); assert.ok(middle > 25 && middle < 150, `${middle}`);
});

test("the houses have a past on the day he meets them, and it isn't another one the day after", () => {
  const old = (seen) => withKnown(world(0, { quarrel: "" }), "hurn", "met", seen), long = { "o-hurn-quarrel": "", "o-young-year": "2016" }, now = { ...old(DAY), builtInRules: JSON.stringify(long) }, leans = (it, day) => throneOn(it, day).voices.map(({ lean }) => lean);
  assert.ok(throneOn(now, DAY).voices.filter(({ reasons }) => reasons.some(({ kind }) => kind === "dealings")).length >= 3); assert.equal(throneOn(now, DAY).name, "Vharenne"); assert.deepEqual(leans(run(now, DAY, 5), "2060-01-06"), leans(now, DAY));
});
