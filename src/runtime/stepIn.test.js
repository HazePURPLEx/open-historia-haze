import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { normalizeScriptedEvents } from "../../server/gameFeatures.js";
import { runDays } from "./countryDays.js";
import { withLaterYears } from "./laterYears.js";
import { withRule } from "./rules/builtIn.js";
import { offers, withStepIn } from "./stepIn.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { withRecord } from "./household.js";
import { withSeat } from "./theHouse.js";
import { putOnWeb } from "./theWeb.js";
import { membersNow } from "./theUnion.js";
import { feelingOf } from "./countrySums.js";
import { advisorVotesBlock, fileVoteReply, openVotes, skipVotesBlock, splitVoteLines, votesMoved, voteCards, voteThatStops } from "./votes.js";
import { homeNow } from "./countryNow.js";
import { normalizeWorldState } from "./gameState.js";
import { ledBy } from "./races.js";
import { fortuneOf, withMoneyIn } from "./character.js";

const UK = "United Kingdom", REF = "eu-referendum-2016", player = "Alex";
const pack = JSON.parse(fs.readFileSync(new URL("../../server/seed/bundled/rise-to-power/scenario.json", import.meta.url), "utf8"));
const beats = withLaterYears({ scriptedEvents: normalizeScriptedEvents(pack.scenario.features.worldDirection.scriptedEvents) }, { life: true }).scriptedEvents;
const start = ({ fortune = 1e9 } = {}) => withMoneyIn(normalizeWorldState(structuredClone(pack.data.world)), player, { amount: fortune, text: "Test" }).world;
const about = (date, side, more = {}) => ({ side, date, beats, player, ...more });
// The days to `to`, stopping where a skip would; `steps`: { "<vote>": [[key, side]] }, done the day after the vote before it.
const live = (world, steps = {}, to = "2021-01-05", from = "2016-06-01") => {
  const events = [], stops = [];
  for (let day = from; day !== to;) {
    for (const { id } of openVotes(world, { date: day, to, beats, mps: true })) for (const [key, side] of steps[id] || []) {
      const opens = openVotes(world, { date: day, beats, mps: true }).some((vote) => vote.id === id) ? day : beats.find((beat) => beat.id === id).vote.opens;
      const done = withStepIn(world, id, key, about(opens, side)); assert.equal(done.problem, undefined, `${id} ${key}`); world = done.world;
      steps = { ...steps, [id]: steps[id].slice(1) };
    }
    const stop = voteThatStops(world, { from: day, to, beats }), until = stop ? stop.date : to, ran = runDays(world, { from: day, to: until, beats, fired: {} });
    world = ran.world; events.push(...ran.events); if (stop) stops.push(until); day = until;
  }
  return { world, stops, titles: events.filter((event) => event.vote || /leaves the European/.test(event.title)).map((event) => `${event.date} ${event.title}`), events, inIt: membersNow(world).includes(UK) };
};

