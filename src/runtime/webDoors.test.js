/*! Open Historia — his women in politics and the media, level by level © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { withRecord } from "./household.js";
import { carriesLaw, pushedBy } from "./politicsDoor.js";
import { mediaFor } from "./mediaDoor.js";
import { renamePolityInWorld } from "../../server/polityRename.js";
import { safeAt } from "./policeDoor.js";
import { pitchPress, pressComing, pressOdds } from "./press.js";
import { withStand } from "./races.js";
import { provinceTable } from "./regions/provinces.js";
import { LOCAL, NATIONAL, putOnWeb, REGIONAL, withJob, WORLD } from "./theWeb.js";
import { VOTES, fileVoteReply, openVotes, splitVoteLines, weighed, withPush } from "./votes.js";

const player = "Rowan Marsh", GB = "United Kingdom", date = "2016-05-05", at = { date, player, beats: [] }, near = (a, b, by = 0.011) => assert.ok(Math.abs(a - b) <= by, `${a} ${b}`);
const beats = [{ id: "cal-2016-06-24-britain-votes-to-leave-the-eu" }];
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const NAMES = ["Dana Holt", "Tessa Reeve"];
const start = (fame = 20) => ({
  regionOwnershipOverrides, character: { born: "1990-01-01" }, household: {}, circle: { people: NAMES.map((name) => ({ id: name.toLowerCase().replace(" ", "-"), name, group: "people", born: "1984-05-02" })) },
  person: { name: player, home: GB, at: GB, stats: [{ key: "publicProfile", label: "Public profile", value: fame }], values: { publicProfile: fame } }, schedule: { settings: { home: "Hackney, London" } },
  politicalActors: { byPolity: { [GB]: { politicalSystem: { type: "constitutional_monarchy", representation: "electoral" }, parties: [{ id: "a", name: "First Party", support: { percent: 55 } }, { id: "b", name: "Second Party", support: { percent: 45 } }], leader: { name: "David Cameron", title: "Prime Minister" }, government: { approval: { percent: 40 } } } } },
});
const must = (done) => { assert.equal(done.problem, ""); return done.world; };
const inside = (world, door, level, place, name = NAMES[0]) => { const on = must(putOnWeb(world, name, { class: door, level, place }, { date })); return must(withJob({ ...on, household: withRecord(on.household, "lovers", { name, status: "ongoing", firstNight: date }) }, name, "open", { date })); };
const politics = (...rest) => inside(start(), "politics", ...rest), media = (fame, ...rest) => inside(start(fame), "media", ...rest);
const seat = (world, place) => { const done = withStand(world, { for: "council", in: place }, at); assert.ok(!done.problem, done.problem); return done.world; };
const pushed = (world, row = {}) => { const open = openVotes(world, at), vote = open.at(-1); return withPush(world, { vote: vote.name, side: vote.mine, size: "large", what: "a speech", ...row }, { date, open }).world.votes.at(-1).pushes.at(-1).points; };

test("politics: a push counts 10, 20 and 30% more, where she is and nowhere else", () => {
  const was = pushed(seat(start(), "Hackney")); assert.ok(was > 0);
  for (const [level, place, more] of [[LOCAL, "Hackney", 1.1], [LOCAL, "Leeds", 1], [REGIONAL, "London", 1.2], [REGIONAL, "Leeds", 1], [NATIONAL, GB, 1.3], [NATIONAL, "France", 1], [WORLD, "", 1.3]]) near(pushed(seat(politics(level, place), "Hackney")) / was, more);
  const two = inside(politics(NATIONAL, GB), "politics", LOCAL, "Hackney", NAMES[1]); near(pushed(seat(two, "Hackney")) / was, 1.45);
  assert.equal(pushed(seat(inside(start(), "media", WORLD, ""), "Hackney")), was, "her own door and no other");
});
test("politics: a vote of the whole country goes by how many live where she is", () => {
  const vote = (world) => pushedBy(world, { country: GB }), region = vote(politics(REGIONAL, "London")) - 1, town = vote(politics(LOCAL, "Leeds")) - 1;
  assert.ok(region > 0.02 && region < 0.05, `${region}`); assert.ok(town > 0 && town < 0.002, `${town}`); assert.equal(vote(start()), 1); near(vote(politics(NATIONAL, GB)), 1.3, 1e-9);
  near(pushedBy(politics(REGIONAL, "London"), { country: GB }, "London"), 1.2, 1e-9); assert.equal(pushedBy(politics(REGIONAL, "London"), { country: GB }, "Yorkshire"), 1);
  assert.equal(pushedBy(politics(REGIONAL, "London"), VOTES[0]), 1.2, "the Mayor of London is chosen in London"); assert.equal(pushedBy(politics(REGIONAL, "Leeds"), VOTES[0]), 1);
  near(vote(inside(politics(NATIONAL, GB), "politics", REGIONAL, "London", NAMES[1])), 1.3 + (region / 0.2) * 0.15, 1e-9);
});
test("politics: a skip's push and a chat's come to the same, and a side said to win still wins", () => {
  const line = "push | side: Remain | size: huge | what: a rally | action: a1", events = [{ date: "2016-05-20", impacts: { actionIds: ["a1"] } }], options = { events, orders: ["a1"], from: date, to: "2016-06-10", beats };
  const world = politics(NATIONAL, GB), row = (w) => splitVoteLines(w, [line], options).pushes[0], points = (w) => weighed(w, [row(w)])[0].points;
  near(points(world) / points(start()), 1.3); assert.equal(Object.hasOwn(row(start()), "web"), false, "without her a push is as it was");
  const chat = (w) => fileVoteReply(w, "Done.\n[PUSH] side: Remain | size: huge | what: a rally", { date, beats, player }).world.votes[0].pushes[0].points; assert.equal(chat(world), points(world));
  assert.equal(weighed(world, [{ ...row(world), size: "wins" }])[0].points, 0);
});
test("a country that goes by another name keeps her doors, wherever they reach", () => {
  const now = (world) => renamePolityInWorld(world, GB, "British Republic").world, was = pushed(now(seat(start(), "Hackney"))); assert.ok(was > 0);
  for (const [level, place, more] of [[LOCAL, "Hackney", 1.1], [REGIONAL, "London", 1.2], [NATIONAL, GB, 1.3]]) near(pushed(now(seat(politics(level, place), "Hackney"))) / was, more);
  assert.equal(carriesLaw(now(politics(NATIONAL, GB)), "British Republic"), "Dana Holt"); assert.equal(mediaFor(now(media(30, REGIONAL, "London")), "national").less, 5); assert.equal(mediaFor(now(media(30, LOCAL, "Hackney")), "local").always, true);
  assert.equal(safeAt(now(inside(start(), "police", LOCAL, "Leeds")), "British Republic", "Leeds"), true);
});
test("politics: a law he wants is put forward from the national level, in her country alone", () => {
  assert.equal(carriesLaw(politics(REGIONAL, "London"), GB), ""); assert.equal(carriesLaw(politics(NATIONAL, GB), GB), "Dana Holt"); assert.equal(carriesLaw(politics(NATIONAL, GB), "France"), ""); assert.equal(carriesLaw(politics(WORLD, ""), "France"), "Dana Holt"); assert.equal(carriesLaw(start(), GB), "");
});
test("media: the local press says yes, papers need less, and only the world's level moves the world's press", () => {
  const odds = (world, size, outlet = "") => pressOdds(world, size, { outlet }), of = (fame, size) => odds(start(fame), size);
  assert.equal(of(0, "local") < 1, true); assert.equal(odds(media(0, LOCAL, "Hackney"), "local"), 1); assert.equal(odds(media(0, LOCAL, "Leeds"), "local"), of(0, "local")); assert.equal(odds(media(0, LOCAL, "Leeds"), "local", "The Leeds Post"), 1); assert.equal(odds(media(0, LOCAL, "Leeds"), "local", "Leedsham Post"), of(0, "local")); assert.equal(odds(media(30, LOCAL, "Hackney"), "national"), of(30, "national"));
  near(odds(media(30, REGIONAL, "London"), "national") - of(30, "national"), 5 / 30, 1e-9); assert.equal(odds(media(30, REGIONAL, "Leeds"), "national"), of(30, "national")); near(odds(media(30, NATIONAL, GB), "national") - of(30, "national"), 15 / 30, 1e-9);
  assert.equal(odds(media(60, NATIONAL, GB), "global"), of(60, "global")); near(odds(media(60, WORLD, ""), "global") - of(60, "global"), 15 / 30, 1e-9);
  assert.equal(mediaFor(inside(media(30, NATIONAL, GB), "media", REGIONAL, "London", NAMES[1]), "national").less, 22.5);
});
test("media: the answer that comes is the one he was shown, and a bad piece comes out fair", () => {
  const pitched = (world, size) => Array.from({ length: 60 }, (_, n) => `Paper ${n}`).reduce((next, outlet) => pitchPress(next, { outlet, size }, { date }), world), told = (world, size) => pressComing({ ...pitched(world, size), deals: { press: pitched(world, size).deals.press.map((one, n) => ({ ...one, id: `press-${n}` })) } }, "2016-06-30");
  const count = (rows, what) => rows.filter(what).length, bad = (one) => one.verdict === "bad", yes = (one) => one.yes;
  const plain = told(start(70), "national"), with_ = told(media(70, NATIONAL, GB), "national"); assert.ok(count(plain, bad) > 0); assert.equal(count(with_, bad), 0); assert.equal(with_.find((_, n) => bad(plain[n])).verdict, "fine"); assert.deepEqual(with_.filter((_, n) => !bad(plain[n]) && plain[n].yes).map((one) => one.verdict), plain.filter((one) => !bad(one) && one.yes).map((one) => one.verdict));
  assert.ok(count(told(media(70, REGIONAL, "London"), "national"), bad) > 0); assert.ok(count(told(media(90, NATIONAL, GB), "global"), bad) > 0, "the world's press goes its own way"); assert.equal(count(told(media(90, WORLD, ""), "global"), bad), 0);
  assert.ok(count(told(start(0), "local"), yes) < 60); assert.equal(count(told(media(0, LOCAL, "Hackney"), "local"), yes), 60);
});
