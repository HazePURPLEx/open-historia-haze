// Votes he can swing (votes.js). Run with: node --test src/runtime/votes.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { leaderOf } from "./leadersChanged.js";
import { VOTES, advisorVotesBlock, beatsAfterVotes, beatsUntrue, daysToVote, fileVoteReply, normalizeVotes, numbersSaid, openVotes, reachOf, sharesOf, skipVotesBlock, splitVoteLines, voteCards, voteThatStops, votedHere, votesOf, votesTold, weighed, withPush, withVoteOffices } from "./votes.js";
import { runDays } from "./countryDays.js";
import { backTo, withMoment } from "./rewind.js";
import { renamePolityInWorld } from "../../server/polityRename.js";
import { feelingOf } from "./countrySums.js";
import { politicsChanged } from "./politicsTold.js";
import { voteNight } from "./regions/index.js";
import { electorsOf } from "./regions/votesHere.js";
import { truncateTurn } from "../Game/AI/intervene.js";

const KHAN = "cal-2016-05-07-sadiq-khan-elected-mayor-of-london";
const UK = "United Kingdom", LEAVES = "cal-2016-06-24-britain-votes-to-leave-the-eu", MAY = "cal-2016-07-13-theresa-may-becomes-prime-minister";
const beats = [
  { id: LEAVES, date: "2016-06-24", title: "Britain Votes to Leave the EU", text: "The United Kingdom votes to leave. [Unless it was prevented.]" },
  { id: MAY, date: "2016-07-13", title: "Theresa May Becomes Prime Minister", text: "May succeeds Cameron." },
  { id: "cal-2016-07-14-lorry-attack", date: "2016-07-14", title: "Lorry Attack in Nice", text: "A lorry." },
];
// `profile`: how known he is, 0 to 100, as the identity he pushes under where a test needs an exact reach.
const world = (home = UK) => ({
  person: { home }, character: { identities: [{ name: "Ghost", fame: 0 }, { name: "Star", fame: 100 }] },
  politicalActors: { schemaVersion: 1, byPolity: { [UK]: { government: { approval: 42, stability: 80, headOfGovernment: "David Cameron", rulingPartyIds: [] }, parties: [] } } },
});
const push = (w, side, size, more = {}) => withPush(w, { side, size, what: `${side} ${size}`, as: "Ghost", ...more }, { date: "2016-03-01", open: openVotes(w, { date: "2016-03-01", beats: more.beats || beats }), mayWin: more.mayWin });
const over = (w, { pushes = [], stats = [], told = [], ...more } = {}) => runDays(w, { from: "2016-05-01", to: "2016-06-23", beats, given: { pushes, stats, told }, ...more });
const share = (w, name) => Math.round(sharesOf(votesOf(w, beats)[0], w).find((side) => side.name === name).share * 10) / 10;

test("left alone, the vote goes as it really did, and the scenario's own events follow with the real numbers", () => {
  const { world: after, events, settled } = over(world());
  assert.deepEqual(settled[0].result, { date: "2016-06-23", side: "Leave", shares: { Remain: 48.1, Leave: 51.9 } });
  assert.equal(events.length, 1);
  assert.equal(events[0].title, "Britain votes to leave the European Union");
  assert.match(events[0].description, /51\.9% to 48\.1% for Remain/);
  assert.equal(Math.round(feelingOf(after, UK).stability), 74, "and Britain is shaken by it");
  const told = beatsAfterVotes(beats, after);
  assert.deepEqual(told.map((beat) => beat.id), beats.map((beat) => beat.id));
  assert.match(told[0].text, /by 51\.9% to 48\.1%.* \[Unless it was prevented\.\]$/s);
});

test("a large push and three medium ones from a man nobody knows swing it, and what followed the other way is out", () => {
  let w = world();
  for (const [size, what] of [["large", "an advert"], ["medium", "a rally"], ["medium", "vans"], ["medium", "a speech"]]) w = push(w, "Remain", size, { what }).world;
  assert.equal(share(w, "Remain"), 50.6);
  const { world: after, events } = over(w);
  assert.equal(events[0].title, "Britain votes to stay in the European Union");
  assert.deepEqual(beatsAfterVotes(beats, after).map((beat) => beat.id), ["cal-2016-07-14-lorry-attack"]);
  assert.equal(Math.round(feelingOf(after, UK).stability), 80);
  assert.match(skipVotesBlock(after, { from: "2017-06-23", to: "2017-07-01", beats }), /What followed the other way in real life does not happen/, "told for good, as the AI knows the other history");
  const fired = { [MAY]: { outcome: "fired", date: "2016-07-13" } };
  assert.equal(withVoteOffices(after, fired, "2016-07-13"), after, "and Cameron stays");
  assert.match(events[0].description, /stays in the European Union, and David Cameron stays Prime Minister\./);
});