test("left alone, Brexit goes as it really did", () => {
  const { world, titles, events, stops, inIt } = live(start());
  assert.deepEqual(titles.filter((title) => /EU|Europ|MPs/.test(title)), [
    "2016-06-23 Britain votes to leave the European Union", "2017-02-08 MPs agree to start leaving the EU", "2019-01-15 MPs throw out the EU deal", "2019-03-13 MPs rule out leaving the EU without a deal",
    "2019-04-01 MPs refuse a customs union with the EU", "2019-04-01 MPs refuse a second referendum", "2020-01-09 MPs pass the bill to leave the EU", "2020-01-31 Britain leaves the European Union", "2020-12-30 MPs pass the trade deal with the EU",
  ]);
  const said = events.map((event) => event.description).join("\n");
  for (const count of ["494 to 122", "432 to 202", "312 to 308", "276 to 273", "292 to 280", "330 to 231", "521 to 73"]) assert.ok(said.includes(count), count);
  assert.ok(!inIt && stops.includes("2019-03-13")); assert.equal(world.votes.filter((vote) => vote.def).length, 7);
});
test("each vote turned by the least the page says, and none by one less", () => {
  const ends = [
    ["brexit-article-50", "never-starts", 187, "Against", true, "MPs refuse to start leaving the EU"], ["brexit-first-deal", "passes", 116, "For", false, "MPs accept the EU deal"], ["brexit-no-deal", "no-deal", 3, "Against", false, "Britain is to leave the EU without a deal"],
    ["brexit-customs-union", "close", 2, "For", false, "MPs choose to stay close to the EU"], ["brexit-ask-again", "asked", 7, "For", true, "The country is to vote on the EU again"], ["brexit-withdrawal-bill", "falls", 50, "Against", false, "MPs throw out the bill to leave the EU"], ["brexit-trade-deal", "falls", 225, "Against", false, "MPs throw out the trade deal with the EU"],
  ];
  let before = live(start(), {}, "2017-01-27").world, from = "2017-01-27";
  for (const [id, , mps, side, inIt, title] of ends) {
    const { date, vote } = beats.find((beat) => beat.id === id), opens = vote.opens > from ? vote.opens : from;
    before = live(before, {}, opens, from).world; from = opens;
    assert.deepEqual(offers(before, id, about(opens, side)).need, { side, mps }, id);
    const turned = (n) => { let world = before; for (let left = n; left > 0;) { const step = left >= 10 ? 10 : left >= 3 ? 3 : 1; world = withStepIn(world, id, `mps-${step}`, about(opens, side)).world; left -= step; } return live(world, {}, "2021-01-05", opens); };
    const after = turned(mps); assert.ok(after.titles.some((said) => said.startsWith(date) && said.endsWith(title)), id); assert.equal(after.inIt, inIt, id);
    assert.ok(!turned(mps - 1).titles.some((said) => said.endsWith(title)), `${id} by one less`);
  }
});
test("where Britain stays, nothing of leaving is voted on or told, and how it leaves is what it costs", () => {
  const stays = live(start(), { [REF]: [["money-5", "Remain"], ["money-5", "Remain"]] });
  assert.ok(stays.inIt); assert.deepEqual(stays.titles.filter((title) => /EU|Europ|MPs/.test(title)), ["2016-06-23 Britain votes to stay in the European Union"]);
  const growth = (world) => world.countrySums.find((one) => one.country === UK), left = live(start()), ends = { "brexit-no-deal": "Against", "brexit-customs-union": "For" };
  const by = Object.fromEntries(Object.entries(ends).map(([id, side]) => [id, live(start(), { [id]: [["mps-3", side]] }, "2019-07-01").world])), plain = live(start(), {}, "2019-07-01").world;
  const economy = (world) => feelingOf(world, UK) && growth(world).now.growth;
  assert.ok(economy(by["brexit-no-deal"]) < economy(plain) && economy(plain) < economy(by["brexit-customs-union"])); assert.ok(!left.inIt);
});
test("the second referendum begins at 52 to 48 and goes either way", () => {
  const again = { "brexit-ask-again": [["mps-10", "For"]] };
  assert.ok(live(start(), again).titles.includes("2019-10-17 Britain votes to stay in the EU after all"));
  const leave = live(start(), { ...again, "brexit-second-referendum": [["money-20", "Leave"]] });
  assert.ok(leave.titles.includes("2019-10-31 Britain leaves the European Union") && !leave.inIt);
});
test("a button does what it shows: money, openly or in secret, as often as he likes", () => {
  let world = start(); const day = "2016-06-01", shown = offers(world, REF, about(day, "Remain"));
  assert.deepEqual(shown.money.map(({ name, points }) => [name, points]), [["£1m", 0.2], ["£5m", 1], ["£20m", 4]]);
  for (const [key, secret] of [["money-1"], ["money-5"], ["money-5", true], ["money-20"]]) world = withStepIn(world, REF, key, about(day, "Remain", { secret })).world;
  assert.deepEqual(world.votes[0].pushes.map(({ points, what, secret = false }) => [points, what, secret]), [[5.2, "£26m for the campaign", false], [1, "£5m for the campaign", true]]);
  assert.equal(voteCards(world, { date: day, beats })[0].sides[0].share, "54.3"); assert.equal(fortuneOf(start(), player) - fortuneOf(world, player), 31e6);
  const more = withStepIn(world, REF, "money-5", about(day, "Remain")).world; assert.deepEqual(votesMoved(world.votes, more.votes), ["EU referendum: Remain +1 (£31m for the campaign in all)"]);
  assert.equal(withStepIn(start({ fortune: 2e6 }), REF, "money-5", about(day, "Remain")).problem, "You don't have that much.");
});
test("a company speaks up once, by its customers there; not where MPs vote", () => {
  const firm = (id, audience, more = {}) => ({ id, name: id, kind: "app", stage: "growing", audience, ...more }), world = { ...start(), ventures: { ventures: [firm("Small", 900), firm("Air", 3e6), firm("Wide", 2e8), firm("Far", 5e7, { country: "Germany" })] } }, on = about("2016-06-01", "Remain");
  assert.deepEqual(offers(world, REF, on).companies.map(({ name, points }) => [name, points]), [["Wide", 4], ["Air", 1], ["Small", 0.5]]);
  const once = withStepIn(world, REF, "Air", on).world; assert.equal(once.votes[0].pushes[0].points, 1); assert.equal(withStepIn(once, REF, "Air", on).problem, "It has spoken up.");
  const later = live(world, {}, "2017-01-27").world; assert.deepEqual(offers(later, "brexit-article-50", about("2017-01-27", "For")).companies, []);
});
test("a channel speaks up in a vote once a month, each time by its customers", () => {
  const world = { ...start(), ventures: { ventures: [{ id: "Radio", name: "Radio", kind: "podcast", stage: "growing", audience: 3e6 }] } }, once = withStepIn(world, REF, "Radio", about("2016-05-10", "Remain")).world;
  assert.equal(withStepIn(once, REF, "Radio", about("2016-05-31", "Remain")).problem, "It has spoken this month."); const twice = withStepIn(once, REF, "Radio", about("2016-06-01", "Remain")).world;
  assert.deepEqual(twice.votes[0].pushes.map(({ date, points }) => [date, points]), [["2016-05-10", 1], ["2016-06-01", 1]]); assert.equal(withStepIn(twice, REF, "Radio", about("2016-06-02", "Remain")).problem, "It has spoken this month.");
});
test("force: with too little behind him it is refused; who leads the country decides", () => {
  const world = start(), on = about("2016-06-01", "Remain"), [force] = offers(world, REF, on).force;
  assert.ok(force.takes > force.behind); assert.match(withStepIn(world, REF, "force", on).problem, /You need more behind you/);
  const leads = ledBy(world, UK, player);
  assert.ok(offers(leads, REF, on).force[0].leads); const done = live(withStepIn(leads, REF, "force", on).world); assert.ok(done.inIt);
});
test("politicians of his in the Commons vote as he asks, once; the Lords have no vote in it", () => {
  const women = ["Ada One", "Ada Two"].map((name, n) => ({ id: `ada-${n}`, name, class: "politics", level: 3, step: 9, place: { country: UK } })), opens = "2019-02-26", later = live(start(), {}, opens).world, before = { ...later, character: { ...later.character, born: "1980-01-01" } };
  const world = women.reduce((w, { id, name }) => { const known = { ...w, circle: { ...w.circle, people: [...(w.circle?.people || []), { id, name, group: "people", born: "1980-02-02" }] } }, on = putOnWeb(known, name, { class: "politics", level: 3, place: UK }, { date: opens }); assert.equal(on.problem, ""); return { ...on.world, household: withRecord(on.world.household, "lovers", { name, status: "ongoing", firstNight: "2016-01-10" }) }; }, before);
  const seated = withSeat(withSeat(world, "Ada One", { house: "House of Commons", party: "labour-party" }, { date: opens }).world, "Ada Two", { house: "House of Lords", party: "labour-party" }, { date: opens }).world;
  const on = about(opens, "Against"), [one] = offers(seated, "brexit-no-deal", on).politicians; assert.deepEqual([one.votes, one.mps, one.house], [5, 5, "House of Commons"]);
  const done = withStepIn(seated, "brexit-no-deal", "politicians", on).world; assert.match(withStepIn(done, "brexit-no-deal", "politicians", on).problem, /vote as you asked/); assert.ok(live(done, {}, "2019-04-02", opens).titles.includes("2019-03-13 Britain is to leave the EU without a deal"));
});
test("every figure is his to change, and a deleted one is a way that is gone", () => {
  const on = about("2016-06-01", "Remain"), with_ = (id, text) => ({ ...start(), builtInRules: withRule({}, id, text) });
  assert.equal(offers(with_("v-point", "10"), REF, on).money[1].points, 0.5); assert.deepEqual(offers(with_("v-point", ""), REF, on).money, []); assert.deepEqual(offers(with_("v-force", ""), REF, on).force, []);
});
test("the AI is told of a vote its scenario wrote while it is open and just after it is counted, and nowhere but in the list of votes", () => {
  const told = (world, date, to) => [skipVotesBlock(world, { from: date, to, beats }), advisorVotesBlock(world, { date, beats })];
  const world = live(start(), {}, "2019-03-07").world, [skip, chat] = told(world, "2019-03-07", "2019-04-02");
  assert.ok(skip.includes("Rule out leaving without a deal, 13 March 2019: For 50.3, Against 49.7. Only its MPs vote: For 312, Against 308."));
  for (const block of [skip, chat]) assert.ok(block.includes("Settled on 15 January 2019, The government's EU deal: For 31.9, Against 68.1. Only its MPs vote: For 202, Against 432.\n"));
  assert.ok(!/without a deal|EU deal/.test(told(live(start(), {}, "2018-01-01").world, "2018-01-01", "2018-02-01").join("")), "none before it is called");
  const later = live(world, {}, "2019-07-01", "2019-03-07").world; assert.ok(!/without a deal|EU deal/.test(told(later, "2019-07-01", "2019-08-01").join("")), "none once it is long over");
  const abroad = { ...world, person: { ...world.person, home: "France" } };
  assert.equal(homeNow(abroad), "France"); assert.ok(!/without a deal|EU deal/.test(told(abroad, "2019-03-07", "2019-04-02").join("")), "nor where he lives abroad and has had no hand in it");
});
test("what he types moves a vote only MPs vote in, by an Action or in the chat", () => {
  const world = live(start(), {}, "2019-03-07").world, line = (size) => `push | vote: Rule out leaving without a deal | side: Against | size: ${size} | what: Won over the doubters | action: a1`;
  const skip = (size) => splitVoteLines(world, [line(size)], { events: [{ date: "2019-03-10", impacts: { actionIds: ["a1"] } }], orders: ["a1"], from: "2019-03-07", to: "2019-03-20", beats, player });
  for (const size of ["medium", "wins"]) {
    const { pushes, refused } = skip(size); assert.deepEqual(refused, []); assert.equal(pushes.length, 1);
    const ran = runDays(world, { from: "2019-03-07", to: "2019-03-20", beats, fired: {}, given: { pushes } }).world; assert.equal(ran.votes.find((vote) => vote.id === "brexit-no-deal").result.side, "Against", size);
  }
  const said = fileVoteReply(world, "Done.\n[PUSH] vote: Rule out leaving without a deal | side: Against | size: small | what: Rang six MPs | secret: no", { date: "2019-03-07", beats, player });
  const card = voteCards(said.world, { date: "2019-03-07", beats }).find((one) => one.id === "brexit-no-deal"); assert.equal(card.moved.length, 1); assert.ok(card.moved[0].mps >= 1);
});
test("a press is taken back whole: the money and the side", () => {
  const world = start(), done = withStepIn(world, REF, "money-20", about("2016-06-01", "Remain")).world, kept = withRecordChange(world, done, { source: "You (a vote)", date: "2016-06-01", round: 1, player });
  const back = undoRecordChange(kept, kept.recordChanges[0].id).world; assert.equal(fortuneOf(back, player), fortuneOf(world, player)); assert.deepEqual(voteCards(back, { date: "2016-06-01", beats })[0].moved, []);
});
test("a save reads the same without its scenario", () => {
  const world = live(start(), { "brexit-article-50": [["mps-3", "Against"]] }, "2017-01-30").world, bare = voteCards(world, { date: "2017-01-30", beats: [] }), card = voteCards(world, { date: "2017-01-30", beats }).find((one) => one.id === "brexit-article-50");
  assert.deepEqual(bare.find((one) => one.id === "brexit-article-50"), card); assert.deepEqual(card.sides.map((side) => side.electors), [491, 125]);
});
