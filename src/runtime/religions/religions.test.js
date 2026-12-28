/*! Open Historia — religions: who follows what, one he founds, and what it does in the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { runDays } from "../countryDays.js";
import { normalizeWorldState } from "../gameState.js";
import { gripsWorth } from "../grip.js";
import { withFollowersSent } from "../hisPart.js";
import { moneyAYear } from "../phoneLife.js";
import { withRecordChange, undoRecordChange } from "../recordChanges.js";
import { countryView2, mapLayers, provinceView } from "../regions/view.js";
import { provinceTable, provincesOf } from "../regions/provinces.js";
import { openVotes } from "../votes.js";
import { banParts, sayFrom } from "./says.js";
import { calmedOn, lessHard, religionsBack, religionsOf } from "./kept.js";
import { religionCountries, skipReligionBlock, splitReligionLines } from "./lines.js";
import { GROUPS } from "./names.js";
import { NOT_ALLOWED, beliefOf, comesAtFirst, fightersIn, followersOf, followersPay, haveGone, hisBelief, lawOf, peopleOf, ranked, religionBy, shareIn, sharesAt, sharesIn, withBelief, withCallForPeace, withReligion, withReligionIn, withReligionLaw, withReligionPush, withReligionSide, withWorship } from "./religions.js";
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
  assert.match(withReligionIn(other.world, { key: "B", id: LONDON }, { date }).problem, /already/);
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

test("a side in a vote is worth more the more follow it, and is taken once", () => {
  const worth = (world) => { const open = openVotes(world, { date, beats }), vote = open.find((one) => one.country === GB && one.sides.length), done = withReligionSide(world, { key: KEY, vote: vote.id, side: vote.sides[0].name }, { date, open }); assert.equal(done.problem, undefined); return { done, vote, push: JSON.stringify(openVotes(done.world, { date, beats }).find((one) => one.id === vote.id).pushes.at(-1)) }; };
  const few = worth(followed(1)), many = worth(followed(31));
  assert.match(few.push, /"points":0\.5\b/);
  assert.match(many.push, /"points":4\b/);
  assert.match(withReligionSide(few.done.world, { key: KEY, vote: few.vote.id, side: few.vote.sides[0].name }, { date, open: openVotes(few.done.world, { date, beats }) }).problem, /already/);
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

test("in a war: they are called once, and a call for peace needs both sides", () => {
  const war = { id: "w1", title: "The Channel War", sideA: [GB], sideB: ["France"], start: date, status: "active" }, world = followed(2, { wars: [war] });
  const sent = withFollowersSent(world, { key: KEY, war: "w1", country: GB, beside: GB }, { date, player });
  assert.equal(sent.problem, undefined);
  assert.equal(sent.world.warOrders[0].thousands, fightersIn(world, KEY, GB) / 1000);
  assert.ok(haveGone(sent.world, KEY, "w1", GB));
  assert.match(withFollowersSent(sent.world, { key: KEY, war: "w1", country: GB, beside: GB }, { date, player }).problem, /already/);
  assert.match(withCallForPeace(world, { key: KEY, war: "w1" }, { date }).problem, /both sides/);
  const calm = withCallForPeace(world, { key: "C", war: "w1" }, { date }).world;
  assert.ok(calmedOn(calm, "w1", "2016-06-05"));
  assert.ok(!calmedOn(calm, "w1", "2016-08-05"));
  assert.ok(lessHard(1) < 1);
});

// His rules in the world: { "r-called": "2" }, and "" for a deleted one.
const ruled = (world, his) => ({ ...world, builtInRules: JSON.stringify(his) });
const channel = { id: "w1", title: "The Channel War", sideA: [GB], sideB: ["France"], start: date, status: "active" };
// How often a thing can be done before it is refused, five times tried; and the world after it, with what it was refused with.
const again = (start, act) => { let world = start, times = 0, problem = ""; for (; times < 5; times += 1) { const next = act(world); if (next.problem) { problem = next.problem; break; } assert.notEqual(next.world, world); world = next.world; } return { times, world, problem }; };

test("how often a thing can be done is his to say: as it is, changed, at nothing and deleted", () => {
  const at = followed(2, { wars: [channel] }), when = { date, beats };
  const acts = {
    "r-places": [game(), (world) => withReligionIn(world, { key: "B", id: LONDON }, { date })],
    "r-called": [at, (world) => withFollowersSent(world, { key: KEY, war: "w1", country: GB, beside: GB }, { date, player })],
    "r-calls": [at, (world) => withCallForPeace(world, { key: "C", war: "w1" }, { date })],
    "r-sides": [at, (world) => { const open = openVotes(world, when), [vote] = open.filter((one) => one.country === GB); return withReligionSide(world, { key: KEY, vote: vote.id, side: vote.sides[0].name }, { date, open }); }],
  };
  for (const [id, [world, act]] of Object.entries(acts)) {
    assert.equal(again(world, act).times, 1, id); assert.match(again(world, act).problem, /already/, id);
    assert.equal(again(ruled(world, { [id]: "3" }), act).times, 3, id);
    assert.equal(again(ruled(world, { [id]: "" }), act).times, 5, id);
    assert.deepEqual([again(ruled(world, { [id]: "0" }), act).times, again(ruled(world, { [id]: "0" }), act).problem], [0, NOT_ALLOWED], id);
  }
  // Each time counts: every side it takes its points, every call to a war its fighters, every call for peace a step.
  const sides = openVotes(again(ruled(at, { "r-sides": "3" }), acts["r-sides"][1]).world, when).flatMap(({ pushes }) => pushes);
  assert.equal(sides.length, 3); assert.ok(sides.every((one) => one.points === sides[0].points && one.points > 0));
  assert.equal(again(ruled(at, { "r-called": "3" }), acts["r-called"][1]).world.warOrders.length, 3);
  assert.equal(calmedOn(again(ruled(at, { "r-calls": "" }), acts["r-calls"][1]).world, "w1", date), 5);
  assert.deepEqual([0, 1, 2, 3, 9].map((calls) => lessHard(0.9, calls)), [0.9, 0.5, 0.25, 0.1, 0.1]);
});

test("a thing done twice is taken back one at a time", () => {
  const did = (world, act) => { const next = withRecordChange(world, act(world).world, { source: "You (The map)", date, round: 1, player }); return { world: next, id: next.recordChanges.at(-1).id }; };
  const start = ruled(followed(2, { wars: [channel] }), { "r-places": "", "r-called": "", "r-calls": "" });
  const acts = [
    ["begun", (world) => withReligionIn(world, { key: KEY, id: `${GB}|Scotland` }, { date })],
    ["sent", (world) => withFollowersSent(world, { key: KEY, war: "w1", country: GB, beside: GB }, { date, player })],
    ["calm", (world) => withCallForPeace(world, { key: "C", war: "w1" }, { date })],
  ];
  for (const [key, act] of acts) {
    const had = religionsOf(start)[key].length, one = did(start, act), two = did(one.world, act);
    assert.equal(religionsOf(two.world)[key].length, had + 2, key);
    assert.equal(normalizeWorldState({ ...two.world }).religions[key].length, had + 2, key);
    // (The last alone; then the first too, which on its own takes what came after it along, as every Undo does.)
    const once = undoRecordChange(two.world, two.id).world;
    assert.deepEqual([religionsOf(once), once.warOrders?.length || 0], [religionsOf(one.world), key === "sent" ? 1 : 0], key);
    for (const world of [once, two.world]) assert.deepEqual([religionsOf(undoRecordChange(world, one.id).world), undoRecordChange(world, one.id).world.warOrders?.length || 0], [religionsOf(start), 0], key);
    // And the first off the record with the second still there: one of the two alike is left.
    assert.equal(religionsOf({ religions: religionsBack(two.world.religions, { was: start.religions, now: one.world.religions }) })[key].length, had + 1, key);
  }
});

test("where the story's people go is his to say: half where its followers are, all of them, or everywhere", () => {
  const world = founded(), push = (his) => withReligionPush(his ? ruled(world, his) : world, { key: KEY, country: GB, way: "up", size: "large" }, date);
  const part = (next) => { const before = followersOf(world, KEY), all = followersOf(next, KEY) - before; return (religionsOf(next).founded[0].by[LONDON] - religionsOf(world).founded[0].by[LONDON]) / all; }, lives = peopleOf(world, LONDON, date) / provincesOf(world).filter((one) => one.id.startsWith(`${GB}|`)).reduce((all, one) => all + peopleOf(world, one.id, date), 0);
  near(part(push()), 0.5 + lives / 2, 0.01);
  near(part(push({ "r-where": "100" })), 1, 0.001);
  near(part(push({ "r-where": "20" })), 0.2 + 0.8 * lives, 0.01);
  near(part(push({ "r-where": "" })), lives, 0.01);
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
  // (Called to a war: gone from the war again, and free to be called once more.)
  const war = { id: "w1", title: "The Channel War", sideA: [GB], sideB: ["France"], start: date, status: "active" }, before = followed(2, { wars: [war] });
  const called = withRecordChange(before, withFollowersSent(before, { key: KEY, war: "w1", country: GB, beside: GB }, { date, player }).world, { source: "You (The map)", date, round: 1, player }), one = called.recordChanges.at(-1);
  assert.ok(one.notes.includes("Followers called to a war") && !one.notes.includes("How many follow a religion changed"));
  const free = undoRecordChange(called, one.id).world;
  assert.deepEqual([free.warOrders?.length || 0, haveGone(free, KEY, "w1", GB), religionsOf(free)], [0, false, religionsOf(before)]);
});

test("no religion has a trait of its own: a name, colours and branches are all there is", () => {
  for (const one of GROUPS) assert.deepEqual(Object.keys(one).filter((key) => !["key", "name", "said", "colour", "branches"].includes(key)), []);
  assert.equal(religionBy(game(), "C").name, "Christianity");
});
