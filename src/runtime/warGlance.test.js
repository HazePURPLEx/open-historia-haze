/*! Open Historia — a war at one look: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/warGlance.test.js
// On hisArmy.test.js's small made-up map: Small lies between Big and Friend, and he lives in Far, out to sea.
import test from "node:test";
import assert from "node:assert/strict";
import { runDays } from "./countryDays.js";
import { addGameDays } from "./gameDates.js";
import { withWarOrder } from "./hisPart.js";
import { normalizeForces } from "./warForces.js";
import { lastSkipIn, warGlance } from "./warGlance.js";
import { landOf } from "./warLand.js";
import { normalizeWarOrders } from "./warOrders.js";
import { normalizeWarRecords } from "./warRecord.js";
import { landLost } from "./wars.js";
import { isHisWar, warEnd, warsChanged } from "./warsTold.js";

const square = (id, x, y, owner) => ({ properties: { id, name: `${owner} ${id}`, owner }, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } });
const rows = [];
for (let x = 0; x < 12; x += 1) for (let y = 0; y < 3; y += 1) rows.push(square(`${x}-${y}`, x, y, x < 5 ? "Big" : x < 8 ? "Small" : "Friend"));
rows.push(square("far", 40, 0, "Far"));
const cities = [["Bigton", 1.5, 1.5], ["Smallton", 6.5, 1.5], ["Friendton", 10.5, 1.5], ["Farton", 40.5, 0.5]].map(([name, lng, lat]) => ({ name, lng, lat, population: 1000, capital: true }));
const land = landOf({ features: rows }, cities), START = "2016-03-01", DAY = addGameDays(START, 10), ME = "Zed Smith";
const army = (size, quality = 50, more = {}) => ({ size, quality, reach: 10, condition: 100, called: 0, ...more });
const actor = (name, leader = `${name}'s leader`) => ({ polityKey: name, politicalSystem: { type: "republic" }, government: { headOfState: leader, approval: 50, stability: 60 }, leader: { name: leader } });
const world = ({ leads = "", home = "Far", guards = 0, forces = {}, ...more } = {}) => ({
  person: { name: ME, home, stats: [], values: {} }, regionOwnershipOverrides: Object.fromEntries(rows.map(({ properties }) => [properties.id, properties.owner])), regionSovereigntyOverrides: {},
  politicalActors: { schemaVersion: 6, byPolity: Object.fromEntries(["Big", "Small", "Friend", "Far"].map((name) => [name, actor(name, name === leads ? ME : undefined)])) },
  forces: { Big: army(100), Small: army(30), Friend: army(60), Far: army(500, 80), ...forces }, character: { builds: [], identities: [], businesses: [] }, circle: { people: [] },
  ventures: { ventures: guards ? [{ id: "g", name: "Zed Guard", kind: "security", stage: "growing", staff: guards, audience: 5 }] : [] },
  wars: [{ id: "w", title: "The Border War", status: "active", sideA: ["Big"], sideB: ["Small"], startedDate: START }], ...more,
});
const play = (from, days, date) => {
  const next = JSON.parse(JSON.stringify(runDays(from, { from: date, to: addGameDays(date, days), land, given: {} }).world));
  next.wars = normalizeWarRecords(next.wars); next.forces = normalizeForces(next.forces); next.warOrders = normalizeWarOrders(next.warOrders);
  return next;
};
const begun = (more) => play(world(more), 10, START), when = (date = DAY) => ({ date, player: ME });
const look = (w, date) => warGlance(w, land, w.wars[0], when(date)), lost = (w, side) => landLost(w, land, w.wars[0])[side].lost;
const doIt = (w, date) => look(w, date).best.orders.reduce((now, row) => { const done = withWarOrder(now, { war: w.wars[0].id, ...row }, { date, player: ME }); assert.equal(done.problem || "", ""); return done.world; }, w);

test("it says who is stronger, what each does, and whose orders count", () => {
  const w = begun({ leads: "Small", forces: { Big: army(40), Small: army(100) } }), seen = look(w, DAY);
  assert.equal(seen.mine, 1);
  assert.deepEqual([seen.tells.country, seen.tells.how, seen.tells.leads], ["Small", "leads", true]);
  assert.match(seen.odds, /^Small is (far|much|a little) stronger than Big where they fight\.$/);
  assert.deepEqual(seen.sides.map(({ who, does }) => [who, does]), [["Big", "attack"], ["Small", "hold"]]);
  assert.ok(seen.sides[1].part > 0.5 && Math.abs(seen.sides[0].part + seen.sides[1].part - 1) < 1e-9);
  assert.deepEqual(seen.doing, ["Big attacks, but isn't strong enough to get through.", "Small holds, and doesn't attack."]);
});

test("the order it gives does what it says", () => {
  const w = begun({ leads: "Small", forces: { Big: army(40), Small: army(100) } });
  assert.equal(look(w, DAY).best.do, "attack");
  const told = doIt(w, DAY);
  // (Given, it is not asked for again, and the page can say what was given.)
  assert.deepEqual([look(told, DAY).best, look(told, DAY).order.do], [null, "attack"]);
  assert.ok(lost(play(told, 40, DAY), 0) > lost(play(w, 40, DAY), 0));
});

test("an army with nobody to beat is told to hold, and one too weak to win isn't sent in", () => {
  const w = begun({ leads: "Big", forces: { Big: army(30), Small: army(200) } }), seen = look(w, DAY);
  assert.deepEqual([seen.mine, seen.best.do, seen.best.label], [0, "hold", "Hold"]);
  const strong = begun({ leads: "Big", forces: { Big: army(300), Small: army(30) } });
  assert.deepEqual([look(strong, DAY).best.label, look(strong, DAY).best.orders], ["Keep attacking", undefined]);
});

test("nobody goes into a country with nuclear weapons", () => {
  // (Which those are is the game's own list, by name: Big is France here.)
  const named = (value) => JSON.parse(JSON.stringify(value).replaceAll("Big", "France")), ground = landOf(named({ features: rows }), named(cities));
  const w = named(begun({ leads: "Small", forces: { Big: army(20), Small: army(200) } })), { best } = warGlance(w, ground, w.wars[0], when());
  assert.deepEqual([best.label, best.orders], ["Hold", undefined]);
  assert.match(best.why, /^France has nuclear weapons/);
});

test("a war that isn't his, and one that is over or on hold, asks nothing of him", () => {
  const w = begun(), seen = look(w, DAY);
  assert.deepEqual([seen.mine, seen.tells, seen.best], [-1, null, null]);
  assert.ok(seen.odds);
  assert.equal(warGlance(w, land, { ...w.wars[0], status: "ended" }, when()), null);
  const quiet = warGlance(w, land, { ...w.wars[0], status: "ceasefire" }, when());
  assert.deepEqual([quiet.odds, quiet.doing, quiet.best], ["", [], null]);
  // Without the ground it is fought over, only what needs none.
  assert.deepEqual([warGlance(w, null, w.wars[0], when()).sides, warGlance(w, null, w.wars[0], when()).best], [null, null]);
  assert.equal(warGlance(w, land, {}, when()), null);
});

test("somebody who lives there and leads nobody is asked for what he has, and only then", () => {
  assert.equal(look(begun({ home: "Small" }), DAY).best, null);
  const w = begun({ home: "Small", guards: 4000 }), seen = look(w, DAY);
  assert.deepEqual([seen.mine, seen.tells, seen.best.do, seen.best.orders], [1, null, "send", [{ do: "send", country: "Small", name: "all" }]]);
  assert.equal(look(doIt(w, DAY), DAY).best, null);
});

test("what the last skip brought, and who won, are said", () => {
  const w = begun({ leads: "Small", forces: { Big: army(40), Small: army(100) } }), told = doIt(w, DAY), later = play(told, 20, DAY), to = addGameDays(DAY, 20);
  later.whatChanged = { from: DAY, to };
  assert.match(lastSkipIn(later, later.wars[0]).lines[0], lost(later, 0) ? /^Small took / : /^No place changed hands\.$/);
  assert.equal(lastSkipIn(w, w.wars[0]), null);
  // A skip in which no ground changed hands is not silent where the war is his, and is where it isn't.
  const still = play(w, 5, DAY);
  assert.match(warsChanged(w, still, { player: ME })[0], /^The Border War: no place changed hands\. /);
  assert.deepEqual(warsChanged(w, still, { player: "Somebody Else" }), []);
  assert.deepEqual([isHisWar(w, w.wars[0], ME), isHisWar(w, w.wars[0], "Somebody Else")], [true, false]);
  assert.equal(warEnd({ ...later.wars[0], status: "ended", outcome: { lost: ["Big"] } }).startsWith("Small won."), true);
  assert.equal(warEnd({ ...later.wars[0], status: "ended", outcome: { lost: [] } }), "");
});
