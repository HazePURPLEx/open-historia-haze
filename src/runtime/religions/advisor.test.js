/*! Open Historia — religions through his Advisor: what it is told, and its lines carried out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { prepareHouseholdFiling } from "../../Game/AI/householdFiling.js";
import { recordLinesOf } from "../advisorProposals.js";
import { undoRecordChange, withRecordChange } from "../recordChanges.js";
import { provinceTable, provincesOf } from "../regions/provinces.js";
import { openVotes } from "../votes.js";
import { advisorReligionBlock, fileReligionReply } from "./advisor.js";
import { calmedOn, religionsOf } from "./kept.js";
import { religionFacts, skipReligionBlock } from "./lines.js";
import { fightersIn, followersOf, peopleOf } from "./religions.js";

const player = "Rowan Marsh", GB = "United Kingdom", date = "2016-05-05", KEY = "own-new-dawn", LONDON = `${GB}|London`, beats = [{ id: "cal-2016-06-24-britain-votes-to-leave-the-eu", title: "The European Union referendum", date: "2016-06-23" }], when = { date, player, beats };
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const war = { id: "w1", title: "The Channel War", sideA: [GB], sideB: ["France"], start: date, status: "active" };
const game = (more = {}) => ({ regionOwnershipOverrides, person: { home: GB, at: GB }, character: { fortuneStat: "fortune" }, countryStats: { [player]: { customStats: { fortune: 2e6 } } }, wars: [war], ...more });
const say = (world, line) => fileReligionReply(world, `At once.\n[RELIGION] ${line}`, when);
const FOUND = "found | New Dawn | London | teaches: Be kind";
const many = () => { const { world } = say(game(), FOUND); return { ...world, religions: { founded: [{ ...world.religions.founded[0], by: Object.fromEntries(provincesOf(world).filter((one) => one.country === GB).map(({ id }) => [id, Math.round(peopleOf(world, id, date) / 50)])) }] } }; };

test("it is told what a skip is told, and the very words the owner said yes to", () => {
  const { world } = say(game(), FOUND), told = advisorReligionBlock(world, GB, when), facts = religionFacts(world, GB, { date });
  assert.ok(told.startsWith(facts) && skipReligionBlock(world, GB, { date }).startsWith(facts));
  assert.match(facts, /^Religion in the United Kingdom: Christianity 64%.*\nThe player founded New Dawn in London in May 2016: .* What it teaches: Be kind$/);
  assert.equal(told.slice(facts.length + 1), "When the player says to do something for a religion, add the line for it: [RELIGION] found | name | place | teaches: up to 300 characters. [RELIGION] begin | name | place. [RELIGION] worship | name | place. [RELIGION] side | name | vote | side. [RELIGION] fight | name | war | country | beside: side. [RELIGION] peace | name | war. Never add one the player didn't ask for.");
  assert.equal(advisorReligionBlock({}, GB, when), "");
});

test("each of its lines does what the button on the map does, and is taken out of what he reads", () => {
  const found = say(game(), FOUND);
  assert.deepEqual([found.reply, found.notes], ["At once.", ["You founded New Dawn, in London"]]);
  assert.deepEqual(religionsOf(found.world).founded.map(({ name, teaches, at }) => [name, teaches, at]), [["New Dawn", "Be kind", LONDON]]);
  assert.ok(followersOf(say(found.world, "begin | New Dawn | Scotland").world, KEY) > followersOf(found.world, KEY));
  const world = many(), built = say(world, "worship | New Dawn | London");
  assert.match(built.notes[0], /a place of worship in London/); assert.equal(built.world.countryStats[player].customStats.fortune, 1.5e6);
  const vote = openVotes(world, { date, beats }).find((one) => one.country === GB), sided = say(world, `side | New Dawn | ${vote.name} | ${vote.sides[0].name}`);
  assert.equal(openVotes(sided.world, { date, beats }).find((one) => one.id === vote.id).pushes.length, 1);
  const called = say(world, `fight | New Dawn | The Channel War | ${GB} | beside: France`);
  assert.deepEqual(called.world.warOrders.map((one) => [one.country, one.thousands]), [["France", fightersIn(world, KEY, GB) / 1000]]);
  assert.equal(calmedOn(say(world, "peace | Christianity | the channel war").world, "w1", date), 1);
});

test("a place with its country, a vote with its \"the\" and a full stop are read", () => {
  const { world } = say(game(), "found | New Dawn | London, UK."), vote = openVotes(world, { date, beats }).find((one) => one.country === GB);
  assert.equal(religionsOf(world).founded[0].at, LONDON);
  assert.equal(openVotes(say(world, `side | New Dawn | the ${vote.name} | ${vote.sides[0].name}.`).world, { date, beats }).find((one) => one.id === vote.id).pushes.length, 1);
  assert.equal(say(many(), "fight | New Dawn | The Channel War | the UK | beside: France").world.warOrders.length, 1);
});

test("what can't be done changes nothing and is said", () => {
  const world = many();
  for (const [line, why] of [["found | Islam | London", /already/], ["found | Another | Nowhere at all", /isn't a place/], ["begin | No Such Faith | London", /no religion called/], ["worship | New Dawn | Nowhere at all", /isn't a place/], ["side | New Dawn | No vote | Yes", /isn't open/], ["fight | New Dawn | No war | France | beside: France", /isn't there/], ["peace | New Dawn | The Channel War", /both sides/], ["dance | New Dawn", /couldn't be read/]]) {
    const done = say(world, line);
    assert.equal(done.world, world, line); assert.equal(done.changed, false); assert.match(done.reply, why, line);
  }
  const plain = "[ARMY] do: hold\nReligion was much talked about.";
  assert.deepEqual(fileReligionReply(world, plain, when), { world, changed: false, notes: [], reply: plain });
});

test("through the chat's own filing: his Advisor's is done and undone, a leader's or a skip's is not", async () => {
  const line = `[RELIGION] ${FOUND}`, world = game(), bundle = { country: player, gameDate: date, round: 1 };
  assert.deepEqual(recordLinesOf(line), [line]);
  const told = async (options) => (await prepareHouseholdFiling(`At once.\n${line}`, options, bundle))(world);
  const done = await told({ advisor: true });
  assert.equal(done.reply.trim(), "At once."); assert.equal(religionsOf(done.world).founded.length, 1);
  const kept = withRecordChange(world, done.world, { source: "Advisor", date, round: 1, player });
  assert.equal(undoRecordChange(kept, kept.recordChanges.at(-1).id).world.religions, undefined);
  for (const options of [{ advisor: false, speaker: "David Cameron" }, { advisor: true, fromSkip: true }]) assert.equal(religionsOf((await told(options)).world).founded.length, 0);
});
