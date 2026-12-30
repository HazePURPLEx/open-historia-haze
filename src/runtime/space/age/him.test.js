/*! Open Historia — he goes himself: there, with whom, and back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { normalizeHousehold, settleArrangements } from "../../household.js";
import { lifeOnMap } from "../../lifeOnMap.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { apartOn, dayPlan, normalizeSchedule, settleSchedule, upThereSaid, whereaboutsBlock, withPlan } from "../../schedule.js";
import { settleSpace } from "../program.js";
import { withOrder } from "./fleets.js";
import { himOn, spotsOn, wayFor, whoCanCome, withHim, withHimHome, withHisStay } from "./him.js";
import { heIsOn } from "./whereHe.js";
import { homeOf } from "./homes.js";
import { wayToFly } from "./pilot.js";
import { othersOf } from "./others.js";
import { peoples, youngId } from "./peoples.js";
import { ageOf, withAge } from "./record.js";
import { groundSeen, roomsOn } from "./rooms.js";
import { shipWithHim, withShipLeft } from "./shipStays.js";
import { seenOn } from "./starMap.js";

const DAY = "2030-03-01", ME = "Zed Smith", when = { date: DAY, round: 3 };
const TECHS = ["Orbital Dock", "Lift Engine", "Fusion Engine"];
const world = ({ ships = { cruiser: 2 }, found = TECHS, ...more } = {}) => ({
  person: { name: ME, home: "United Kingdom", at: "Leeds", stats: [], values: {} }, character: { builds: [], identities: [], businesses: [] }, ventures: { ventures: [] }, regionOwnershipOverrides: {}, wars: [],
  circle: { people: [{ id: "mia", name: "Mia Reed", group: "people", stage: "dating", born: "2003-04-05" }, { id: "ana", name: "Ana Cole", group: "people", stage: "met", born: "2001-04-05" }, { id: "kit", name: "Kit Reed", group: "people", born: "2020-04-05" }, { id: "sam", name: "Sam Hart", group: "people", born: "1990-01-01", status: "captured" }, { id: "joe", name: "Joe Lund", group: "people", born: "1990-01-01", status: "dead" }, { id: "una", name: "Una Vance", group: "people", born: "1990-01-01" }] },
  household: { arrangements: [], children: [] },
  schedule: { entries: [{ id: "w", kind: "work", what: "At the office", where: "Leeds", every: "Monday", active: true, from: "2029-01-01" }, { id: "s", kind: "appearance", what: "Radio show", where: "London", every: "Monday", active: true, from: "2029-01-01" }], settings: { home: "The Mill, Leeds" } },
  hisSpace: { on: DAY, age: { on: DAY, tree: { found: found.map((name) => ({ name, on: "2029-01-01" })) }, ...(ships ? { fleets: [{ id: "fleet-1", name: "Red Sails", ships, at: "earth" }] } : {}), colonies: [{ id: "col-1", name: "Ares", place: "mars", spot: 0, since: "2029-06-01", people: 60000, plots: [] }] } },
  ...more,
});
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const skip = (from, at, days) => settleSpace(from, ME, at, addGameDays(at, days)).world;
const play = (from, cuts, start = DAY) => cuts.reduce(({ now, at }, days) => ({ now: skip(now, at, days), at: addGameDays(at, days) }), { now: from, at: start }).now;

test("a date on Mars, and home again: every day of it knows where he is", () => {
  const way = wayFor(world(), "col-1", DAY), gone = ok(withHim(world(), { to: "col-1", along: ["mia"], stay: "7" }, when)), him = himOn(gone, DAY), there = way.arrives, home = him.back.due;
  assert.equal(him.state, "going");
  assert.equal(upThereSaid(gone, DAY), "the ship to Mars");
  assert.equal(upThereSaid(gone, there), "Ares, on Mars");
  assert.equal(upThereSaid(gone, addGameDays(home, -1)), "the ship home");
  assert.equal(upThereSaid(gone, home), "");
  const dated = { ...gone, schedule: withPlan(normalizeSchedule(gone.schedule), { date: there, part: "evening", what: "Dinner with Mia", kind: "date", with: "Mia Reed" }) }, day = dayPlan(dated, there);
  assert.equal(day.where, "Ares, on Mars");
  assert.equal(day.away, null);
  assert.ok(day.items.some((item) => item.what === "Dinner with Mia"));
  assert.match(whereaboutsBlock(dated, there), /Ares, on Mars/);
  assert.deepEqual([addGameDays(DAY, -1), DAY, there, addGameDays(home, -1), home].map((day) => heIsOn(dated, day)), ["earth", "", "mars", "", "earth"]);
  const back = play(dated, [addDays(DAY, home)]);
  assert.equal(ageOf(back).him, null);
  assert.equal(ageOf(back).been.mars, there);
  assert.deepEqual(ageOf(back).told.filter((row) => row.what === "you").map((row) => row.says), ["You reached Ares, on Mars, with Mia Reed", "You are home on the Earth"]);
  assert.equal(dayPlan(back, home).where, dayPlan(world(), home).where);
});
const addDays = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);

test("within the week: over the Earth the same day, and back the same week", () => {
  const w = world({ ships: { flagship: 1 } }), up = ok(withHim(w, { to: "flagship", along: ["mia"], stay: "3" }, when));
  assert.equal(upThereSaid(up, DAY), "the flagship, over the Earth");
  assert.equal(himOn(up, DAY).back.due, addGameDays(DAY, 3));
  assert.equal(himOn(skip(up, DAY, 3), addGameDays(DAY, 3)), null);
  const moon = wayFor(w, "moon", DAY);
  assert.ok(addDays(DAY, moon.arrives) <= 3);
});

test("his work and plans go on where he is; an appearance waits; only a night with who came", () => {
  const gone = ok(withHim(world(), { to: "col-1", along: ["mia"], stay: "open" }, when)), at = himOn(gone, DAY).due;
  let monday = at; while (new Date(`${monday}T00:00:00Z`).getUTCDay() !== 1) monday = addGameDays(monday, 1);
  assert.deepEqual(dayPlan(world(), monday).items.map((one) => one.kind).sort(), ["appearance", "work"]);
  assert.deepEqual(dayPlan(gone, monday).items.map((one) => one.kind), ["work"]);
  const apart = apartOn(gone);
  assert.equal(apart(monday, "Mia Reed"), false);
  assert.equal(apart(monday, "Ana Cole"), true);
  assert.equal(apart(addGameDays(DAY, -1), "Ana Cole"), false);
  assert.equal(apartOn(ok(withHim(world(), { to: "col-1", stay: "lives" }, when)))(monday, "Ana Cole"), false);
  assert.equal(apartOn(world()), null);
});

test("standing nights are kept with who came, and nobody else, till he is home", () => {
  const household = normalizeHousehold({ log: { rows: ["Mia Reed", "Ana Cole"].map((name) => ({ name, total: 4 })) }, arrangements: ["Mia Reed", "Ana Cole"].map((name, n) => ({ id: `a${n}`, with: name, every: "every day", active: true, from: "2029-01-01" })) });
  const nights = (w) => { const { nights: kept } = settleArrangements(household, DAY, addGameDays(DAY, 7), { apart: apartOn(w) }); return ["Mia Reed", "Ana Cole"].map((name) => kept.filter((one) => one.name === name).length); };
  assert.deepEqual(nights(world()), [7, 7]);
  assert.deepEqual(nights(ok(withHim(world(), { to: "col-1", along: ["mia"], stay: "open" }, when))), [7, 0]);
  assert.deepEqual(nights(ok(withHim(world(), { to: "moon", stay: "lives" }, when))).map(Boolean), [true, true]);
});

test("who can come: grown up, alive, free, and somebody he has met", () => {
  assert.deepEqual(whoCanCome(world(), DAY).map((one) => one.name), ["Ana Cole", "Mia Reed"]);
  for (const id of ["kit", "sam", "joe", "una", "nobody"]) assert.ok(withHim(world(), { to: "col-1", along: [id] }, when).problem);
});

test("only with a ship of his own; no rocket is hired", () => {
  assert.match(withHim(world({ ships: null }), { to: "mars" }, when).problem, /ship of your own/);
  assert.equal(withHim(world({ ships: null }), { to: "mars" }, when).world.hisSpace.age.him, undefined);
});

test("aboard the flagship he is wherever it flies", () => {
  const up = ok(withHim(world({ ships: { flagship: 1 } }), { to: "flagship", stay: "lives" }, when)), sent = ok(withOrder(up, ME, "fleet-1", { do: "go", to: "mars" }, when)), leg = ageOf(sent).fleets[0].leg;
  assert.ok(leg, "it set off");
  assert.equal(upThereSaid(sent, addGameDays(leg.left, 1)), "the flagship, on the way to Mars");
  assert.equal(upThereSaid(sent, leg.due), "the flagship, at Mars");
  assert.equal(himOn(play(sent, [400]), addGameDays(DAY, 400)).where, "the flagship, at Mars");
});

test("one skip, or many: the same", () => {
  for (const start of [ok(withHim(world(), { to: "col-1", along: ["mia"], stay: "30" }, when)), ok(withOrder(ok(withHim(world({ ships: { flagship: 1, freighter: 2 } }), { to: "flagship", stay: "90" }, when)), ME, "fleet-1", { do: "trade", from: "earth", to: "col-1" }, when))]) {
    const once = play(start, [200]), many = play(start, [1, 6, 23, 40, 30, 77, 23]);
    assert.deepEqual(ageOf(many).him, ageOf(once).him);
    assert.deepEqual(ageOf(many).been, ageOf(once).been);
    assert.deepEqual(ageOf(many).told, ageOf(once).told);
    for (let n = 0; n < 230; n += 1) assert.equal(upThereSaid(many, addGameDays(DAY, n)), upThereSaid(once, addGameDays(DAY, n)), `day ${n}`);
  }
});

test("home when he says, round when he turns, called off before it leaves", () => {
  const gone = ok(withHim(world(), { to: "col-1", stay: "open" }, when)), mid = addGameDays(DAY, 2), turned = withHimHome(skip(gone, DAY, 2), { date: mid });
  assert.equal(turned.back.due, addGameDays(mid, 2));
  assert.equal(upThereSaid(turned.world, mid), "the ship home");
  assert.deepEqual(ageOf(play(turned.world, [30], mid)).told.filter((row) => row.what === "you").map((row) => row.says), ["You are home on the Earth"]);
  const at = himOn(gone, DAY).due, there = skip(gone, DAY, addDays(DAY, at)), home = withHimHome(there, { date: at });
  assert.ok(home.back.due > at);
  assert.equal(upThereSaid(home.world, home.back.due), "");
  assert.ok(withHimHome(world(), when).problem);
});

test("he stays longer, brings somebody more, and goes on from there", () => {
  const gone = ok(withHim(world(), { to: "col-1", along: ["mia"], stay: "7" }, when)), at = himOn(gone, DAY).due, there = skip(gone, DAY, addDays(DAY, at)), stays = ok(withHisStay(there, { stay: "open", along: ["mia", "ana"] }, { date: at }));
  assert.equal(himOn(stays, at).back, null);
  assert.deepEqual(dayPlan(stays, addGameDays(at, 90)).there.with, ["Mia Reed", "Ana Cole"]);
  const on = ok(withHim(stays, { to: "moon", stay: "open" }, { date: at }));
  assert.equal(upThereSaid(on, at), "the ship to the Moon");
  assert.equal(upThereSaid(on, himOn(on, at).due), "Shackleton Crater, on the Moon");
  assert.deepEqual(spotsOn(world(), "mars", DAY).map((one) => one.name), ["Ares", "Jezero Crater"]);
});

test("Undo puts everybody back, his days with it", () => {
  const gone = withRecordChange(world(), ok(withHim(world(), { to: "col-1", along: ["mia"], stay: "7" }, when)), { source: "You (Space)", date: DAY, round: 3, player: ME }), id = gone.recordChanges.at(-1)?.id || gone.recordChanges[0].id;
  assert.ok(upThereSaid(gone, DAY));
  const undone = undoRecordChange(gone, id), back = undone.world || undone;
  assert.equal(upThereSaid(back, DAY), "");
  assert.equal(ageOf(back).him, null);
});

test("no map of the Earth is asked where Mars is; and a game with nobody up there is as it was", () => {
  const gone = ok(withHim(world(), { to: "col-1", stay: "open" }, when)), at = himOn(gone, DAY).due, asked = [], find = (said) => { asked.push(said); return null; };
  const life = lifeOnMap(gone, at, find);
  assert.ok(!asked.some((said) => /Mars|Ares/.test(said)));
  assert.ok(!life.unplaced.some((one) => /Mars|Ares/.test(one.place)));
  assert.equal(normalizeSchedule(world().schedule).there, undefined);
  const before = world();
  assert.equal(skip(before, DAY, 30).schedule, before.schedule);
});

test("a skip's diary has the days he was there", () => {
  const gone = ok(withHim(world(), { to: "col-1", stay: "7" }, when)), home = himOn(gone, DAY).back.due, settled = settleSchedule(gone, DAY, addGameDays(home, 2), {});
  const diary = normalizeSchedule((settled.world || settled).schedule).diary;
  assert.ok(diary.some((row) => row.where === "Ares, on Mars" && row.status !== "away"));
});

test("a scene is in the room of where he is: a dome on the ground, a cabin on the way and aboard, his own flat on the Earth", () => {
  const w = world(), gone = ok(withHim(w, { to: "col-1", along: ["mia"], stay: "7" }, when)), { due, back } = himOn(gone, DAY), kinds = [addGameDays(DAY, -1), DAY, addGameDays(due, -1), due, back.left, addGameDays(back.due, -1), back.due].map((day) => { const now = roomsOn(gone, day); return `${now.kind} ${now.over}`; });
  assert.deepEqual(kinds, ["earth earth", "ship earth", "ship mars", "ground mars", "ship mars", "ship earth", "earth earth"]);
  assert.equal(roomsOn(gone, due).colony.id, "col-1");
  assert.deepEqual(roomsOn(ok(withHim(world({ ships: { flagship: 1 } }), { to: "flagship", along: [], stay: "3" }, when)), DAY), { kind: "ship", over: "earth", far: false });
  // Whichever room he picks himself on the Earth looks out on what is his.
  assert.deepEqual([groundSeen(w, DAY).place, groundSeen(w, DAY).colony.id, groundSeen({ person: w.person }, DAY)], ["mars", "col-1", { place: "mars", colony: null }]);
  assert.equal(roomsOn({}, DAY).kind, "earth");
  // (Where nothing of his stands he is aboard his ship, not in a home under a dome.)
  assert.equal(roomsOn({ hisSpace: { age: { him: { at: "ganymede", since: DAY, left: addGameDays(DAY, -9), due: addGameDays(DAY, -2), with: [] } } } }, DAY).kind, "ship");
});

test("the first of his at a star may be himself: it is found, he can fly on there, and it is told once", () => {
  const far = "p:r165-3:1", before = world({ found: [...TECHS, "Warp One", "Warp Two", "Warp Three", "Antimatter Power"] }), way = wayFor(before, far, DAY);
  assert.equal(way.problem, undefined); assert.equal(wayToFly(before, far, DAY).problem, undefined);
  const went = ok(withHim(before, { to: far, along: [], stay: "open" }, when)), there = way.arrives > DAY ? skip(went, DAY, diffGameDays(DAY, way.arrives)) : went;
  assert.equal(seenOn(before, "r165-3"), ""); assert.equal(seenOn(there, "r165-3"), way.arrives);
  const rows = ageOf(there).told.filter((row) => row.what === "star"); assert.equal(rows.length, 1); assert.match(rows[0].says, /^Your own ship is the first ship at /);
  const on = ok(withHim(there, { to: "p:r165-3:2", along: [], stay: "open" }, { ...when, date: way.arrives })); assert.equal(ageOf(on).told.filter((row) => row.what === "star").length, 1);
});

test("a star he comes to while his own ship stands somewhere else was not found by that ship", () => {
  const far = "p:r165-3:1", owns = withAge(world({ found: [...TECHS, "Warp One", "Warp Two", "Warp Three", "Antimatter Power"] }), () => ({ pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" } })), left = withShipLeft(owns, "mars", DAY), way = wayFor(left, far, DAY); assert.equal(shipWithHim(owns, DAY), true); assert.equal(shipWithHim(left, DAY), false);
  for (const [from, name] of [[owns, "Your own ship"], [left, "The ship that took you"]]) { const there = skip(ok(withHim(from, { to: far, along: [], stay: "open" }, when)), DAY, diffGameDays(DAY, way.arrives)); assert.deepEqual(ageOf(there).told.filter((row) => row.what === "star").map(({ says }) => says.split(" is the first ship at ")[0]), [name]); }
});

test("whoever lives at the star he comes to himself meets him on that day, in his own ship: the Liss, and a young people", () => {
  const before = world({ found: [...TECHS, "Warp One", "Warp Two", "Warp Three", "Antimatter Power"] }), met = (now) => othersOf(now).filter((one) => one.met).map(({ id }) => id);
  const people = peoples().find((one) => one.n > 1);
  for (const [who, to] of [["liss", homeOf("liss")], [youngId(people), people.world]]) {
    const { arrives } = wayFor(before, to, DAY), went = ok(withHim(before, { to, along: [], stay: "open" }, when)), there = arrives > DAY ? skip(went, DAY, diffGameDays(DAY, arrives)) : went;
    assert.deepEqual(met(before), []); assert.deepEqual(met(there), [who]); assert.equal(othersOf(there)[0].met, arrives);
    // (And nobody is met a second time in the days after.)
    const later = skip(there, arrives, 40); assert.deepEqual(met(later), [who]); assert.equal(ageOf(later).told.filter((row) => ["visit", "young"].includes(row.what)).length, 1);
  }
});
