/*! Open Historia — standing for something himself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runDays } from "./countryDays.js";
import { gripOf } from "./grip.js";
import { leaderOf } from "./leadersChanged.js";
import { electionOf, hisSeats, ladderOf, partyLeader, partyText, raceFor, seatsText, withElectionCalled, withStand } from "./races.js";
import { voteNight } from "./regions/index.js";
import { advisorVotesBlock, fileVoteReply, normalizeVotes, openVotes, sharesOf, skipVotesBlock, splitVoteLines, voteCards, voteThatStops, votedHere, votesRecap, weighed } from "./votes.js";

const scenario = JSON.parse(readFileSync(new URL("../../server/seed/bundled/rise-to-power/scenario.json", import.meta.url), "utf8")).scenario;
const beats = scenario.features.worldDirection.scriptedEvents, player = "Rowan Marsh", GB = "United Kingdom";
const parties = [["conservative-party", "Conservative and Unionist Party", "Conservatives", 37, "#0087DC"], ["labour-party", "Labour Party", "Labour", 30, "#DC241F"], ["liberal-democrats", "Liberal Democrats", "Lib Dems", 8, "#FAA61A"], ["scottish-national-party", "Scottish National Party", "SNP", 5, "#FDF38E"], ["ukip", "UK Independence Party", "UKIP", 13, "#70147A"]]
  .map(([id, name, shortName, percent, color]) => ({ id, name, shortName, color, support: { percent, basis: "generated-estimate" } }));
const game = (extra = {}) => ({
  person: { home: GB, at: GB, stats: [{ key: "publicProfile", label: "Public profile", value: 30 }], values: { publicProfile: 30 } },
  schedule: { settings: { home: "Hackney, London" } },
  politicalActors: { byPolity: {
    [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties, leader: { name: "David Cameron", title: "Prime Minister" },
      government: { approval: 38, stability: 79, headOfGovernment: "David Cameron", headOfState: "Queen Elizabeth II", rulingPartyIds: ["conservative-party"], coalitionPartyIds: ["conservative-party"], nextElection: { status: "scheduled", kind: "legislative", earliestDate: "2020-05-07", latestDate: "2020-05-07" } } },
    "Saudi Arabia": { politicalSystem: { type: "absolute_monarchy", representation: "elite_factions" }, parties: [], government: { headOfState: "King Salman" }, leader: { name: "King Salman", title: "King" } },
  } },
  ...extra,
});
const at = { date: "2016-05-10", beats, player };
const seats = (world, vote) => Object.fromEntries(voteCards(world, { date: "2020-05-08", beats }).find((one) => one.id === vote).sides.map((side) => [side.name, side.electors]));

test("home's next election is a day time stops for, by its record, and voted as last time it comes to last time's seats", () => {
  const world = game(), vote = openVotes(world, { date: "2016-05-10", beats }).find((one) => one.race);
  assert.equal(vote.name, "General election"); assert.equal(vote.date, "2020-05-07");
  assert.equal(voteThatStops(world, { from: "2020-04-01", to: "2020-06-30", beats })?.id, vote.id);
  assert.ok(votedHere(world, GB, { earliestDate: "2020-05-07", latestDate: "2020-05-07" }, beats), "the story is asked for no election of its own");
  const passed = runDays(world, { from: "2020-05-01", to: "2020-05-07", beats }), event = passed.events[0];
  assert.match(event.title, /^Conservatives win the general election$/);
  const won = seats(passed.world, vote.id);
  assert.ok(Math.abs(won.Conservatives - 330) <= 3 && Math.abs(won.Labour - 232) <= 3 && won["Lib Dems"] === 8, JSON.stringify(won));
  assert.match(event.description, /David Cameron stays Prime Minister/);
  assert.equal(passed.world.politicalActors.byPolity[GB].government.nextElection.earliestDate, "2025-05-07");
  const night = voteNight(passed.world, vote.id, { beats });
  assert.equal(night.length, 12); assert.equal(night.at(-1).electors["Conservative and Unionist Party"], won.Conservatives);
  assert.equal(Object.values(night.at(-1).electors).reduce((sum, n) => sum + n, 0), 650);
  // The same however the days are cut.
  const cut = runDays(runDays(world, { from: "2020-05-01", to: "2020-05-04", beats }).world, { from: "2020-05-04", to: "2020-05-07", beats });
  assert.deepEqual(cut.world.votes, passed.world.votes);
});

test("an election years off costs the AI nothing until it is near or he has a part in it", () => {
  assert.doesNotMatch(skipVotesBlock(game(), { from: "2016-05-10", to: "2016-05-17", beats, orders: false }), /General election/);
  assert.match(skipVotesBlock(game(), { from: "2020-03-01", to: "2020-03-08", beats, orders: false }), /General election, 7 May 2020/);
});

test("he stands by a line of his Advisor's, campaigns, and time stops on the day", () => {
  const said = fileVoteReply(game(), "You're in.\n[STAND] for: parliament | in: Leeds | party: Labour\n[PUSH] vote: Seat for Leeds | side: Rowan Marsh | size: large | what: a rally", { ...at });
  assert.equal(said.reply, "You're in."); assert.equal(said.notes.length, 2);
  const race = openVotes(said.world, at).find((one) => one.mine === player);
  assert.equal(race.race.title, "MP for Leeds"); assert.equal(race.race.place, "United Kingdom|Yorkshire"); assert.equal(race.date, "2016-07-05");
  assert.equal(voteThatStops(said.world, { from: "2016-06-24", to: "2016-08-01", beats })?.id, race.id);
  const before = openVotes(withStand(game(), { for: "parliament", in: "Leeds", party: "Labour" }, at).world, at).find((one) => one.mine), share = (world, vote) => sharesOf(vote, world)[0].share;
  assert.ok(share(said.world, race) > share(game(), before) + 4, "what he does counts for more where fewer vote");
  const passed = runDays(said.world, { from: "2016-06-24", to: "2016-07-05", beats });
  assert.equal(passed.events.at(-1).title, "Rowan Marsh elected MP for Leeds");
  assert.equal(seatsText(passed.world), "He is MP for Leeds (Labour Party).");
  assert.match(advisorVotesBlock(passed.world, { date: "2016-07-05", beats }), /He is MP for Leeds/);
  assert.match(raceFor(passed.world, { for: "parliament", in: "Leeds" }, { ...at, date: "2016-07-06" }).problem, /is MP for Leeds already/);
  // (An MP was told that nobody there had heard of him.)
  const grip = gripOf(passed.world, GB, { ...at, date: "2016-07-06" });
  assert.deepEqual([grip.title, grip.says], ["On the ladder", "The people you stand for know your name. The rest of the country doesn't, yet."]);
  const moved = runDays(passed.world, { from: "2016-07-05", to: "2016-07-20", beats, given: { stands: [{ for: "parliament", in: "Manchester", size: "wins", player, date: "2016-07-10" }] } });
  assert.deepEqual(hisSeats(moved.world).map((seat) => seat.title), ["MP for Manchester"], "one place at a time");
});

test("the United Kingdom, the UK and the Labour Party are who they are with their \"the\"", () => {
  const world = game(), said = (line) => fileVoteReply(world, line, at);
  for (const place of ["the United Kingdom", "the UK", "Britain", "United Kingdom"]) assert.equal(said(`[COUNTRY] place: ${place} | part: support | way: down | size: small | why: a scandal`).stats[0]?.country, GB, place);
  const asked = said("[STAND] for: party | party: the Labour Party");
  assert.equal(asked.world.votes.at(-1).race.party, "Labour Party");
  assert.ok(!asked.world.votes.at(-1).race.own, "and no second one is founded");
  const pushed = said("[PUSH] vote: the general election | side: the Liberal Democrats | size: small | what: a rally");
  assert.equal(pushed.world.votes?.at(-1).pushes[0]?.side, "Liberal Democrats");
});

test("left alone and unknown, he loses, and can stand again", () => {
  const nobody = game({ person: { home: GB, stats: [], values: {} } }), stood = withStand(nobody, { for: "council", in: "Hackney" }, at), race = openVotes(stood.world, at).find((one) => one.mine);
  const passed = runDays(stood.world, { from: at.date, to: race.date, beats });
  assert.equal(hisSeats(passed.world).length, 0);
  assert.match(passed.events.at(-1).description, /Rowan Marsh is not elected/);
  assert.ok(withStand(passed.world, { for: "council", in: "Hackney" }, { ...at, date: race.date }).note);
});

test("lead the party in power and the country is his that day; then he can call the election and win it", () => {
  let world = withStand(game(), { for: "party", party: "Conservatives" }, at).world;
  const race = openVotes(world, at).find((one) => one.mine);
  assert.ok(race.sides.some((side) => side.name === "David Cameron"), "against its own people");
  world = fileVoteReply(world, `[PUSH] side: ${player} | vote: ${race.name} | size: huge | what: every front page\n[PUSH] side: ${player} | vote: ${race.name} | size: huge | what: a speech`, at).world;
  world = runDays(world, { from: at.date, to: race.date, beats }).world;
  assert.equal(leaderOf(world, GB).name, player);
  const called = withElectionCalled(world, GB, { date: race.date });
  assert.match(called.note, /General election called/);
  const vote = openVotes(called.world, { date: race.date, beats }).find((one) => one.race?.kind === "country");
  assert.equal(vote.mine, "Conservative and Unionist Party");
  const passed = runDays(called.world, { from: race.date, to: vote.date, beats });
  assert.match(passed.events.at(-1).description, /Rowan Marsh stays Prime Minister/);
  assert.equal(normalizeVotes(passed.world.votes).filter((one) => one.race?.kind === "country").length, 1);
});

test("Labour's leader wins Number 10 from the party in power, region by region", () => {
  let world = withStand(game(), { for: "party", party: "Labour" }, at).world;
  const race = openVotes(world, at).find((one) => one.mine);
  world = fileVoteReply(world, ["one", "two", "three"].map((what) => `[PUSH] side: ${player} | vote: ${race.name} | size: huge | what: ${what}`).join("\n"), at).world;
  world = runDays(world, { from: at.date, to: race.date, beats }).world;
  assert.equal(leaderOf(world, GB).name, "David Cameron");
  const pushed = fileVoteReply(world, Array.from({ length: 5 }, (_, n) => `[PUSH] vote: General election | side: Labour | size: huge | what: tour ${n}`).join("\n"), { date: "2020-04-20", beats, player }).world;
  const passed = runDays(pushed, { from: "2020-04-20", to: "2020-05-07", beats });
  assert.match(passed.events.at(-1).title, /^Labour win/); assert.match(passed.events.at(-1).description, /Rowan Marsh becomes Prime Minister/);
  assert.equal(leaderOf(passed.world, GB).name, player);
  assert.deepEqual(passed.world.politicalActors.byPolity[GB].government.rulingPartyIds, ["labour-party"]);
});

test("an Action of his stands, and one that says it is won is won; a story's own line counts for nothing", () => {
  const events = [{ date: "2016-05-14", title: "He stands", impacts: { actionIds: ["a1"] } }], lines = ["stand | for: parliament | in: Manchester | party: Labour | action: a1", "push | vote: Seat for Manchester | side: Rowan Marsh | size: large | what: a rally | action: a1", "stand | for: council | in: Hackney"];
  const read = splitVoteLines(game(), lines, { events, orders: ["a1"], from: at.date, beats, player });
  assert.equal(read.stands.length, 1); assert.equal(read.pushes.length, 1); assert.equal(read.refused.length, 1);
  const passed = runDays(game(), { from: at.date, to: "2016-08-20", beats, given: { stands: read.stands, pushes: weighed(game(), read.pushes) } }), race = openVotes(passed.world, { date: "2016-08-20", beats }).find((one) => one.mine);
  assert.equal(race.date, "2016-09-03", "its day is after the skip that began it"); assert.equal(race.pushes.length, 1); assert.ok(race.pushes[0].points > 3);
  const won = splitVoteLines(game(), ["stand | for: parliament | in: Manchester | size: wins | action: a1"], { events, orders: ["a1"], from: at.date, beats, player });
  const after = runDays(game(), { from: at.date, to: "2016-05-20", beats, given: { stands: won.stands } });
  assert.equal(hisSeats(after.world)[0]?.title, "MP for Manchester"); assert.equal(hisSeats(after.world)[0].since, "2016-05-14");
});

test("a party of his own, a seat given up, somebody put up, and nowhere to stand", () => {
  const founded = withStand(game(), { for: "party", party: "New Dawn" }, at);
  assert.match(founded.note, /founded New Dawn and leads it/);
  assert.ok(founded.world.politicalActors.byPolity[GB].parties.some((party) => party.name === "New Dawn"));
  assert.equal(electionOf(founded.world, GB).race.party, "New Dawn");
  assert.equal(voteCards(founded.world, { date: at.date, beats }).some((vote) => vote.kind === "party"), false, "founding one is no vote");
  const gone = withStand(founded.world, { do: "resign", for: "party" }, at);
  assert.equal(hisSeats(gone.world).length, 0);
  const put = withStand(game(), { for: "council", in: "Hackney", party: "Labour", who: "Denise Okafor" }, at);
  assert.match(put.note, /^Denise Okafor stands to be Councillor for Hackney/); assert.equal(put.world.votes[0].race.him, undefined);
  assert.equal(withStand(put.world, { do: "withdraw", who: "Denise Okafor" }, at).world.votes.length, 0);
  assert.match(raceFor(game(), { for: "council", country: "Saudi Arabia" }, at).problem, /Nobody is voted in/);
  assert.equal(ladderOf(game(), "Saudi Arabia", at).length, 0); assert.deepEqual(ladderOf(game(), GB, at).map((one) => one.name), ["Councillor", "MP", "Leader of a party", "Prime Minister"]);
});

test("a law of the record moved the election: a vote he has a hand in moves with it", () => {
  const pushed = fileVoteReply(game(), "[PUSH] vote: General election | side: Labour | size: small | what: leaflets", at).world;
  const byPolity = { ...pushed.politicalActors.byPolity, [GB]: { ...pushed.politicalActors.byPolity[GB], government: { ...pushed.politicalActors.byPolity[GB].government, nextElection: { status: "scheduled", kind: "legislative", earliestDate: "2017-06-08", latestDate: "2017-06-08" } } } };
  const open = openVotes({ ...pushed, politicalActors: { byPolity } }, at).filter((one) => one.race);
  assert.equal(open.length, 1); assert.equal(open[0].date, "2017-06-08"); assert.equal(open[0].pushes.length, 1);
});

test("whoever wins has somebody to lead it: a party another leads, and an office he left empty", () => {
  // Labour win under somebody else: whoever leads Labour has the job, and not the one who lost.
  const pushed = fileVoteReply(game(), Array.from({ length: 6 }, (_, n) => `[PUSH] vote: General election | side: Labour | size: huge | what: tour ${n}`).join("\n"), { ...at, date: "2020-05-01" }).world;
  assert.equal(partyLeader(pushed, GB, "Labour Party", "2020-05-01"), "Jeremy Corbyn");
  const won = runDays(pushed, { from: "2020-05-01", to: "2020-05-07", beats });
  assert.equal(leaderOf(won.world, GB).name, "Jeremy Corbyn"); assert.match(won.events[0].description, /Jeremy Corbyn becomes Prime Minister/);
  // The record's word goes before who led it when the game began; and nobody who has died comes in.
  const record = (patch) => ({ ...pushed, politicalActors: { byPolity: { ...pushed.politicalActors.byPolity, [GB]: { ...pushed.politicalActors.byPolity[GB], ...patch } } } });
  assert.equal(partyLeader(record({ parties: parties.map((party) => (party.id === "labour-party" ? { ...party, leader: { name: "Denise Okafor" } } : party)) }), GB, "Labour Party", "2020-05-01"), "Denise Okafor");
  assert.equal(partyLeader(record({ died: ["Jeremy Corbyn"] }), GB, "Labour Party", "2020-05-01"), "");
  // He led it, won, and gave both up: the next election fills the office, by its own title.
  const led = withStand(game(), { for: "party", party: "Conservatives", size: "wins" }, { ...at, date: "2020-04-01", mayWin: true }).world;
  const his = runDays(led, { from: "2020-03-31", to: "2020-04-02", beats }).world;
  assert.equal(leaderOf(his, GB).name, player);
  const left = withStand(withStand(his, { do: "resign", for: "party" }, { ...at, date: "2020-04-03" }).world, { do: "resign", for: "country" }, { ...at, date: "2020-04-03" }).world;
  assert.equal(leaderOf(left, GB).name, "");
  const after = runDays(left, { from: "2020-05-01", to: "2020-05-07", beats }).world;
  assert.ok(leaderOf(after, GB).name && leaderOf(after, GB).name !== player); assert.equal(leaderOf(after, GB).title, "Prime Minister");
});

test("a vote is for the office it fills: a president beside a chancellor, and a parliament that chooses nobody", () => {
  const two = [{ id: "a", name: "People's Party", support: { percent: 40 } }, { id: "b", name: "Social Democrats", support: { percent: 45 } }];
  const country = (type, kind, leader, government) => ({ politicalSystem: { type, representation: "electoral" }, parties: two, leader, government: { ...government, rulingPartyIds: ["a"], coalitionPartyIds: ["a"], nextElection: { status: "scheduled", kind, earliestDate: "2016-09-18", latestDate: "2016-09-18" } } });
  const world = game({ politicalActors: { byPolity: { ...game().politicalActors.byPolity,
    Austria: country("parliamentary_republic", "head-of-state", { name: "Werner Faymann", title: "Chancellor", office: "headOfGovernment" }, { headOfState: "Heinz Fischer", headOfGovernment: "Werner Faymann" }),
    Brazil: country("presidential_republic", "head-of-state", "Dilma Rousseff", { headOfState: "Dilma Rousseff", headOfGovernment: "Dilma Rousseff" }),
    Russia: country("semi_presidential_republic", "legislative", { name: "Vladimir Putin", title: "President", office: "headOfState" }, { headOfState: "Vladimir Putin", headOfGovernment: "Dmitry Medvedev" }),
  } } });
  const top = (place) => ladderOf(world, place, at).at(-1), days = { from: "2016-09-17", to: "2016-09-19", beats }, held = (now) => now.politicalActors.byPolity.Austria.government;
  assert.equal(top("Austria").name, "President"); assert.equal(top("Brazil").name, "President"); assert.equal(top("Russia").name, "General election");
  const his = runDays(withStand(world, { for: "country", country: "Austria", size: "wins" }, { ...at, date: "2016-09-16", mayWin: true }).world, days);
  assert.match(his.events.map((event) => event.description).join(" "), new RegExp(`${player} becomes President`));
  assert.equal(held(his.world).headOfState.name, player); assert.equal(leaderOf(his.world, "Austria").name, "Werner Faymann");
  const brazil = runDays(withStand(world, { for: "country", country: "Brazil", size: "wins" }, { ...at, date: "2016-09-16", mayWin: true }).world, days).world; assert.equal(leaderOf(brazil, "Brazil").name, player); assert.equal(leaderOf(brazil, "Brazil").title, "President");
  // Won by somebody else's candidate, the Chancellor and his government stay as they were.
  const pushed = fileVoteReply(world, "[PUSH] vote: Presidential election | side: Social Democrats | size: large | what: leaflets", { ...at, country: "Austria" }).world, other = runDays(pushed, days);
  assert.doesNotMatch(other.events.map((event) => event.description).join(" "), /Chancellor/); assert.deepEqual(held(other.world).rulingPartyIds, ["a"]);
});

test("nobody stands in an election that has been", () => {
  const byPolity = { ...game().politicalActors.byPolity, France: { politicalSystem: { type: "presidential_republic", representation: "electoral" }, parties: [{ id: "a", name: "Socialist Party", support: { percent: 40 } }, { id: "b", name: "The Republicans", support: { percent: 45 } }], leader: { name: "François Hollande", title: "President" }, government: { headOfState: "François Hollande", rulingPartyIds: ["a"], nextElection: { status: "scheduled", kind: "head-of-state", earliestDate: "2017-05-07", latestDate: "2017-05-07" } } } };
  const world = { ...game(), politicalActors: { byPolity } };
  assert.ok(raceFor(world, { for: "country", country: "France" }, at).race);
  assert.match(raceFor(world, { for: "country", country: "France" }, { ...at, date: "2020-10-18" }).problem, /No election has a day in France yet/);
});

test("the party he leads has his name behind it in a general election: more for somebody everybody knows, nothing for a nobody", () => {
  const led = (fame) => { const world = game({ person: { home: GB, at: GB, stats: [{ key: "publicProfile", label: "Public profile", value: fame }], values: { publicProfile: fame } } }); return withStand(world, { for: "party", party: "Labour", size: "wins" }, { ...at, mayWin: true }).world; };
  const labour = (fame) => { const world = runDays(led(fame), { from: "2016-05-09", to: "2016-05-10", beats }).world; return electionOf(world, GB).race.sides.find((side) => side.name === "Labour Party").start; };
  assert.ok(Math.abs(labour(10) - labour(20)) < 0.01);
  assert.ok(labour(100) - labour(10) > 5 && labour(100) - labour(10) < 8, `${labour(10)} ${labour(100)}`);
  const sides = electionOf(led(100), GB).race.sides; assert.ok(Math.abs(sides.reduce((sum, side) => sum + side.start, 0) - 100) < 0.5);
});

test("he is himself, however a line says so", () => {
  for (const who of ["himself", "Him", "me", "the player", player]) { const { race } = raceFor(game(), { for: "parliament", in: "Leeds", party: "Labour", who }, at); assert.equal(race.who, player, who); assert.equal(race.him, true, who); }
  assert.equal(raceFor(game(), { for: "parliament", in: "Leeds", party: "Labour", who: "none" }, at).race.who, player);
  assert.equal(raceFor(game(), { for: "parliament", in: "Leeds", party: "Labour", who: "Denise Okafor" }, at).race.him, undefined);
  assert.equal(raceFor(game(), { for: "rule", country: GB, front: "himself" }, at).race.front, undefined);
  assert.equal(raceFor(game(), { for: "rule", country: GB, front: "Denise Okafor" }, at).race.front, "Denise Okafor");
});

test("a party whose own name begins with The is not called the The (B-418)", () => {
  assert.equal(partyText("The Dawn Party"), "The Dawn Party");
  assert.equal(partyText("Labour Party"), "the Labour Party");
  assert.equal(partyText("New Dawn"), "New Dawn");
});

test("a vote he stood in is in his own summary, won or lost, and one he had no hand in isn't (B-555)", () => {
  const stood = withStand(game(), { for: "parliament", in: "Leeds", party: "Labour" }, at).world, race = openVotes(stood, at).find((one) => one.mine), counted = runDays(stood, { from: at.date, to: race.date, beats }).world;
  const result = normalizeVotes(counted.votes).find((one) => one.id === race.id).result, told = votesRecap(stood, counted);
  assert.deepEqual(told.map(({ name, his, stood: him }) => [name, his, him]), [[race.name, result.side === race.mine ? "won" : "lost", true]]);
  assert.ok(told[0].won && told[0].by);
  assert.deepEqual(votesRecap(counted, counted), []);
  const other = race.sides.find((side) => side.name !== race.mine).name, turned = { ...counted, votes: counted.votes.map((one) => (one.id === race.id ? { ...one, result: { ...one.result, side: result.side === race.mine ? other : race.mine } } : one)) };
  assert.equal(votesRecap(stood, turned)[0].his, result.side === race.mine ? "lost" : "won");
  assert.deepEqual(votesRecap(game(), runDays(game(), { from: "2020-05-01", to: "2020-05-07", beats }).world), []);
});

// A country with `count` parties of its own, biggest first, and an election with a day.
const crowded = (count) => { const world = game(), row = world.politicalActors.byPolity[GB]; row.parties = Array.from({ length: count }, (_, at) => ({ id: `p${at}`, name: `Party ${at + 1}`, shortName: `P${at + 1}`, support: { percent: 20 - at * 2 } })); row.government = { ...row.government, rulingPartyIds: ["p0"], coalitionPartyIds: ["p0"] }; return world; };
test("a party he founded is on the ballot however many bigger ones there are, and stays in the save", () => {
  const plain = electionOf(crowded(8), GB).race.sides; assert.ok(!plain.some((side) => side.name === "Party 8"), "one nobody of his leads is among the others, as before");
  const founded = withStand(crowded(8), { for: "party", party: "New Dawn" }, at).world, sides = electionOf(founded, GB).race.sides, his = sides.find((side) => side.name === "New Dawn");
  assert.ok(his?.start > 0); assert.equal(sides.filter((side) => !side.rest).length, 8); assert.ok(Math.abs(sides.reduce((sum, side) => sum + side.start, 0) - 100) < 0.5);
  const pushed = fileVoteReply(founded, "[PUSH] vote: general election | side: New Dawn | size: small | what: a rally", at).world, kept = JSON.parse(JSON.stringify({ votes: normalizeVotes(pushed.votes) }));
  assert.deepEqual(kept.votes.at(-1).race.sides.map((side) => side.name), sides.map((side) => side.name));
});
test("standing for a party said without its country's name joins it and founds no second one", () => {
  const world = game(), row = world.politicalActors.byPolity[GB]; row.parties = row.parties.map((party) => (party.id === "labour-party" ? { ...party, name: "Labour Party of the United Kingdom" } : party));
  const seat = withStand(world, { for: "council", in: "Leeds", party: "Labour Party" }, at).world.votes.at(-1).race; assert.equal(seat.party, "Labour Party of the United Kingdom"); assert.ok(!seat.sides.some((side) => side.name === seat.party), "he stands for it, not beside it");
  const led = withStand(world, { for: "party", party: "Labour Party" }, at).world.votes.at(-1).race; assert.ok(!led.own); assert.equal(led.party, seat.party);
  assert.equal(fileVoteReply(world, "[PUSH] vote: general election | side: Labour Party | size: small | what: a rally", at).world.votes?.at(-1).pushes[0]?.side, seat.party);
});