test("the size is one of four words and the side one of the vote's: anything else moves nothing and says so", () => {
  for (const [side, size] of [["Remain", "massive"], ["Remain", "10"], ["Stay", "large"], ["", "large"], ["Remain", "wins"], ["Remain", "constructor"]]) {
    const w = world(), done = push(w, side, size);
    assert.equal(done.world, w, `${side} ${size}`);
    assert.match(done.problem, /nothing moved/);
  }
  assert.match(push(world(), "Remain", "large", { vote: "The Mayor's race" }).problem, /No vote called/);
});

test("how far it carries goes by how known he is, or the name he does it under", () => {
  assert.equal(reachOf(world(), "Ghost"), 0.5);
  assert.equal(reachOf(world(), "Star"), 2);
  assert.equal(votesOf(push(world(), "Leave", "huge", { as: "Star" }).world)[0].pushes[0].points, 8);
});

test("the same thing told twice counts once; both sides can be pushed; an Action that says a side wins decides it", () => {
  let w = push(world(), "Remain", "large").world;
  assert.equal(push(w, "Remain", "large").world, w);
  w = push(w, "Leave", "large").world;
  assert.equal(share(w, "Remain"), 48.1, "one against the other");
  w = push(world(), "Leave", "huge", { as: "Star" }).world;
  w = push(w, "Remain", "wins", { mayWin: true }).world;
  assert.equal(over(w).settled[0].result.side, "Remain");
});

test("a skip ends on the day of a vote where he lives, and nowhere for one he has no part in", () => {
  assert.deepEqual((({ vote, days }) => [vote.id, days])(daysToVote(world(), { from: "2016-05-24", days: 365, beats })), ["eu-referendum-2016", 30]);
  assert.equal(daysToVote(world(), { from: "2016-05-24", days: 7, beats }).days, 7);
  assert.equal(daysToVote(world(), { from: "2016-05-24", days: 0.25, beats }).days, 0.25);
  assert.equal(daysToVote(world(), { from: "2016-06-23", days: 30, beats }).days, 30, "and goes on from the day itself");
  assert.equal(daysToVote(world("France"), { from: "2016-05-24", days: 365, beats }).days, 365);
  assert.ok(voteThatStops(push(world("France"), "Leave", "small").world, { from: "2016-05-24", to: "2016-07-01", beats }), "from abroad, once he has had a hand in it");
  assert.equal(over(world("France"), { to: "2016-07-01" }).settled[0].result.side, "Leave", "settled all the same");
  assert.deepEqual(openVotes(world(), { date: "2016-05-24", beats: [] }), [], "a scenario without that event has no such vote");
  assert.equal(skipVotesBlock(world(), { from: "2016-05-24", to: "2016-06-01", beats: [] }), "");
});

test("the calendar holds real votes, each with its sides adding up", () => {
  for (const vote of VOTES) {
    assert.ok(Math.abs(vote.sides.reduce((sum, side) => sum + side.start, 0) - 100) < 0.01, vote.name);
    // (One won by electors has a test of its own, below.)
    if (!vote.takes) assert.equal([...vote.sides].sort((a, b) => b.start - a.start)[0].name, vote.real, `${vote.name}: left alone it goes as it did`);
    assert.deepEqual(Object.keys(vote.told).sort(), vote.sides.filter((side) => !side.rest).map((side) => side.name).sort());
    assert.ok(Object.hasOwn(vote.beats, vote.beat));
  }
});

