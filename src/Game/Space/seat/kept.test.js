/*! Open Historia — tests of the place in space a game keeps © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { keepFor, keptFor, onKept, stillThere, whereHeWas } from "./kept.js";

const DAY = "2030-01-01", NOTHING = { open: false, view: "", at: null, plays: null }, store = () => { const all = new Map(); return { all, getItem: (key) => all.get(key) ?? null, setItem: (key, value) => all.set(key, value) }; };
const him = (at) => ({ at, with: [], since: "2029-12-20", from: "", left: "2029-12-19", due: "2029-12-20", back: null });
const colony = { id: "colony-1", name: "Tranquility", place: "moon", site: "Tranquility", spot: { lng: 26.4, lat: 1.9 }, since: "2029-01-01", people: 5000, plots: [{ at: 0, what: "homes", since: "2028-06-01", on: "2028-12-01" }] };
const world = (more = {}) => ({ hisSpace: { on: DAY, age: { on: DAY, colonies: [colony], him: him("moon"), pilot: { ships: [{ id: "own-1", kind: "orionis", on: "2029-01-01" }], flies: "own-1", at: { place: "moon", lng: 23.9, lat: 1.1, landed: true } }, ...more } } });

test("each game keeps its own place, tells who listens, and writes nothing where nothing changed", () => {
  const box = store(); let told = 0; const stop = onKept(() => { told += 1; });
  assert.deepEqual(keptFor("a", box), NOTHING); keepFor("a", { open: true, at: { level: 1, star: "sun", place: "moon" } }, box); keepFor("a", { open: true }, box);
  keepFor("a", { plays: { as: "walk", id: "colony-1", spot: { x: 1, y: 0, z: 2, turn: 0, up: 0 } } }, box); assert.equal(told, 2); stop();
  assert.equal(keptFor("a", box).at.place, "moon"); assert.equal(keptFor("a", box).plays.spot.z, 2); assert.equal(keptFor("a", box), keptFor("a", box)); assert.deepEqual(keptFor("b", box), NOTHING);
  assert.deepEqual(JSON.parse([...box.all.values()][0]), keptFor("a", box)); keepFor("a", { plays: null }, box); assert.equal(keptFor("a", box).plays, null);
});
test("what can't be read keeps nothing, and a store that is full loses nothing of this sitting", () => {
  const broken = (raw) => ({ getItem: () => raw, setItem: () => { throw new Error("full"); } });
  assert.deepEqual(keptFor("c", broken("{")), NOTHING); assert.deepEqual(keptFor("d", broken('{"open":1,"at":{"level":9},"plays":{"as":"throne"}}')), NOTHING); keepFor("e", { open: true }, broken(null)); assert.equal(keptFor("e").open, true);
});
test("he goes back only to what the save still has him at", () => {
  const walk = { as: "walk", id: "colony-1" }, ship = { as: "ship", id: "" };
  assert.equal(stillThere(world(), DAY, walk), true); assert.equal(stillThere(world(), DAY, ship), true); assert.equal(stillThere(world(), DAY, null), false); assert.equal(stillThere(null, DAY, ship), false);
  assert.equal(stillThere(world({ him: him("mars") }), DAY, walk), false); assert.equal(stillThere(world({ colonies: [] }), DAY, walk), false);
  for (const as of ["fleet", "weapon", "station", "city", "aboard"]) assert.equal(stillThere(world(), DAY, { as, id: "gone" }), false, as);
  const fleet = (leg) => world({ fleets: [{ id: "fleet-1", name: "First", at: "mars", ships: { scout: 3 }, leg }] }), flies = { as: "fleet", id: "fleet-1" };
  assert.equal(stillThere(fleet({ from: "mars", to: "moon", left: "2029-12-20", due: "2030-02-01", engine: "torch" }), DAY, flies), true); assert.equal(stillThere(fleet(null), DAY, flies), false);
});
test("a game opens in space where he is up there or was looking at it, and on the Earth's own maps otherwise", () => {
  const none = { open: false, at: null, plays: null }, home = world({ him: null, pilot: null });
  assert.deepEqual(whereHeWas(world(), DAY, none), { place: "moon" });
  assert.equal(whereHeWas(home, DAY, none), null); assert.equal(whereHeWas(null, DAY, none), null);
  assert.deepEqual(whereHeWas(home, DAY, { ...none, open: true, at: { level: 2, star: "sun", place: "", region: 0 } }), { level: 2, star: "sun", region: 0 });
  assert.deepEqual(whereHeWas(home, DAY, { ...none, open: true, at: { level: 1, star: "sun", place: "mars", region: 0 } }), { place: "mars" });
  // (The very place, also where he himself is somewhere else up there; and not one that is gone.)
  const on = (more) => ({ ...none, open: true, at: { level: 1, star: "sun", place: "mars", region: 0, ...more } });
  assert.deepEqual(whereHeWas(world(), DAY, on()), { place: "mars" }); assert.deepEqual(whereHeWas(world(), DAY, on({ level: 0, spot: "tharsis" })), { place: { place: "mars", spot: "tharsis" } });
  assert.deepEqual(whereHeWas(world(), DAY, on({ level: 0, place: "moon", colony: "colony-1" })), { place: { colony: "colony-1" } }); assert.deepEqual(whereHeWas(world(), DAY, on({ level: 0, colony: "gone" })), { place: "mars" });
});
test("nothing that happens takes him off the map of space: only he goes back to the Earth", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8"), map = read("../SpaceMap.jsx");
  // What shuts it there: coming down on the Earth himself, and his own way back to it.
  assert.doesNotMatch(map, /onUp:|onClose\(\);/); assert.doesNotMatch(read("../useSpaceSaid.js"), /onUp/);
  const time = read("../../GameUI/time.jsx"); assert.equal(time.match(/shutSpace\(\)/g).length, 3); assert.match(time, /if \(asked && bounds\) shutSpace\(\)/); assert.match(time, /what === "home" && !himOn\([^\n]*shutSpace\(\)/);
});
