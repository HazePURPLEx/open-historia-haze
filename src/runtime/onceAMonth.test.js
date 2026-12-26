/*! Open Historia — what a woman of the web does when he asks, and what she did this month © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/onceAMonth.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { fortuneOf, normalizeCharacter, settleCharacterPeriod } from "./character.js";
import { runDays } from "./countryDays.js";
import { normalizeDeals, withDealsPaid } from "./deals.js";
import { armyCheaper } from "./fourDoors.js";
import { addGameDays } from "./gameDates.js";
import { withRecord } from "./household.js";
import { withMovementIn } from "./movements.js";
import { AGAIN, askHer, canAsk } from "./onceAMonth.js";
import { fileParagonReply } from "./paragonsLedger.js";
import { normalizePress } from "./press.js";
import { withStand } from "./races.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { provinceTable } from "./regions/provinces.js";
import { againstHim, heldNow, standoffsDay, wantedOn } from "./standoff.js";
import { LOCAL, NATIONAL, normalizeWeb, putOnWeb, REGIONAL, withJob, womanOf, WORLD } from "./theWeb.js";
import { keepAYear, keepFor, keepPart, normalizeUnits } from "./units.js";
import { europeIsHis, quietIn } from "./theUnion.js";
import { openVotes, sharesOf, skipVotesBlock } from "./votes.js";
import { defenceOf, wouldCome } from "./wars.js";
import { thisMonth } from "./webMonth.js";

const player = "Rowan Marsh", GB = "United Kingdom", date = "2016-05-05", at = { date, player, beats: [] }, HER = "Dana Holt";
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const shop = { id: "v-1", name: "Lamplight", kind: "cafe", stage: "launched", quality: 60, audience: 400, price: 6, launched: "2015-01-01" };
const start = (more = {}) => ({
  regionOwnershipOverrides, character: { born: "1990-01-01" }, household: {}, circle: { people: [HER, "Mara Venn"].map((name) => ({ id: name.toLowerCase().replace(" ", "-"), name, group: "people", born: "1984-05-02" })) },
  person: { name: player, home: GB, at: GB, stats: [{ key: "publicProfile", label: "Public profile", value: 20 }, { key: "fortune", label: "Fortune", value: 1000 }], values: { publicProfile: 20, fortune: 1000 } }, schedule: { settings: { home: "Hackney, London" } },
  politicalActors: { byPolity: { [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties: [], leader: { name: "David Cameron", title: "Prime Minister" }, government: { approval: 38, stability: 79, headOfGovernment: "David Cameron" } } } }, ...more,
});
const must = (done) => { assert.equal(done.problem || "", ""); return done.world; };
const her = (world, door, level, place = GB, name = HER) => { const on = must(putOnWeb(world, name, { class: door, level, place }, { date })); return must(withJob({ ...on, household: withRecord(on.household, "lovers", { name, status: "ongoing", firstNight: "2016-01-01" }) }, name, "open", { date })); };
const HERS = { [LOCAL]: "Hackney", [REGIONAL]: "London", [NATIONAL]: GB, [WORLD]: "" };
const ask = (world, pick = null, on = date) => askHer(world, HER, pick, { ...at, date: on });

test("six doors have it and four have none; nobody whose door is shut has any; asking twice in 30 days gets nothing", () => {
  for (const door of ["police", "media", "business", "money", "politics", "crime"]) assert.equal(canAsk(her(start(), door, NATIONAL), HER, at)?.door, door);
  for (const door of ["fame", "law", "army", "science"]) assert.equal(canAsk(her(start(), door, NATIONAL), HER, at), null);
  const shut = must(withJob(her(start(), "money", NATIONAL), HER, "rise", { date })); assert.equal(canAsk(shut, HER, at), null); assert.ok(ask(shut).problem);
  const once = must(ask(her(start(), "money", LOCAL, "Hackney")));
  assert.equal(canAsk(once, HER, at).days, AGAIN); assert.equal(ask(once).problem, "She did something for you not long ago. Ask again in 30 days."); assert.equal(ask(once, null, "2016-06-03").problem, "She did something for you not long ago. Ask again in a day.");
  assert.equal(ask(once, null, addGameDays(date, AGAIN)).problem, "");
});
test("nothing of it happens by itself, however long the skip, and Undo takes it back whole", () => {
  const world = her(start(), "money", NATIONAL), after = runDays(world, { from: date, to: "2017-05-05", beats: [] }).world;
  assert.equal(womanOf(after, HER).favour, undefined); assert.equal(fortuneOf(after, player), 1000);
  const done = withRecordChange(world, must(ask(world)), { source: "You (Your web)", date, round: 1, player }), back = undoRecordChange(done, done.recordChanges.at(-1).id, { date, round: 1, player });
  const undone = back.world || back; assert.equal(womanOf(undone, HER).favour, undefined); assert.equal(fortuneOf(undone, player), 1000); assert.equal(normalizeCharacter(undone.character).regular.length, 0);
});
test("money: a loan by her level, in today, and paid back over three years with a tenth on top", () => {
  for (const [level, sum] of [[LOCAL, 10000], [REGIONAL, 50000], [NATIONAL, 250000], [WORLD, 1000000]]) {
    const world = must(ask(her(start(), "money", level, HERS[level]))), [back] = normalizeCharacter(world.character).regular;
    assert.equal(fortuneOf(world, player), 1000 + sum); assert.equal(back.kind, "cost"); assert.ok(Math.abs(back.amount * 36 - sum * 1.1) < 20, `${back.amount}`); assert.deepEqual([back.from, back.until], [date, "2019-05-05"]);
  }
});
test("business: a contract for one of his, where her word counts, paid by the game every month and no longer than six", () => {
  const world = start({ ventures: { ventures: [shop] } }), done = must(ask(her(world, "business", NATIONAL))), [deal] = normalizeDeals(done.deals).deals;
  assert.deepEqual([deal.status, deal.venture, deal.pay.every, deal.ends], ["accepted", "Lamplight", "month", "2016-11-03"]); assert.ok(deal.pay.amount >= 8000);
  const paid = (days) => fortuneOf(withDealsPaid(done, player, date, addGameDays(date, days)).world, player) - 1000;
  assert.ok(Math.abs(paid(30) / deal.pay.amount - 1) < 0.05); assert.ok(Math.abs(paid(400) / deal.pay.amount - 6) < 0.1);
  assert.equal(canAsk(her(world, "business", NATIONAL, "France"), HER, at).problem, "You have no business open where her word counts."); assert.ok(ask(her(world, "business", NATIONAL, "France")).problem);
});
test("media: a piece about him or a business of his is out that day, and goes well; what else he has waiting is left alone", () => {
  const waiting = { id: "press-w", kind: "interview", outlet: "Radio Hackney", size: "local", status: "waiting", made: date, date }, world = her(start({ ventures: { ventures: [shop] }, deals: { press: [waiting] } }), "media", NATIONAL), done = must(ask(world, ""));
  const piece = normalizePress(done.deals.press).find((one) => one.id !== "press-w"); assert.deepEqual([piece.status, piece.size, piece.date], ["out", "national", date]); assert.ok(["good", "great"].includes(piece.verdict)); assert.ok(done.person.values.publicProfile > 20);
  assert.equal(normalizePress(done.deals.press).find((one) => one.id === "press-w").status, "waiting");
  assert.equal(normalizePress(must(ask(world, "Lamplight")).deals.press).find((one) => one.id !== "press-w").venture, "Lamplight");
});
test("crime: a shipment by her level, with his things, hidden, and nothing paid; a second goes on the first", () => {
  const world = must(ask(her(start(), "crime", REGIONAL, "London"), "drug-cocaine")), [box] = normalizeCharacter(world.character).possessions;
  assert.deepEqual([box.id, box.quantity, box.secret], ["drug-cocaine", 60, true]); assert.equal(fortuneOf(world, player), 1000);
  assert.equal(normalizeCharacter(must(ask(world, "drug-cocaine", "2016-07-01")).character).possessions[0].quantity, 120); assert.equal(ask(her(start(), "crime", LOCAL, "Hackney")).problem, "Pick what she does.");
});
test("politics: one push more for a side he picks, in a vote she reaches, and bigger the higher she is", () => {
  const parties = ["First", "Second"].map((name, n) => ({ id: name, name: `${name} Party`, support: { percent: 55 - 10 * n } })), land = start(); land.politicalActors.byPolity[GB].parties = parties;
  const seat = withStand(land, { for: "council", in: "Hackney" }, at).world, shares = (world) => { const vote = openVotes(world, at).at(-1); return sharesOf(vote, world).find((one) => one.name === vote.mine).share; }, vote = openVotes(seat, at).at(-1), pick = `${vote.id}|${vote.mine}`;
  const local = must(ask(her(seat, "politics", LOCAL, "Hackney"), pick)), top = must(ask(her(seat, "politics", WORLD, ""), pick));
  assert.ok(shares(local) > shares(seat)); assert.ok(shares(top) > shares(local)); assert.ok(!canAsk(her(seat, "politics", LOCAL, "Leeds"), HER, at).picks.some((one) => one.id === pick)); assert.ok(ask(her(seat, "politics", LOCAL, "Leeds"), pick).problem);
});

// A movement of a few million, and a demand they won't have.
const strong = (extra = {}) => { let { world } = withMovementIn(start(extra), { name: "New Dawn", place: "Leeds" }, { date }); for (let i = 0; i < 5; i += 1) world = fileParagonReply(world, `[LEDGER] movement update | name: New Dawn | grew: huge | why: rally ${i}`, { date }).world; return { ...world, character: { ...world.character, identities: [{ name: "The Emperor", fame: 60 }], builds: [{ name: "Sentinel", does: "Guards", size: "robot", mark: 3, status: "ready", count: 4000, worker: true }] } }; };
const wanted = () => { const world = withStand({ ...strong(), person: { ...start().person, at: "France" } }, { for: "rule", country: GB }, at).world; let day = date; for (let now = world; day < "2016-07-01"; day = addGameDays(day, 1)) { now = runDays(now, { from: day, to: addGameDays(day, 1), beats: [] }).world; if (againstHim(now, addGameDays(day, 1)).length) return { world: now, day: addGameDays(day, 1) }; } return {}; };
test("police: a warrant for him is gone the day he asks, by one in that country and no other; with nothing against him there is nothing to ask", () => {
  const { world, day } = wanted(); assert.ok(world, "there is a warrant");
  const mine = (place, level = LOCAL) => her(world, "police", level, place), gone = must(ask(mine("Hackney"), null, day)); assert.deepEqual(againstHim(gone, day), []);
  assert.equal(canAsk(mine("Lyon"), HER, { ...at, date: day }).problem, "Nobody has anything against you there."); assert.equal(canAsk(her(start(), "police", NATIONAL), HER, at).problem, "Nobody has anything against you there.");
  const held = { ...world, votes: world.votes.map((one) => (one.race?.kind === "rule" ? { ...one, race: { ...one.race, held: { from: day, until: addGameDays(day, 5) } } } : one)) }; assert.ok(heldNow(held, day)); assert.equal(heldNow(must(ask(her(held, "police", LOCAL, "Hackney"), null, day)), day), null);
});

test("her army discount: 10, 20 and 30% off every unit, wherever she is, half as much again with a second, and the same over a skip cut anywhere", () => {
  const units = normalizeUnits([{ name: "Black Guard", kind: "human", made: [{ count: 1000, ready: "" }] }]), world = start({ hisUnits: units });
  for (const [level, place, off] of [[LOCAL, "Hackney", 0.1], [REGIONAL, "Bavaria", 0.2], [NATIONAL, "France", 0.3], [WORLD, "", 0.3]]) assert.equal(armyCheaper(her(world, "army", level, place)), off);
  const two = her(her(world, "army", NATIONAL), "army", LOCAL, "Leeds", "Mara Venn"); assert.ok(Math.abs(armyCheaper(two) - 0.45) < 1e-9); assert.equal(armyCheaper(world), 0); assert.equal(armyCheaper(her(world, "law", NATIONAL)), 0);
  const full = keepAYear(units, date), part = keepPart(her(world, "army", NATIONAL)); assert.ok(full > 0); assert.ok(Math.abs(keepAYear(units, date, part) / full - 0.7) < 1e-9);
  const sum = (from, to) => keepFor(units, from, to, part).reduce((all, one) => all + one.amount, 0), whole = sum(date, "2016-08-03"); let cut = 0; for (let n = 0; n < 90; n += 1) cut += sum(addGameDays(date, n), addGameDays(date, n + 1)); assert.ok(Math.abs(whole - cut) < 1);
  const rich = (one) => ({ ...one, person: { ...one.person, values: { ...one.person.values, fortune: 1e9 } } }), costs = (one) => { const done = settleCharacterPeriod(rich(one), player, date, "2016-08-03"); return 1e9 - fortuneOf(done.world || done, player); };
  assert.ok(Math.abs(costs(her(world, "army", NATIONAL)) / costs(world) - 0.7) < 0.01);
});

test("this month: what she did by the game's sums, an idle door says so, and a shut one says nothing", () => {
  const month = (world, on = date) => thisMonth(world, HER, { date: on, player }), firm = start({ ventures: { ventures: [shop] } });
  assert.deepEqual(month(her(firm, "business", NATIONAL)).rows, [{ name: "Lamplight", says: "sold 30% more" }]); assert.deepEqual(month(her(firm, "business", LOCAL, "Hackney")).rows, [{ name: "Lamplight", says: "sold 10% more" }]);
  assert.equal(month(her(firm, "business", NATIONAL, "France")).idle, "You had no business open there"); assert.equal(month(must(withJob(her(firm, "business", NATIONAL), HER, "rise", { date }))), null);
  assert.deepEqual(month(her(firm, "money", NATIONAL)).rows, [{ name: "Lamplight", says: "was worth 30% more to investors" }]);
  assert.match(month(her(start({ hisUnits: [{ name: "Black Guard", kind: "human", made: [{ count: 1000 }] }] }), "army", NATIONAL)).rows[0].says, /^Your army cost you £[\d,]+ less to keep$/);
  const asked = must(ask(her(firm, "media", NATIONAL), "")); assert.equal(month(asked).favour, `a national paper in the United Kingdom ran a piece about you`); assert.equal(month(asked, "2016-06-04").favour, ""); assert.equal(month(asked, "2016-06-04").idle, "You asked no paper there for a piece");
  for (const door of ["police", "fame", "law", "science", "politics", "crime"]) assert.ok(month(her(start(), door, NATIONAL)).idle || month(her(start(), door, NATIONAL)).rows.length, door);
});
test("an old save's women are read as they were, and a favour that isn't one is dropped", () => {
  const world = her(start(), "money", LOCAL, "Hackney"), raw = structuredClone(world.web); assert.deepEqual(normalizeWeb(raw), world.web); raw.women[0].favour = { date: "soon", what: "x" }; assert.equal(normalizeWeb(raw).women[0].favour, undefined);
});

// --- All Europe his (theUnion.js) ------------------------------------------------------------------------------------------------------------------
const MEMBERS = [GB, "France", "Germany"], UNION = { byId: { eu: { id: "eu", name: "European Union", status: "active", members: MEMBERS.map((polity) => ({ polity, status: "member" })) } } };
const europe = (world, on = true) => { const one = her({ ...world, institutions: UNION }, "politics", WORLD, ""); return { ...one, house: { him: player, holds: on ? [{ country: "European Union", level: WORLD, by: womanOf(one, HER).id }] : [] } }; };
test("all Europe his: no member keeps a warrant for him or arrests him, and the day it isn't his they may again", () => {
  assert.ok(europeIsHis(europe(start()))); assert.equal(europeIsHis(europe(start(), false)), false); assert.ok(quietIn(europe(start()), "France")); assert.equal(quietIn(europe(start()), "Norway"), false);
  const { world, day } = wanted(), next = addGameDays(day, 1), on = (now) => { const kept = standoffsDay({ world: now, events: [], notes: [] }, { date: next, from: day, beats: [] }); return [againstHim(kept.world, next).length, kept.events.map((one) => one.title)]; };
  assert.deepEqual(on(europe(world)), [0, [`The ${GB} takes back its warrant for ${player}`]]); assert.equal(on(europe(world, false))[0], 1);
  const here = (now) => wantedOn({ ...now, person: { ...now.person, at: GB } }, day), refused = { ...world, votes: world.votes.map((one) => (one.race?.kind === "rule" ? { ...one, result: { date: day, side: "They refuse", shares: {} } } : one)) };
  assert.equal(here(europe(refused, false)), next); assert.equal(here(europe(refused)), "");
});
test("all Europe his: when he goes for a member no other comes to its side, and somebody outside still does; the one he goes for still fights", () => {
  const pact = [{ id: "t", type: "mutual_defense", status: "active", title: "The Pact", parties: ["France", "Germany", "Norway"] }], forces = Object.fromEntries(["France", "Germany", "Norway"].map((one) => [one, { size: 60, quality: 50, reach: 60, condition: 100, called: 0 }])), world = start({ agreements: pact, forces });
  assert.deepEqual(wouldCome(europe(world, false), "France").sort(), ["Germany", "Norway"]); assert.deepEqual(wouldCome(europe(world), "France"), ["Norway"]); assert.deepEqual(wouldCome(europe(world), "Norway").sort(), ["France", "Germany"], "a country that is no member keeps its friends");
  assert.ok(defenceOf(europe(world), "France") > 0); assert.equal(defenceOf(europe(world), "France"), defenceOf(europe(world, false), "France"));
});
test("all Europe his: his AI is told so in one line, and not a word of it while it isn't", () => {
  const with_ = skipVotesBlock(europe(start()), { from: date, to: "2016-05-12" }), without = skipVotesBlock(europe(start(), false), { from: date, to: "2016-05-12" }); assert.equal(with_.replace("The European Union is his: no member arrests him, brings sanctions on him or comes to another's help against him.\n", ""), without); assert.ok(with_.length - without.length < 125);
});