test("the Mayor of London is the first vote of a new game, and time stops for each in turn", () => {
  const all = [{ id: KHAN, date: "2016-05-07", title: "Sadiq Khan Elected Mayor of London", text: "x" }, ...beats];
  const first = daysToVote(world(), { from: "2016-01-01", days: 365, beats: all });
  assert.deepEqual([first.vote.name, first.days], ["Mayor of London", 125]);
  const may = runDays(world(), { from: "2016-01-01", to: "2016-05-05", beats: all });
  assert.match(may.events[0].description, /Sadiq Khan has won the race for Mayor of London, with 56\.8% to 43\.2% for Zac Goldsmith/);
  assert.equal(beatsAfterVotes(all, may.world).some((beat) => beat.id === KHAN), false, "and it is not told twice");
  assert.equal(daysToVote(may.world, { from: "2016-05-05", days: 365, beats: all }).vote.name, "EU referendum");
  // Each push goes to the vote it names; with two open, one that names none is refused.
  const both = { date: "2016-03-01", open: openVotes(world(), { date: "2016-03-01", beats: all }) };
  assert.match(withPush(world(), { side: "Remain", size: "large", what: "x" }, both).problem, /No vote called/);
  assert.match(withPush(world(), { vote: "Mayor of London", side: "Remain", size: "large", what: "x" }, both).problem, /no side called/);
  const swung = withPush(world(), { vote: "Mayor of London", side: "Zac Goldsmith", size: "wins", what: "x" }, { ...both, mayWin: true }).world;
  assert.equal(runDays(swung, { from: "2016-03-01", to: "2016-05-05", beats: all }).events[0].title, "Zac Goldsmith is elected Mayor of London");
});

test("the referendum has no date until it is called on 20 February", () => {
  assert.match(advisorVotesBlock(world(), { date: "2016-01-05", beats }), /EU referendum, promised, no date yet: Remain 48\.1/);
  assert.match(skipVotesBlock(world(), { from: "2016-01-05", to: "2016-03-05", beats }), /called on 20 February 2016 for 23 June 2016/);
  assert.match(advisorVotesBlock(world(), { date: "2016-02-20", beats }), /EU referendum, 23 June 2016, 124 days off/);
  assert.deepEqual([voteCards(world(), { date: "2016-01-05", beats })[0].called, voteCards(world(), { date: "2016-02-20", beats })[0].called], [false, true]);
});

test("said in a chat, then gone back to before it: the vote is as it was", () => {
  const start = { ...world(), character: { ...world().character, powers: [{ name: "Rewind", act: "back" }] } };
  const kept = withMoment(start, { id: "m1", date: "2016-05-01", text: "I leak the tape", actions: [] });
  const said = fileVoteReply(kept, "Done.\n[PUSH] side: Leave | size: huge | what: a leaked tape", { date: "2016-05-01", beats });
  assert.equal(votesOf(said.world, beats)[0].pushes.length, 1);
  assert.equal(votesOf(backTo(said.world, "m1").world, beats)[0].pushes.length, 0);
});

test("a renamed country keeps its vote; one that is no more holds none, and what would have followed is out", () => {
  const plain = { ...push(world(), "Remain", "large").world, polityOverrides: { [UK]: { code: UK, name: UK, aliases: [], status: "active" } } };
  const begun = runDays(plain, { from: "2016-05-01", to: "2016-05-02", beats }).world;
  const renamed = renamePolityInWorld(begun, UK, "British Republic").world;
  assert.equal(renamed.countrySums[0].country, "British Republic");
  assert.equal(daysToVote(renamed, { from: "2016-05-24", days: 365, beats }).days, 30, "though his home is kept by its old name");
  assert.deepEqual(over(renamed, { from: "2016-05-02" }).events[0].concerns, ["British Republic"]);
  const gone = { ...begun, polityOverrides: { [UK]: { code: UK, name: UK, aliases: [], status: "dissolved" } } };
  assert.equal(voteThatStops(gone, { from: "2016-05-24", to: "2016-07-01", beats }), null);
  assert.deepEqual(over(gone, { from: "2016-05-02" }).events, []);
  assert.deepEqual(beatsAfterVotes(beats, gone).map((beat) => beat.id), ["cal-2016-07-14-lorry-attack"]);
});

