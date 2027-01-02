/*! Open Historia — what is told up there, what he decides, and the one line the AI has of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { normalizeSocialFeed, promptPosts, spokenPosts } from "../../socialFeed.js";
import { roomToAsk, waitingFor } from "../../waiting.js";
import { whatChangedOn, withWhatChanged } from "../../whatChanged.js";
import { normalizeSpace } from "../atWork.js";
import { settleSpace, spaceMoved } from "../program.js";
import { choicesOf, FINDS, findBrings, withChoice } from "./choices.js";
import { ASK_DIALS } from "./dials.js";
import { governorAt } from "./governed.js";
import { withGovernor } from "./governors.js";
import { colonyBy, withColony, withPeople } from "./colony.js";
import { withSeaName } from "./green.js";
import { NEWS } from "./newsRows.js";
import { gamePosts, withGamePosts } from "../../links/posts.js";
import { ageOf, told, withAge } from "./record.js";
import { PIECE_MOST } from "./factionsTold.js";
import { LINE_MOST, spaceLine } from "./spaceLine.js";
import { bigFirst } from "./whatHappened.js";

const HIM = "Zed Smith", DAY = "2030-01-01", json = (value) => JSON.parse(JSON.stringify(value));
const BASE = { id: "base-1", name: "Halley", place: "moon", site: "Peary Crater", left: "2029-10-20", since: "2029-10-24", people: 4, engine: "rocket", adds: [] };
const game = ({ bases = [BASE], techs = ["Rocketry", "Life Support"], age = null, ...more } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 4e12 } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: techs.map((name) => ({ name, date: "2020-01-01" })) }, hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases, ...(age ? { age: { credits: 4e9, ...age } } : {}) }, ...more,
});
const run = (from, start, end, step) => { let next = from, at = start; while (at < end) { const day = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = settleSpace(next, HIM, at, day).world; at = day; } return next; };
const lives = (world) => ageOf(world).told.filter(({ what }) => what === "life");

test("two years with a base on the Moon and nothing pressed: something new to read every month, and never the same twice", () => {
  let next = game(), at = DAY; const read = [];
  for (let month = 0; month < 24; month += 1) { const on = addGameDays(at, month % 2 ? 30 : 31), after = settleSpace(next, HIM, at, on).world, lines = whatChangedOn(withWhatChanged(next, after, { from: at, to: on, player: HIM }), on).find(({ system }) => system === "space")?.lines || []; next = after; at = on; read.push(lines); }
  assert.ok(read.filter((lines) => lines.length).length >= 23, JSON.stringify(read)); assert.ok(read.flat().every((line) => line.includes("Halley") || /^(The|[A-Z])/.test(line)));
  const all = lives(next).map(({ news }) => news); assert.ok(all.length >= 23); assert.equal(new Set(all).size, all.length); assert.ok(lives(next).every(({ says }) => !says.includes("{")));
  // And in those two years he was asked to choose between finds, at most once in eight months, and never lost one by not answering.
  assert.ok(choicesOf(next).open.length === 1 && choicesOf(next).open[0].kind === "dig");
});
test("two years in one skip, by the month and by the day: the very same record and money", () => {
  const end = "2032-01-01", start = game(), once = run(start, DAY, end, 4000); for (const step of [30, 7, 1]) { const cut = run(start, DAY, end, step); assert.deepEqual(json(cut.hisSpace), json(once.hisSpace)); assert.ok(Math.abs(spaceHolds(cut, HIM) - spaceHolds(once, HIM)) < 0.05); }
});
test("news is only what is true where it is told, and there is enough of it everywhere", () => {
  assert.equal(new Set(NEWS.map(({ key }) => key)).size, NEWS.length); assert.ok(NEWS.every(({ says }) => says.includes("{n}") && !says.endsWith(".")));
  const orbit = run(game({ bases: [{ ...BASE, place: "orbit", site: "" }] }), DAY, "2032-01-01", 400); assert.ok(lives(orbit).every(({ news }) => { const one = NEWS.find(({ key }) => key === news); return !one.where || one.where === "orbit"; }));
  const { world, id } = withColony(game({ bases: [] }), { name: "Ares", place: "mars", site: "Gale Crater", people: 4000 }, "2029-01-01"), town = run(world, DAY, "2032-01-01", 400);
  assert.ok(lives(town).length >= 23 && lives(town).every((row) => row.id === id && NEWS.find(({ key }) => key === row.news).most !== 999 && NEWS.find(({ key }) => key === row.news).where !== "moon"));
  // Nothing up there, nothing told; and a base that is shut tells nothing.
  assert.equal(settleSpace({ hisSpace: { craft: [] } }, HIM, DAY, "2031-01-01").world.hisSpace.age, undefined); assert.equal(lives(run(game({ bases: [{ ...BASE, closed: "2029-12-01" }] }), DAY, "2031-01-01", 400)).length, 0);
});
test("the small news never pushes the big out of the record", () => {
  const start = withAge(game(), (age) => told(age, { on: "2029-12-01", what: "star", id: "x", says: "First" })), late = run(start, DAY, "2050-01-01", 4000);
  assert.equal(lives(late).length, 48); assert.ok(ageOf(late).told.some(({ what }) => what === "star"));
});

const wet = (world, place = "mars") => withAge(world, () => ({ worlds: { [place]: { bars: [40, 55, 35, 0], first: { rain: "2030-02-01" } } } }));
test("the first sea wants a name; he gives it, there or on its own page, and is not asked again", () => {
  const { world } = withColony(game({ bases: [] }), { name: "Ares", place: "mars" }, "2029-12-20"), asked = run(wet(world), DAY, "2030-02-01", 31), one = choicesOf(asked).open.find(({ kind }) => kind === "sea");
  assert.equal(one.about, "mars"); assert.ok(waitingFor(asked, { date: "2030-02-01" }).some(({ id }) => id === one.id));
  const when = { date: "2030-02-02" }, named = withChoice(asked, HIM, one.id, "Sea of Zed", when).world; assert.equal(ageOf(named).worlds.mars.named.sea, "Sea of Zed"); assert.equal(choicesOf(named).open.length, 0); assert.ok(withChoice(asked, HIM, one.id, " ", when).problem); assert.ok(withChoice(named, HIM, one.id, "X", when).problem);
  const there = withSeaName(asked, "mars", "Chryse", when).world; assert.equal(choicesOf(there).open.length, 0);
  for (const now of [named, there]) assert.ok(!choicesOf(run(now, "2030-02-02", "2031-06-01", 40)).open.some(({ kind }) => kind === "sea"));
  assert.ok(spaceMoved(asked.hisSpace, named.hisSpace).some((line) => line.includes("Sea of Zed")));
});
test("a colony grown to a town asks who governs its world: an AI, somebody he knows, or himself", () => {
  const { world, id } = withColony(game({ bases: [] }), { name: "Ares", place: "mars", people: 990 }, "2029-12-28"), grown = settleSpace(withPeople(world, id, 20, DAY).world, HIM, DAY, "2030-02-01").world, one = choicesOf(grown).open.find(({ kind }) => kind === "runner"), when = { date: "2030-02-02" };
  assert.equal(one.about, "mars"); assert.ok(governorAt(withChoice(grown, HIM, one.id, "robots", when).world, "mars").ai); assert.equal(choicesOf(withGovernor(grown, "mars", "robots", when).world).open.length, 0);
  const own = withChoice(grown, HIM, one.id, "", when).world; assert.equal(governorAt(own, "mars"), null); assert.ok(!choicesOf(run(own, "2030-02-02", "2031-06-01", 90)).open.some(({ kind }) => kind === "runner")); assert.ok(withChoice(grown, HIM, one.id, "nobody-he-knows", when).problem);
});
test("two finds: never one that was made there before, while there is another of its kind", () => {
  const all = Object.keys(FINDS), left = { room: "cave", money: "iron", mind: "sun" }, had = all.filter((key) => !Object.values(left).includes(key));
  const before = game({ age: { told: had.slice(1).map((key) => ({ on: DAY, what: "dug", id: "base-1", find: key, says: "x" })), choices: { later: [{ on: "2035-01-01", about: "base-1", name: "Halley", find: had[0] }] } } });
  for (const end of ["2030-06-01", "2030-07-01", "2030-08-01"]) { const one = choicesOf(run(before, addGameDays(end, -150), end, 30)).open.find(({ kind }) => kind === "dig"); assert.ok(one); for (const key of one.finds) assert.equal(key, left[FINDS[key].gives]); }
});
test("two finds: the one he digs is his at once, the other a year later, and neither is ever lost", () => {
  const end = "2030-08-01", asked = run(game(), DAY, end, 30), one = choicesOf(asked).open.find(({ kind }) => kind === "dig"), when = { date: end }; assert.equal(one.finds.length, 2); assert.notEqual(FINDS[one.finds[0]].gives, FINDS[one.finds[1]].gives);
  const gains = (was, now) => ({ money: spaceHolds(now, HIM) - spaceHolds(was, HIM), homes: normalizeSpace(now.hisSpace).bases[0].adds.filter(({ what }) => what === "homes").length });
  for (const first of one.finds) {
    const done = withChoice(asked, HIM, one.id, first, when).world, now = gains(asked, done), brings = findBrings(asked, "base-1", first, end); assert.equal(now.homes, brings.gives === "room" ? 1 : 0); assert.ok(brings.gives === "room" ? now.money === 0 : now.money > 1e6);
    const later = run(done, end, "2031-08-05", 45); assert.equal(choicesOf(later).later.length, 0); assert.equal(ageOf(later).told.filter(({ what }) => what === "dug").length, 2); assert.equal(gains(asked, later).homes, 1);
    assert.deepEqual(json(run(done, end, "2031-08-05", 400).hisSpace), json(later.hisSpace)); assert.ok(spaceMoved(asked.hisSpace, done.hisSpace).some((line) => line.includes("dug first")));
  }
  assert.ok(withChoice(asked, HIM, one.id, "gold", when).problem);
  // Something under way in the space tree is further for one of them.
  const studied = game({ age: { tree: { going: [{ name: "Domes", since: DAY, done: 20 }] } } }), layer = { id: "d", kind: "dig", on: DAY, about: "base-1", name: "Halley", finds: ["layer", "cave"] }, dug = withChoice(withAge(studied, () => ({ choices: { open: [layer] } })), HIM, "d", "layer", { date: DAY }).world;
  assert.equal(ageOf(dug).tree.going[0].done, 20 + ASK_DIALS.mind);
});
test("what waits up there counts among the two a month, and no more come while two wait", () => {
  let next = game(), at = DAY; for (let month = 0; month < 36; month += 1) { const on = addGameDays(at, 30); next = settleSpace(next, HIM, at, on).world; at = on; assert.ok(waitingFor(next, { date: at }).length <= 2); }
  assert.ok(roomToAsk(next, { date: at }) >= 0);
});

const full = () => { let { world } = withColony(game({ bases: [{ ...BASE, id: "s", name: "Station One", place: "orbit", people: 6 }] }), { name: "Ares", place: "mars", people: 49990 }, "2029-12-28"); world = wet(withColony(world, { name: "Tranquility", place: "moon", people: 1200 }, "2029-12-28").world); return withAge(world, (age) => ({ credits: 4e9, colonies: age.colonies.map((one) => (one.name === "Ares" ? { ...one, coming: [{ people: 100, on: "2030-02-05" }] } : one)) })); };
test("the line is facts only, with what will really come about, and never longer than the one agreed", () => {
  const agreed = readFileSync(new URL("../../../../docs/integration/space-age/told.txt", import.meta.url), "utf8"); assert.ok(agreed.includes("[In space, kept by the game]")); assert.equal(LINE_MOST, 457);
  assert.equal(spaceLine({}, HIM, { date: DAY }), ""); assert.equal(spaceLine(game({ bases: [] }), HIM, { date: DAY }), "");
  const world = full(), ran = withGovernor(world, "mars", "robots", { date: DAY }).world, line = spaceLine(ran, HIM, { date: DAY, to: "2030-06-01" });
  assert.match(line, /^\[In space, kept by the game\] He has 3 bases and colonies \(Ares on Mars, with its first sea, 49,990 people, run by his robots; Tranquility on the Moon, 1,200 people; Station One in orbit, 6 people\)\. In these days: Ares is a city now, with [\d,]+ people \(\d+ [A-Z][a-z]+\)\. People up there who speak for themselves [^:]*: the people of Ares, content\. What his people remember: first on Mars \(28 December 2029\)\. What is built/); assert.ok(line.length <= LINE_MOST + PIECE_MOST); assert.ok(spaceLine(ran, HIM, { date: DAY, to: "2030-06-01", factions: false }).length <= LINE_MOST);
  // What the skip then does is what it said; and the world itself is as it was.
  const after = settleSpace(ran, HIM, DAY, "2030-06-01").world; assert.ok(spaceLine(after, HIM, { date: "2030-06-01", from: DAY }).includes(line.match(/Ares is a city now[^)]*\)/)[0])); assert.match(spaceLine(after, HIM, { date: "2030-06-01", from: DAY }), /Since last time: /);
  // Neither the tree, nor the countries' own steps, nor what waits, nor the news of a month.
  const loud = withAge(ran, (age) => told(age, ...[["found", "You found Domes"], ["country", "Japan has reached orbit"], ["life", "A cheese"], ["choice", "A sea wants a name"], ["you", "You reached Mars"]].map(([what, says]) => ({ on: "2030-01-02", what, id: what, says })))), told2 = spaceLine(loud, HIM, { date: "2030-01-03", from: DAY });
  assert.ok(!/Domes|Japan|cheese|wants a name|You reached/.test(told2));
});
test("however much he has and however long its names, the line is no longer", () => {
  let world = full(); const long = "The Most Serene Colony of the Far Highland"; for (let n = 0; n < 30; n += 1) world = withColony(world, { name: `${long} ${n}`.slice(0, 40), place: n % 2 ? "mars" : "moon", people: 9e5 + n }, "2029-12-20").world;
  world = withAge(world, (age) => ({ sells: [{ id: "sale-1", what: "power", country: "United Kingdom of Great Britain and Northern Ireland", on: "2029-12-01" }], ...told(age, ...[1, 2, 3].map((n) => ({ on: `2030-01-0${n + 1}`, what: "star", id: "x", says: `${long} ${n} is the first ship at Proxima: three worlds` }))) }));
  const line = spaceLine(world, HIM, { date: "2030-01-20", from: DAY }); assert.ok(line.length <= LINE_MOST, String(line.length)); assert.match(line, /never change it\.$/); assert.match(line, /is the first ship at Proxima \(4 January\)/);
});
test("the biggest comes first, and Rostra has it from the accounts of what is his, never sent to the AI", () => {
  const start = full(), after = settleSpace(start, HIM, DAY, "2030-06-01").world, rows = bigFirst(after, { from: DAY, to: "2030-06-01" }); assert.equal(rows[0].what, "stage"); assert.equal(rows.at(-1).what, "life");
  const days = { from: DAY, to: "2030-06-01", round: 4 }, posts = gamePosts(start, after, days), months = posts.map(({ date }) => date.slice(0, 7)); assert.ok(posts.length >= 1 && months.every((month) => months.filter((one) => one === month).length <= 2)); assert.ok(posts.some(({ author, role }) => author === "Ares" && /^City on Mars, /.test(role)));
  const feed = [{ id: "p7", author: "Ann Lee", text: "Hello.", date: "2030-05-01", round: 4, kind: "voice" }], put = withGamePosts(start, { ...after, socialFeed: feed }, days).socialFeed;
  assert.equal(put.length, 1 + posts.length); assert.ok(normalizeSocialFeed(json(put)).some((post) => post.space)); assert.deepEqual(spokenPosts(put).map(({ id }) => id), ["p7"]); assert.deepEqual(promptPosts(put, { round: 4 }), promptPosts(feed, { round: 4 }));
  // A quiet month has its news there; a game with nothing up there nothing.
  const quiet = settleSpace(game(), HIM, DAY, "2030-02-01").world; assert.equal(gamePosts(game(), quiet, { from: DAY, to: "2030-02-01" }).length, 1); assert.deepEqual(withGamePosts({}, {}, { from: DAY, to: "2030-02-01" }), {});
});
test("once his people are in the galaxy's regions the line says in how many, and it is still no longer", () => {
  const world = withAge(full(), (age) => told({ ...age }, { on: "2030-01-02", what: "region", id: "r7", place: "r7", says: "Your people begin to fill the Sun's own region of the galaxy: the first of 480" })), there = withAge(world, () => ({ regions: { 7: { begun: "2030-01-02", at: 0 }, 8: { begun: "2030-01-02", at: 0 } } }));
  const line = spaceLine(there, HIM, { date: "2030-01-03", from: DAY }); assert.match(line, /people in 2 of the galaxy's 480 regions/); assert.match(line, /: His people begin to fill the Sun's own region/); assert.ok(line.length <= LINE_MOST, String(line.length)); assert.doesNotMatch(spaceLine(full(), HIM, { date: DAY }), /galaxy/);
});
