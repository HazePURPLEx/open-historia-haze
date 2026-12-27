/*! Open Historia — the Vault on the Moon: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { settleSpace } from "../program.js";
import { withHim } from "./him.js";
import { normalizeAge, ageOf } from "./record.js";
import { knows } from "./knows.js";
import { atVault, GIVES, vaultKeyOf, vaultOf, vaultPart, vaultSince, withVaultOpen } from "./vault.js";

const DAY = "2030-03-01", ME = "Zed Smith", when = { date: DAY, round: 3 }, VAULT = { place: "moon", lng: -59, lat: 7.5, key: "Vault Ring" }, RING = { id: "ring-2", name: "Vault Ring", category: "Artifacts", slot: "fingers" };
const world = ({ things = [], vault = VAULT, found = ["Life Support"], more = {} } = {}) => ({
  person: { name: ME, home: "United Kingdom", stats: [], values: {} }, character: { possessions: [{ id: "ring-1", name: "First Ring", category: "Artifacts", slot: "fingers", wearing: true, place: "fingers" }, ...things], identities: [{ name: "The Emperor" }] }, circle: { people: [] }, schedule: { entries: [] },
  hisSpace: { on: DAY, age: { on: DAY, tree: { found: found.map((name) => ({ name, on: "2029-01-01" })) }, fleets: [{ id: "fleet-1", name: "Red Sails", ships: { cruiser: 2 }, at: "earth" }], ...(vault ? { vault } : {}), ...more } },
});
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const play = (from, cuts) => cuts.reduce(({ now, at }, days) => ({ now: settleSpace(now, ME, at, addGameDays(at, days)).world, at: addGameDays(at, days) }), { now: from, at: DAY }).now;
const goes = (w, stay = "open") => withHim(w, { to: "moon", stay }, when);

test("he goes himself with its ring: that day it opens, and faster than light is his", () => {
  const gone = goes(world({ things: [RING] })), there = gone.him.due, once = play(ok(gone), [60]), tree = ageOf(once).tree;
  assert.ok(there > DAY); assert.equal(vaultSince(once), there); assert.equal(vaultSince(once, addGameDays(there, -1)), ""); assert.equal(vaultSince(once, there), there);
  assert.deepEqual(tree.found.filter((one) => GIVES.includes(one.name)), GIVES.map((name) => ({ name, on: there })));
  assert.ok(vaultKeyOf(once).wearing); assert.ok(once.character.possessions.find((one) => one.id === "ring-1").wearing, "the ring he had on stays on");
  assert.deepEqual(ageOf(once).told.filter((row) => row.what === "vault").map(({ on, says }) => [on, says]), [[there, "You opened the Vault"]]);
  for (const cuts of [Array(60).fill(1), [2, 1, 1, 7, 49]]) { const odd = play(ok(gone), cuts); assert.deepEqual(odd.hisSpace, once.hisSpace); assert.deepEqual(odd.character, once.character); }
  // A week there and home again within one skip is as good.
  assert.equal(vaultSince(play(ok(goes(world({ things: [RING] }), "7")), [90])), there);
});
test("without the ring he stands at the door and it stays shut; with it, it opens, by his hand or the next day", () => {
  const there = play(ok(goes(world())), [20]), date = addGameDays(DAY, 20);
  assert.ok(atVault(there, date)); assert.equal(vaultSince(there), ""); assert.equal(withVaultOpen(there, { date }).problem, "It opens only to the Vault Ring."); assert.ok(!knows(there, "Warp One"));
  const given = { ...there, character: { ...there.character, possessions: [...there.character.possessions, { ...RING, name: "The Vault Ring" }] } };
  assert.equal(vaultSince(ok(withVaultOpen(given, { date }))), date); assert.equal(vaultSince(settleSpace(given, ME, date, addGameDays(date, 30)).world), addGameDays(date, 1));
  // It is not his while somebody else has it.
  assert.equal(vaultKeyOf({ ...given, character: { ...given.character, possessions: [{ ...RING, heldBy: "Valeria Thorne" }] } }), null);
  assert.ok(withVaultOpen(ok(withVaultOpen(given, { date })), { date }).problem);
});
test("nobody else finds it: a craft, a crew, his fleet and a base there find nothing, nor does he from home", () => {
  const crafts = [{ id: "a", name: "Skylark", kind: "probe", to: "moon", left: DAY, due: addGameDays(DAY, 4) }, { id: "b", name: "Four", kind: "crew", to: "moon", people: 4, left: DAY, due: addGameDays(DAY, 4) }], start = world({ things: [RING] });
  start.hisSpace = { ...start.hisSpace, craft: crafts, bases: [{ id: "base-1", name: "Halley", place: "moon", since: DAY, people: 6 }] }; start.hisSpace.age.fleets[0].at = "moon";
  const later = play(start, [200]); assert.equal(vaultSince(later), ""); assert.ok(!knows(later, "Warp One")); assert.ok(!JSON.stringify(ageOf(later).told).includes("Vault")); assert.ok(withVaultOpen(start, { date: DAY }).problem);
});
test("a game without one has nothing of it, and one with it is kept, told in his history and undone", () => {
  const none = world({ things: [RING], vault: null }), gone = play(ok(goes(none)), [60]);
  assert.equal(vaultOf(gone), null); assert.equal(vaultSince(gone), ""); assert.ok(!knows(gone, "Warp One")); assert.ok(!("vault" in gone.hisSpace.age)); assert.ok(withVaultOpen(gone, { date: addGameDays(DAY, 60) }).problem);
  assert.deepEqual(normalizeAge({ vault: VAULT }), { vault: VAULT }); assert.equal(vaultOf(world({ vault: { place: "nowhere", lng: 1, lat: 1 } })), null);
  const start = play(ok(goes(world())), [20]), date = addGameDays(DAY, 20), given = { ...start, character: { ...start.character, possessions: [...start.character.possessions, RING] } }, open = ok(withVaultOpen(given, { date }));
  assert.deepEqual(vaultPart.moved(ageOf(given), ageOf(open)), ["The Vault stands open"]);
  const kept = withRecordChange(given, open, { source: "You (Space)", date, round: 3, player: ME }), done = undoRecordChange(kept, kept.recordChanges.at(-1).id), back = done.world || done;
  assert.equal(vaultSince(kept), date); assert.equal(vaultSince(back), ""); assert.ok(!knows(back, "Warp One")); assert.ok(!vaultKeyOf(back).wearing);
});
test("from the day it opens he knows which star Nova Prime is, and not a day before", async () => {
  const { knowsNova } = await import("./nova.js"), gone = goes(world({ things: [RING] })), there = gone.him.due, later = play(ok(gone), [60]);
  assert.equal(knowsNova(later, addGameDays(there, -1)), false); assert.equal(knowsNova(later, there), true); assert.equal(knowsNova(play(ok(goes(world())), [60]), addGameDays(DAY, 60)), false);
});