test("a result the story was told as a fact stays as told, but for the vote a line of his Action names", () => {
  const abroad = world("France"), whole = { from: "2016-05-01", to: "2016-07-23" };
  const told = votesTold(over(abroad, whole).world, abroad);
  assert.deepEqual(told, [{ id: "eu-referendum-2016", side: "Leave", shares: { Remain: 48.1, Leave: 51.9 } }]);
  // Something else turns the numbers round: the news has already said Leave.
  const up = [{ country: UK, stat: "support", way: "up", size: "huge", what: "a miracle", date: "2016-06-22" }, { country: UK, stat: "support", way: "up", size: "huge", what: "another", date: "2016-06-22" }];
  assert.equal(over(abroad, { ...whole, stats: up }).settled[0].result.side, "Remain");
  assert.equal(over(abroad, { ...whole, stats: up, told }).settled[0].result.side, "Leave");
  const his = weighed(abroad, [{ vote: "EU referendum", side: "Remain", size: "huge", what: "his advert", as: "Star", date: "2016-06-01" }]);
  assert.equal(over(abroad, { ...whole, pushes: his, told }).settled[0].result.side, "Remain");
});

test("a skip in one go and in halves, with the same done in each, come to the same", () => {
  const row = { kind: "push", vote: "EU referendum", side: "Remain", size: "large", what: "an advert", as: "Ghost" };
  const pushes = [{ ...row, date: "2016-02-01" }, { ...row, what: "a rally", date: "2016-05-01" }];
  const stats = [{ country: UK, stat: "support", way: "down", size: "large", what: "a strike", date: "2016-04-02" }];
  const once = over(world(), { from: "2016-01-01", to: "2016-07-23", pushes, stats }).world;
  const cuts = ["2016-01-01", "2016-03-01", "2016-06-23", "2016-07-23"];
  let parts = world();
  for (let i = 1; i < cuts.length; i += 1) {
    const mine = (list) => list.filter((one) => one.date > cuts[i - 1] && one.date <= cuts[i]);
    parts = over(parts, { from: cuts[i - 1], to: cuts[i], pushes: mine(pushes), stats: mine(stats) }).world;
  }
  assert.deepEqual(parts.votes, once.votes);
  assert.deepEqual(parts.countrySums, once.countrySums);
});

test("the result told and the one saved are by the same numbers, however known he is by the end of the skip", () => {
  const pushes = weighed(world(), [{ kind: "push", vote: "EU referendum", side: "Remain", size: "huge", what: "an advert", as: "Ghost", date: "2016-05-02" }]);
  const told = over(world(), { pushes }).settled[0].result;
  const famous = { ...world(), character: { identities: [{ name: "Ghost", fame: 90 }] } };
  assert.deepEqual(over(famous, { pushes }).settled[0].result, told);
});

test("a skip's lines: a vote is moved only by an Action of his that an event carries out", () => {
  const events = [{ date: "2016-05-03", impacts: { actionIds: ["a1"] } }];
  const split = (lines) => splitVoteLines(world(), lines, { events, orders: ["a1", "a2"], from: "2016-05-01", beats });
  const { pushes, stats, rest, refused } = split([
    "push | side: Remain | size: large | what: an advert on every channel | action: a1", "push | side: Leave | size: huge | what: a tabloid | action: none", "push | side: Leave | size: huge | what: another | action: a2",
    "country | part: support | way: down | size: small | why: the rail strikes", "country | part: approval | way: down | size: small | why: x", "country | place: France | part: support | way: down | size: small", "money | amount: 20 | for: lunch",
    "push | side: Stay | size: large | what: an advert | action: a1",
  ]);
  assert.deepEqual(pushes.map(({ vote, side, size, what, date }) => [vote, side, size, what, date]), [["EU referendum", "Remain", "large", "an advert on every channel", "2016-05-03"]]);
  assert.deepEqual(stats.map(({ country, kind, date }) => [country, kind, date]), [[UK, "fades", ""]]);
  assert.deepEqual(rest, ["money | amount: 20 | for: lunch"]);
  assert.deepEqual(refused.map((row) => row.his), [false, false, false, false, true], "and only of his own Action is he told");
  assert.match(refused.at(-1).why, /no side called "Stay"/);
  assert.equal(split(["country | part: stability | way: up | size: large | why: he paid for it | action: a1"]).stats[0].kind, "lasts", "what an Action of his does to a country lasts");
});

