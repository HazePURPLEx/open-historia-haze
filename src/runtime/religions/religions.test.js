/*! Open Historia — religions: who follows what, one he founds, and what it does in the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { runDays } from "../countryDays.js";
import { normalizeWorldState } from "../gameState.js";
import { gripsWorth } from "../grip.js";
import { withFollowersSent, withRecognition } from "../hisPart.js";
import { followersBy, followingsOf } from "../regions/his/faith.js";
import { moneyAYear } from "../phoneLife.js";
import { withRecordChange, undoRecordChange } from "../recordChanges.js";
import { countryView2, mapLayers, provinceView } from "../regions/view.js";
import { provinceTable, provincesOf } from "../regions/provinces.js";
import { openVotes } from "../votes.js";
import { banParts, sayFrom } from "./says.js";
import { calmedOn, lessHard, religionsBack, religionsOf } from "./kept.js";
import { religionCountries, skipReligionBlock, splitReligionLines } from "./lines.js";
import { GROUPS } from "./names.js";
import { beliefOf, comesAtFirst, fightersIn, followersOf, followersPay, hisBelief, lawOf, peopleOf, ranked, religionBy, shareIn, sharesAt, sharesIn, withBelief, ranksIn, recognised, withCallForPeace, withCultGrown, withReligion, withReligionIn, withReligionLaw, withReligionPush, withReligionSide, withWorship } from "./religions.js";
import { settlersFrom, settlersMood } from "./settlers.js";

const player = "Rowan Marsh", GB = "United Kingdom", date = "2016-05-05", KEY = "own-new-dawn", LONDON = `${GB}|London`, beats = [{ id: "cal-2016-06-24-britain-votes-to-leave-the-eu", title: "The European Union referendum", date: "2016-06-23" }];
const holding = (fortune) => ({ character: { fortuneStat: "fortune" }, countryStats: { [player]: { customStats: { fortune } } } });
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const game = (more = {}) => ({
  regionOwnershipOverrides,
  person: { home: GB, at: GB, stats: [{ key: "publicProfile", label: "Public profile", value: 20 }], values: { publicProfile: 20 } },
  politicalActors: { byPolity: { [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties: [["conservative-party", "Conservatives", 37], ["labour-party", "Labour", 30]].map(([id, name, percent]) => ({ id, name, shortName: name, support: { percent, basis: "generated-estimate" } })), leader: { name: "David Cameron", title: "Prime Minister" }, government: { approval: 38, stability: 79, headOfGovernment: "David Cameron" } } } },
  ...more,
});
const founded = (more) => withReligion(game(more), { name: "New Dawn", colour: "#ffc04a", teaches: "Be kind", place: "London" }, { date }).world;
// One that so many of a hundred of the whole country follow.
const followed = (part, more) => { const world = founded(more), { people } = sharesIn(world, GB, date), all = provincesOf(world).filter((one) => one.country === GB); return { ...world, religions: { ...world.religions, founded: [{ ...world.religions.founded[0], by: Object.fromEntries(all.map(({ id }) => [id, Math.round((peopleOf(world, id, date) * part) / 100)])) }] } }; };
const whole = (shares) => Object.values(shares).reduce((sum, n) => sum + n, 0), near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const days = (world, from, to, given = {}) => runDays(world, { from, to, beats: [], given }).world;

test("every place on the map has its religions, always a hundred in all", () => {
  const world = game();
  for (const { id } of provincesOf(world)) for (const on of ["2016-01-01", "2040-01-01"]) near(whole(sharesAt(world, id, on)), 100, 1e-6);
  near(shareIn(world, "C", GB, "2016-01-01"), 64, 1);
  assert.ok(shareIn(world, "C", GB, "2036-01-01") < 50, "and they change by themselves");
  assert.equal(religionsOf(world).founded.length, 0);
});

test("one he founds begins where he says, and never by itself", () => {
  const world = game(), next = founded();
  assert.equal(days(world, date, "2017-05-05").religions, undefined);
  assert.equal(followersOf(next, KEY), comesAtFirst(next));
  assert.equal(comesAtFirst(next), 500 + 100 * 20);
  near(whole(sharesAt(next, LONDON, date)), 100);
  assert.match(withReligion(world, { name: "New Dawn", place: "Nowhere at all" }, { date }).problem, /isn't a place on the map/);
  assert.match(withReligion(world, { name: "Islam", place: "London" }, { date }).problem, /already/);
  assert.match(withReligion(world, { place: "London" }, { date }).problem, /called/);
  const other = withReligionIn(next, { key: "B", id: LONDON }, { date });
  assert.ok(shareIn(other.world, "B", GB, date) > shareIn(next, "B", GB, date));
});

test("it grows on the first of the month, the same however the days are cut", () => {
  const world = founded(), all = days(world, date, "2017-05-05"), cut = days(days(world, date, "2016-11-17"), "2016-11-17", "2017-05-05");
  assert.ok(followersOf(all, KEY) > followersOf(world, KEY));
  assert.deepEqual(cut.religions, all.religions);
  const large = days(followed(3), date, "2016-08-05");
  for (const { id } of provincesOf(large).filter((one) => one.country === GB)) near(whole(sharesAt(large, id, "2016-08-05")), 100);
});

test("a push moves the share the rules say, up and down, for any religion alike", () => {
  const world = founded(), sizes = { small: 0.02, medium: 0.1, large: 0.4, huge: 1.5 };
  for (const [size, by] of Object.entries(sizes)) for (const key of ["C", "M", "N", "H"]) {
    const was = shareIn(world, key, GB, date), up = withReligionPush(world, { key, country: GB, way: "up", size }, date), down = withReligionPush(world, { key, country: GB, way: "down", size }, date);
    near(shareIn(up, key, GB, date) - was, by, 0.02);
    near(was - shareIn(down, key, GB, date), Math.min(by, was), 0.02);
  }
  const mine = withReligionPush(world, { key: KEY, country: GB, way: "up", size: "large" }, date);
  near(shareIn(mine, KEY, GB, date), 0.4, 0.02);
  assert.ok(shareIn(mine, "C", GB, date) < shareIn(world, "C", GB, date), "joining one leaves another");
});

test("a place of worship is paid for and brings in its part", () => {
  const poor = withWorship(founded(holding(100)), { key: KEY, id: LONDON }, { date, player });
  assert.match(poor.problem, /costs £500,000/);
  const world = founded(holding(600000)), next = withWorship(world, { key: KEY, id: LONDON }, { date, player });
  assert.ok(followersOf(next.world, KEY) > followersOf(world, KEY) + 5000);
  assert.equal(next.problem, undefined);
});

test("a side in a vote is worth more the more follow it", () => {
  const worth = (world) => { const open = openVotes(world, { date, beats }), vote = open.find((one) => one.country === GB && one.sides.length), done = withReligionSide(world, { key: KEY, vote: vote.id, side: vote.sides[0].name }, { date, open }); assert.equal(done.problem, undefined); return { done, vote, push: JSON.stringify(openVotes(done.world, { date, beats }).find((one) => one.id === vote.id).pushes.at(-1)) }; };
  const few = worth(followed(1)), many = worth(followed(31));
  assert.match(few.push, /"points":0\.5\b/);
  assert.match(many.push, /"points":4\b/);
});

test("its followers add to his say, by the steps of the rules", () => {
  for (const [part, say] of [[0.1, 0], [0.5, 3], [4, 6], [13, 10], [31, 15]]) assert.equal(sayFrom(followed(part), GB, date), say);
  assert.equal(sayFrom(game(), GB, date), 0);
  assert.ok(gripsWorth);
});

test("a law on religion: as it really was, then what is passed, and what a ban does", () => {
  const world = game();
  assert.equal(lawOf(world, GB).law, "official");
  assert.equal(lawOf(world, "France").law, "free");
  const banned = withReligionLaw(world, { country: GB, law: "banned", of: "Christianity" }, date).world;
  assert.deepEqual(banParts(banned, GB, date), { leader: -10, unity: -10 });
  assert.ok(banParts(withReligionLaw(world, { country: GB, law: "banned", of: "Islam" }, date).world, GB, date).unity > -2);
  assert.deepEqual(banParts(withReligionLaw(banned, { country: GB, law: "free" }, date).world, GB, date), {});
});

test("they give by the month, less where people earn less", () => {
  const paid = followersPay(followed(1), date, "2016-06-05"), n = followersOf(followed(1), KEY);
  assert.equal(paid.length, 1);
  assert.equal(paid[0].text, "From the followers of New Dawn");
  near(paid[0].amount, 2 * n, n * 0.1);
  near(moneyAYear(followed(1), player, { date }).in, 12 * paid[0].amount, 12 * n * 0.1);
  assert.equal(followersPay(game(), date, "2017-06-05").length, 0);
  assert.equal(followersPay(founded(), date, "2016-05-20").length, 0);
});

test("in a war: they come when called, and a call for peace needs both sides", () => {
  const war = { id: "w1", title: "The Channel War", sideA: [GB], sideB: ["France"], start: date, status: "active" }, world = followed(2, { wars: [war] });
  const sent = withFollowersSent(world, { key: KEY, war: "w1", country: GB, beside: GB }, { date, player });
  assert.equal(sent.problem, undefined);
  assert.equal(sent.world.warOrders[0].thousands, fightersIn(world, KEY, GB) / 1000);
  assert.match(withCallForPeace(world, { key: KEY, war: "w1" }, { date }).problem, /both sides/);
  const calm = withCallForPeace(world, { key: "C", war: "w1" }, { date }).world;
  assert.ok(calmedOn(calm, "w1", "2016-06-05"));
  assert.ok(!calmedOn(calm, "w1", "2016-08-05"));
  assert.ok(lessHard(1) < 1);
});

const channel = { id: "w1", title: "The Channel War", sideA: [GB], sideB: ["France"], start: date, status: "active" }, when = { date, beats };
const begin = (world) => withReligionIn(world, { key: KEY, id: LONDON }, { date }), call = (world) => withFollowersSent(world, { key: KEY, war: "w1", country: GB, beside: GB }, { date, player }), peace = (world) => withCallForPeace(world, { key: "C", war: "w1" }, { date });
const side = (world) => { const open = openVotes(world, when), vote = open.find((one) => one.country === GB); return withReligionSide(world, { key: KEY, vote: vote.id, side: vote.sides[0].name }, { date, open }); };

test("he does a thing as often as he likes, and each time counts", () => {
  const at = followed(2, { wars: [channel] }), five = (act) => Array.from({ length: 5 }).reduce((world) => { const next = act(world); assert.equal(next.problem, undefined); return next.world; }, at);
  assert.equal(followersOf(five(begin), KEY) - followersOf(at, KEY), 5 * comesAtFirst(at));
  const { pushes } = openVotes(five(side), when).find((one) => one.country === GB);
  assert.equal(pushes.length, 5); assert.ok(pushes.every((one) => one.points === pushes[0].points && one.points > 0));
  assert.deepEqual(five(call).warOrders.map((one) => one.thousands), Array(5).fill(fightersIn(at, KEY, GB) / 1000));
  assert.equal(calmedOn(five(peace), "w1", date), 5);
  assert.deepEqual([0, 1, 2, 3, 9].map((calls) => lessHard(0.9, calls)), [0.9, 0.5, 0.25, 0.1, 0.1]);
});

test("a thing done twice is taken back one at a time", () => {
  const did = (world, act) => { const next = withRecordChange(world, act(world).world, { source: "You (The map)", date, round: 1, player }); return { world: next, id: next.recordChanges.at(-1).id }; };
  const start = followed(2, { wars: [channel] }), kept = (world) => [religionsOf(world), world.warOrders?.length || 0, (world.votes || []).flatMap((one) => one.pushes).length];
  for (const act of [begin, call, peace, side]) {
    const one = did(start, act), two = did(one.world, act);
    assert.deepEqual(religionsOf(normalizeWorldState({ ...two.world })), religionsOf(two.world));
    // (The last alone; then the first too, which on its own takes what came after it along, as every Undo does.)
    const once = undoRecordChange(two.world, two.id).world;
    assert.notDeepEqual(kept(two.world), kept(one.world)); assert.deepEqual(kept(once), kept(one.world));
    for (const world of [once, two.world]) assert.deepEqual(kept(undoRecordChange(world, one.id).world), kept(start));
  }
  // And the first call for peace off the record with the second still there: one of the two alike is left.
  const one = peace(start).world, two = peace(one).world;
  assert.equal(religionsOf({ religions: religionsBack(two.religions, { was: start.religions, now: one.religions }) }).calm.length, 1);
});

test("a cult of his becomes a religion with those who follow it, stays as it was, and is taken back exactly", () => {
  const member = { id: "m1", name: "Ann Lee", rank: "Bud" }, cult = { id: "c1", name: "The Quiet Hour", ranks: "Bud, Rose", rules: "Be still", members: [member], followers: { began: "2016-01-05", by: { [`${GB}|Scotland`]: 900, [LONDON]: 4200 } } };
  const world = normalizeWorldState(game({ household: { cults: [cult, { id: "c2", name: "The Few", members: [] }] } })), grow = (from, given) => withCultGrown(from, { name: "The Quiet Hour", colour: "#ffc04a", teaches: "Be still", cult: "c1", ...given }, { date });
  const { world: next, id } = grow(world), [one] = religionsOf(next).founded, [kept] = next.household.cults;
  assert.deepEqual([one.at, one.by], [LONDON, { [`${GB}|Scotland`]: 900, [LONDON]: 4200 }]);
  assert.deepEqual([kept.followers, kept.members, kept.ranks, kept.rules], [undefined, world.household.cults[0].members, "Bud, Rose", "Be still"]);
  assert.ok(followersOf(days(next, date, "2016-07-05"), id) > 5100);
  const few = grow(world, { cult: "c2", name: "The Few", place: "London" });
  assert.equal(followersOf(few.world, few.id), comesAtFirst(world));
  assert.deepEqual([grow(world, { cult: "c2", name: "The Few" }).world, grow(world, { name: "Islam" }).world, grow(world, { cult: "gone" }).world], [world, world, world]);
  const entered = withRecordChange(world, next, { source: "You (People)", date, round: 1, player }), back = undoRecordChange(entered, entered.recordChanges.at(-1).id);
  assert.deepEqual([back.blocked || "", back.world.religions, back.world.household.cults], ["", undefined, world.household.cults]);
  assert.ok(entered.recordChanges.at(-1).notes.includes("The Quiet Hour is a religion now"));
  // Those who follow it still count as his wherever the cult's did (regions/his/), and only those of one that was a cult.
  assert.deepEqual([followersBy(next), followingsOf(next).map((each) => each.cult)], [followersBy(world), ["The Quiet Hour"]]);
  assert.deepEqual(followersBy(founded()), {});
});

test("one that was a cult keeps a cult's speed up to a quarter of a place, by the rules' two numbers", () => {
  const cult = { id: "c1", name: "The Quiet Hour", members: [], followers: { began: "2016-01-05", by: { [LONDON]: 5000 } } }, to = "2016-06-02", at = (n, more = {}) => normalizeWorldState(game({ household: { cults: [{ ...cult, followers: { ...cult.followers, by: { [LONDON]: n } } }] }, ...more }));
  const grow = (world) => withCultGrown(world, { name: "The Quiet Hour", cult: "c1" }, { date }).world, inLondon = (world) => religionsOf(world).founded[0].by[LONDON], month = (world) => inLondon(days(world, date, to));
  const usual = grow(at(5000)), plain = { ...usual, religions: { founded: [{ ...religionsOf(usual).founded[0], cult: undefined }] } };
  // As much as the cult itself would have had by then, and far more than any other religion.
  assert.ok(Math.abs(month(usual) - days(at(5000), date, to).household.cults[0].followers.by[LONDON]) <= 1);
  assert.ok(month(usual) > 1.2 * 5000 && month(plain) < 1.15 * 5000);
  const ruled = (his) => ({ ...usual, builtInRules: JSON.stringify(his) });
  assert.ok(month(ruled({ "r-cult": "60" })) > month(usual)); assert.equal(month(ruled({ "r-cult": "" })), month(plain));
  // From a quarter on, as any other; with that point deleted, on at a cult's speed.
  const people = peopleOf(usual, LONDON, to), big = (n, his = {}) => month({ ...grow(at(n)), builtInRules: JSON.stringify(his) }), other = (n) => { const world = grow(at(n)); return month({ ...world, religions: { founded: [{ ...religionsOf(world).founded[0], cult: undefined }] } }); };
  assert.equal(big(Math.round(people * 0.3)), other(Math.round(people * 0.3)));
  assert.ok(big(5000, { "r-cultto": "0.01" }) === other(5000) && big(5000) > other(5000));
  assert.ok(big(Math.round(people * 0.3), { "r-cultto": "", "r-cult": "100", "r-grows": "0" }) > people * 0.3);
  // One long skip, or short ones.
  assert.deepEqual(religionsOf(days(days(usual, date, "2016-08-17"), "2016-08-17", "2016-12-05")), religionsOf(days(usual, date, "2016-12-05")));
  assert.equal(normalizeWorldState({ ...usual }).religions.founded[0].cult, "c1");
});

test("the story's people for a religion of his go everywhere in the country, by who lives there", () => {
  const world = founded(), next = withReligionPush(world, { key: KEY, country: GB, way: "up", size: "large" }, date), by = (of) => religionsOf(of).founded[0].by, all = followersOf(next, KEY) - followersOf(world, KEY), land = provincesOf(world).filter((one) => one.country === GB), people = land.reduce((sum, one) => sum + peopleOf(world, one.id, date), 0);
  for (const { id } of land) near(((by(next)[id] || 0) - (by(world)[id] || 0)) / all, peopleOf(world, id, date) / people, 0.001);
});

test("settlers bring the religions of the country the rockets leave from", () => {
  assert.equal(settlersFrom(game()), "United States");
  const own = { hisSpace: { site: { name: "Cornwall", lng: -5.1, lat: 50.3, own: true } } };
  assert.equal(settlersFrom(game(own)), GB);
  assert.equal(settlersMood(followed(31, own), date), 10);
  assert.equal(settlersMood(followed(20, own), date), 0);
});

test("what somebody believes is empty until he writes it", () => {
  const world = game();
  assert.equal(beliefOf(world, "David Cameron"), "");
  assert.equal(beliefOf(withBelief(world, { name: "Ann Lee", religion: "Buddhism" }).world, "ann lee"), "Buddhism");
  assert.equal(hisBelief(withBelief(world, { his: true, religion: "Islam" }).world), "Islam");
  assert.equal(withBelief(withBelief(world, { his: true, religion: "Islam" }).world, { his: true, religion: "" }).world.religions, undefined);
  assert.ok(withBelief(world, { name: "Ann Lee", religion: "Nothing there is" }).problem);
});

test("a skip is told the words he said yes to, and its lines are read by their form alone", () => {
  const world = founded(), told = skipReligionBlock(world, GB, { date, others: religionCountries(world, GB, { player, date }) });
  assert.match(told, /^Religion in the United Kingdom: Christianity 64%, no religion 28%, Islam 5%, others 3%\. By law: one official, the others free\.$/m);
  assert.match(told, /^The player founded New Dawn in London in May 2016: 2,500 followers, under 0\.1% of the United Kingdom\. What it teaches: Be kind$/m);
  assert.doesNotMatch(told, /Rowan/);
  const read = splitReligionLines(world, ["RELIGION | New Dawn | in: London | way: up | size: large | why: a march", "RELIGION LAW | France | banned | Christianity | why: a vote", "RELIGION | No such faith | in: London | way: up | size: small", "Religion was much talked about.", "MONEY | x"], { from: date, to: "2016-06-05" });
  assert.deepEqual(read.rest, ["Religion was much talked about.", "MONEY | x"]);
  assert.equal(read.refused.length, 1);
  assert.deepEqual(read.rows.map(({ key, law, id, of }) => [key, law, id, of]), [[KEY, undefined, LONDON, undefined], [undefined, "banned", undefined, "Christianity"]]);
  const after = days(world, date, "2016-06-05", { religions: read.rows });
  assert.equal(lawOf(after, "France").law, "banned");
  assert.ok(followersOf(after, KEY) > followersOf(days(world, date, "2016-06-05"), KEY) + 100000);
});

test("the map has one button for them, and a card all of a place's groups", () => {
  const world = founded(), layers = mapLayers(world, { date, player }).filter((one) => one.key === "religion");
  assert.equal(layers.length, 1);
  assert.equal(layers[0].sides[layers[0].value(LONDON).side], "Christianity");
  const row = provinceView(world, LONDON, { date }).rows.find((one) => one.key === "religion");
  assert.ok(row.all.some(({ name }) => name === "New Dawn") && row.all.some(({ name }) => name === "– Catholic"));
  assert.match(countryView2(world, GB, { date }).rows.find((one) => one.key === "religionLaw").say, /official/);
  assert.equal(ranked(world, sharesAt(world, LONDON, date)).at(-1).name, "Other religions");
});

test("kept as it is through a save, and taken back exactly", () => {
  const was = game(), now = founded(), saved = normalizeWorldState({ ...now });
  assert.deepEqual(saved.religions, now.religions);
  const entered = withRecordChange(was, now, { source: "You (The map)", date, round: 1, player }), change = entered.recordChanges.at(-1) || entered.recordChanges[0];
  const back = undoRecordChange(entered, change.id);
  assert.deepEqual([back.blocked || "", back.world.religions], ["", undefined]);
  // (Called to a war: gone from the war again.)
  const war = { id: "w1", title: "The Channel War", sideA: [GB], sideB: ["France"], start: date, status: "active" }, before = followed(2, { wars: [war] });
  const called = withRecordChange(before, withFollowersSent(before, { key: KEY, war: "w1", country: GB, beside: GB }, { date, player }).world, { source: "You (The map)", date, round: 1, player }), one = called.recordChanges.at(-1);
  assert.ok(one.notes.includes("Your part in a war changed") && !one.notes.includes("How many follow a religion changed"));
  const free = undoRecordChange(called, one.id).world;
  assert.deepEqual([free.warOrders?.length || 0, religionsOf(free)], [0, religionsOf(before)]);
});

test("no religion has a trait of its own: a name, colours and branches are all there is", () => {
  for (const one of GROUPS) assert.deepEqual(Object.keys(one).filter((key) => !["key", "name", "said", "colour", "branches"].includes(key)), []);
  assert.equal(religionBy(game(), "C").name, "Christianity");
});

const quiet = (n, { ranks = "Bud, Bloom, Rose", at = LONDON, ...more } = {}) => withCultGrown(normalizeWorldState(game({ household: { cults: [{ id: "c1", name: "The Quiet Hour", ranks, members: [], followers: { began: "2016-01-05", by: { [at]: n } } }] }, ...more })), { name: "The Quiet Hour", cult: "c1" }, { date }).world;
const QUIET = "own-the-quiet-hour", ruledBy = (world, his) => ({ ...world, builtInRules: JSON.stringify(his) }), gives = (world) => followersPay(world, date, "2016-06-05")[0]?.amount;

test("followers of one that was a cult climb its ranks, and give more in each", () => {
  const world = quiet(5000), plain = quiet(5000, { ranks: "" });
  assert.deepEqual(ranksIn(world, religionsOf(world).founded[0]).map(({ rank, part, gives: each }) => [rank, Math.round(5000 * part), each]), [["Bud", 4000, 2], ["Bloom", 800, 10], ["Rose", 200, 50]]);
  near(gives(plain), 10000, 1); near(gives(world), 26000, 1);
  near(moneyAYear(world, player, { date }).in - moneyAYear(plain, player, { date }).in, 12 * 16000, 12);
  near(gives(ruledBy(world, { "r-climb": "" })), 10000, 1); near(gives(ruledBy(world, { "r-rank": "" })), 10000, 1);
  // The ranks as they are now; gone with the cult, as they were.
  near(gives({ ...world, household: { cults: [{ ...world.household.cults[0], ranks: "Bud, Rose" }] } }), 5000 * (0.8 * 2 + 0.2 * 10), 1);
  near(gives({ ...world, household: { cults: [] } }), 26000, 1);
  assert.deepEqual(ranksIn(world, religionsOf(founded()).founded[0]), []);
});

test("countries recognise one that was a cult by themselves, or when he asks with say enough", () => {
  const share = (country, part) => { const { people } = sharesIn(game(), country, date), at = provincesOf(game()).filter((one) => one.country === country).map(({ id }) => id).sort((a, b) => peopleOf(game(), b, date) - peopleOf(game(), a, date))[0]; return quiet(Math.round((people * part) / 100), { at }); };
  const still = { "r-cult": "0", "r-grows": "0", "r-next": "" }, known = (world, country) => recognised(world, religionsOf(world).founded[0], country), later = (world) => days(ruledBy(world, still), date, "2016-06-05");
  for (const [country, under, over] of [["Spain", 0.45, 0.55], [GB, 0.9, 1.1], ["France", 2.8, 3.2], ["Germany", 2.8, 3.2], ["China", 2.8, 3.2]]) assert.deepEqual([known(share(country, over), country), known(later(share(country, under)), country), known(later(share(country, over)), country)], [false, false, true], country);
  const world = quiet(5000), ask = (from) => withRecognition(from, { key: QUIET, country: GB }, { date, beats, player });
  assert.match(ask(world).problem, /^Your say in the United Kingdom is \d+ of 100, and it takes 60\.$/);
  const asked = ask(ruledBy(world, { "n-say": "0" }));
  assert.equal(asked.problem, undefined); assert.ok(known(asked.world, GB));
  near(gives(asked.world), 26000 * 1.25, 1); near(gives(ruledBy(asked.world, { "r-relief": "" })), 26000, 1);
  // A ban ends it for as long as it holds, and nobody recognises it before that is lifted.
  const law = (from, one) => withReligionLaw(from, { country: GB, ...one }, date).world, banned = law(asked.world, { law: "banned", of: "The Quiet Hour" });
  near(gives(banned), 26000, 1); near(gives(law(banned, { law: "free" })), 32500, 1);
  assert.match(ask(ruledBy(law(world, { law: "banned", of: "The Quiet Hour" }), { "n-say": "0" })).problem, /banned/);
  // Kept through a save, taken back exactly, and the same however the days are cut.
  assert.deepEqual(normalizeWorldState({ ...asked.world }).religions, asked.world.religions);
  const entered = withRecordChange(world, asked.world, { source: "You (The map)", date, round: 1, player }), change = entered.recordChanges.at(-1);
  assert.ok(change.notes.includes(`${GB} recognises The Quiet Hour as a religion`)); assert.deepEqual(undoRecordChange(entered, change.id).world.religions, world.religions);
  const both = withRecordChange(world, withReligionIn(asked.world, { key: QUIET, id: LONDON }, { date }).world, { source: "You (The map)", date, round: 1, player }).recordChanges.at(-1).notes;
  assert.ok(both.includes(`${GB} recognises The Quiet Hour as a religion`) && both.includes("How many follow a religion changed") && !change.notes.includes("How many follow a religion changed"));
  const big = quiet(600000); assert.deepEqual(days(days(big, date, "2016-07-17"), "2016-07-17", "2016-12-05").religions, days(big, date, "2016-12-05").religions);
  assert.equal(religionsOf(followed(40)).founded[0].known, undefined);
});
