import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { fortuneOf } from "../purse.js";
import { settleSpace, withBase } from "../program.js";
import { withKnown } from "../age/others.js";
import { partyOf } from "../age/parties.js";
import { powersOn, withPowers } from "../age/powers.js";
import { programmeOf } from "../age/programmes.js";
import { ageOf, newAgeId, withAge } from "../age/record.js";
import { bookLands, holderOf, othersOn } from "../age/settled.js";
import { bestFree } from "../age/spread.js";
import { closeBook, openBook, ownersOf, withOwners } from "./books.js";
import { OWNER_ROWS } from "./rows.js";
import { whoseFleet, whoseLand } from "../map/whose.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { backTo, withMoment } from "../../rewind.js";

const HIM = "Rowan Vale", found = (...names) => names.map((name) => ({ name, on: "2016-01-02" }));
// (Where two records differ, and not the whole of both.)
const differs = (a, b, at = "") => (JSON.stringify(a) === JSON.stringify(b) ? [] : a && b && typeof a === "object" && typeof b === "object" ? [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((key) => differs(a[key], b[key], `${at}.${key}`)) : [`${at}: ${JSON.stringify(a)?.slice(0, 80)} | ${JSON.stringify(b)?.slice(0, 80)}`]);
const same = (a, b, says = "") => assert.equal(differs(a, b).slice(0, 5).join("\n"), "", says);
const game = (day, hisSpace, fortune = 5e9) => ({ person: { home: "United Kingdom", name: HIM, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune } }, character: { settings: { fortuneStat: "fortune" } }, hisSpace: hisSpace && { on: day, craft: [], bases: [], ...hisSpace } });
const FINDS = { site: { name: "Kourou", lng: -52.77, lat: 5.24, own: true }, age: { tree: { found: found("Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Domes", "Orbital Dock") } } };
const THREE = ["country:China", "country:United States", "other:1"];
const run = (world, from, to, cut) => { let at = from, next = world; while (at < to) { const day = cut === "month" ? `${addGameDays(`${at.slice(0, -2)}01`, 32).slice(0, -2)}01` : addGameDays(at, cut), end = day < to ? day : to; next = settleSpace(next, HIM, at, end).world; at = end; } return next; };
const begun = () => withOwners(game("2029-11-15", FINDS), { refs: THREE, date: "2029-11-15", seed: "a" });
const onMoon = (world, date) => { const made = withBase(world, HIM, { place: "moon", land: bestFree(world, "moon", date).id }, { date, round: 1 }); assert.ok(!made.problem, made.problem); return made; };
const TO = "2037-11-15";
let whole = null; const played = () => (whole ||= run(onMoon(begun(), "2029-11-15").world, "2029-11-15", TO, 99999));