test("the Advisor's line is counted and taken out of the reply; one that counts for nothing says so", () => {
  const good = fileVoteReply(world(), "Done, the clip is out.\n[PUSH] vote: EU referendum | side: Leave | size: medium | what: a leaked clip | secret: yes | as: Ghost", { date: "2016-05-01", beats });
  assert.equal(good.reply, "Done, the clip is out.");
  assert.deepEqual(good.notes, ["EU referendum: Leave +0.5 (medium, a leaked clip)"]);
  assert.match(advisorVotesBlock(good.world, { date: "2016-05-02", beats }), /He moved it: Leave, medium: a leaked clip \(nobody knows it was him\)/);
  assert.doesNotMatch(over(good.world).events[0].description, /clip/, "and what nobody knows is not in the news");
  const bad = fileVoteReply(world(), "Done.\n[PUSH] side: Leave | size: enormous", { date: "2016-05-01", beats });
  assert.match(bad.reply, /^Done\.\n\n.*nothing moved/s);
  assert.equal(bad.changed, false);
  const plain = "No line here about the EU referendum, large as it is.";
  assert.equal(fileVoteReply(world(), plain, { date: "2016-05-01", beats }).reply, plain);
});

test("Theresa May takes office when her event has happened, unless he has put someone else in", () => {
  const { world: after } = over(world());
  const fired = { [MAY]: { outcome: "fired", date: "2016-07-13" } };
  assert.equal(withVoteOffices(after, {}, "2016-07-13"), after);
  assert.equal(withVoteOffices(after, fired, "2016-07-12"), after, "on its day, not before");
  const pm = withVoteOffices(after, fired, "2016-07-13").politicalActors.byPolity[UK].government.headOfGovernment;
  assert.equal(pm.name ?? pm, "Theresa May");
  assert.equal(after.politicalActors.byPolity[UK].government.headOfGovernment, "David Cameron", "the world given is not written on");
  after.politicalActors.byPolity[UK].government.headOfGovernment = "Rowan Marsh";
  assert.equal(withVoteOffices(after, fired, "2016-07-13"), after);
});

test("a new Prime Minister starts afresh on the day she takes office, in one skip or two", () => {
  const fired = { [MAY]: { outcome: "fired", date: "2016-07-13" } };
  const go = (w, from, to) => runDays(w, { from, to, beats, fired, given: { pushes: [], stats: [] } }).world;
  const start = over(world(), { stats: [{ country: UK, stat: "support", way: "down", size: "large", what: "a scandal", date: "2016-06-01" }] }).world;
  const one = go(start, "2016-06-23", "2016-08-01"), two = go(go(start, "2016-06-23", "2016-07-13"), "2016-07-13", "2016-08-01");
  assert.deepEqual(one, two);
  assert.deepEqual(one.countrySums[0].log.at(-1), { ...one.countrySums[0].log.at(-1), date: "2016-07-13", what: "a new leader" });
  const that = go(start, "2016-06-23", "2016-07-13");
  assert.ok(Math.abs(that.countrySums[0].now.leader - that.countrySums[0].start.leader) < 1e-9, "from where the last one began");
});

test("where he is Prime Minister himself, nobody resigns or takes over for him, and nothing says Cameron stays", () => {
  const mine = world();
  mine.politicalActors.byPolity[UK].government.headOfGovernment = "Rowan Marsh";
  const left = over(mine).world;
  assert.deepEqual(beatsAfterVotes(beats, left).map((beat) => beat.title), ["The Pound Falls After the Leave Vote", "Lorry Attack in Nice"]);
  let stays = mine;
  for (const what of ["an advert", "a rally", "vans"]) stays = push(stays, "Remain", "large", { what }).world;
  const kept = over(stays);
  assert.equal(kept.settled[0].result.side, "Remain");
  assert.match(kept.events[0].description, /Britain stays in the European Union\./);
  assert.doesNotMatch(kept.events[0].description, /Cameron/);
});

test("stopped before the day, the vote is still to come, with what was done by then", () => {
  const loop = { from: "2016-05-01", to: "2016-06-23", given: { pushes: [{ date: "2016-05-03" }, { date: "2016-06-10" }], stats: [], told: [] } };
  const events = [{ id: "a", date: "2016-05-03" }, { id: "b", date: "2016-06-10" }, { id: "c", date: "2016-06-23" }];
  assert.deepEqual(truncateTurn({ events, loop }, 1, { originDate: "2016-05-01" }).result.loop, { from: "2016-05-01", to: "2016-05-03", given: { pushes: [{ date: "2016-05-03" }], stats: [], told: [] } });
  assert.equal("loop" in truncateTurn({ events }, 1, { originDate: "2016-05-01" }).result, false);
});

