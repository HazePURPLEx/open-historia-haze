/*! Open Historia — a country's news, once it is his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { settleBusiness } from "../businessDays.js";
import { normalizeCharacter } from "../character.js";
import { runDays } from "../countryDays.js";
import { headOf } from "../countryParts.js";
import { sumsOf } from "../countrySums.js";
import { addGameDays } from "../gameDates.js";
import { grown } from "../growing.js";
import { recordChangeFor, undoRecordChange, withRecordChange } from "../recordChanges.js";
import { normalizeVentures, usualOf } from "../ventures.js";
import { advisorVotesBlock, normalizeVotes, openVotes, sharesOf, skipVotesBlock, votesToCome, withPush } from "../votes.js";
import { withYourStatsBegun, yourStatRows } from "../yourStats.js";
import { forSide, sideFor } from "./headlines.js";
import { AGAINST, FOR, readersFrom } from "./news.js";
import { withUse } from "./program.js";
import { netCountries } from "./works.js";

const UK = "United Kingdom", DAY = "2016-05-01", HIM = "Zed Smith", when = { date: DAY };
const beats = [{ id: "cal-2016-06-24-britain-votes-to-leave-the-eu", date: "2016-06-24", title: "Britain Votes to Leave the EU", text: "The United Kingdom votes to leave." }];
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const start = (more = {}) => ({
  person: { home: "Ireland", name: HIM }, character: { ais: [{ id: "c", name: "Atlas", tier: "core", count: 1 }] },
  politicalActors: { schemaVersion: 1, byPolity: Object.fromEntries([UK, "Ireland", "Spain"].map((name) => [name, { polityName: name, government: { approval: 42, stability: 80, headOfGovernment: "David Cameron", rulingPartyIds: [] }, parties: [] }])) },
  net: { on: DAY, ais: ["c"], sites: [{ id: "site-1", town: "Dublin", country: "Ireland", lng: -6, lat: 53, since: DAY }], countries: [UK, "Spain"].map((name) => ({ name, held: { news: "" }, coming: [], notice: 0, caught: null })) }, ...more,
});
const use = (world, to, at = [], date = DAY, country = UK) => ok(withUse(world, { country, systems: ["news"], use: to, at }, { date }));
const vote = (world, date = DAY) => votesToCome(world, UK, { date, beats }).find((one) => one.name === "EU referendum");
const remain = (world) => forSide(vote(world), { name: "Remain" });
const share = (world, date = DAY) => sharesOf(openVotes(world, { date, beats }).find((one) => one.name === "EU referendum"), world).find((side) => side.name === "Remain").share;
const skip = (world, from, days) => JSON.parse(JSON.stringify(runDays(world, { from, to: addGameDays(from, days), beats, wars: false }).world));
const run = (world, cuts) => cuts.reduce(({ world: next, at }, days) => ({ world: skip(next, at, days), at: addGameDays(at, days) }), { world, at: DAY }).world;

test("its headlines move a side of a vote a little every day, about three points in a month, and stop when he stops", () => {
  const was = start(), world = use(was, "control", [remain(was)]), month = skip(world, DAY, 30);
  assert.equal(sideFor(world, { country: UK, at: [remain(was)] }, { date: DAY, beats }).side.name, "Remain");
  assert.ok(Math.abs(share(month) - share(was) - 3) < 0.05, `${share(was)} to ${share(month)}`);
  const to = addGameDays(DAY, 30), ended = use(month, "", [], to);
  assert.ok(Math.abs(share(skip(ended, to, 10)) - share(month)) < 0.01, "what it gained stays, and no more comes");
  const other = use(was, "control", []); assert.ok(Math.abs(share(skip(other, DAY, 30)) - share(was)) < 0.01, "pointed at nothing, it moves nothing");
});

test("a long skip and many short ones leave the vote the same, and the count at its end", () => {
  const was = start(), world = use(was, "control", [remain(was)]);
  for (const cuts of [[1, 2, 27], Array(30).fill(1), [15, 15]]) assert.deepEqual(run(world, cuts).votes, skip(world, DAY, 30).votes, String(cuts));
  const counted = skip(world, DAY, 60), left = skip(was, DAY, 60), of = (at) => at.votes.find((one) => one.id === "eu-referendum-2016").result;
  assert.equal(of(left).side, "Leave"); assert.equal(of(counted).side, "Remain", "five points in seven weeks turn it");
});

test("the story and the Advisor are told of none of it: where the vote stands is all that differs", () => {
  const was = start({ person: { home: UK, name: HIM } }), month = skip(use(was, "control", [remain(was)]), DAY, 30), plain = skip(was, DAY, 30), date = addGameDays(DAY, 30);
  const bare = (text) => text.replace(/\d+\.\d+/g, "0.0");
  for (const said of [(at) => skipVotesBlock(at, { from: date, to: addGameDays(date, 20), beats }), (at) => advisorVotesBlock(at, { date, beats })]) { assert.equal(bare(said(month)), bare(said(plain))); assert.ok(!/headlines/i.test(said(month))); }
  const abroad = start(), moved = skip(use(abroad, "control", [remain(abroad)]), DAY, 30);
  assert.equal(advisorVotesBlock(moved, { date, beats }), advisorVotesBlock(skip(abroad, DAY, 30), { date, beats }), "and abroad it makes no vote his to be told of");
  const mine = (at) => withYourStatsBegun({ ...at, person: { ...at.person, stats: yourStatRows(), values: {} } }), grew = (at) => grown(mine(was), mine(at), { from: DAY, to: date, player: HIM }).grew;
  assert.deepEqual(grew(month), grew(plain), "and it counts as nothing he did by himself");
});

test("what he pushes himself stands beside it, and a save keeps the two apart", () => {
  const was = start(), month = skip(use(was, "control", [remain(was)]), DAY, 30), date = addGameDays(DAY, 30);
  const both = ok(withPush(month, { side: "Remain", size: "small", what: "a speech" }, { date, open: openVotes(month, { date, beats }) }));
  const kept = normalizeVotes(JSON.parse(JSON.stringify(both.votes))).find((one) => one.id === "eu-referendum-2016").pushes;
  assert.deepEqual(kept.map((one) => [one.what, one.net === true]), [["The headlines in the United Kingdom", true], ["a speech", false]]);
});

test("pointed at its government they lift or lower Support, and chaos costs it more", () => {
  const support = (world) => headOf(sumsOf(skip(world, DAY, 60), UK)?.now, "support"), left = headOf(sumsOf(skip(use(start(), "control", [FOR]), DAY, 1), UK).start, "support");
  assert.ok(support(use(start(), "control", [FOR])) > left + 2); assert.ok(support(use(start(), "control", [AGAINST])) < left - 2);
  assert.deepEqual(netCountries(use(start(), "control", [])), [], "nothing chosen, nothing done");
  const chaos = sumsOf(skip(use(start(), "chaos"), DAY, 60), UK); for (const head of ["support", "stability"]) assert.ok(headOf(chaos.now, head) < headOf(chaos.start, head) - 1, head);
});

const firm = (more = {}) => ({ id: "v1", name: "Chatter", kind: "app", stage: "launched", owner: "Nova Ltd", audience: 20000, quality: 80, auto: true, started: "2016-01-01", ...usualOf("app"), crowd: true, ...more });
const books = (world, cuts) => cuts.reduce(({ world: next, at }, days) => { const to = addGameDays(at, days); return { world: JSON.parse(JSON.stringify(settleBusiness(next, HIM, { from: at, to }).world)), at: to }; }, { world, at: DAY }).world;
const audience = (world) => world.ventures.ventures[0].audience;
test("siphoned, its readers come to his companies, by how big the country is, whatever the skips are cut into", () => {
  assert.equal(readersFrom([]), 1); assert.equal(readersFrom([UK]), 1.25); assert.ok(readersFrom([UK, "United States"]) > 1.6);
  const was = start({ ventures: normalizeVentures({ ventures: [firm()] }), character: { ...normalizeCharacter({ businesses: [{ name: "Nova Ltd", account: "yes", bank: 9000000, stake: 100 }], settings: {} }), ais: start().character.ais } }), world = use(was, "siphon"), gained = (at) => audience(books(at, [31])) - 20000;
  assert.ok(gained(was) > 0); const more = gained(world) / gained(was); assert.ok(more > 1.1 && more < 1.6, `${more}: ${gained(was)} and ${gained(world)}`);
  assert.equal(audience(books(world, [7, 7, 7, 10])), audience(books(world, [31]))); assert.deepEqual(books(world, [31]).net, world.net);
  assert.equal(gained(use(world, "")), gained(was), "and no more of them come once he stops");
});

test("Undo puts back what its headlines were pointed at, and the record names it", () => {
  const was = start(), world = use(was, "control", [remain(was)]), kept = JSON.parse(JSON.stringify(withRecordChange(was, world, { id: "one" }))), next = withRecordChange(kept, use(kept, "control", [FOR]), { id: "two" });
  assert.deepEqual(recordChangeFor(next, { id: "two" }).notes, [`United Kingdom: the news, now asking for: ${FOR}`]);
  const undone = undoRecordChange(next, "two"); assert.deepEqual((undone.world || undone).net, kept.net);
});