test("everybody is somebody: a name, a colour, and a tag and a day of their own", () => {
  assert.equal(new Set(OWNER_ROWS.map(({ tag }) => tag)).size, OWNER_ROWS.length); assert.equal(new Set(OWNER_ROWS.map(({ aim }) => aim)).size, OWNER_ROWS.length);
  const world = begun(); assert.equal(partyOf(world, "other:1").name, "Orrery Works"); assert.equal(partyOf(world, "country:China").name, "China"); assert.ok(partyOf(world, "country:China").colour); assert.equal(partyOf(game("2030-01-01", {}), "other:1"), null);
  assert.ok(!withOwners(game("2030-01-01", {}), { date: "2030-01-01", player: "China" }).spaceOwners["country:China"]);
});
test("the years in one skip, by months and by weeks are the same to the penny, for him and for everybody else", () => {
  const one = played(), start = onMoon(begun(), "2029-11-15").world;
  for (const cut of ["month", 7]) { const other = run(start, "2029-11-15", TO, cut); same(other.spaceOwners, one.spaceOwners, `${cut}`); same(other.spaceShared, one.spaceShared, `${cut}`); same(other.hisSpace, one.hisSpace, `${cut}`); assert.equal(fortuneOf(other, HIM), fortuneOf(one, HIM)); }
});
test("the days one by one come to the same", () => {
  const from = "2035-12-20", to = "2036-03-05", start = run(onMoon(begun(), "2029-11-15").world, "2029-11-15", from, 99999);
  const one = run(start, from, to, 99999), days = run(start, from, to, 1); same(days.spaceOwners, one.spaceOwners); same(days.spaceShared, one.spaceShared); same(days.hisSpace, one.hisSpace);
});
test("who is looked at first makes no difference", () => {
  const start = onMoon(begun(), "2029-11-15").world, back = { ...start, spaceOwners: Object.fromEntries(Object.entries(start.spaceOwners).reverse()) }, other = run(back, "2029-11-15", TO, 99999);
  for (const ref of THREE) same(other.spaceOwners[ref], played().spaceOwners[ref], ref); assert.deepEqual(other.spaceShared, played().spaceShared);
});
test("they settle, and no land has two of them in it", () => {
  const world = played(), all = ["moon", "mars", "ceres"].flatMap((place) => bookLands(world, place).map((one) => ({ ...one, key: `${place}:${one.land}` })));
  assert.ok(all.length >= 4, `${all.length}`); assert.equal(new Set(all.map(({ key }) => key)).size, all.length); for (const { ref } of ownersOf(world)) assert.ok(all.some(({ party }) => party === ref), ref);
  const his = world.hisSpace.bases[0]; assert.ok(!all.some(({ key }) => key === `moon:${his.land}`)); assert.equal(holderOf(world, "moon", his.land, TO).kind, "his");
  for (const { key, party } of all) assert.equal(world.spaceShared.claims[key].by, party, key);
});
test("nothing of what one pays or finds is another's", () => {
  const world = played(), [china, america] = ["country:China", "country:United States"].map((ref) => world.spaceOwners[ref]);
  assert.ok(china.space.purse >= 0 && china.space.purse !== america.space.purse); assert.notDeepEqual(ageOf({ hisSpace: china.space }).tree.found.map(({ name }) => name), ageOf(world).tree.found.map(({ name }) => name));
  for (const one of ownersOf(world)) { const age = ageOf({ hisSpace: one.space }); for (const list of [age.colonies, age.fleets]) for (const { id } of list) assert.match(id, new RegExp(`^[a-z]+-\\d+-${one.tag}$`)); }
});
test("a land is whose people worked there first, and a few of his beside them change nothing of it", () => {
  const world = played(), [first] = bookLands(world, "moon").filter(({ from }) => from <= TO), made = withBase(world, HIM, { place: "moon", land: first.land }, { date: TO, round: 1 });
  assert.ok(!made.problem, made.problem); const then = run(made.world, TO, addGameDays(TO, 90), 99999); assert.deepEqual(holderOf(then, "moon", first.land, addGameDays(TO, 90)), { kind: "other", name: first.owner });
  const won = { ...then, spaceShared: { ...then.spaceShared, lands: { [`moon:${first.land}`]: { by: "you", on: TO } } } }; assert.equal(holderOf(won, "moon", first.land, addGameDays(TO, 90)).kind, "his");
});
test("a base on its way is asked for, and stands there from the day it lands", () => {
  let world = begun(), at = "2029-11-15"; for (; !bookLands(world, "moon").length; at = addGameDays(at, 31)) world = run(world, at, addGameDays(at, 31), 99999);
  const [one] = bookLands(world, "moon"), before = addGameDays(one.from, -1); assert.ok(one.asked < one.from); assert.ok(!othersOn(world, "moon", before).some(({ party }) => party)); assert.ok(othersOn(world, "moon", before, { booked: true }).some(({ id }) => id === one.id)); assert.ok(othersOn(world, "moon", one.from).some(({ id }) => id === one.id));
});
test("whoever has nothing up there yet has the others' months all the same", () => {
  const poor = withOwners(game("2029-11-15", null), { refs: THREE, date: "2029-11-15", seed: "a" }), one = run(poor, "2029-11-15", "2033-02-10", 99999), months = run(poor, "2029-11-15", "2033-02-10", "month");
  same(months.spaceOwners, one.spaceOwners); assert.ok(bookLands(one, "moon").length);
});
test("the real dates hold until they end, and then a nation with a book has done what its book says", () => {
  const world = withOwners(game("2016-01-01", null), { refs: ["country:China"], date: "2016-01-01", seed: "a" }), then = run(world, "2016-01-01", "2032-01-01", 99999);
  for (const day of ["2016-01-01", "2021-06-17", "2026-12-01"]) assert.deepEqual(programmeOf(then, "China", day).says, programmeOf({}, "China", day).says); assert.equal(bookLands(then, "moon").filter(({ from }) => from < "2030-01-01").length, 0);
  const now = programmeOf(then, "China", "2032-01-01"); assert.equal(now.step, 5); assert.equal(now.since, bookLands(then, "moon").map(({ from }) => from).sort()[0]);
  assert.ok(othersOn(then, "moon", "2032-01-01").filter(({ owner }) => owner === "China").every(({ party }) => party));
});
test("an id has its owner at the end, and never comes twice", () => {
  const open = openBook(begun(), "country:China"); assert.equal(newAgeId(open, "fleet"), "fleet-1-cn");
  const made = withAge(open, () => ({ fleets: [{ id: "fleet-1-cn", name: "First Fleet", ships: { cruiser: 1 }, at: "earth" }, { id: "fleet-2-cn", name: "Second Fleet", ships: { cruiser: 1 }, at: "earth" }] })), gone = withAge(made, () => ({ fleets: [] })); assert.equal(newAgeId(gone, "fleet"), "fleet-3-cn"); assert.equal(newAgeId(game("2030-01-01", {}), "fleet"), "fleet-1");
});
test("two who meet the Liss on different days live in one galaxy", () => {
  const start = withOwners(game("2119-12-01", FINDS), { refs: ["country:China", "other:1"], date: "2119-12-01", seed: "a" }), meets = (world, ref, date) => { const open = withPowers(withKnown(openBook(world, ref), "liss", "met", date), date); return closeBook(world, ref, open); };
  const early = meets(start, "country:China", "2120-03-04"), both = meets(early, "other:1", "2121-07-09"), late = meets(start, "other:1", "2121-07-09");
  assert.equal(ageOf(both).powers, ageOf(early).powers); const end = "2124-01-01", his = (world) => powersOn(run(withPowers(withKnown(world, "liss", "met", "2121-07-10"), "2121-07-10"), "2121-07-10", end, 99999), end);
  const strip = ({ no: _no, ...state }) => state; assert.deepEqual(strip(his(both)), strip(his(late))); assert.equal(his(both).seed, "a");
});
test("without others in it, nothing of a game is another", () => {
  const world = onMoon(game("2029-11-15", FINDS), "2029-11-15").world, then = run(world, "2029-11-15", "2032-11-15", 99999); assert.equal(then.spaceOwners, undefined); assert.equal(then.spaceShared, undefined); assert.equal(ageOf(then).counts.colony, undefined);
});
test("the map's one question has them too", () => {
  const world = played(), one = bookLands(world, "moon").find(({ party, from }) => party === "country:China" && from <= TO); assert.deepEqual(whoseLand(world, "moon", one.land, TO), { party: "country:China", name: "China", kind: "country", yours: false });
  const place = ["ceres", "moon", "mars"].find((each) => bookLands(world, each).some(({ party }) => party === "other:1")), firm = bookLands(world, place).find(({ party }) => party === "other:1"); assert.deepEqual(whoseLand(world, place, firm.land, "2045-01-01"), { party: "other:1", name: "Orrery Works", kind: "company", yours: false }); assert.equal(whoseFleet(world, "fleet-1"), null);
});
test("saved and read again, and with one Undo or one step back, it is the very same", () => {
  const world = played(), read = JSON.parse(JSON.stringify(world)); const on = addGameDays(TO, 200); same(run(read, TO, on, 99999).spaceOwners, run(world, TO, on, 99999).spaceOwners);
  const after = run(world, TO, on, 99999), kept = withRecordChange(world, after, { id: "c", source: "Test", player: HIM, date: TO, round: 1 }), undone = undoRecordChange(kept, "c");
  same((undone.world || undone).spaceOwners, world.spaceOwners); same((undone.world || undone).spaceShared, world.spaceShared);
  const able = { ...world, character: { ...world.character, powers: [{ id: "p", name: "Back", act: "back" }] } }, moment = withMoment(able, { id: "m", text: "now", date: TO }), back = backTo({ ...moment, spaceOwners: after.spaceOwners, spaceShared: after.spaceShared }, "m"); same((back.world || back).spaceOwners, world.spaceOwners); same((back.world || back).spaceShared, world.spaceShared);
});