test("a number an event sets outright, the card, and a save's bad rows", () => {
  const op = { op: "set-government", polityKey: UK, argsJson: JSON.stringify({ patch: { approval: 90 } }) };
  assert.deepEqual(numbersSaid(world(), [{ impacts: { politicalActorOps: [op, { op: "set-government", polityKey: "France", argsJson: "{\"patch\":{\"approval\":1}}" }, { op: "set-government", argsJson: "{" }] } }], UK), { support: 90 });
  const [card] = voteCards(world(), { date: "2016-05-24", beats });
  assert.deepEqual([card.days, card.won, card.sides[0], card.numbers], [30, "", { name: "Remain", share: "48.1" }, { support: 42, stability: 80 }]);
  const after = over(world()).world;
  assert.equal(voteCards(after, { date: "2016-07-01", beats })[0].won, "Leave");
  assert.deepEqual(voteCards(after, { date: "2016-08-01", beats }), []);
  const all = [{ id: KHAN, date: "2016-05-07", title: "x", text: "x" }, ...beats];
  const may = runDays(world(), { from: "2016-05-01", to: "2016-05-05", beats: all }).world;
  assert.deepEqual(voteCards(may, { date: "2016-05-06", beats: all }).map((one) => one.name), ["EU referendum", "Mayor of London"], "the one to come before the one that is over");
  assert.deepEqual(normalizeVotes([null, { id: "x" }, { id: "eu-referendum-2016", pushes: [{ side: "Leave", size: "vast", points: 3 }], result: { side: "Maybe", date: "2016-06-23" } }]), [{ id: "eu-referendum-2016", pushes: [] }]);
});

test("what the AI is told stays within what he agreed to", () => {
  const w = push(world(), "Remain", "large").world;
  assert.ok(skipVotesBlock(w, { from: "2016-05-24", to: "2016-06-23", beats }).length <= 450);
  assert.ok(skipVotesBlock(w, { from: "2016-05-24", to: "2016-06-01", beats, orders: false }).length <= 250);
});

test("he is Prime Minister by the day May was to be, in the same skip: her event is out; else it stays", () => {
  const w = world();
  w.politicalActors.byPolity[UK].government.headOfGovernment = { name: "David Cameron", title: "Prime Minister" };
  w.politicalActors.byPolity[UK].politicalSystem = { type: "parliamentary_republic", representation: "electoral" };
  const takes = (name, date) => ({ date, title: "In", impacts: { politicalActorOps: [{ op: "replace-leader", polityKey: UK, argsJson: JSON.stringify({ office: "headOfGovernment", leader: { name, title: "Prime Minister" } }) }] } });
  const may = { ...takes("Theresa May", "2016-07-13"), scriptedBeat: MAY };
  assert.deepEqual(beatsUntrue(w, [takes("Rowan Marsh", "2016-07-05"), may]), [MAY]);
  assert.deepEqual(beatsUntrue(w, [may]), []);
  assert.deepEqual(beatsUntrue(w, [may, takes("Rowan Marsh", "2016-07-20")]), [], "after her he takes it from her");
  assert.deepEqual(beatsUntrue(w, [takes("Rowan Marsh", "2016-07-05")]), []);
});

// --- America's, won by electors ---------------------------------------------------------------------------------------------
const US = "United States", TRUMP = "Donald Trump", CLINTON = "Hillary Clinton", US_VOTE = "us-president-2016";
const usBeats = [{ id: "cal-2016-11-08-donald-trump-wins-the-us-election", date: "2016-11-08", title: "Donald Trump Wins the US Election", text: "Trump defeats Clinton." }];
const usGovernment = { approval: 45, stability: 75, headOfState: "Barack Obama", headOfGovernment: "Barack Obama", rulingPartyIds: ["democratic-party"], coalitionPartyIds: ["democratic-party"], coalitionName: "Democratic Administration", nextElection: { status: "scheduled", kind: "head-of-state", earliestDate: "2016-11-08", latestDate: "2016-11-08" } };
const usWorld = (home = UK) => { const one = world(home); one.politicalActors.byPolity[US] = { government: structuredClone(usGovernment), leader: { name: "Barack Obama", title: "President" }, parties: [{ id: "democratic-party", name: "Democratic Party", ruling: true }, { id: "republican-party", name: "Republican Party" }] }; return one; };
const usPush = (w, side, size, more = {}) => withPush(w, { side, size, what: `${side} ${size}`, as: "Ghost", ...more }, { date: "2016-10-01", open: openVotes(w, { date: "2016-10-01", beats: usBeats }), mayWin: true });
const usOver = (w, to = "2016-11-08", given = {}) => runDays(w, { from: "2016-10-01", to, beats: usBeats, given });
const usVote = (w) => votesOf(w, usBeats).find((vote) => vote.id === US_VOTE);

