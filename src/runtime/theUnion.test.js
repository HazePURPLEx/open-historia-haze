/*! Open Historia — tests for the European Union © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/theUnion.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runDays } from "./countryDays.js";
import { sumsOf } from "./countrySums.js";
import { withRecord } from "./household.js";
import { applyInstitutionMembershipResolution } from "./institutions.js";
import { lawsBlock, lawsInForce } from "./laws.js";
import { countOf, fileHouseReply, hisCountries, holdOf, houseLines, houseVote, kindOf, membersOf, normalizeHouse, seatsNow, withAsk, withHouseVote, withLean, withSeat, withWay } from "./theHouse.js";
import { COMMISSION, EUROPE, PARLIAMENT, inEurope, membersNow } from "./theUnion.js";
import { carriesLaw, pushedBy } from "./politicsDoor.js";
import { doorAt, openerOf, putOnWeb, withJob, WORLD } from "./theWeb.js";
import { armyOf } from "./warForces.js";

const scenario = JSON.parse(readFileSync(new URL("../../server/seed/bundled/rise-to-power/scenario.json", import.meta.url), "utf8"));
const part = (key, sub) => (function find(one, deep = 0) { if (!one || typeof one !== "object" || deep > 8) return null; if (one[key]?.[sub]) return one[key]; for (const each of Object.values(one)) { const found = find(each, deep + 1); if (found) return found; } return null; })(scenario);
const actors = part("politicalActors", "byPolity"), institutions = part("institutions", "byId"), UK = "United Kingdom", D = "2016-01-05", DAY = { date: D, round: 1, player: "Rowan Marsh" }, must = (done) => { assert.equal(done.problem, ""); return done.world; };
const base = () => ({ person: { name: "Rowan Marsh", home: UK, at: UK, stats: [], values: {} }, character: { born: "1990-01-01" }, household: {}, circle: { people: [] }, politicalActors: structuredClone(actors), institutions: structuredClone(institutions) });
// A country he leads, by a race he won for it with nobody in front (leadersChanged.js `hisOffices` reads its own record).
const leads = (world, ...countries) => { const next = structuredClone(world); for (const country of countries) { const actor = next.politicalActors.byPolity[country]; assert.ok(actor, country); actor.leader = { name: "Rowan Marsh", title: "Prime Minister" }; actor.government = { ...actor.government, headOfGovernment: { name: "Rowan Marsh", title: "Prime Minister" } }; } return next; };
const woman = (world, name, place, more = {}) => { const known = { ...world, circle: { people: [...world.circle.people, { id: name.toLowerCase().replace(/ /g, "-"), name, group: "people", born: "1980-02-02" }] } }, on = must(putOnWeb(known, name, { class: "politics", level: 3, place, ...more }, { date: D })); return { ...on, household: withRecord(on.household, "lovers", { name, status: "ongoing", firstNight: "2014-01-01" }) }; };
const sits = (world, many, party = "epp") => { let next = world; for (let i = 0; i < many; i += 1) { const name = `Ada ${"abcdefghij"[Math.floor(i / 10)]}${"abcdefghij"[i % 10]}`; next = must(withSeat(woman(next, name, "Germany"), name, { house: PARLIAMENT, party }, { date: D })); } return next; };
const atCommission = (world) => must(withSeat(woman(world, "Dana Holt", "Belgium", { level: WORLD }), "Dana Holt", { house: COMMISSION }, { date: D }));
const bring = (world, more, by = hisCountries(world, DAY)[0]) => { const done = withHouseVote(world, { country: EUROPE, title: "One charger for all", text: "Every telephone sold takes the same plug.", by, ...more }, DAY); assert.equal(done.problem, ""); return done; };
const forIt = (world, id) => ["epp", "sd", "alde", "ecr"].reduce((next, party) => withWay(next, id, party, "for"), world);
const table = (world, id) => countOf(world, houseVote(world, id), DAY).houses[1];
const leaves = (world, country = UK) => applyInstitutionMembershipResolution({ world, institutionId: "eu", op: "leave", polity: country, date: D }).world;
const BIG = ["Germany", "France", UK, "Italy", "Spain", "Poland"];

test("28 members and their people, as they were counted; its Parliament adds up, with Britain in and with Britain out", () => {
  const world = base(), out = leaves(world);
  assert.equal(membersNow(world).length, 28); assert.equal(Math.round(membersNow(world).reduce((sum, one) => sum + armyOf(null, one).people, 0) / 1000), 510);
  assert.equal(kindOf(world, EUROPE), "union");
  const of = (w, date) => { const [one] = seatsNow(w, EUROPE, { date }); return [one.of, one.need, one.parties.reduce((sum, each) => sum + each.n, 0)]; };
  assert.deepEqual([of(world, D), of(world, "2019-08-01"), of(world, "2021-01-01"), of(world, "2025-01-01")], [[751, 376, 749], [751, 376, 751], [751, 376, 751], [751, 376, 751]]);
  assert.deepEqual([of(out, D), of(out, "2019-08-01"), of(out, "2021-01-01"), of(out, "2025-01-01")], [[705, 353, 705], [705, 353, 705], [705, 353, 705], [720, 361, 720]]);
  assert.equal(seatsNow(world, EUROPE, { date: D })[0].parties[0].name, "EPP");
});

test("a law: won with four big countries where the rest are split, lost with three; most for needs none more, most against isn't saved by six", () => {
  const with_ = (n, lean, more = (w) => w) => { const w = atCommission(leads(base(), ...BIG.slice(0, n))), done = bring(more(w), {}, "Dana Holt"); return table(withLean(done.world, done.id, lean), done.id); };
  assert.deepEqual([with_(4, "split").passes, with_(4, "split").for, with_(4, "split").need], [true, 16, 16]); assert.equal(with_(3, "split").passes, false);
  assert.equal(with_(0, "most").passes, true); assert.equal(with_(6, "few").passes, false);
});

test("with nobody at the Commission the table asks for 21 of 28; whoever leads it by his doing counts as there", () => {
  const done = bring(leads(base(), ...BIG), {}), world = withLean(done.world, done.id, "split");
  assert.deepEqual([table(world, done.id).need, table(world, done.id).passes], [21, false]);
  assert.equal(table({ ...world, house: normalizeHouse({ ...world.house, leads: { name: "Rowan Marsh", since: D } }) }, done.id).need, 16);
});

test("both have to say yes: the table alone is not enough, and his women carry the Parliament", () => {
  const done = bring(sits(atCommission(leads(base(), ...BIG)), 20), {}, "Dana Holt"), split = withLean(done.world, done.id, "split"), against = ["epp", "sd"].reduce((w, one) => withWay(w, done.id, one, "against"), split);
  const count = countOf(split, houseVote(split, done.id), DAY); assert.equal(count.houses[0].women, 20); assert.equal(count.houses[0].friends, 80);
  assert.equal(count.houses[0].for - count.houses[0].without.for, 50); assert.equal(count.passes, true, "a hundred votes, half of them against it before");
  assert.equal(countOf(against, houseVote(against, done.id), DAY).houses[1].passes, true); assert.equal(countOf(against, houseVote(against, done.id), DAY).passes, false);
});

test("four of his with more than 35% of the people stop a law everybody else is for; four small ones don't", () => {
  const stops = (...his) => { const done = bring(leads(base(), ...his), {}); return table(withAsk(withLean(done.world, done.id, "most"), done.id, "against"), done.id).stopped; };
  assert.equal(stops("Germany", "France", UK, "Malta"), true); assert.equal(stops("Malta", "Cyprus", "Latvia", "Estonia"), false); assert.equal(stops("Germany", "France", UK), false);
});

test("what needs everybody goes through with half the table his, and one country of his is enough to stop it", () => {
  const all = membersNow(base()), at = (n, more = {}) => { const done = bring(leads(base(), ...all.slice(0, n)), { kind: "sanctions", of: "Russia", title: "", ...more }); return [done.world, done.id]; };
  assert.equal(table(...at(14)).passes, true); assert.equal(table(...at(13)).passes, false);
  const [world, id] = at(20); assert.equal(table(withAsk(world, id, "against", all[0]), id).passes, false);
  assert.equal(table(...at(20, { kind: "law", title: "One tax", everybody: true })).need, 28);
});

test("when Britain is out it is 27, and he needs 15; a British woman who sat there is still his", () => {
  const world = must(withSeat(woman(leads(base(), "Germany", "France", "Italy"), "Mara Venn", UK), "Mara Venn", { house: PARLIAMENT, party: "sd" }, { date: D })), out = leaves(world), done = bring(atCommission(out), {}, "Dana Holt");
  assert.equal(membersOf(world, EUROPE, DAY).length, 1); assert.equal(membersOf(out, EUROPE, DAY).length, 0); assert.ok(out.web.women.some((one) => one.name === "Mara Venn")); assert.equal(inEurope(out, UK), false);
  assert.deepEqual([table(withLean(done.world, done.id, "split"), done.id).of, table(withLean(done.world, done.id, "split"), done.id).need, table(withLean(done.world, done.id, "split"), done.id).passes], [27, 15, true]);
});

test("his name comes with what he brings, where the save has none of its own", () => {
  const done = bring({ ...leads(base(), "Germany", "France"), }, {}), bare = { ...done.world, person: { ...done.world.person, name: undefined } };
  assert.equal(countOf(bare, houseVote(bare, done.id), { date: D }).houses[1].his.length, 2); assert.equal(day(bare).world.house.votes[0].result.houses[1].for, countOf(done.world, houseVote(done.world, done.id), DAY).houses[1].for);
});

test("where half a country's House is his, that country is his at the table", () => {
  let world = base(); for (let i = 0; i < 70; i += 1) { const name = `Ida ${"abcdefghij"[Math.floor(i / 10)]}${"abcdefghij"[i % 10]}`; world = must(withSeat(woman(world, name, "Germany"), name, { house: "Bundestag", party: i % 2 ? "social-democratic-party" : "" }, { date: D })); }
  const before = hisCountries(world, DAY).length, held = holdOf(world, "Germany", DAY); assert.equal(before, held.his ? 1 : 0); assert.equal(held.his, true, JSON.stringify(membersOf(world, "Germany", DAY).length));
});

const day = (world) => runDays(JSON.parse(JSON.stringify(world)), { from: D, to: "2016-01-20" });
test("what comes of it: a law in every member, money, sanctions, a new member, and who leads the Commission", () => {
  const his = atCommission(leads(base(), ...membersNow(base()).slice(0, 16), ...BIG)), won = (more) => { const done = bring(his, more, "Dana Holt"); return day(forIt(withLean(done.world, done.id, "most"), done.id)); };
  const law = won({}); assert.equal(lawsInForce(law.world.laws, EUROPE)[0].title, "One charger for all"); assert.match(lawsBlock(law.world.laws, { round: 1 }), /European Union \(law in every member\):/); assert.match(law.events.find((one) => one.house).description, /in the European Parliament, and \d+ to \d+ at the countries' table\. It is law in every member/);
  const sums = (done, country, stat) => sumsOf(done.world, country).now[stat], plain = won({});
  const hit = won({ kind: "sanctions", of: "Russia", title: "" }), had = sumsOf(day(his).world, "Russia"); assert.ok(sums(hit, "Russia", "trade") < (had?.now.trade ?? 50)); assert.ok(sums(won({ kind: "money", of: "Germany", title: "" }), "Germany", "money") > (sumsOf(plain.world, "Germany")?.now.money ?? 0));
  const joined = won({ kind: "member", of: "Norway", title: "" }); assert.equal(membersNow(joined.world).length, 29); assert.ok(inEurope(joined.world, "Norway"));
  const leads_ = won({ kind: "president", next: "Dana Holt", title: "" }); assert.equal(normalizeHouse(leads_.world.house).leads.name, "Dana Holt"); assert.ok(holdOf(his, EUROPE, DAY).table);
});

test("lost, nothing comes of it; and cut in two skips it comes out the same", () => {
  const done = bring(leads(base(), "Malta"), {}), world = withLean(done.world, done.id, "few"), once = day(world), first = runDays(JSON.parse(JSON.stringify(world)), { from: D, to: "2016-01-12" }).world, twice = runDays(JSON.parse(JSON.stringify(first)), { from: "2016-01-12", to: "2016-01-20" });
  assert.equal(lawsInForce(once.world.laws, EUROPE).length, 0); assert.deepEqual(houseVote(twice.world, done.id).result, houseVote(once.world, done.id).result); assert.equal(houseVote(once.world, done.id).result.passed, false);
});

test("what can't be: said why", () => {
  const world = leads(base(), "Germany"), problem = (more) => withHouseVote(world, { country: EUROPE, by: "Germany", title: "A thing", ...more }, DAY).problem;
  assert.match(problem({ by: "Malta" }), /Pick who brings it/); assert.match(problem({ kind: "money", of: "France" }), /country of yours/); assert.match(problem({ kind: "member", of: "France" }), /a member already/); assert.match(problem({ kind: "sanctions" }), /which country/); assert.match(problem({ kind: "president", next: "Somebody" }), /a woman of yours/); assert.match(problem({ title: "" }), /name/);
  const w = woman(base(), "Mara Venn", "Norway"); assert.match(withSeat(w, "Mara Venn", { house: PARLIAMENT }, { date: D }).problem, /isn't in the European Union/); assert.match(withSeat(woman(base(), "Mara Venn", "Germany"), "Mara Venn", { house: COMMISSION }, { date: D }).problem, /world's level/);
});

test("his AI is told one line while a vote stands, and files the rest of the table in a word; what he has said stays", () => {
  const done = bring(leads(base(), "Germany"), {}), [line] = houseLines(done.world, { date: D, advisor: true });
  assert.match(line, /countries: most for, split or most against/); assert.match(line, /brought by Germany/);
  const filed = fileHouseReply(done.world, "Most will like it.\n[HOUSE] One charger for all | for: EPP, S&D | against: ECR | countries: most for"); assert.equal(houseVote(filed.world, done.id).lean, "most"); assert.equal(houseVote(filed.world, done.id).way.sd, "for"); assert.equal(filed.reply, "Most will like it.");
  assert.equal(houseVote(fileHouseReply(withLean(done.world, done.id, "few"), "[HOUSE] One charger for all | countries: most for").world, done.id).lean, "few");
  assert.deepEqual(houseLines(base(), { date: D, advisor: true }), []);
});

const seats = (world, many, place, seat, first = "Uma") => { let next = world; for (let i = 0; i < many; i += 1) { const name = `${first} ${"abcdefghij"[Math.floor(i / 10)]}${"abcdefghij"[i % 10]}`; next = must(withSeat(woman(next, name, place), name, seat, { date: D, player: DAY.player })); } return next; };
test("a House that is his opens Politics all over that country, from the seat that made it his, and no longer than it is", () => {
  const seat = { house: "Bundestag", party: "" }, almost = seats(base(), 63, "Germany", seat), half = seats(base(), 64, "Germany", seat);
  assert.deepEqual([doorAt(almost, "politics", { country: "Germany" }).level, doorAt(half, "politics", { country: "Germany" }).level, doorAt(half, "politics", { country: "France" }).level], [0, 3, 0], "64 women and their friends are 320 of 630");
  assert.equal(pushedBy(half, { country: "Germany" }), 1.3); assert.match(carriesLaw(half, "Germany"), /^Uma /);
  assert.equal(doorAt(must(withSeat(half, "Uma aa", {}, { date: D })), "politics", { country: "Germany" }).level, 0, "without one of them it is 315, and shut that day");
  // One of them opens her own door too: she is one woman there, not two. A second is a second.
  const open = (w, name) => must(withJob({ ...w, web: { ...w.web, women: w.web.women.map((one) => ({ ...one, warmth: 100 })) } }, name, "open", { date: D })), one = open(half, "Uma ab"); assert.equal(doorAt(one, "politics", { country: "Germany" }).strength, 1); assert.equal(doorAt(open(one, "Uma ac"), "politics", { country: "Germany" }).strength, 1.5);
});
test("so does a circle, day by day as her friends come; and Europe opens it everywhere", () => {
  const three = seats(base(), 4, "Russia", { ring: "runs" }); assert.equal(doorAt(three, "politics", { country: "Russia" }).level, 0, "28 voices");
  const two = { ...three, household: { lovers: three.household.lovers.map((one) => ({ ...one, firstNight: D })) } }, top = seats(two, 2, "Russia", { ring: "top" }, "Eva"), young = { ...top, household: { lovers: top.household.lovers.map((one) => ({ ...one, firstNight: D })) } }, on = (to) => doorAt(runDays(JSON.parse(JSON.stringify(young)), { from: D, to }).world, "politics", { country: "Russia" }).level;
  assert.equal(on("2016-01-07"), 0, "a friend each: 28 voices"); assert.equal(on("2016-12-01"), 3);
  const europe = seats(leads(base(), ...membersNow(base()).slice(0, 12), ...BIG), 76, "Germany", { house: PARLIAMENT, party: "epp" }); assert.equal(holdOf(europe, EUROPE, DAY).his, true);
  assert.deepEqual(["Germany", "Brazil"].map((country) => doorAt(europe, "politics", { country }).level), [4, 4]); assert.ok(openerOf(europe, doorAt(europe, "politics", { country: "Brazil" }).women[0]).name);
  assert.deepEqual(normalizeHouse(base().house), normalizeHouse(undefined)); assert.equal(doorAt(base(), "politics", { country: "Germany" }).level, 0);
});

// (B-196: Leave won, and the list kept Britain for years.)
test("Britain is out on 31 January 2020 if Leave won, the same by one long skip as by many short ones", () => {
  const voted = (side) => ({ ...base(), votes: [{ id: "eu-referendum-2016", pushes: [], result: { date: "2016-06-23", side } }] }), days = (world, from, to) => runDays(world, { from, to }).world, isIn = (world) => membersNow(world).includes(UK);
  const left = voted("Leave"), eve = days(left, "2020-01-10", "2020-01-30"), long = days(left, "2020-01-10", "2020-02-20");
  assert.deepEqual([isIn(eve), isIn(long), membersNow(long).length], [true, false, 27]);
  let cut = left; for (const [from, to] of [["2020-01-10", "2020-01-30"], ["2020-01-30", "2020-01-31"], ["2020-01-31", "2020-02-01"], ["2020-02-01", "2020-02-20"]]) cut = days(cut, from, to);
  assert.deepEqual(cut.institutions, long.institutions);
  const last = long.institutions.byId.eu.membershipHistory.at(-1); assert.deepEqual([last.action, last.polity, last.date], ["left", UK, "2020-01-31"]);
  // An old game that is years past it already: out by its next day, on the same date.
  assert.deepEqual(days(left, "2022-05-01", "2022-05-02").institutions, long.institutions);
  // Remain won, or no vote at all: nothing.
  for (const stays of [voted("Remain"), base()]) assert.equal(isIn(days(stays, "2020-01-10", "2020-02-20")), true);
  // Something since says otherwise: it was let in again, before the day or after it.
  const back = (world, date) => applyInstitutionMembershipResolution({ world, institutionId: "eu", op: "join", polity: UK, date }).world;
  for (const world of [back(left, "2019-05-01"), back(long, "2021-03-01")]) assert.equal(isIn(days(world, "2021-03-02", "2021-03-20")), true);
});
