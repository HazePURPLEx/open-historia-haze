/*! Open Historia — tests of what moves a province © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { runDays } from "../countryDays.js";
import { addGameDays } from "../gameDates.js";
import { undoRecordChange, withRecordChange } from "../recordChanges.js";
import { regionOpsOf, regionPushOf, regionsMoved, staffBy, withRegionPushes, withRegionsBack } from "./days.js";
import { figuresOf } from "./figures.js";
import { changedSince, provinceView, voteNight, warFilm, worldOn } from "./index.js";
import { regionsOf } from "./kept.js";
import { fileRegionReply, splitRegionLines } from "./lines.js";
import { placeNamed, provinceTable, tableProvince } from "./provinces.js";
import { realProvince } from "./real.js";
import { skipRegionsBlock } from "./told.js";
import { regionsChanged } from "./view.js";

const UK = "United Kingdom", YORKSHIRE = `${UK}|Yorkshire`, LONDON = `${UK}|London`, NORTH_EAST = `${UK}|North East`, START = "2016-01-01", LEEDS = placeNamed("Leeds").area;
const BEATS = [{ id: "cal-2016-06-24-britain-votes-to-leave-the-eu" }];
const OWNERS = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const party = (name, shortName, percent, ruling) => ({ id: shortName, name, shortName, support: { percent }, ...(ruling ? { ruling } : {}) });
const world = (more = {}) => ({
  person: { home: UK }, regionOwnershipOverrides: OWNERS,
  politicalActors: { byPolity: { [UK]: { government: { approval: 42, stability: 80, headOfGovernment: "David Cameron" }, leader: { name: "David Cameron" }, parties: [party("Conservatives", "Conservatives", 37, true), party("Labour", "Labour", 30)] } } },
  ...more,
});
const play = (first, cuts, { given = {}, from = START, beats = [] } = {}) => {
  let now = first, date = from;
  for (const days of cuts) {
    const to = addGameDays(date, days), mine = Object.fromEntries(Object.entries(given).map(([key, rows]) => [key, rows.filter((row) => row.date <= to && (row.date > date || date === from))]));
    now = JSON.parse(JSON.stringify(runDays(now, { from: date, to, beats, given: mine }).world)); date = to;
  }
  return now;
};
const here = (now, id, key) => figuresOf(now, tableProvince(id).from).at.get(id)[key];
const total = (now) => figuresOf(now, UK).people;
const near = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what || ""} ${a} is not ${b}`);
const city = (people, date = "2016-02-01") => ({ do: "city", date, id: "m1", name: "Newhaven", people, area: LEEDS, lng: -1.5, lat: 53.8 });
const strike = (hits, date = "2016-02-10", weapon = "missile strike") => ({ do: "strike", date, id: `s-${date}`, region: YORKSHIRE, weapon, hits, by: "Russia" });
const only = (now) => { const { was: _was, ...rest } = now.regions; return rest; };

test("one long skip and the same days in short ones leave the same provinces", () => {
  const war = { id: "w", title: "The War", status: "active", sideA: ["Rebels"], sideB: [UK], startedDate: START, zones: [tableProvince(NORTH_EAST).areas[0]] };
  const first = world({ wars: [war], ventures: { ventures: [{ name: "Works", owner: "Works", stage: "growing", staff: 9000 }] }, character: { businesses: [{ name: "Works", location: "a mill in Bradford, Leeds" }] } });
  const given = { regions: [city(500000), strike(6), { region: LONDON, stat: "out", way: "up", size: "large", kind: "fades", what: "A bank fell", date: "2016-03-05" }, { region: `${UK}|Wales`, stat: "happy", way: "down", size: "huge", kind: "heals", what: "The steelworks", date: "2016-04-01" }], pushes: [{ vote: "EU referendum", side: "Remain", size: "large", points: 2, in: "Yorkshire", what: "a speech", date: "2016-05-02" }] };
  const whole = play(first, [400], { given, beats: BEATS });
  for (const cuts of [[100, 100, 200], [1, 30, 9, 60, 300], Array(80).fill(5)]) assert.deepEqual(only(play(first, cuts, { given, beats: BEATS })), only(whole));
  assert.ok(here(whole, NORTH_EAST, "damage") > 25 && here(whole, NORTH_EAST, "people") < realProvince(NORTH_EAST).people);
  assert.deepEqual(Object.keys(whole.regions.votes), ["eu-referendum-2016"]);
});

test("what was read the day before and is still the same changes nothing: read afresh each day it is saved the same, to the letter", () => {
  const war = { id: "w", title: "The War", status: "active", sideA: ["Rebels"], sideB: [UK], startedDate: START, zones: [tableProvince(NORTH_EAST).areas[0]] };
  const first = world({ wars: [war] }), given = { regions: [city(500000), strike(6), { region: LONDON, stat: "happy", way: "down", size: "huge", kind: "heals", what: "The hospitals close", date: "2016-02-20" }], stats: [{ country: UK, stat: "jobs", way: "up", size: "large", kind: "fades", what: "New works", date: "2016-02-03" }] };
  const saved = (now) => JSON.stringify([only(now), now.countrySums]);
  assert.equal(saved(play(first, Array(90).fill(1), { given, beats: BEATS })), saved(play(first, [90], { given, beats: BEATS })));
});

test("with nobody doing anything nothing is kept but the months, and a game from before begins on the day it is played", () => {
  const now = play(world(), [100]);
  assert.deepEqual(Object.values(regionsOf(now).kept).map(({ people, out, damage, log }) => [people, out, damage, log.length]), Array(12).fill([0, 0, 0, 0]));
  assert.deepEqual(regionsOf(now).kept[YORKSHIRE].line.on, "2016-01-01");
  assert.deepEqual(regionsOf(now).kept[YORKSHIRE].line.people.length, 4);
  assert.deepEqual(provinceView(now, YORKSHIRE).rows[0].line.length, 5);
  assert.equal(play(world({ regionOwnershipOverrides: { a: "Rome" }, person: { home: "Rome" } }), [30]).regions, undefined, "a map of its own");
  assert.deepEqual(regionsOf(play(world(), [30], { from: "2016-07-21" })).kept[LONDON].line.on, "2016-08-01");
});

test("a new city: its people come, half from the rest of Britain; taken away, all is as it was", () => {
  const without = play(world(), [60]), with_ = play(world(), [60], { given: { regions: [city(500000)] } });
  near(here(with_, YORKSHIRE, "people") - here(without, YORKSHIRE, "people"), 500000, 1);
  near(total(with_) - total(without), 250000, 1);
  assert.deepEqual(provinceView(with_, YORKSHIRE).cities.filter((one) => one.built).map(({ name, people, built }) => [name, people, built]), [["Newhaven", 500000, "2016-02-01"]]);
  const gone = play(world(), [60], { given: { regions: [city(500000), { do: "gone", date: "2016-02-20", id: "m1" }] } });
  for (const id of [YORKSHIRE, LONDON]) near(here(gone, id, "people"), here(without, id, "people"), 1);
  const bigger = play(world(), [60], { given: { regions: [city(500000), { do: "size", date: "2016-02-20", name: "Newhaven", people: 800000 }] } });
  near(here(bigger, YORKSHIRE, "people") - here(without, YORKSHIRE, "people"), 800000, 1);
});

test("a strike counts once, by what got through, and the damage is made good over years", () => {
  const hit = play(world(), [45], { given: { regions: [strike(6)] } }), without = play(world(), [45]);
  assert.ok(here(hit, YORKSHIRE, "damage") > 10 && here(hit, YORKSHIRE, "out") > here(without, YORKSHIRE, "out") && here(hit, YORKSHIRE, "made") < here(without, YORKSHIRE, "made"));
  assert.ok(here(hit, YORKSHIRE, "people") < here(without, YORKSHIRE, "people"), "some leave");
  near(total(hit), total(without), 1, "and are somewhere else in Britain");
  assert.equal(provinceView(hit, YORKSHIRE).log[0].what, "Missile strike by Russia");
  const later = play(hit, [600], { from: addGameDays(START, 45) }), quiet = play(without, [600], { from: addGameDays(START, 45) });
  assert.equal(provinceView(later, YORKSHIRE).damage, null);
  near(here(later, YORKSHIRE, "people"), here(quiet, YORKSHIRE, "people"), 20000, "and most are home");
});

test("what a turn put on the map is read once, by where it stands", () => {
  const before = { markers: [], strikes: [{ id: "old", weapon: "missile strike", count: 3, to: { name: "Leeds" } }] };
  const after = { cityPopulations: { newhaven: 500000 }, markers: [{ id: "m1", name: "Newhaven", kind: "city", family: "settlement", lng: -1.5, lat: 53.8, status: "active", sourceEventIds: ["e1"] }, { id: "m2", name: "Fort", kind: "base", family: "military", lng: 1, lat: 1 }],
    strikes: [...before.strikes, { id: "n1", weapon: "bombing run", count: 4, down: 1, owner: "France", date: "2016-02-03", to: { name: "York" } }, { id: "n2", weapon: "missile strike", count: 2, down: 2, owner: "France", date: "2016-02-03", to: { name: "Leeds" } }, { id: "n3", weapon: "firework display", count: 9, down: 0, owner: UK, date: "2016-02-03", to: { name: "London" } }] };
  const ops = regionOpsOf(before, after, { events: [{ id: "e1", date: "2016-02-02", impacts: { markerOps: [{ op: "population", name: "Newhaven", population: 500000 }] } }], to: "2016-02-29", locate: () => LEEDS });
  assert.deepEqual(ops.map((op) => [op.do, op.date, op.people ?? op.hits]), [["city", "2016-02-02", 500000], ["size", "2016-02-02", 500000], ["strike", "2016-02-03", 3]]);
  near(here(play(world(), [59], { given: { regions: ops.slice(0, 2) } }), YORKSHIRE, "people") - here(play(world(), [59]), YORKSHIRE, "people"), 500000, 1);
});

test("his Action sets a place to what it says, and nowhere else moves", () => {
  const lines = ["country | part: out of work | in: Yorkshire | to: 3% | action: a1", "country | part: people | in: Wales | to: 4 million | action: a1", "country | part: damage | in: Leeds | to: 0 | action: a1", "country | part: jobs | in: Atlantis | to: 3 | action: a1"];
  const { regions, stats, refused } = splitRegionLines(world(), lines, { events: [{ date: "2016-01-20", impacts: { actionIds: ["a1"] } }], orders: ["a1"], country: UK });
  assert.deepEqual([regions.length, stats.length, refused.length], [3, 0, 1]);
  assert.match(refused[0].why, /isn't a place on the map/);
  const now = play(world(), [19], { given: { regions, stats } }), without = play(world(), [19]);
  near(here(now, YORKSHIRE, "out"), 3, 0.001); near(here(now, `${UK}|Wales`, "people"), 4e6, 1); near(here(now, LONDON, "out"), here(without, LONDON, "out"), 0.001);
  near(here(play(now, [300], { from: "2016-01-20" }), YORKSHIRE, "out"), 3, 0.3, "and it rests there");
});

test("a place is found with its \"the\" or its country behind it, and the country feels it however it is called", () => {
  const push = (words) => splitRegionLines(world(), [`country | ${words} | part: jobs | way: down | size: large | on: 2016-01-10 | why: The steelworks shut`], { country: UK });
  for (const words of ["place: the UK | in: Yorkshire", "place: England | in: Yorkshire", "in: Yorkshire, United Kingdom"]) assert.deepEqual([push(words).regions[0]?.region, push(words).stats[0]?.share], [YORKSHIRE, 0.083], words);
  assert.equal(push("in: the North East").regions[0]?.region, `${UK}|North East`);
});

test("the news of one place moves it by its size, the country by its share, and nobody else", () => {
  const { regions, stats } = splitRegionLines(world(), ["country | part: jobs | in: Yorkshire | way: down | size: large | lasts: lasts | on: 2016-01-10 | why: The steelworks shut", "country | part: jobs | way: down | size: small | on: 2016-01-10 | why: a slow month"], { country: UK });
  assert.deepEqual([regions[0].stat, regions[0].way, stats.length, stats[0].share], ["out", "up", 1, 0.083]);
  const now = play(world(), [9], { given: { regions, stats }, beats: BEATS }), without = play(world(), [9], { beats: BEATS });
  near(here(now, YORKSHIRE, "out") - here(without, YORKSHIRE, "out"), 2.5, 0.25); near(here(now, LONDON, "out"), here(without, LONDON, "out"), 0.1);
  assert.equal(provinceView(now, YORKSHIRE).log[0].what, "The steelworks shut");
});

test("who works for him there takes people out of the dole, and then brings others in", () => {
  const with_ = (staff) => world({ ventures: { ventures: [{ name: "Works", owner: "Works", stage: "growing", staff }, { name: "Shut", owner: "Works", stage: "closed", staff: 1e6 }, { name: "Site", owner: "Nobody", stage: "live", staff: 10 }] }, character: { businesses: [{ name: "Works", location: "Leeds" }] } });
  assert.deepEqual(staffBy(with_(20000), UK), { [YORKSHIRE]: 20000, [LONDON]: 10 });
  const now = play(with_(20000), [400]), without = play(world(), [400]);
  assert.ok(here(now, YORKSHIRE, "out") < here(without, YORKSHIRE, "out") - 0.5);
  near(here(now, YORKSHIRE, "people"), here(without, YORKSHIRE, "people"), 200, "there were enough out of work");
  const huge = play(with_(300000), [400]);
  assert.ok(here(huge, YORKSHIRE, "people") > here(without, YORKSHIRE, "people") + 250000);
  near(total(huge), total(without), 5, "they came from the rest of Britain");
});

test("a vote is counted place by place, and leaves its mark on who lost there", () => {
  const now = play(world(), [180], { beats: BEATS });
  assert.equal(now.regions.votes["eu-referendum-2016"][YORKSHIRE].Leave, 57.7);
  const happy = (id) => here(now, id, "happy") - here(play(world(), [170], { beats: BEATS }), id, "happy");
  assert.ok(happy(`${UK}|Scotland`) < happy(YORKSHIRE) - 2, "Scotland voted the other way");
  const pushed = play(world(), [180], { beats: BEATS, given: { pushes: [{ vote: "EU referendum", side: "Remain", size: "medium", points: 1, in: "Leeds", what: "a rally", date: "2016-06-01" }] } }).regions.votes["eu-referendum-2016"];
  near(pushed[YORKSHIRE].Leave, 57.7 - 12.2, 0.4, "all of it from there"); near(pushed[LONDON].Leave, 40.1, 0.3);
});

test("a game from before its provinces were followed knows how each voted, and what is left of it", () => {
  const result = { date: "2016-06-23", side: "Remain", shares: { Remain: 50.3, Leave: 49.7 } };
  const now = play(world({ votes: [{ id: "eu-referendum-2016", pushes: [], result }] }), [10], { from: "2016-07-21", beats: BEATS });
  assert.equal(now.regions.votes["eu-referendum-2016"][YORKSHIRE].Leave, 55.5);
  assert.match(regionsOf(now).kept[YORKSHIRE].log[0].what, /^Remain won, and most here voted the other way/);
});

test("the page after a skip has a line for a place something happened to", () => {
  const before = play(world(), [30]), after = play(before, [30], { from: "2016-01-31", given: { regions: [strike(9), { region: `${UK}|Wales`, stat: "out", to: 3, what: "", date: "2016-02-02" }] } });
  assert.deepEqual(regionsChanged(before, after, { from: "2016-01-31" }), ["Yorkshire: Missile strike by Russia. Damage up to 17%.", "Wales: Your Action. Out of work down to 3.0%."]);
  assert.deepEqual(regionsChanged(before, play(before, [30], { from: "2016-01-31" }), { from: "2016-01-31" }), []);
  // Years later in the same list, it says which year that was; within one, it doesn't.
  assert.deepEqual(regionsChanged(before, after, { from: "2016-01-31", to: "2019-01-31" }).map((line) => line.includes(" (2016).")), [true, true]);
  assert.deepEqual(regionsChanged(before, after, { from: "2016-01-31", to: "2016-03-01" }).map((line) => line.includes("(2016)")), [false, false]);
  assert.ok(JSON.stringify(after.regions).length < 12000, `${JSON.stringify(after.regions).length}`);
});

test("the map says what moved in the last skip, the most first", () => {
  const first = play(world(), [30]), now = play(first, [30], { from: "2016-01-31", given: { regions: [strike(9)] } });
  assert.equal(changedSince(now)[0], YORKSHIRE);
  assert.equal(provinceView(now, YORKSHIRE).rows.find((row) => row.key === "damage").change, "up");
  assert.equal(provinceView(now, YORKSHIRE).rows.find((row) => row.key === "out").better, false);
});

test("a line in the chat moves a place there and then, and its undo puts it back", () => {
  const before = play(world(), [30]), today = "2016-01-31";
  const filed = fileRegionReply(before, "Done.\n[COUNTRY] part: leader | in: Leeds | way: up | size: large | why: He opened a hospital there", { country: UK, date: today });
  assert.deepEqual([filed.reply, filed.regions.length, filed.stats[0].share, filed.notes[0]], ["Done.", 1, 0.083, "Yorkshire: He opened a hospital there"]);
  const after = withRegionPushes(before, filed.regions, today);
  near(here(after, YORKSHIRE, "happy") - here(before, YORKSHIRE, "happy"), 11, 0.2);
  assert.deepEqual(Object.keys(regionsMoved(before.regions, after.regions)), [YORKSHIRE]);
  assert.deepEqual(withRegionsBack(after.regions, regionsMoved(before.regions, after.regions)), withRegionsBack(before.regions, {}));
  const back = undoRecordChange(withRecordChange(before, after, { id: "c1", date: today, source: "advisor" }), "c1");
  near(here(back.world, YORKSHIRE, "happy"), here(before, YORKSHIRE, "happy"), 0.001);
});

test("the story is told of three places at the most, and only where there is something to say", () => {
  assert.equal(skipRegionsBlock(play(world(), [30]), UK), "");
  const now = play(world(), [45], { given: { regions: [strike(6), strike(3, "2016-02-11"), ...["Wales", "Scotland", "London", "South West"].map((name) => ({ region: `${UK}|${name}`, stat: "happy", way: "down", size: "large", kind: "heals", what: "A flood", date: "2016-02-01" }))] } });
  const text = skipRegionsBlock(now, UK);
  assert.match(text, /^\[Regions\] Yorkshire: 5\.\d+ million people, \d+\.\d% out of work, £[\d,]+ made a head, \d+% happy with the government, hit, backs the Labour\. Lately: Missile strike by Russia\./);
  assert.ok(text.split("Lately").length === 4 && text.length < 620, `${text.length}`);
  assert.equal(regionPushOf(world(), { in: "Leeds", part: "nonsense", way: "up", size: "large" }, { country: UK }).push, undefined);
});

test("a country he leads is told of too, wherever he lives, three lines between all he leads; nothing changes for somebody who leads none", () => {
  const ME = "Rowan Marsh", led = (name) => ({ politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, government: { approval: 42, stability: 80, headOfGovernment: name }, leader: { name }, parties: [] });
  const flood = (from, ...names) => names.map((name) => ({ region: `${from}|${name}`, stat: "happy", way: "down", size: "large", kind: "heals", what: "A flood", date: "2016-02-01" }));
  const regions = [...flood("Italy", "Lombardy", "Lazio", "Sicily", "Veneto"), ...flood("Spain", "Catalonia", "Andalusia"), ...flood(UK, "Wales")];
  const told = (home, his, player = ME) => skipRegionsBlock(play(world({ person: { name: ME, home }, politicalActors: { byPolity: Object.fromEntries([UK, "Italy", "Spain"].map((country) => [country, led(his.includes(country) ? ME : "Somebody Else")])) } }), [45], { given: { regions } }), home, { player });
  const none = told(UK, []);
  assert.match(none, /^\[Regions\] Wales: [^\n]+ Lately: A flood\.$/);
  assert.equal(none, told(UK, [], undefined)); assert.equal(told("Italy", []), "", "a country his AI isn't told of, while he doesn't lead it");
  assert.equal(told(UK, [UK]), none, "told already");
  const count = (text) => text.split("Lately").length - 1;
  const own = told("Italy", ["Italy"]);
  assert.match(own, /^\[Regions\] Lazio: 5\.\d+ million people, \d+\.\d% out of work, £[\d,]+ made a head, \d+% happy with the government\. Lately: A flood\. Lombardy: /); assert.equal(count(own), 3);
  assert.equal(told(UK, ["Italy"]), `${none}\n${own.replace("[Regions]", "[Regions: Italy]")}`);
  const both = told(UK, ["Italy", "Spain"]);
  assert.equal(count(both), 4); assert.match(both, /\n\[Regions: Italy\] Lazio: .* Lombardy: .*\n\[Regions: Spain\] Andalusia: /);
});

test("the film of a war begins as it began and ends exactly where the save is", () => {
  const [first, second] = [tableProvince("Estonia|Polva County").areas[0], tableProvince("Estonia|Tartu County").areas[0]];
  const fight = { on: "2016-02-20", aims: [{ do: "attack", size: "large" }, { do: "hold", size: "medium" }], came: [{ who: "Latvia", side: 1, from: "2016-01-08", size: "large" }], going: { [second]: { by: 0, km: 20 } }, gained: ["2016-01-20", ""], held: [{ lost: 0, of: 5 }, { lost: 1, of: 15 }],
    news: [{ date: START, side: 0, did: "began", who: "Russia" }, { date: "2016-01-08", side: 1, did: "joined", who: "Latvia" }, { date: "2016-01-20", side: 0, did: "took", who: "Russia", place: "Polva", id: first }] };
  const now = world({ wars: [{ id: "w", title: "The War", status: "active", sideA: ["Russia"], sideB: ["Estonia", "Latvia"], startedDate: START, fight }], regionOwnershipOverrides: { ...OWNERS, [first]: "Russia" }, regionSovereigntyOverrides: { [first]: "Estonia" }, regions: { on: "2016-02-20", held: [["2016-01-20", first, "Estonia"]] } });
  const film = warFilm(now, "w"), owners = { ...worldOn(now, "2015-12-31").regionOwnershipOverrides };
  assert.equal(owners[first], "Estonia");
  for (const frame of film) Object.assign(owners, frame.holders);
  assert.deepEqual(owners, now.regionOwnershipOverrides);
  assert.deepEqual([film.length, film[0].said, film.find((frame) => frame.date === "2016-01-20").said, film.at(-1).date], [51, "Russia goes into Estonia", "Russia takes Polva", "2016-02-20"]);
  const last = film.at(-1).going[0];
  assert.equal(last.area, second); assert.ok(film.at(-2).going[0].share < last.share && last.share < 1, "the line moves on a little every day");
  assert.deepEqual(film[10].armies.map(({ who, side, lead }) => [who, side, lead]), [["Russia", 0, true], ["Estonia", 1, true], ["Latvia", 1, false]]);
  assert.ok(film[3].strikes[0].drawn);
  assert.deepEqual(warFilm(now, "w", { from: "2016-02-01" }).length, 20);
  assert.deepEqual(warFilm(now, "nobody's"), []);
});

test("the night of a vote ends on its result, the fewest votes first", () => {
  const now = play(world(), [180], { beats: BEATS }), night = voteNight(now, "eu-referendum-2016", { beats: BEATS });
  assert.deepEqual([night.length, night[0].name, night.at(-1).name, night.at(-1).counted], [12, "Northern Ireland", "South East", 100]);
  assert.deepEqual(night.at(-1).soFar.map(({ share }) => share), [48.1, 51.9]);
  assert.ok(Math.abs(night.at(-2).soFar[1].share - 51.9) < 1);
  assert.deepEqual(voteNight(world(), "eu-referendum-2016", { beats: BEATS }), []);
});

test("land that changes hands with no war is on the day its event told", () => {
  const area = tableProvince(YORKSHIRE).areas[0], after = { ...world(), regionOwnershipOverrides: { ...OWNERS, [area]: "France" } };
  const ops = regionOpsOf(world(), after, { events: [{ id: "e", date: "2016-01-09", impacts: { regionTransfers: [{ regionId: area }] } }], to: "2016-01-31", start: after });
  assert.deepEqual(ops, [{ do: "held", date: "2016-01-09", area, who: UK }]);
  const now = play(after, [30], { given: { regions: ops } });
  assert.deepEqual([worldOn(now, "2016-01-08").regionOwnershipOverrides[area], worldOn(now, "2016-01-09").regionOwnershipOverrides[area]], [UK, "France"]);
});

test("replaying days shares only matching province inputs and keeps the exact daily rounding", () => {
  const dayCache = { sums: new Map(), regions: new Map() };
  const war = { id: "w", title: "The War", status: "active", sideA: ["Rebels"], sideB: [UK], startedDate: START, zones: [tableProvince(NORTH_EAST).areas[0]] };
  const first = world({ wars: [war], ventures: { ventures: [{ name: "Works", stage: "growing", staff: 9000 }] } });
  const check = (start, given = {}, to = "2016-02-11") => {
    const options = { from: START, to, given, beats: BEATS };
    const before = JSON.stringify(start);
    const expected = runDays(start, options);
    const actual = runDays(start, { ...options, dayCache });
    assert.equal(JSON.stringify(actual), JSON.stringify(expected));
    assert.equal(JSON.stringify(start), before);
    return actual.world.regions;
  };
  const original = check(first);
  assert.equal(check(structuredClone(first)), original);
  assert.notDeepEqual(check(first, { staff: [{ date: "2016-02-11", staff: 18000 }] }), original);
  assert.notDeepEqual(check(first, { regions: [strike(4)] }), original);
  assert.notDeepEqual(check({ ...first, wars: [] }), original);
  check(first, { stats: [{ date: "2016-01-15", country: UK, stat: "growth", to: 10 }] });
  check(first, { regions: [city(500000)] }, "2016-06-25");
  assert.ok(!dayCache.regions.has("2016-02-01") && !dayCache.regions.has("2016-06-23"));
});
