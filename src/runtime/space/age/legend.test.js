/*! Open Historia — his great days up there, and what he makes of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf } from "../../character.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { settleSpace } from "../program.js";
import { choicesFor, holidayNames, homeNamed, legendNews, spotsFor, stoneSaid, withHoliday, withLeftAlone, withStone } from "./legend.js";
import { calledOf, greatDay, hisRenown, legendMood, legendOf, undecided } from "./legendKept.js";
import { LEGEND_MOST, legendPiece } from "./legendTold.js";
import { homesOf } from "./news.js";
import { peoples, youngId } from "./peoples.js";
import { ageOf, withAge } from "./record.js";
import { spaceLine } from "./spaceLine.js";
import { himOn, withHim, withStood } from "./him.js";
import { withOfficer } from "./names.js";
import { fliesRound, withOwnTrip } from "./pilot.js";
import { nameBy } from "./named.js";
import { officersFor } from "./officers.js";

const HIM = "Zed Smith", DAY = "2036-01-02", when = (date) => ({ date, round: 1 }), json = (value) => JSON.parse(JSON.stringify(value));
const found = ["Orbital Dock", "Cruisers", "Lift Engine", "Fusion Torch", "Ark Ships", "Warp One"].map((name) => ({ name, on: "2030-01-01" }));
const game = (rules = {}, age = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 4e11 } },
  character: { settings: { fortuneStat: "fortune" }, born: "1990-01-01" }, science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land"].map((name) => ({ name, date: "2020-01-01" })) },
  builtInRules: rules, circle: { people: [] },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, craft: [], bases: [{ id: "base-1", name: "First Light", place: "mars", since: "2034-05-06", people: 40 }], age: { on: DAY, tree: { found, going: [] }, been: { moon: "2033-03-04" }, stars: { sun: {}, "tau-ceti": { seen: "2035-07-08" } }, worlds: { mars: { first: { green: "2035-09-10" } } }, fleets: [{ id: "fleet-1", name: "Home Guard", colour: "gold", ships: { cruiser: 4 }, at: "earth" }], ...age } },
});
const run = (from, start, end, step = 9999) => { let next = from, at = start; while (at < end) { const day = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = settleSpace(next, HIM, at, day).world; at = day; } return next; };
const LATER = "2036-02-20", later = (more = {}, age = {}) => run(game(more, age), DAY, LATER), ids = (world) => legendOf(world).map(({ id }) => id);

test("every great day is kept once, in order, and those of before are found too", () => {
  const world = later(); assert.deepEqual(ids(world), ["first:moon", "first:mars", "star:tau-ceti", "green:mars"]);
  assert.ok(greatDay(world, "first:moon").mine); assert.ok(!greatDay(world, "first:mars").mine); assert.deepEqual(ids(run(world, LATER, "2037-02-20")), ids(world));
  assert.deepEqual(legendOf(json(world)), legendOf(world)); assert.equal(undecided(world).length, 4);
});
test("one long skip and many short ones come to the same", () => {
  const put = withHoliday(withStone(later(), HIM, "first:mars", { kind: "arch", of: "people" }, when(LATER)).world, "green:mars", { name: "Leaf Day" }, when(LATER)).world;
  assert.deepEqual(ageOf(run(put, LATER, "2038-03-01", 30)).legend, ageOf(run(put, LATER, "2038-03-01")).legend); assert.deepEqual(ageOf(run(put, LATER, "2038-03-01", 30)).told, ageOf(run(put, LATER, "2038-03-01")).told);
});
test("what they call him comes of his greatest day, and how well he is known of all of them", () => {
  const world = later(); assert.ok(calledOf(world)); const { value, why } = hisRenown(world); assert.equal(value, 20 + 4 * 2); assert.equal(why.reduce((sum, { by }) => sum + by, 0), value);
  assert.equal(calledOf(game({}, { been: {}, stars: {}, worlds: {} })), "");
});
test("a monument is paid for, stands where it happened, once, and Undo takes all of it back", () => {
  const world = later(), one = greatDay(world, "first:mars"), [spot] = spotsFor(world, one, LATER); assert.equal(spot.name, "First Light");
  const did = withStone(world, HIM, "first:mars", { kind: "arch", of: "you" }, when(LATER)), done = withRecordChange(world, did.world, { source: "You (Space)", date: LATER, round: 1, player: HIM }); assert.ok(!did.problem);
  const back = undoRecordChange(done, done.recordChanges.at(-1).id).world; assert.deepEqual(json(ageOf(back)), json(ageOf(world))); assert.equal(fortuneOf(back), fortuneOf(world));
  assert.equal(fortuneOf(world) - fortuneOf(done), 1e7); assert.equal(stoneSaid(done, greatDay(done, "first:mars")), "An arch for you"); assert.equal(homeNamed(done, greatDay(done, "first:mars").stone.at, LATER), "First Light");
  assert.equal(hisRenown(done).value - hisRenown(world).value, 6); assert.ok(withStone(done, HIM, "first:mars", {}, when(LATER)).problem); assert.ok(!withStone(done, HIM, "green:mars", {}, when(LATER)).problem);
});
test("without the money nothing is put up, and at a price of nothing it costs nothing", () => {
  const poor = later(); const none = { ...poor, person: { ...poor.person, values: { fortune: 5 } } }; const tried = withStone(none, HIM, "first:mars", {}, when(LATER)); assert.ok(tried.problem); assert.equal(tried.world, none);
  const free = later({ "l-stone": "" }); assert.equal(fortuneOf(withStone(free, HIM, "first:mars", {}, when(LATER)).world), fortuneOf(free));
});
test("one of whoever did it makes them more loyal and better known; one of himself is remembered", () => {
  const [one] = officersFor(game(), "fleet-1", DAY), led = withOfficer(game(), HIM, "fleet-1", one.id, when(DAY)).world, world = run(withAge(led, () => ({ stars: { sun: {} } })), DAY, LATER);
  const seen = withAge(world, (age) => ({ legend: age.legend.map((row) => (row.id === "green:mars" ? { ...row, who: [one.id] } : row)) })), who = choicesFor(seen, greatDay(seen, "green:mars"));
  assert.deepEqual(who.map(({ of }) => of), [one.id, "you", "people"]);
  const theirs = withStone(seen, HIM, "green:mars", { of: one.id }, when(LATER)).world, his = withStone(seen, HIM, "green:mars", { of: "you" }, when(LATER)).world, loyal = (at) => nameBy(at, one.id).loyal;
  assert.equal(loyal(theirs) - loyal(seen), 8); assert.equal(loyal(his) - loyal(seen), -6);
  assert.ok(holidayNames(seen, greatDay(seen, "green:mars"))[0].startsWith(one.name.split(" ").at(-1)));
});
test("a holiday, and a monument to those who live there, make them like him better, never past what the rules say", () => {
  let world = later(); assert.deepEqual(legendMood(world, "base-1", LATER), { days: 0, stones: 0 });
  for (const id of ids(world)) world = withHoliday(world, id, { name: `Day of ${id}` }, when(LATER)).world; assert.equal(legendMood(world, "base-1", LATER).days, 9);
  world = withStone(world, HIM, "first:mars", { of: "people" }, when(LATER)).world; assert.equal(legendMood(world, "base-1", LATER).stones, 5); assert.equal(legendMood(world, "base-1", "2046-06-01").stones, 0); assert.equal(legendMood(world, "elsewhere", LATER).stones, 0);
  const one = withHoliday(world, "first:mars", {}, when(LATER)).world; assert.equal(greatDay(one, "first:mars").yearly, null);
});
test("one that is left alone waits no longer, and he can still come back to it", () => {
  const left = withLeftAlone(later(), "first:mars", when(LATER)).world; assert.equal(undecided(left).length, 3); assert.ok(!withStone(left, HIM, "first:mars", {}, when(LATER)).problem);
});
test("the colonies talk of a monument once, and of a holiday the first time they keep it", () => {
  let world = withStone(later(), HIM, "first:mars", { kind: "flame" }, when(LATER)).world; world = withHoliday(world, "first:mars", { name: "Landing Day" }, when(LATER)).world; const homes = (day) => homesOf(world, day);
  assert.match(legendNews(world, homes("2036-03-01"), "2036-03-01").says, /a flame for you/); assert.equal(legendNews(world, homes("2036-04-20"), "2036-04-20"), null);
  assert.match(legendNews(world, homes("2036-05-20"), "2036-05-20").says, /First Light kept Landing Day for the first time/); assert.equal(legendNews(world, homes("2037-05-20"), "2037-05-20"), null);
});
test("the AI is told one short line, and nothing before there is a great day", () => {
  assert.equal(legendPiece(game({}, { been: {}, stars: {}, worlds: {} })), ""); const world = withHoliday(later(), "first:mars", { name: "Landing Day" }, when(LATER)).world, text = legendPiece(world);
  assert.match(text, /^What his people remember: .*Landing Day, every 6 May in all his colonies\. $/); assert.ok(text.length <= LEGEND_MOST); assert.ok(spaceLine(world, HIM, { date: LATER }).includes(text.trim()));
});
test("the first people he meets, and the first of the young ones, are great days, and the AI isn't told", () => {
  const [one, two] = peoples(), others = { liss: { kind: "power", knows: "met", seen: "2035-02-01", met: "2035-11-01", marks: [] }, [youngId(two)]: { kind: "young", knows: "met", seen: "2035-12-03", met: "2035-12-03" }, [youngId(one)]: { kind: "young", knows: "met", seen: "2035-12-02", met: "2035-12-02" } };
  const met = (more) => later({}, { signs: { visit: { on: "2035-11-01", name: "First Light" } }, ...more }), world = met({ others }), days = legendOf(world).filter(({ what }) => what === "met");
  assert.deepEqual(days.map(({ id, on }) => [id, on]), [["met:liss", "2035-11-01"], ["met:young", "2035-12-02"]]); assert.equal(days[0].says, "You first spoke with the Liss"); assert.ok(days[1].says.includes(one.name)); assert.equal(days[0].place, "mars");
  assert.equal(calledOf(world), "The first to meet the Liss"); assert.equal(spotsFor(world, days[0], LATER)[0].name, "First Light"); assert.equal(holidayNames(world, days[0]).length, 3);
  assert.equal(legendPiece(world), legendPiece(met({}))); assert.deepEqual(ids(run(world, LATER, "2037-02-20")).filter((id) => id.startsWith("met")), ["met:liss", "met:young"]);
  const seen = later({}, { others: { liss: { ...others.liss, knows: "seen", met: "" } } }); assert.ok(!ids(seen).includes("met:liss"));
});

// (After a crew of his was there, so that he isn't the first of all.)
const CREW = { id: "craft-1", kind: "crew", name: "Dawn", people: 3, to: "moon", left: "2034-01-01", due: "2034-01-05", back: { left: "2034-01-10", due: "2034-01-14" } };
const crewed = () => { const world = run(game({}, { been: {}, stars: { sun: {} }, worlds: {}, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" } }), DAY, LATER); return { ...world, hisSpace: { ...world.hisSpace, craft: [CREW] } }; };
const nextDay = (world, date) => { const to = addGameDays(date, 1); return { world: settleSpace(world, HIM, date, to).world, to }; };
const flownThere = () => { const { world, due } = withOwnTrip(crewed(), "moon", when(LATER)), there = settleSpace(world, HIM, LATER, due).world; assert.equal(fliesRound(there, due), "moon"); return { ...nextDay(there, due), due }; };
test("a world he has only flown to is reached, and stood on from the day he gets out", () => {
  const { world, to, due } = flownThere(), row = greatDay(world, "you:moon"); assert.equal(row.says, "You reached the Moon yourself"); assert.equal(row.on, due); assert.ok(row.over); assert.equal(ageOf(world).stood.moon, undefined);
  const only = (from) => withAge(from, (age) => ({ legend: age.legend.filter(({ id }) => id === "you:moon") })); assert.match(legendPiece(only(world)), /remember: he reached the Moon \(/); assert.equal(calledOf(only(world)), "The one who reached the Moon");
  assert.equal(withStood(world, "mars", to), world); const out = withStood(world, "moon", to); assert.equal(ageOf(out).stood.moon, to); assert.equal(withStood(out, "moon", addGameDays(to, 3)), out);
  const after = nextDay(out, to).world, stood = greatDay(after, "you:moon"); assert.equal(stood.says, "You stood on the Moon yourself"); assert.equal(stood.on, to); assert.ok(!stood.over); assert.match(legendPiece(only(after)), /remember: he stood on the Moon \(/); assert.equal(calledOf(only(after)), "The one who stood on the Moon");
  assert.deepEqual(ids(after), ids(world));
});
test("one with a holiday of its own stays the day it was", () => {
  const { world, to } = flownThere(), kept = withHoliday(world, "you:moon", { name: "Visit Day" }, when(to)); assert.equal(kept.problem, undefined); const after = nextDay(withStood(kept.world, "moon", to), to).world;
  assert.equal(greatDay(after, "you:moon").says, "You reached the Moon yourself"); assert.equal(greatDay(after, "you:moon").on, greatDay(world, "you:moon").on);
});
test("one he went to himself, to stay there, he has stood on; what an older save says stays", () => {
  const gone = withHim(crewed(), { to: "moon" }, when(LATER)), due = gone.him.due, there = nextDay(settleSpace(gone.world, HIM, LATER, due).world, due).world; assert.equal(himOn(there, due).state, "there");
  assert.equal(greatDay(there, "you:moon").says, "You stood on the Moon yourself"); assert.equal(ageOf(there).stood.moon, due);
  const old = withAge(there, () => ({ stood: {} })); assert.equal(greatDay(nextDay(old, addGameDays(due, 1)).world, "you:moon").says, "You stood on the Moon yourself");
});
