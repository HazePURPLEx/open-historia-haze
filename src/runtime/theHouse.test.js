/*! Open Historia — tests for the House © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run the tests: node --test src/runtime/theHouse.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runDays } from "./countryDays.js";
import { withRecord } from "./household.js";
import { lawsInForce } from "./laws.js";
import { leaderOf } from "./leadersChanged.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { SEATS } from "./seats.js";
import { countOf, fileHouseReply, holdOf, houseLines, houseVote, housesOf, kindOf, membersOf, nextOf, openHouseVotes, seatsNow, withAsk, withHouseVote, withPresident, withSeat, withWay, withoutHouseVote } from "./theHouse.js";
import { putOnWeb } from "./theWeb.js";
import { advisorVotesBlock, skipVotesBlock, voteThatStops } from "./votes.js";
import { withStand } from "./races.js";

const scenario = JSON.parse(readFileSync(new URL("../../server/seed/bundled/rise-to-power/scenario.json", import.meta.url), "utf8"));
const actors = (function find(one, deep = 0) { if (!one || typeof one !== "object" || deep > 8) return null; if (one.politicalActors?.byPolity) return one.politicalActors; for (const each of Object.values(one)) { const found = find(each, deep + 1); if (found) return found; } return null; })(scenario);
const D = "2016-01-05", DAY = { date: D, round: 1, player: "Rowan Marsh" }, UK = "United Kingdom", must = (done) => { assert.equal(done.problem, ""); return done.world; };
const base = (more = {}) => ({ person: { name: "Rowan Marsh", home: UK, at: UK, stats: [], values: {} }, character: { born: "1990-01-01" }, household: {}, circle: { people: [] }, politicalActors: structuredClone(actors), ...more });
// `many` women of his in a country's politics, each his since `since`.
const women = (world, many, place, since = "2015-01-01", more = {}) => Array.from({ length: many }, (_, n) => `Ada ${place.split(" ").at(-1)}${String.fromCharCode(97 + (n % 26))}${n}`).reduce((w, name) => {
  const known = { ...w, circle: { people: [...w.circle.people, { id: name.toLowerCase().replace(/ /g, "-"), name, group: "people", born: "1980-02-02" }] } }, on = must(putOnWeb(known, name, { class: "politics", level: 3, place, ...more }, { date: D }));
  return { ...on, household: withRecord(on.household, "lovers", { name, status: "ongoing", firstNight: since }) };
}, world);
const names = (world, country) => world.web.women.filter((one) => one.place.country === country).map((one) => one.name);
const seated = (world, country, where) => names(world, country).reduce((w, name, n) => must(withSeat(w, name, typeof where === "function" ? where(n) : where, { date: D })), world);
const law = (world, country, more = {}) => { const done = withHouseVote(world, { country, title: "Homes for Londoners", text: "One in three new homes is let for what people earn.", by: names(world, country)[0], ...more }, DAY); assert.equal(done.problem, ""); return done; };
const ways = (world, id, said) => Object.entries(said).reduce((w, [party, way]) => withWay(w, id, party, way), world);

test("the seats add up in every term, and the start is January 2016", () => {
  for (const [country, row] of Object.entries(SEATS)) for (const [house, terms] of Object.entries(row.houses || {})) for (const term of terms) assert.equal(Object.values(term.seats).reduce((sum, n) => sum + n, 0) + (term.empty || 0), term.of, `${country}, ${house}, ${term.from}`);
  const [commons] = seatsNow(base(), UK, { date: D }); assert.deepEqual([commons.house, commons.of, commons.need, commons.parties[0].name, commons.parties[0].n, commons.parties.at(-1).id], ["House of Commons", 650, 326, "Conservatives", 330, "others"]);
  assert.deepEqual(["United States", "France", "Germany", "Russia", "China", "Saudi Arabia", "Italy", UK].map((country) => kindOf(base(), country)), ["two", "one", "one", "circle", "circle", "circle", "one", "one"]);
  const [italy] = seatsNow(base(), "Italy", { date: D }); assert.deepEqual([italy.house, italy.of, italy.need, italy.parties.reduce((sum, one) => sum + one.n, 0)], ["Parliament", 100, 51, 100]);
});
test("nobody sits anywhere till he says so; then she brings one friend, and four after a year", () => {
  const w = women(base(), 1, UK, "2016-01-01"), [name] = names(w, UK); assert.deepEqual(membersOf(w, UK, DAY), []); assert.equal(w.house, undefined);
  const sits = must(withSeat(w, name, { house: "House of Commons", party: "labour-party" }, DAY)); assert.deepEqual([D, "2016-05-03", "2016-09-01", "2017-01-01"].map((date) => membersOf(sits, UK, { date })[0].friends), [1, 2, 3, 4]);
  assert.match(withSeat(women(base(), 1, UK, D, { class: "police" }), names(w, UK)[0], { house: "House of Commons" }, DAY).problem, /Politics/); assert.match(withSeat(w, name, { house: "Senate" }, DAY).problem, /no house of that name/); assert.match(withSeat(w, name, { ring: "top" }, DAY).problem, /seats that count/);
  assert.deepEqual(membersOf(must(withSeat(sits, name, {}, DAY)), UK, DAY), []);
  const over = { ...sits, household: { lovers: sits.household.lovers.map((one) => ({ ...one, status: "ended" })) } }; assert.deepEqual(membersOf(over, UK, DAY), [], "one who isn't his any more votes as she likes");
});
test("one he put up and got elected sits there by herself", () => {
  const w = women(base(), 1, UK), [name] = names(w, UK), run = withStand({ ...w, schedule: { settings: { home: "Hackney, London" } } }, { for: "parliament", in: "Leeds", party: "Labour", who: name, size: "wins" }, { date: D, player: "Rowan Marsh", mayWin: true });
  const won = { ...run.world, votes: run.world.votes.map((one) => ({ ...one, result: { date: D, side: name, shares: { [name]: 60 } } })) }; const [one] = membersOf(won, UK, DAY); assert.deepEqual([one.her.name, one.house, one.party], [name, "House of Commons", "labour-party"]);
});
// The same vote lost without them and won with them, in each of the seven and one country with no table.
const CASES = [
  [UK, 5, { house: "House of Commons", party: "conservative-party" }, { "conservative-party": "against", "labour-party": "for", "scottish-national-party": "for", "liberal-democrats": "for", ukip: "against", others: "half" }],
  ["France", 9, { house: "National Assembly", party: "socialist-party" }, { "socialist-party": "against", "the-republicans": "for", "radical-party-of-the-left": "half", "left-front": "for", others: "for" }],
  ["Germany", 6, { house: "Bundestag", party: "cdu-csu" }, { "cdu-csu": "against", spd: "for", "the-left": "for", greens: "half" }],
  ["United States", 16, (n) => (n % 2 ? { house: "Senate", party: "republican-party" } : { house: "House of Representatives", party: "republican-party" }), { "republican-party": "against", "democratic-party": "for" }],
  ["Italy", 5, { house: "Parliament", party: "democratic-party" }, { "democratic-party": "against", "five-star-movement": "for", "northern-league": "for", "forza-italia": "half", "new-centre-right": "against", others: "against" }],
  ["Russia", 4, { ring: "runs" }, {}], ["China", 4, { ring: "runs" }, {}], ["Saudi Arabia", 4, { ring: "top" }, {}],
];
for (const [country, many, where, said] of CASES) test(`${country}: lost without them and won with them, on its day, and time stops for it`, () => {
  const one = seated(women(base(), many, country), country, where), { world: put, id } = law(one, country), w = ways(put, id, said), vote = houseVote(w, id);
  const alone = { ...w, house: { ...w.house, members: [], rings: [] } }, lost = countOf(alone, houseVote(alone, id)), won = countOf(w, vote); assert.equal(lost.passes, false, JSON.stringify(lost)); assert.equal(won.passes, true, JSON.stringify(won));
  assert.equal(voteThatStops(w, { from: D, to: "2016-03-01" }).id, id); assert.equal(voteThatStops(w, { from: D, to: "2016-01-08" }), null);
  const before = runDays(w, { from: D, to: "2016-01-10" }); assert.equal(houseVote(before.world, id).result, undefined);
  const ran = runDays(w, { from: D, to: vote.date }); assert.equal(houseVote(ran.world, id).result.passed, true); assert.equal(ran.events.filter((event) => event.house === id).length, 1); assert.equal(lawsInForce(ran.world.laws, country).length, 1);
  const cut = runDays(runDays(w, { from: D, to: "2016-01-09" }).world, { from: "2016-01-09", to: vote.date }); assert.deepEqual(cut.world.house, ran.world.house, "however the days are cut");
  const without = runDays(alone, { from: D, to: vote.date }); assert.equal(houseVote(without.world, id).result.passed, false); assert.equal(lawsInForce(without.world.laws || [], country).length, 0);
});
test("the seats are never more or fewer for it: whoever votes, stays away or is asked by herself", () => {
  const w = seated(women(base(), 3, UK), UK, { house: "House of Commons", party: "conservative-party" }), { world, id } = law(w, UK), said = ways(world, id, CASES[0][3]), sum = (at) => { const [one] = countOf(at, houseVote(at, id)).houses; return [one.for + one.against + one.away, one.for]; };
  const first = sum(said), away = sum(withAsk(said, id, "away")), one = sum(withAsk(said, id, "against", world.web.women[0].id)); assert.deepEqual([first[0], away[0], one[0]], [650, 650, 650]); assert.equal(first[1] - away[1], 15); assert.equal(first[1] - one[1], 5);
  assert.equal(houseVote(withAsk(withAsk(said, id, "against", world.web.women[0].id), id, "for"), id).asks[world.web.women[0].id], undefined, "one press for all of them");
});
test("a president may refuse it, then it takes two thirds of each; one who is his never does", () => {
  const w = seated(women(base(), 16, "United States"), "United States", CASES[3][2]), { world, id } = law(w, "United States"), said = withPresident(ways(world, id, CASES[3][3]), id, "refuses"), count = countOf(said, houseVote(said, id));
  assert.deepEqual([count.houses.every((one) => one.passes), count.refused, count.passes], [true, true, false]);
  const [mine] = names(w, "United States"), hers = structuredClone(said); hers.politicalActors.byPolity["United States"].leader = { name: mine, title: "President" }; for (const office of ["headOfState", "headOfGovernment"]) hers.politicalActors.byPolity["United States"].government[office] = mine;
  assert.equal(leaderOf(hers, "United States").name, mine); assert.deepEqual([countOf(hers, houseVote(hers, id)).refused, countOf(hers, houseVote(hers, id)).passes], [false, true]);
  assert.match(withHouseVote(w, { country: "United States", kind: "government", by: mine, next: mine }, DAY).problem, /president stays/i);
});
test("a government falls, and whoever he said comes next: never somebody who truly lives; a president stays", () => {
  const one = seated(women(base(), 5, UK), UK, { house: "House of Commons", party: "conservative-party" }), [mine] = names(one, UK); assert.deepEqual(nextOf(one, "Rowan Marsh").slice(0, 2), ["Rowan Marsh", mine]);
  assert.match(withHouseVote(one, { country: UK, kind: "government", by: mine, next: "Theresa May" }, DAY).problem, /who comes next/);
  const { world, id } = law(one, UK, { kind: "government", title: "", next: mine }), w = ways(world, id, CASES[0][3]), ran = runDays(w, { from: D, to: houseVote(w, id).date }); assert.equal(leaderOf(ran.world, UK).name, mine); assert.match(ran.events.find((event) => event.house).description, /is Prime Minister now, and David Cameron is out/);
  const fr = seated(women(base(), 9, "France"), "France", CASES[1][2]), made = law(fr, "France", { kind: "government", title: "", next: names(fr, "France")[0] }), gone = runDays(ways(made.world, made.id, CASES[1][3]), { from: D, to: "2016-01-19" }).world; assert.equal(leaderOf(gone, "France").name, "François Hollande"); assert.match(JSON.stringify(gone.politicalActors.byPolity.France.government.headOfGovernment), new RegExp(names(fr, "France")[0]));
});
test("the inner circle: who else is heard, a province of China's own, family in Saudi Arabia, and thirty voices", () => {
  const money = women(base(), 2, "Russia", "2015-01-01", { class: "money" }); assert.deepEqual(membersOf(money, "Russia", DAY).map((one) => one.voices), [3, 3]); assert.deepEqual(membersOf(women(base(), 2, "China", "2015-01-01", { class: "money" }), "China", DAY), []);
  const court = seated(women(base(), 3, "Saudi Arabia", "2012-01-01"), "Saudi Arabia", { ring: "top" }); assert.deepEqual(membersOf(court, "Saudi Arabia", DAY).map((one) => one.voices), [11, 11, 11]); assert.deepEqual(holdOf(court, "Saudi Arabia", DAY), { his: true, houses: [], voices: 33 });
  const there = seated(women(base(), 2, "Guangdong, China"), "China", { ring: "inside" }), done = law(there, "China", { province: "China|Guangdong" }); assert.deepEqual([countOf(done.world, houseVote(done.world, done.id)).voices, countOf(done.world, houseVote(done.world, done.id)).need], [10, 10]);
  const big = law(court, "Saudi Arabia"), [line] = houseLines(big.world, { date: D, advisor: true }), at = (w) => countOf(w, houseVote(w, big.id)).need; assert.match(line, /\[HOUSE\] Homes for Londoners \| size: small or big/); assert.equal(at(big.world), 20); assert.equal(at(fileHouseReply(big.world, "[HOUSE] Homes for Londoners | size: small").world), 10);
});
test("half the seats his, and the house is his", () => {
  const w = seated(women(base(), 60, "Italy"), "Italy", (n) => ({ house: "Parliament", party: ["democratic-party", "five-star-movement"][n % 2] })); assert.equal(holdOf(w, "Italy", DAY).his, true); assert.equal(holdOf(base(), "Italy", DAY).his, false);
});
test("an election that went otherwise gives each party its real seats, by how far its share moved", () => {
  const held = (con, lab) => ({ ...base(), votes: [{ id: "x", race: { kind: "country", country: UK, later: "gb-general-2017", date: "2017-06-08", sides: [] }, pushes: [], result: { date: "2017-06-08", side: "Labour Party", shares: { "Conservative and Unionist Party": con, "Labour Party": lab, "Liberal Democrats": 7.4, "Scottish National Party": 3 } } }] });
  const at = (w) => Object.fromEntries(seatsNow(w, UK, { date: "2018-01-01" })[0].parties.map((one) => [one.id, one.n])); assert.equal(at(held(42.3, 40))["conservative-party"], 317); assert.ok(at(held(38, 44))["labour-party"] > at(held(38, 44))["conservative-party"]);
  assert.equal(Object.values(at(held(38, 44))).reduce((sum, n) => sum + n, 0), 650); assert.equal(at(base())["conservative-party"], 330, "an election nobody has held changes nothing");
});
test("the AI: nothing while no vote stands, one line while one does; the Advisor says which way parties go, and never over his own word", () => {
  const w = seated(women(base(), 5, UK), UK, CASES[0][2]); assert.deepEqual(houseLines(w, { date: D, advisor: true }), []); assert.equal(advisorVotesBlock(w, { date: D }), advisorVotesBlock({ ...w, house: undefined }, { date: D }));
  const { world, id } = law(w, UK), [line] = houseLines(world, { date: D, advisor: true }); assert.match(line, /\[HOUSE\] Homes for Londoners \| for: <parties>/); assert.ok(line.length < 420, String(line.length)); assert.match(skipVotesBlock(world, { from: D, to: "2016-01-12" }), /Homes for Londoners, brought by Ada/); assert.ok(houseLines(world, { date: D })[0].length < 220);
  const mine = withWay(world, id, "labour-party", "against"), done = fileHouseReply(mine, "Close, but there.\n[HOUSE] Homes for Londoners | for: Labour, SNP, Lib Dems | against: Conservatives, UKIP | split: Others"); assert.equal(done.reply, "Close, but there."); assert.deepEqual(houseVote(done.world, id).way, { "labour-party": "against", "scottish-national-party": "for", "liberal-democrats": "for", "conservative-party": "against", ukip: "against", others: "half" });
  assert.doesNotMatch(houseLines(done.world, { date: D, advisor: true })[0], /\[HOUSE\]/, "asked once"); assert.equal(fileHouseReply(w, "Nothing.").world, w);
});
test("it can be taken back, and an Undo takes what was brought", () => {
  const w = seated(women(base(), 1, UK), UK, CASES[0][2]), { world, id } = law(w, UK); assert.deepEqual(openHouseVotes(withoutHouseVote(world, id)), []);
  const kept = withRecordChange({ ...w, recordChanges: [] }, world, { id: "one", date: D }); assert.match(kept.recordChanges[0].notes.join(), /Homes for Londoners is to be voted on, 19 Jan 2016/); assert.deepEqual(openHouseVotes(undoRecordChange(kept, "one").world), []);
  assert.deepEqual(housesOf(base(), "United States"), ["House of Representatives", "Senate"]);
});
test("who may come next: he, then his women of that country, then the others", () => {
  const w = women(women(base(), 2, "China"), 2, "Germany"), next = nextOf(w, "Rowan Marsh", "Germany"), there = names(w, "Germany");
  assert.equal(next[0], "Rowan Marsh"); assert.deepEqual(next.slice(1, 1 + there.length), there); assert.deepEqual([...next].sort(), [...nextOf(w, "Rowan Marsh")].sort());
});
