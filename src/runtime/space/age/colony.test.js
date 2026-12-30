/*! Open Historia — his colonies: what they are, what they do and how they grow © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { normalizeSpace } from "../atWork.js";
import { PLACE_KEYS, spaceTechNamed } from "../places.js";
import { monthOn, settleSpace, spaceMoved } from "../program.js";
import { spaceChanged } from "./whatHappened.js";
import { readyToCarry, withCarried } from "./carry.js";
import { CALLINGS, chooses, COLONIES, opensMore, colonyBy, colonyOn, coloniesOf, doesOf, freePlots, homesFor, plotOn, plotsOf, priceOfDistrict, roomOf, settlersFor, SHIPLOAD, stageOf, STAGES, withCalling, withColony, withDistrict, withKind, withoutNext, withPeople, withSettlers, wouldDo } from "./colony.js";
import { DISTRICT_KEYS } from "./districts.js";
import { besidePlot } from "./plots.js";
import { ageOf, withAge } from "./record.js";
import { goodOf, spotsOn } from "./spots.js";
import { governorAt, ruleAt } from "./governed.js";
import { withGovernor, withRule } from "./governors.js";
import { whoCanRun } from "./people.js";

const HIM = "Zed Smith", DAY = "2030-01-01", when = { date: DAY };
const TECHS = ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine"];
const world = ({ money = 4e12, techs = TECHS, bases = [], ...more } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: techs.map((name) => ({ name, date: "2020-01-01" })) }, hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases, ...(techs.some((name) => !spaceTechNamed(name)) ? { age: { credits: money / 1000, tree: { found: techs.filter((name) => !spaceTechNamed(name)).map((name) => ({ name, on: "2020-01-01" })) } } } : { age: { credits: money / 1000 } }) }, ...more,
});
const DOMED = [...TECHS, "Domes"], json = (value) => JSON.parse(JSON.stringify(value));
const plots = (...what) => what.map((one, at) => ({ at, what: one, since: "2029-01-01", on: "2029-06-01" }));
const settled = (over = {}, more = {}) => { const { world: now, id } = withColony(world({ techs: DOMED, ...more }), { name: "Ares", place: "mars", site: "Gale Crater" }, "2029-01-01"); return { world: withAge(now, (age) => ({ colonies: age.colonies.map((one) => ({ ...one, ...over })) })), id }; };
// (Whoever governs a world, and how it is switched.)
const governed = (all, mode = "auto", run = "robots", key = "mars") => ({ ...all, world: withRule(withGovernor(all.world, key, run, when).world, key, { mode, more: 0 }, when).world });
const run = (from, start, end, step = 366) => { let next = from, at = start; const all = { in: 0, out: 0, ofAge: [] }; while (at < end) { const day = addGameDays(at, Math.min(step, diffGameDays(at, end))), done = settleSpace(next, HIM, at, day); next = json(done.world); all.in += Math.round(done.money.in * 100); all.out += Math.round(done.money.out * 100); all.ofAge.push(...done.ofAge); at = day; } return { world: next, ...all }; };
const sum = (rows, id) => rows.filter((row) => row.base === id || row.colony === id).reduce((all, row) => all + row.amount, 0);

test("a base grown into a colony earns no less for it, whatever it had and wherever it is", () => {
  let turn = 7; const dice = (most) => { turn = (turn * 7919 + 104729) % 1299709; return turn % most; };
  for (let n = 0; n < 300; n += 1) {
    const place = PLACE_KEYS.filter((key) => key !== "orbit")[dice(10)], add = (what, count) => Array.from({ length: count }, (_, at) => ({ what, count: 1, left: "2028-01-01", on: `2028-0${1 + ((at + dice(8)) % 8)}-01` }));
    const base = { id: "b", name: "Ares", place, site: "", left: "2027-01-01", since: "2027-09-01", people: 4 + dice(3), engine: "nuclear", adds: [...add("homes", dice(4)), ...add("works", dice(4)), ...add("farm", dice(2)), ...add("water", dice(2)), ...add("visitors", dice(3)), ...add("lab", dice(2)), ...(dice(2) ? [{ what: "people", count: 1 + dice(30), left: "2028-01-01", on: "2028-05-01" }] : [])] };
    const before = world({ bases: [base], techs: TECHS.slice(0, 2 + dice(5)) }), { world: after, id } = withCarried(before, "b", DAY), was = sum(monthOn(before, DAY), "b"), now = sum(monthOn(after, DAY), id);
    assert.ok(now >= was - 1e-6, `${place}: ${was} before, ${now} after, ${JSON.stringify(base.adds.map((one) => one.what))}`); assert.equal(sum(monthOn(after, DAY), "b"), 0);
  }
});

test("a colony with only a Works always pays for the six who run it, on every world", () => {
  for (const place of PLACE_KEYS.filter((key) => key !== "orbit")) { const { world: now, id } = withColony(world(), { name: "Ares", place }, "2029-01-01"), made = withAge(now, (age) => ({ colonies: age.colonies.map((one) => ({ ...one, plots: plots("works") })) })); assert.ok(sum(monthOn(made, DAY), id) > 0, place); }
});

test("his first district on a base makes a colony of it, and Domes make one of every base on the ground", () => {
  const base = { id: "b", name: "Red Hill", place: "mars", site: "Gale Crater", left: "2027-01-01", since: "2027-09-01", people: 6, engine: "nuclear", adds: [{ what: "works", count: 1, left: "2028-01-01", on: "2028-06-01" }] }, station = { ...base, id: "s", name: "Station One", place: "orbit" }, coming = { ...base, id: "c", name: "Late", since: "2030-03-10", adds: [] };
  const pressed = withDistrict(world({ bases: [base, station] }), HIM, { colony: "b", at: 1, what: "homes" }, when), colony = colonyBy(pressed.world, pressed.id);
  assert.deepEqual(colony.plots.map((one) => one.what), ["works", "homes"]); assert.equal(normalizeSpace(pressed.world.hisSpace).bases[0].colony, pressed.id); assert.ok(colony.plots[1].on > DAY && pressed.cost > 0); assert.equal(spaceHolds(pressed.world, HIM), 4e12 - pressed.cost);
  assert.ok(spaceMoved(world({ bases: [base, station] }).hisSpace, pressed.world.hisSpace).some((line) => line.includes("Red Hill: homes begun")));
  // (Found within the skip, by the tree's own part, which has a day of its own.)
  const his = { ...world({ bases: [base, station, coming], techs: DOMED }) }; his.hisSpace.age = { ...his.hisSpace.age, towards: "mars" };
  const once = run(his, DAY, "2031-01-01"), daily = run(his, DAY, "2031-01-01", 1);
  assert.deepEqual(coloniesOf(once.world).map((one) => one.name), ["Red Hill", "Late"]); assert.deepEqual(daily.world.hisSpace, once.world.hisSpace); assert.deepEqual([daily.in, daily.out], [once.in, once.out]);
  assert.ok(once.ofAge.some((row) => row.what === "colony" && row.on === "2030-03-10")); assert.ok(spaceChanged(null, once.world, { from: DAY, to: "2031-01-01" }).some((line) => /Red Hill, on Mars, is a colony now/.test(line)));
  assert.equal(readyToCarry(once.world, "2031-01-01").length, 0);
  // (One that lands and is a colony the same day: that it stands there is said first.)
  const said = spaceChanged(null, once.world, { from: DAY, to: "2031-01-01" }), stands = said.findIndex((line) => line.startsWith("Late is standing on")); assert.ok(stands >= 0); assert.match(said[stands + 1], /^Late, on Mars, is a colony now/);
});

test("a district does a quarter more beside what it likes, beside Power and on the right ground, and double where the colony is for it; never less", () => {
  const { world: now, id } = settled({ plots: plots("homes", "park", "power"), people: 2000 }), colony = colonyBy(now, id);
  assert.ok(besidePlot(0).includes(1) && besidePlot(0).includes(2)); assert.equal(plotOn(colony, 0, DAY).does, 1.25 * 1.25);
  assert.equal(plotOn(colony, 1, DAY).does, 1.25 * 1.25);   // the park: beside Power, and Gale Crater has a view
  assert.equal(doesOf(colonyBy(withCalling(now, id, "paradise", when).world, id), "park", DAY), 2 * 1.25 * 1.25); assert.ok(withCalling(settled({ people: 900 }).world, id, "paradise", when).problem);
  for (const what of DISTRICT_KEYS) for (const at of freePlots(now, colony, DAY)) assert.ok(wouldDo(colony, at, what, DAY).does >= 1);
  assert.deepEqual(wouldDo(colony, 7, "homes", DAY).beside, besidePlot(7).includes(1) ? ["park"] : []);
  assert.deepEqual(Object.values(CALLINGS).filter((one) => !DISTRICT_KEYS.includes(one.what)), []);
});

test("what its districts do is the same on a day however many other days were asked for first, and as its people grow or it is given a calling", () => {
  const { world: now, id } = settled({ plots: [...plots("homes", "park", "power"), { at: 3, what: "park", since: "2030-05-01", on: "2030-09-01" }, { at: 4, what: "lab", since: "2030-05-01", on: "2030-10-01", was: "farm" }], people: 2000 }), colony = colonyBy(now, id), all = (one, date) => DISTRICT_KEYS.map((what) => doesOf(one, what, date)), days = ["2030-08-31", "2030-09-01", "2030-09-30", "2030-10-01", "2031-01-01"];
  // (A new list of the same plots is worked out from nothing.)
  const fresh = (one) => ({ ...one, plots: [...one.plots] }), first = days.map((date) => all(fresh(colony), date));
  assert.deepEqual([...days].reverse().map((date) => all(colony, date)).reverse(), first); assert.deepEqual(days.map((date) => all({ ...colony, people: 5e6 }, date)), first);
  assert.deepEqual(first.map((row) => [row[DISTRICT_KEYS.indexOf("farm")] > 0, row[DISTRICT_KEYS.indexOf("lab")] > 0]), [[true, false], [true, false], [true, false], [false, true], [false, true]]);
  const park = { ...colony, calling: "paradise" }; assert.deepEqual(all(park, days[1]), all(fresh(park), days[1])); assert.notDeepEqual(all(park, days[1]), first[1]); assert.deepEqual(all({ ...park, people: 900 }, days[1]), first[1]);
});

test("it is as large as its people make it, past the first seven plots only under Domes, and each stage's homes are enough to reach the next", () => {
  assert.deepEqual([0, 100, 1000, 5e4, 1e7, 1e9].map((n) => stageOf(n).key), STAGES.map((one) => one.key));
  const size = (people, techs) => { const { world: now, id } = settled({ people }, { techs }); return plotsOf(now, colonyBy(now, id), DAY); };
  assert.deepEqual([6, 100, 999, 1000, 5e4, 1e7, 1e9, 1e10].map((n) => size(n, DOMED)), [7, 7, 7, 10, 28, 48, 61, 61]); assert.equal(size(5e4, TECHS), 7);
  // (From a town on the next plot is never far off: a third more people, and it opens.)
  for (let people = 1000; size(people, DOMED) < 61; people = Math.ceil(people * 1.5)) assert.ok(size(people * 1.5, DOMED) > size(people, DOMED), `${people}`);
  STAGES.slice(0, -1).forEach((stage, n) => { const next = STAGES[n + 1], many = { camp: 4, outpost: 4, town: 7, city: 13, world: 17 }[stage.key], { world: now, id } = settled({ people: Math.max(6, stage.people), plots: plots(...Array.from({ length: many }, () => "homes")) }); assert.ok(roomOf(now, colonyBy(now, id), DAY) >= next.people, `${stage.key}: ${roomOf(now, colonyBy(now, id), DAY)}`); });
});

test("one built on another takes its place the day it is ready, and until then the old one goes on", () => {
  const { world: now, id } = settled({ plots: plots("works"), people: 150 }), next = withDistrict(now, HIM, { colony: id, at: 0, what: "lab" }, when), colony = colonyBy(next.world, id);
  assert.equal(plotOn(colony, 0, DAY).what, "works"); assert.equal(plotOn(colony, 0, next.on).what, "lab"); assert.equal(withKind(next.world, "lab", DAY).length, 0); assert.equal(withKind(next.world, "lab", next.on).length, 1);
  assert.ok(withDistrict(next.world, HIM, { colony: id, at: 0, what: "homes" }, when).problem); assert.ok(withDistrict(now, HIM, { colony: id, at: 0, what: "works" }, when).problem); assert.ok(withDistrict(now, HIM, { colony: id, at: 7, what: "works" }, when).problem);
  assert.equal(colonyBy(run(next.world, DAY, addGameDays(next.on, 1)).world, id).plots[0].was, undefined);
});

test("what he can't pay for is not lost: it waits, nothing is taken, and it is begun on the first of a month he can", () => {
  const { world: poor, id } = settled({ plots: plots("works", "works", "works", "works", "farm", "water"), people: 200 }, { money: 1e3 }), no = withDistrict(poor, HIM, { colony: id, at: 6, what: "park" }, when);
  assert.ok(no.problem && no.world === poor);
  const waits = withDistrict(poor, HIM, { colony: id, at: 6, what: "park", wait: true }, when); assert.equal(spaceHolds(waits.world, HIM), 1e3); assert.deepEqual(colonyBy(waits.world, id).next, [{ at: 6, what: "park" }]);
  assert.deepEqual(colonyBy(withoutNext(waits.world, id, 6, when).world, id).next, []);
  // (The money of the days before is his on that day, however long the skip.)
  assert.deepEqual(run(waits.world, DAY, "2031-06-01", 9999).world.hisSpace, run(waits.world, DAY, "2031-06-01", 30).world.hisSpace);
  const later = colonyBy(run(waits.world, DAY, "2031-06-01", 30).world, id); assert.equal(later.next.length, 0); const built = later.plots.find((one) => one.at === 6); assert.equal(built.what, "park"); assert.ok(built.since.endsWith("-01") && built.since > DAY);
});

test("a world is governed only by somebody he knows, living and grown up, by one who lives there, or by an AI", () => {
  const people = [["p1", "Mia Reed"], ["p2", "Tom Hale", { status: "dead" }], ["p3", "Ivy Smith", { born: "2016-05-01" }], ["p4", "Max Smith"], ["p5", "Ada Smith"], ["p6", "Lily Smith"], ["p7", "Una Vance", { group: "people" }]].map(([id, name, more]) => ({ id, name, group: "circle", ...more })), household = { children: [{ name: "Max Smith", born: "2020-01-01" }, { name: "Ada Smith", born: "2005-01-01" }, { name: "Lily Smith" }] };
  const { world: now, id } = settled({}, { circle: { people }, household });
  assert.deepEqual(whoCanRun(now, DAY).map((one) => one.name), ["Ada Smith", "Mia Reed"]);
  // (Nor does it matter whether they are his child or a child of theirs.)
  assert.deepEqual(whoCanRun({ ...now, household: { children: [], family: household.children.map((one) => ({ ...one, parents: ["Kit Smith"] })) } }, DAY).map((one) => one.name), ["Ada Smith", "Mia Reed"]);
  for (const no of ["p2", "p3", "p4", "p6", "nobody"]) assert.ok(withGovernor(now, "mars", no, when).problem, no);
  // (By hand where nobody governs. "Help me" is how it begins, and nobody governs what nobody lives on.)
  assert.equal(ruleAt(now, "mars").mode, "hand"); const hers = withGovernor(now, "mars", "p1", when).world; assert.equal(governorAt(hers, "mars").name, "Mia Reed"); assert.equal(ruleAt(hers, "mars").mode, "help");
  assert.equal(governorAt(withGovernor(hers, "mars", "", when).world, "mars"), null); assert.ok(governorAt(withGovernor(now, "mars", "robots", when).world, "mars").ai); assert.ok(withGovernor(now, "venus", "robots", when).problem);
});

test("left to her it fills by itself, with homes and one of everything it needs first, and mostly what it is for", () => {
  // (Of its first seven plots the last are homes, enough for the size where the next open; then the park.)
  const { world: now, id } = governed(settled({ people: 6 })), done = run(now, DAY, "2036-01-01", 90), colony = colonyBy(done.world, id);
  assert.equal(chooses(now, colonyBy(now, id), DAY).what, "homes"); assert.ok(colony.plots.length >= 7 && ["homes", "works", "farm", "water"].every((what) => colony.plots.slice(0, 7).some((one) => one.what === what)) && colony.plots.some((one) => one.what === "park"), JSON.stringify(colony.plots.map((one) => one.what)));
  const { world: fort } = governed(settled({ people: 5e4, calling: "fortress", plots: [] })), many = colonyBy(run(fort, DAY, "2032-01-01", 90).world, id).plots.reduce((all, { what }) => ({ ...all, [what]: (all[what] || 0) + 1 }), {});
  assert.ok(many.garrison >= 3 && many.garrison >= many.lab, JSON.stringify(many));
});

test("a governor sends for people while there are too few to grow, within what he may spend, and never leaves a colony built full and too small for more ground", () => {
  const { world: now, id } = governed(settled({ people: 6 })), then = colonyBy(run(now, DAY, "2036-01-01", 90).world, id); assert.ok(then.people >= 1000 && then.plots.length > 7, `${then.people} people, ${then.plots.length} plots`);
  const wide = settled({ people: 6 }), own = colonyBy(wide.world, wide.id); assert.equal(settlersFor(wide.world, { ...own, people: 1000 }, DAY), 0); assert.equal(settlersFor(wide.world, { ...own, coming: [{ people: 1, on: "2099-01-01" }] }, DAY), 0);
  const full = governed(settled({ people: 980, plots: ["homes", "homes", "homes", "works", "farm", "power", "mine"].map((what, at) => ({ at, what, since: "2016-01-01", on: "2016-02-01" })) })), stuck = colonyBy(full.world, full.id);
  if (homesFor(full.world, stuck, DAY)) { const one = chooses(full.world, stuck, DAY); assert.equal(one.what, "homes"); assert.ok(["works", "mine"].includes(stuck.plots.find(({ at }) => at === one.at).what)); }
});
test("from six people to a million, with a ship of a hundred now and then and no Ark, and then never past its room", () => {
  let { world: now, id } = governed(settled({}, { techs: [...DOMED, "Orbital Works"] })), at = DAY, years = 0; const seen = [];
  while (colonyBy(now, id).people < 1e6 && years < 40) { if (years < 2) now = withSettlers(now, HIM, { colony: id, many: SHIPLOAD }, { date: at }).world; const next = addGameDays(at, 365), done = run(now, at, next); seen.push(...done.ofAge.filter((row) => row.what === "stage").map((row) => row.says)); now = done.world; at = next; years += 1; }
  const colony = colonyBy(now, id), state = colonyOn(now, colony, at); console.log(`# a million after ${years} years: ${state.stage.name}, ${state.built} of ${state.size} plots, ${colony.people} people, makes £${Math.round(state.made / 1e6)}m a month, costs £${Math.round(state.costs / 1e6)}m`); console.log(`# ${seen.join(" | ")}`);
  assert.ok(colony.people >= 1e6 && years <= 30, `${years} years, ${colony.people}`); assert.ok(seen.some((line) => /is a town now/.test(line)) && seen.some((line) => /is a city now/.test(line)));
  assert.ok(roomOf(now, colony, at) >= colony.people);
});

test("a year in one skip and in 365 is the same colony and the same money, with everything going on at once", () => {
  const { world: now, id } = governed(settled({ people: 900, plots: plots("homes", "homes", "homes", "homes", "park"), coming: [{ people: 90, on: "2030-02-11" }], next: [{ at: 5, what: "farm" }] })), sent = withSettlers(now, HIM, { colony: id, many: 60 }, when).world;
  const once = run(sent, DAY, "2031-01-01"), daily = run(sent, DAY, "2031-01-01", 1), odd = run(sent, DAY, "2031-01-01", 17);
  assert.deepEqual(daily.world.hisSpace, once.world.hisSpace); assert.deepEqual(odd.world.hisSpace, once.world.hisSpace); assert.deepEqual([daily.in, daily.out], [once.in, once.out]); assert.deepEqual([odd.in, odd.out], [once.in, once.out]);
  assert.equal(Math.round(spaceHolds(daily.world, HIM) * 100), Math.round(spaceHolds(once.world, HIM) * 100)); assert.ok(colonyBy(once.world, id).people > 1500);
});

test("people an Ark brings are never turned away, and mines make building cheaper", () => {
  const { world: now, id } = settled({ people: 90 }), more = withPeople(now, id, 1000, DAY); assert.equal(colonyBy(more.world, id).people, 1090); assert.equal(more.happened[0].stage, "town"); assert.equal(ageOf(more.world).told.length, 1);
  assert.equal(colonyBy(run(more.world, DAY, "2030-06-01").world, id).people, 1090);
  const mined = settled({ people: 5e4, plots: plots("mine", "mine") }), bare = settled({ people: 5e4 }); assert.ok(priceOfDistrict(mined.world, colonyBy(mined.world, id), "homes", DAY) < priceOfDistrict(bare.world, colonyBy(bare.world, id), "homes", DAY));
});

test("there is a spot good for something on every world he can settle", () => { for (const place of PLACE_KEYS) { const all = spotsOn(place); assert.equal(all.length > 4, place !== "orbit", place); for (const one of all) assert.equal(goodOf(one), one.good); } assert.equal(goodOf({ site: "Korolev Crater" }), "ice"); });

test("with Colony Seeds a new colony begins as a town of a thousand, and with City Seeds as a city, on its own ground or on a base", () => {
  const base = { id: "b", name: "Ares", place: "mars", site: "", left: "2027-01-01", since: "2027-09-01", people: 6, engine: "nuclear", adds: [] };
  for (const [name, people, stage] of [["Colony Seeds", 1000, "town"], ["City Seeds", 1e5, "city"]]) {
    const start = world({ techs: [...TECHS, name], bases: [base] }), fresh = withColony(start, { name: "New", place: "mars" }, DAY), grown = withCarried(start, "b", DAY);
    for (const { world: now, id } of [fresh, grown]) { const one = colonyBy(now, id); assert.equal(one.people, people); assert.equal(stageOf(one.people).key, stage); }
  }
});

test("what opens more ground: the next size that has more, and Domes, never an outpost", () => {
  const at = (people, techs) => { const { world: now, id } = settled({ people }, { techs }), more = opensMore(now, colonyBy(now, id), DAY); return more && [more.people, more.domes]; };
  assert.deepEqual(at(6, TECHS), [1000, true]); assert.deepEqual(at(150, DOMED), [1000, false]); assert.deepEqual(at(2000, TECHS), [0, true]); assert.deepEqual(at(2000, DOMED), [2400, false]); assert.equal(at(1e9, DOMED), null);
});

test("the first district on a base: the history says that one is begun, not what the base had already", () => {
  const base = { id: "b", name: "Moon Base", place: "moon", site: "Shackleton Crater", left: "2029-12-01", since: "2029-12-04", people: 6, engine: "rocket", adds: [{ what: "works", count: 1, left: "2029-12-10", on: "2029-12-13" }, { what: "farm", count: 1, left: "2029-12-10", on: "2029-12-13" }] };
  const before = world({ bases: [base] }), carried = withCarried(before, "b", DAY), { world: after } = withDistrict(carried.world, HIM, { colony: carried.id, at: 2, what: "homes" }, when);
  assert.deepEqual(COLONIES.moved({ colonies: [] }, { ...ageOf(after), on: DAY }), ["Moon Base: a colony, on the Moon", "Moon Base: homes begun"]);
});
