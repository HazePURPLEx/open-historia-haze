/*! Open Historia — a country that is his from behind © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { renamePolityInWorld } from "../../server/polityRename.js";
import { runDays } from "./countryDays.js";
import { doorsBehind } from "./fromBehind.js";
import { gripOf } from "./grip.js";
import { advisorOfficeText, skipOfficeBlock } from "./hisOffice.js";
import { withRecord } from "./household.js";
import { countriesHeLeads, frontedFor, leaderOf } from "./leadersChanged.js";
import { takeFromBehind, withStand } from "./races.js";
import { provinceTable } from "./regions/provinces.js";
import { behindHim, behindText } from "./takeover.js";
import { holdOf, withSeat } from "./theHouse.js";
import { DOORS, NATIONAL, normalizeWeb, putOnWeb, REGIONAL, webMoved, withJob, WORLD } from "./theWeb.js";
import { advisorVotesBlock, skipVotesBlock, voteCards } from "./votes.js";

const player = "Rowan Marsh", GB = "United Kingdom", date = "2016-05-05", at = { date, player, beats: [] };
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const names = Object.keys(DOORS).map((door) => `Woman ${door}`), of = (door) => `Woman ${door}`;
const start = () => ({
  regionOwnershipOverrides, character: { born: "1990-01-01" }, household: {}, circle: { people: names.map((name) => ({ id: name.toLowerCase().replace(" ", "-"), name, group: "people", born: "1984-05-02" })) },
  person: { name: player, home: GB, at: GB, stats: [], values: {} }, schedule: { settings: { home: "Hackney, London" } },
  politicalActors: { byPolity: { [GB]: { politicalSystem: { type: "constitutional_monarchy", representation: "electoral" }, parties: [], leader: { name: "Alan Reed", title: "Prime Minister" }, government: { headOfGovernment: { name: "Alan Reed", title: "Prime Minister" }, approval: { percent: 40 } } } } },
});
const must = (done) => { assert.ok(!done.problem, done.problem); return done.world; };
const inside = (world, door, level = NATIONAL, place = GB) => { const on = must(putOnWeb(world, of(door), { class: door, level, place }, { date })); return must(withJob({ ...on, household: withRecord(on.household, "lovers", { name: of(door), status: "ongoing", firstNight: date }) }, of(door), "open", { date })); };
const web = (...doors) => doors.reduce((world, door) => inside(world, door), start()), FIVE = ["media", "money", "business", "police", "law"], six = () => web("politics", ...FIVE), take = (world, more = {}) => takeFromBehind(world, { country: GB, ...more }, at);
const leads = (world) => countriesHeLeads(world, player);

test("politics and five more at the national level, and not one fewer, nor without politics", () => {
  assert.match(take(web("politics", ...FIVE.slice(1))).problem, /politics and five more/); assert.match(take(web(...FIVE, "crime", "fame", "army")).problem, /politics and five more/); assert.match(take(inside(web("politics", ...FIVE.slice(1)), "media", REGIONAL, "London")).problem, /politics and five more/);
  assert.equal(doorsBehind(inside(web("politics", ...FIVE.slice(1)), "media", WORLD, ""), GB).ready, true); assert.equal(doorsBehind(six(), "France").ready, false); assert.deepEqual(doorsBehind(start(), GB), { doors: [], politics: false, others: 0, ready: false });
  const done = take(six()); assert.equal(done.note, "The United Kingdom is yours, with Alan Reed in front"); assert.deepEqual(frontedFor(done.world), [{ country: GB, front: "Alan Reed", behind: true }]); assert.deepEqual(leads(done.world), [GB]);
  assert.equal(gripOf(done.world, GB, at).leads, true); assert.match(take(done.world).problem, /yours already/); assert.match(takeFromBehind(six(), { country: "Atlantis" }, at).problem, /no country/);
  assert.deepEqual(webMoved(six().web, done.world.web), ["United Kingdom is yours, with Alan Reed in front and nobody knowing"]); assert.deepEqual(normalizeWeb(JSON.parse(JSON.stringify(done.world.web))).behind, [{ country: GB, front: "Alan Reed", since: date }]);
});
test("nobody knows: no event, no vote and no demand, and the AI is told so in a line", () => {
  const before = six(), after = must(take(before)), days = { from: date, to: "2016-06-20", beats: [] };
  assert.deepEqual(runDays(after, days).events, runDays(before, days).events); assert.equal(after.votes, before.votes); assert.deepEqual(voteCards(after, at), voteCards(before, at));
  assert.equal(advisorVotesBlock(after, at), advisorVotesBlock(before, at)); assert.equal(skipVotesBlock(after, days), skipVotesBlock(before, days));
  assert.match(advisorOfficeText(after, player), /He runs the United Kingdom from behind Alan Reed, who leads it in name, and nobody knows\./); assert.match(skipOfficeBlock(after, player), /and nobody knows/); assert.equal(advisorOfficeText(before, player), "");
});
test("somebody of his in front instead, and still nobody knows; or he steps out himself", () => {
  const mine = must(take(six(), { front: of("politics") })); assert.equal(leaderOf(mine, GB).name, of("politics")); assert.deepEqual(frontedFor(mine), [{ country: GB, front: of("politics"), behind: true }]);
  const other = must(withStand(mine, { for: "rule", country: GB, front: of("law") }, at)); assert.deepEqual(frontedFor(other), [{ country: GB, front: of("law"), behind: true }]); assert.equal(list(other.votes).length, 0);
  const open = must(withStand(mine, { for: "rule", country: GB, front: player }, at)); assert.equal(leaderOf(open, GB).name, player); assert.deepEqual(frontedFor(open), []); assert.deepEqual(leads(open), [GB]); assert.deepEqual(normalizeWeb(open.web).behind, undefined);
});
const list = (value) => value || [];
const ledBy = (world, name) => ({ ...world, politicalActors: { byPolity: { ...world.politicalActors.byPolity, [GB]: { ...world.politicalActors.byPolity[GB], leader: { name, title: "Prime Minister" }, government: { ...world.politicalActors.byPolity[GB].government, headOfGovernment: { name, title: "Prime Minister" } } } } } });
test("whoever comes next does as he says while the six are open, and it goes with its front once they aren't", () => {
  const his = must(take(six())), next = ledBy(his, "Moira Quill"); assert.deepEqual(frontedFor(next), [{ country: GB, front: "Moira Quill", behind: true }]);
  const closed = must(withJob(his, of("law"), "watch", { date })); assert.equal(doorsBehind(closed, GB).ready, false); assert.deepEqual(leads(closed), [GB], "Alan Reed is his still"); assert.deepEqual(leads(ledBy(closed, "Moira Quill")), []);
  const renamed = renamePolityInWorld(his, GB, "British Republic").world; assert.deepEqual(frontedFor(renamed).map((one) => one.country), ["British Republic"]);
});
test("a demand that stood is over once it is his, and fewer than six count behind one", () => {
  const demanded = must(withStand(six(), { for: "rule", country: GB }, at)), his = must(take(demanded)); assert.equal(runDays(his, { from: date, to: "2016-05-20", beats: [] }).events.length, 0);
  const none = behindHim(start(), GB, { date, player }), three = behindHim(web("politics", "media", "law"), GB, { date, player }), row = three.rows.find((one) => one.key === "doors");
  assert.equal(none.rows.some((one) => one.key === "doors"), false); assert.equal(row.got, 15); assert.equal(three.sum, none.sum + 15); assert.deepEqual(row.why, ["Politics", "Media", "Law"]); assert.doesNotMatch(behindText(three), /Woman politics/);
  assert.equal(behindHim(web(...FIVE, "crime", "fame"), GB, { date, player }).rows.find((one) => one.key === "doors").got, 25); assert.equal(behindHim(inside(start(), "media", REGIONAL, "London"), GB, { date, player }).sum, none.sum);
});
test("where nobody votes, an inner circle that is his is its politics, and stays so with whoever comes next", () => {
  const RU = "Russia", people = ["Vera Lin", "Olga Marsh", "Nina Holt", "Tara Finch"], ringed = (many) => {
    let world = { ...start(), politicalActors: { byPolity: { [RU]: { politicalSystem: { type: "presidential_republic", representation: "elite_factions" }, parties: [], leader: { name: "Igor Reed", title: "President" }, government: { headOfState: { name: "Igor Reed", title: "President" } } } } } };
    for (const door of FIVE) world = inside(world, door, NATIONAL, RU);
    for (const name of people.slice(0, many)) { world = { ...world, circle: { people: [...world.circle.people, { id: name.toLowerCase().replace(" ", "-"), name, group: "people", born: "1980-02-02" }] } }; world = must(putOnWeb(world, name, { class: "politics", level: REGIONAL, place: "Moscow" }, { date })); world = { ...world, household: withRecord(world.household, "lovers", { name, status: "ongoing", firstNight: "2015-01-01" }) }; world = must(withSeat(world, name, { ring: "top" }, { date })); }
    return world;
  };
  assert.ok(holdOf(ringed(4), RU, { date }).his); const four = takeFromBehind(ringed(4), { country: RU }, at); assert.ok(!four.problem, four.problem); assert.deepEqual(frontedFor(four.world), [{ country: RU, front: "Igor Reed", behind: true }]);
  const two = ringed(2); assert.equal(holdOf(two, RU, { date }).his, false); assert.match(takeFromBehind(two, { country: RU }, at).problem, /politics and five more/);
  const later = { ...four.world, politicalActors: { byPolity: { [RU]: { ...four.world.politicalActors.byPolity[RU], leader: { name: "Pavel Quill", title: "President" }, government: { headOfState: { name: "Pavel Quill", title: "President" } } } } } }; assert.deepEqual(frontedFor(JSON.parse(JSON.stringify(later))).map((one) => one.front), ["Pavel Quill"]);
  assert.equal(behindHim(ringed(4), RU, { date, player }).rows.find((one) => one.key === "doors").got, 25);
});