test("left alone, America goes as it did: fewer votes, more states, 306 electors to 232", () => {
  const { world: after, events, settled } = usOver(usWorld());
  assert.deepEqual(settled[0].result, { date: "2016-11-08", side: TRUMP, shares: { [CLINTON]: 48.2, [TRUMP]: 46.1, Others: 5.7 } });
  assert.deepEqual(electorsOf(after, usVote(after), US).count, { [CLINTON]: 232, [TRUMP]: 306 });
  assert.equal(events[0].title, "Donald Trump wins the US election");
  assert.match(events[0].description, /^Donald Trump has won the presidential election in the United States, with 306 electors to 232 for Hillary Clinton, though Hillary Clinton had more votes, 48\.2% to 46\.1%\. He takes office on 20 January 2017\.$/);
  assert.equal(events[0].life, "world", "it isn't his country's");
  assert.deepEqual(politicsChanged(usWorld(), after), ["US presidential election: Donald Trump won, 306 electors to 232."]);
  assert.deepEqual(beatsAfterVotes(usBeats, after), [], "and the calendar's own event of it isn't told as well");
  assert.deepEqual(beatsAfterVotes(usBeats, usWorld()), [], "nor by a skip that ends on the day, before it is counted");
  assert.equal(usOver(usWorld(US)).events[0].life, "country");
  assert.equal(after.politicalActors.byPolity[US].government.nextElection.earliestDate, "2020-11-03", "the next one is four years off");
  assert.equal(votedHere(usWorld(), US, { earliestDate: "2016-11-08", latestDate: "2016-11-08" }, usBeats), true, "nobody else is asked how it went");
  assert.equal(votedHere(after, US, { earliestDate: "2020-11-03", latestDate: "2020-11-03" }, usBeats), false);
});

test("whoever he saw into the White House before it stays there, and the count says so", () => {
  const w = usWorld(), government = w.politicalActors.byPolity[US].government;
  for (const office of ["headOfState", "headOfGovernment"]) government[office] = { name: "Rowan Marsh", title: "President" };
  w.politicalActors.byPolity[US].leader = { name: "Rowan Marsh", title: "President" };
  const { world: after, events } = usOver(w);
  assert.match(events[0].description, /\. Rowan Marsh stays President\.$/);
  assert.equal(leaderOf(runDays(after, { from: "2016-11-08", to: "2017-01-31", beats: usBeats, given: {} }).world, US).name, "Rowan Marsh");
});

test("state by state it is what each state did, and the night calls the plain ones first", () => {
  const { world: after } = usOver(usWorld()), night = voteNight(after, US_VOTE, { beats: usBeats }), at = Object.fromEntries(night.map((row) => [row.name, row.ahead]));
  assert.equal(night.length, 51, "fifty states and the capital: Puerto Rico has no vote");
  assert.deepEqual(["Michigan", "Wisconsin", "Pennsylvania", "Florida", "New Hampshire", "Minnesota", "Maine"].map((name) => at[name]), [TRUMP, TRUMP, TRUMP, TRUMP, CLINTON, CLINTON, CLINTON]);
  assert.deepEqual([night[0].name, night.at(-1).name], ["Washington DC", "Michigan"]);
  assert.deepEqual(night.at(-1).electors, { [CLINTON]: 232, [TRUMP]: 306 });
  assert.ok(night.every((row, n) => !n || row.electors[TRUMP] >= night[n - 1].electors[TRUMP]));
});

