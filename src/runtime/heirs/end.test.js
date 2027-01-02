/*! Open Historia — old age, the will and who is played now: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/heirs/end.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { ageOn } from "../ages.js";
import { dueStop } from "../dueStops.js";
import { addGameDays } from "../gameDates.js";
import { normalizeWorldState } from "../gameState.js";
import { nextStretch } from "../live/liveDays.js";
import { withRule } from "../rules/builtIn.js";
import { OLD_AGE } from "../rules/numbers.js";
import { daysToVote } from "../votes.js";
import { diedOn, isNamed, lastDay, namedHeir, nextOfAge, whoCarriesOn, withDied, withWill } from "./end.js";
import { carriedOn, heirsFor } from "./succession.js";

const ME = "Rowan Marsh", START = "2016-01-01";
const game = (children, character = {}) => normalizeWorldState({ person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", minimum: 0 }], values: { fortune: 500 } }, character: { born: "1950-03-19", jobs: [{ id: "j", name: "Mill", role: "Clerk", pay: 100, status: "working" }], settings: { fortuneStat: "fortune" }, ...character }, household: { children } });
const ELIN = { id: "1", name: "Elin Marsh", born: "1990-05-02", mother: "Hana Sato", life: { sex: "girl" } }, POPPY = { id: "2", name: "Poppy Marsh", born: "2044-02-29", mother: "Hana Sato", life: { sex: "girl" } }, TOM = { id: "3", name: "Tom Marsh", born: "2045-01-01", mother: "Hana Sato", life: { sex: "boy" } };
const grown = game([ELIN]), day = lastDay(grown, { start: START, player: ME }), before = addGameDays(day, -10), after = addGameDays(day, 10), who = { player: ME, start: START };

test("some day between 80 and 100, the same each time, and not the same for everybody", () => {
  const days = Array.from({ length: 200 }, (_, at) => lastDay(grown, { start: START, player: `Person ${at}` }));
  assert.ok(days.every((one) => ageOn("1950-03-19", one) >= 80 && ageOn("1950-03-19", one) < 100)); assert.ok(new Set(days).size > 190);
  assert.equal(lastDay(grown, { start: START, player: ME }), day); assert.equal(lastDay(game([ELIN], { born: "" }), who), "");
  // Old already as the game begins: some years are left.
  for (const born of ["1917-01-01", "1930-01-01"]) { const old = lastDay(game([ELIN], { born }), { start: START, player: ME }); assert.ok(old > START); }
});

test("a skip and time that runs end on that day, and go no further", () => {
  assert.deepEqual(daysToVote(grown, { from: before, days: 30, player: ME, start: START }).days, 10);
  assert.equal(nextStretch(grown, { from: addGameDays(day, -1), player: ME, start: START }).to, day);
  const stands = nextStretch(grown, { from: day, player: ME, start: START }); assert.equal(stands.to, day); assert.match(stands.stops.name, /Choose who carries on/);
  assert.equal(dueStop(grown, { from: before, player: ME, start: START }), null, "it isn't said before it comes");
  assert.equal(diedOn(grown, { date: addGameDays(day, -1), ...who }), ""); assert.equal(diedOn(grown, { date: day, ...who }), day);
});

test("the switch, no family, no ageing and space: he lives on", () => {
  const off = { ...grown, builtInRules: withRule(grown, OLD_AGE, "") }; assert.equal(diedOn(off, { date: after, ...who }), ""); assert.equal(dueStop(off, { from: before, to: after, ...who }), null);
  // (The switch for what falls due is another one.)
  assert.equal(dueStop({ ...grown, builtInRules: withRule(grown, "n-due", "") }, { from: before, to: after, ...who }).date, day);
  for (const world of [game([]), game([ELIN], { stopped: "1990-01-01" }), { ...grown, hisSpace: { age: { stopped: { since: before } } } }]) assert.equal(diedOn(world, { date: after, ...who }), "");
});

test("the will: whom he named, while they can", () => {
  const all = heirsFor(grown, day, ME), [elin] = all, named = normalizeWorldState(withWill(grown, elin));
  assert.ok(isNamed(named, elin)); assert.equal(namedHeir(named, all).name, "Elin Marsh"); assert.equal(namedHeir(grown, all), null);
  assert.equal(namedHeir(named, [{ ...elin, ready: false }]), null); assert.ok(!isNamed(withWill(named, null), elin));
  const next = carriedOn({ world: named, game: { country: ME, gameDate: day, round: 3 } }, { heir: elin.key, how: "died" }).world; assert.equal(next.succession.will, undefined);
});

test("nobody of 18 yet: the oldest child, from the day they turn 18, with the day he died kept", () => {
  const world = game([TOM, POPPY]), on = lastDay(world, who), next = nextOfAge(world, on, ME);
  assert.deepEqual([next.name, next.on], ["Poppy Marsh", "2062-03-01"]); assert.equal(diedOn(world, { date: on, ...who }), on);
  const waits = normalizeWorldState(withDied(world, on)); assert.equal(waits.character.jobs[0].status, "left"); assert.equal(world.character.jobs[0].status, "working");
  assert.equal(diedOn(waits, { date: next.on, ...who }), on); assert.ok(heirsFor(waits, next.on, ME).find((one) => one.key === next.key).ready);
  const now = carriedOn({ world: waits, game: { country: ME, gameDate: next.on, round: 3 } }, { heir: next.key, how: "died" }).world;
  assert.equal(now.succession.died, undefined); assert.deepEqual([now.succession.before[0].died, now.succession.before[0].until], [on, next.on]);
  assert.equal(now.circle.people.find((one) => one.name === ME).died, on);
});

test("the AI is told who is played in the approved words, and nothing where nobody has carried on", () => {
  assert.equal(whoCarriesOn(grown, ME), "");
  const on = "2054-01-01", go = (world, me, name) => carriedOn({ world, game: { country: me, gameDate: on, round: 3 } }, { heir: heirsFor(world, on, me).find((one) => one.name === name).key, how: "handed" }).world;
  const elin = go(game([{ ...ELIN, born: "2019-05-02" }], { born: "1997-03-19" }), ME, "Elin Marsh");
  assert.equal(whoCarriesOn(elin, "Elin Marsh"), "Elin Marsh is a woman: where this says he, him or his of the player, read she, her or hers.\nElin Marsh carries on from Rowan Marsh, her father, since 1 January 2054. What is written here about who the player was before that day is about Rowan Marsh.");
  const tom = go(game([{ ...TOM, born: "2019-05-02" }], { born: "1997-03-19" }), ME, "Tom Marsh"); assert.match(whoCarriesOn(tom, "Tom Marsh"), /^Tom Marsh carries on from Rowan Marsh, his father, since/);
});
