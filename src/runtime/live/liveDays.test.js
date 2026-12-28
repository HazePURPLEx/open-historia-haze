/*! Open Historia — time that runs by itself: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/live/liveDays.test.js
// (That a stretch comes to the same as a quiet skip of the same days is held by tools/live-time/same-as-a-skip.mjs, on a whole game.)
import test from "node:test";
import assert from "node:assert/strict";
import { LATER_YEARS } from "../laterYears.js";
import { landOf, landRead, landSent } from "../warLand.js";
import { openVotes, withPush } from "../votes.js";
import { makeChain } from "./liveChain.js";
import { liveDays, nextStretch } from "./liveDays.js";

const UK = "United Kingdom", HIM = "Rowan Marsh";
const BOMBING = { id: "cal-2016-06-12-somewhere", date: "2016-06-12", title: "Something Happens Abroad", text: "Forty are hurt. [Unless events in play have already made this impossible.]" };
const LEAVES = LATER_YEARS.filter((beat) => beat.date < "2016-12-31");
const RESIGNS = { id: "cal-2016-06-24-britain-votes-to-leave-the-eu", date: "2016-06-24", title: "Cameron to Resign After the Leave Vote", text: "He goes. [For the AI.]" }, MAY = { id: "cal-2016-07-13-theresa-may-becomes-prime-minister", date: "2016-07-13", title: "Theresa May Becomes Prime Minister", text: "She leads." };
const beats = [BOMBING, RESIGNS, MAY, ...LEAVES];
const party = (id, name, shortName, percent, more = {}) => ({ id, name, shortName, support: { percent, basis: "generated-estimate" }, ...more });
const world = (more = {}) => ({
  person: { name: HIM, home: UK }, character: { identities: [] }, polityOverrides: {},
  politicalActors: { schemaVersion: 6, byPolity: { [UK]: {
    polityKey: UK, politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, leader: { name: "David Cameron", title: "Prime Minister" },
    government: { headOfGovernment: { name: "David Cameron", title: "Prime Minister" }, headOfState: "Queen Elizabeth II", rulingPartyIds: ["conservative-party"], approval: 42, stability: 72 },
    parties: [party("conservative-party", "Conservative and Unionist Party", "Conservatives", 37, { ruling: true }), party("labour-party", "Labour Party", "Labour", 30)],
  } } }, ...more,
});
const game = (date, round = 1) => ({ country: HIM, gameDate: date, startDate: "2016-01-01", round });
const days = (w, from, to, more = {}) => liveDays({ world: w, game: game(from, more.at || 1) }, { to, beats, ...more });
const plain = (value) => JSON.parse(JSON.stringify(value));

test("a stretch ends where the companies do their books, or on the day of a vote", () => {
  const next = (from, more) => nextStretch(world(), { from, beats, player: HIM, ...more });
  assert.equal(next("2016-06-02").to, "2016-06-08");
  assert.deepEqual([next("2016-06-22").to, next("2016-06-22").stops?.name], ["2016-06-23", "EU referendum"]);
  assert.equal(next("2016-07-03", { month: true }).to, "2016-08-01");
  assert.equal(next("2016-12-24", { month: true }).to, "2017-01-01");
  assert.equal(next("2016-06-02", { month: true }).to, "2016-06-23", "a month stops for a vote as well");
});

test("the calendar is told in plain words, on its day, once", () => {
  const ran = days(world(), "2016-06-08", "2016-06-15"), told = ran.events.find((event) => event.scriptedBeat === BOMBING.id);
  assert.deepEqual([told.date, told.description], ["2016-06-12", "Forty are hurt."]);
  assert.equal(ran.game.scriptedEventState[BOMBING.id].outcome, "fired");
  const again = liveDays({ world: ran.world, game: { ...ran.game, gameDate: "2016-06-10" } }, { to: "2016-06-15", beats });
  assert.equal(again.events.filter((event) => event.scriptedBeat === BOMBING.id).length, 0);
  assert.ok(ran.events.every((event) => event.id));
});

test("a vote he swayed comes out his way, and what followed the real result doesn't", () => {
  const titles = (ran) => ran.events.map((event) => event.title).join(" | ");
  const as = days(world(), "2016-06-01", "2016-07-15");
  assert.match(titles(as), /votes to leave.*Cameron to Resign.*Theresa May Becomes/);
  let pushed = world();
  for (const date of ["2016-05-01", "2016-05-10", "2016-05-20"]) { const row = withPush(pushed, { vote: "EU referendum", side: "Remain", size: "huge", what: "A speech" }, { date, open: openVotes(pushed, { date, beats }) }); assert.equal(row.problem, undefined); pushed = row.world; }
  const stays = titles(days(pushed, "2016-06-01", "2016-07-15"));
  assert.match(stays, /votes to (stay|remain)/i);
  assert.doesNotMatch(stays, /Resign|Theresa May/);
});

test("a round is one entry in the history, however many stretches it took", () => {
  const first = days(world({ simulationHistory: [{ mode: "jump", round: 4, date: "2016-05-01" }] }), "2016-06-01", "2016-06-08", { at: 4 });
  assert.deepEqual([first.game.round, first.world.simulationHistory.length], [5, 2]);
  const second = liveDays(first, { to: "2016-06-15", beats, round: 5 }), [row] = second.world.simulationHistory;
  assert.deepEqual([second.game.round, second.world.simulationHistory.length, row.mode, row.fromDate, row.toDate], [5, 2, "live", "2016-06-01", "2016-06-15"]);
  assert.ok(row.eventIds.length >= 1);
  const third = liveDays(second, { to: "2016-06-22", beats });
  assert.deepEqual([third.game.round, third.world.simulationHistory.length], [6, 3]);
});

test("the days ahead: paused within a stretch, it stands on that day, as if only those days had been worked out", async () => {
  const chain = makeChain(), begin = { world: world(), game: game("2016-06-01"), given: { beats }, fresh: true };
  await chain("begin", begin);
  assert.equal((await chain("next")).to, "2016-06-08");
  assert.equal((await chain("next")).to, "2016-06-15");
  await chain("land", { to: "2016-06-08" });
  assert.deepEqual(await chain("land", { to: "2016-06-11" }), { date: "2016-06-11" });
  const took = await chain("take");
  assert.deepEqual([took.game.gameDate, took.game.round, took.world.simulationHistory[0].fromDate], ["2016-06-11", 2, "2016-06-01"]);
  assert.equal(took.events.length, 0, "what comes on the 12th hasn't come");
  assert.equal((await chain("next")).to, "2016-06-15", "and it goes on from there");
  await chain("land", { to: "2016-06-15" });
  assert.deepEqual((await chain("take")).events.map((event) => event.date), ["2016-06-12"], "told once");
});

test("what he did meanwhile: begun again on top of it, in the same round", async () => {
  const chain = makeChain();
  await chain("begin", { world: world(), game: game("2016-06-01"), given: { beats }, fresh: true });
  await chain("next"); await chain("land", { to: "2016-06-08" });
  const saved = await chain("take"), his = { ...world(), ...plain(saved.world), notes: ["his own"] };
  await chain("begin", { world: his, game: { ...game("2016-06-01"), ...saved.game } });
  await chain("next"); await chain("land", { to: "2016-06-15" });
  const took = await chain("take");
  assert.deepEqual([took.game.round, took.world.simulationHistory.length, took.world.simulationHistory[0].fromDate, "notes" in took.world], [2, 1, "2016-06-01", false]);
});

test("the land of the wars goes to the worker and comes out the same", () => {
  const square = (id, x) => ({ properties: { id, name: id }, geometry: { type: "Polygon", coordinates: [[[x, 0], [x + 1, 0], [x + 1, 1], [x, 1], [x, 0]]] } });
  const land = landOf({ features: [square("A", 0), square("B", 1)] }, [{ name: "Seat", capital: true, lng: 0.5, lat: 0.5, population: 900000 }]), read = landRead(plain(landSent(land)));
  assert.deepEqual([read.ids, read.at("A"), read.seats], [land.ids, land.at("A"), land.seats]);
  assert.equal(landRead(landSent(null)), null);
});