test("he can turn it: a little everywhere, or enough in the states that decide it", () => {
  const every = usOver(usPush(usWorld(), CLINTON, "large").world);
  assert.equal(every.settled[0].result.side, CLINTON);
  assert.match(every.events[0].description, /with 278 electors to 260 for Donald Trump and 48\.8% of the votes to 45\.7% for Donald Trump|electors to \d+ for Donald Trump and/);
  // One state alone is not enough, where it was three that decided it; and all he did there stays there.
  const one = usPush(usWorld(), CLINTON, "medium", { in: "Michigan" }).world, count = (w) => electorsOf(w, usVote(w), US).count;
  assert.equal(usVote(one).pushes[0].in, "Michigan");
  assert.deepEqual(count(one), { [CLINTON]: 248, [TRUMP]: 290 });
  const three = ["Pennsylvania", "Wisconsin"].reduce((w, name) => usPush(w, CLINTON, "medium", { in: name, what: name }).world, one);
  assert.deepEqual(count(three), { [CLINTON]: 278, [TRUMP]: 260 });
  assert.equal(usPush(usWorld(), "Others", "large").world.votes, undefined, "nobody pushes for everybody else");
});

test("an Action that says who wins has it so, by electors", () => {
  for (const side of [CLINTON, TRUMP]) {
    const w = usPush(usPush(usWorld(), side === TRUMP ? CLINTON : TRUMP, "huge").world, side, "wins").world, { settled, world: after } = usOver(w);
    assert.equal(settled[0].result.side, side);
    assert.ok(electorsOf(after, usVote(after), US).count[side] >= 270);
  }
});

test("whoever won takes over on 20 January with their party, and anybody he put there since stays", () => {
  const won = usOver(usWorld()).world, sworn = runDays(won, { from: "2016-11-08", to: "2017-01-21", beats: usBeats }).world.politicalActors.byPolity[US];
  assert.equal(sworn.leader.name, TRUMP);
  assert.deepEqual([sworn.government.headOfState, sworn.government.headOfGovernment].map((held) => held?.name ?? held), [TRUMP, TRUMP]);
  assert.deepEqual(sworn.government.rulingPartyIds, ["republican-party"]);
  assert.equal(sworn.government.coalitionName, "Republican Administration");
  const eve = runDays(won, { from: "2016-11-08", to: "2017-01-19", beats: usBeats }).world.politicalActors.byPolity[US];
  assert.equal(eve.leader.name, "Barack Obama");
  const other = structuredClone(won);
  Object.assign(other.politicalActors.byPolity[US].government, { headOfState: "Mara Quill", headOfGovernment: "Mara Quill" });
  other.politicalActors.byPolity[US].leader = { name: "Mara Quill", title: "President" };
  assert.equal(runDays(other, { from: "2016-11-08", to: "2017-01-21", beats: usBeats }).world.politicalActors.byPolity[US].leader.name, "Mara Quill");
});

test("abroad it is his only once he takes a side: no stop, no card, and one line that says he could", () => {
  const w = usWorld(), when = { from: "2016-10-01", to: "2016-12-01", beats: usBeats };
  assert.equal(voteThatStops(w, when), null);
  assert.deepEqual(voteCards(w, { date: "2016-10-01", beats: usBeats }), []);
  assert.match(skipVotesBlock(w, when), /Abroad, if what he does is about it: US presidential election, 8 November, Hillary Clinton or Donald Trump\.\nAn Action of his that moved a side: characterUpdates line push \| side: Hillary Clinton or Donald Trump/);
  assert.equal(skipVotesBlock(w, { ...when, orders: false }), "", "nothing where he has no Actions");
  assert.match(advisorVotesBlock(w, { date: "2016-10-01", beats: usBeats }), /\[PUSH\] vote: US presidential election \| side: Hillary Clinton or Donald Trump/);
  const his = usPush(w, CLINTON, "small").world;
  assert.equal(voteThatStops(his, when).id, US_VOTE, "then time stops for it");
  assert.match(skipVotesBlock(his, when), /It is won by electors, state by state: Hillary Clinton \d+, Donald Trump \d+/);
  const [card] = voteCards(his, { date: "2016-10-01", beats: usBeats });
  assert.deepEqual(card.sides.map((side) => side.name), [CLINTON, TRUMP], "and no bar for everybody else");
  assert.equal(card.sides[0].electors + card.sides[1].electors, 538);
});
