/*! Open Historia — big moments of his, on Rostra: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../gameDates.js";
import { grown } from "../growing.js";
import { undoRecordChange, withRecordChange } from "../recordChanges.js";
import { spokenPosts } from "../socialFeed.js";
import { settleSpace } from "../space/program.js";
import { BARS, withYourStatsBegun, yourStatRows } from "../yourStats.js";
import { gamePosts, withGamePosts } from "./posts.js";

const HIM = "Rowan Marsh", DAY = "2030-01-01", END = "2031-01-01", json = (value) => JSON.parse(JSON.stringify(value));
const BASE = { id: "base-1", name: "Halley", place: "moon", site: "Peary Crater", left: "2029-10-20", since: "2029-10-24", people: 4, engine: "rocket", adds: [] };
const game = (more = {}) => withYourStatsBegun({ person: { home: "United Kingdom", name: HIM, stats: yourStatRows(), values: Object.fromEntries(BARS.map(({ key }) => [key, 0])) }, character: { cash: 0, turf: [], identities: [] }, ...more });
const firm = (audience) => ({ ventures: { ventures: [{ id: "v1", name: "Pocket", kind: "app", stage: "big", audience, staff: 0, started: "2015-06-01", releases: [], history: [] }] } });
const turf = (...rows) => ({ character: { cash: 0, identities: [], turf: rows.map(([area, date]) => ({ id: area, area, name: area, status: "held", stages: [{ date, why: "bought" }] })) } });
const step = (before, more, from, to) => { const after = grown(before, { ...before, ...more }, { from, to, player: HIM }).world; return withGamePosts(before, after, { from, to, round: 2 }); };
const posts = (world) => (world.socialFeed || []).map(({ author, date }) => `${date} ${author}`);

test("a million customers is told once, by the company, and never to the AI", () => {
  const one = step(game(firm(9e5)), firm(1.2e6), DAY, "2030-02-01"); assert.deepEqual(posts(one), ["2030-02-01 Pocket"]); assert.equal(one.socialFeed[0].text, "One million customers. Thank you, every one of you."); assert.deepEqual(spokenPosts(one.socialFeed), []);
  const back = step(step(one, firm(5e5), "2030-02-01", "2030-03-01"), firm(2e6), "2030-03-01", "2030-04-01"); assert.equal(back.socialFeed.length, 1, "not again"); assert.equal(step(game(firm(5e6)), firm(6e6), DAY, "2030-02-01").socialFeed, undefined, "what he had as it began is no news");
});
test("a borough and a war that is over, each on its day, with nobody's name in it", () => {
  const war = (more) => ({ wars: [{ id: "w", name: "The Island War", sideA: ["Borduria"], sideB: ["Syldavia"], status: "active", ...more }] }), after = step(game(war()), { ...turf(["Hackney", "2030-01-09"]), ...war({ status: "ended", endedDate: "2030-01-05" }) }, DAY, "2030-02-01");
  assert.deepEqual(posts(after), ["2030-01-05 Rostra News", "2030-01-09 Hackney"]); assert.ok(after.socialFeed.every(({ text }) => !text.includes(HIM)));
});
test("a borough bought by a press, before the time goes on, is told too, and once", () => {
  const bought = { ...game(), ...turf(["Hackney", DAY]) }, one = step(bought, {}, DAY, "2030-01-02"); assert.deepEqual(posts(one), [`${DAY} Hackney`]); assert.equal(step(one, {}, "2030-01-02", "2030-03-01").socialFeed.length, 1);
  const ends = step(game(), turf(["Hackney", "2030-01-09"]), DAY, "2030-01-09"); assert.equal(step(ends, {}, "2030-01-09", "2030-02-01").socialFeed.length, 1);
});
test("a million reached by a press of his is told on that day, once, and not when it is undone", () => {
  const start = game(firm(9e5)), press = withRecordChange(start, { ...start, ...firm(1.2e6) }, { id: "a", date: DAY, player: HIM }), one = step(json(press), {}, DAY, "2030-02-10"); assert.deepEqual(posts(one), [`${DAY} Pocket`]);
  assert.equal(step(one, {}, "2030-02-10", "2030-04-01").socialFeed.length, 1); assert.equal(step(undoRecordChange(press, "a").world, {}, DAY, "2030-02-10").socialFeed, undefined);
  assert.deepEqual(posts(step(step(json(press), {}, DAY, "2030-01-02"), {}, "2030-01-02", "2030-02-10")), posts(one));
});
test("two a month however the time is cut, by his number, and none where the rule is deleted", () => {
  const rows = ["03", "05", "09", "20"].map((day) => [`Area ${day}`, `2030-01-${day}`]), all = step(game(), turf(...rows), DAY, "2030-02-15"); assert.deepEqual(posts(all), ["2030-01-03 Area 03", "2030-01-05 Area 05"]);
  let cut = game(), at = DAY; while (at < "2030-02-15") { const to = addGameDays(at, 1); cut = step(cut, turf(...rows.filter(([, date]) => date <= to)), at, to); at = to; } assert.deepEqual(posts(cut), posts(all));
  const ruled = (rules) => gamePosts(game(), { ...game(), ...turf(...rows), builtInRules: JSON.stringify(rules) }, { from: DAY, to: "2030-02-15" }).length; assert.equal(ruled({ "l-posts": "3" }), 3); assert.equal(ruled({ "l-posts": "" }), 0);
});
test("a year of a base on the Moon in one skip, by the month and by the day: the same posts", () => {
  const start = game({ science: { discoveries: ["Rocketry", "Life Support"].map((name) => ({ name, date: "2020-01-01" })) }, hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [BASE] } });
  const run = (days) => { let now = start, at = DAY; while (at < END) { const to = addGameDays(at, Math.min(days, diffGameDays(at, END))), next = settleSpace(now, HIM, at, to).world; now = withGamePosts(now, next, { from: at, to, round: 1 }); at = to; } return now.socialFeed.map(({ date, author, text }) => ({ date, author, text })); };
  const once = json(run(4000)); assert.ok(once.length >= 11 && once.length <= 24, String(once.length)); for (const days of [30, 1]) assert.deepEqual(json(run(days)), once, String(days));
});
