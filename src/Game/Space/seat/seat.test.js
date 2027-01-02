/*! Open Historia — tests of the seat © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { comes, freeMouse, givesWay, isComing, keyTo, onMouseLost, onSeat, overtaken, overWorld, seatNow, setMode, takeSeat } from "./seat.js";

test("M goes to the map and back, Tab to his menus and back", () => {
  assert.deepEqual(["in", "menus", "map"].map((mode) => keyTo("KeyM", mode)), ["map", "map", "in"]);
  // (On the map his menus are there already: the key is the page's own.)
  assert.deepEqual(["in", "menus", "map"].map((mode) => keyTo("Tab", mode)), ["menus", "in", ""]); assert.equal(keyTo("KeyW", "in"), "");
});
test("one seat at a time, and who left it can't change it", () => {
  let told = 0; const stop = onSeat(() => { told += 1; }); setMode("map"); assert.equal(seatNow(), null);
  const leaveShip = takeSeat({ kind: "ship" }); setMode("map"); setMode("map"); setMode("elsewhere"); assert.equal(seatNow().mode, "map"); assert.equal(told, 2);
  const leaveFoot = takeSeat({ kind: "foot" }); assert.deepEqual([seatNow().kind, seatNow().mode], ["foot", "in"]); leaveShip(); assert.equal(seatNow().kind, "foot"); leaveFoot(); assert.equal(seatNow(), null); stop();
});
test("what he goes to next is made while he stays where he is, and has the seat only once it stands", () => {
  const ship = { kind: "ship" }, foot = { kind: "foot" }, leaveShip = takeSeat({ kind: "ship", mine: ship }), here = comes(), also = comes(); assert.ok(isComing()); assert.equal(seatNow().mine, ship); assert.ok(!overtaken(ship) && !overtaken(foot));
  // (Called off, twice told: it counts once.)
  also(); also(); assert.ok(isComing()); here(); assert.ok(!isComing());
  const leaveFoot = takeSeat({ kind: "foot", mine: foot }); assert.ok(overtaken(ship)); leaveShip(); assert.equal(seatNow().mine, foot); leaveFoot(); assert.equal(seatNow(), null); assert.ok(!overtaken(ship));
});
test("where a picture takes long it gives way to what is being made, and otherwise never", () => {
  const drawn = (each, coming) => { const skips = givesWay(), off = coming ? comes() : () => {}; let now = 1000, many = 0; skips(now); while (now < 11000) { if (skips(now)) now += 16; else { many += 1; now += each; } } off(); return many; };
  assert.equal(drawn(16, true), drawn(16, false)); assert.equal(drawn(300, false), 34); const less = drawn(300, true); assert.ok(less >= 10 && less <= 12, String(less));
});
test("no key of his leaves the small menu or the maps of the Earth, and whoever keeps his place is told where he stands", () => {
  assert.deepEqual(["pause", "earth"].flatMap((mode) => [keyTo("KeyM", mode), keyTo("Tab", mode)]), ["", "", "", ""]);
  let at = { x: 1 }; const leave = takeSeat({ kind: "foot", spot: () => at }); for (const mode of ["pause", "earth"]) { setMode(mode); assert.equal(seatNow().mode, mode); } at = { x: 2 }; assert.deepEqual(seatNow().spot(), { x: 2 }); leave();
  const ship = takeSeat({ kind: "ship" }); assert.equal(seatNow().spot(), null); ship();
});
test("the mouse the browser takes back on Escape is told of once, and never when the game gave it back or he went to another window", () => {
  let hear = null, lost = 0, front = true; const page = { pointerLockElement: null, hasFocus: () => front, exitPointerLock() { this.pointerLockElement = null; }, addEventListener: (_, take) => { hear = take; }, removeEventListener: () => { hear = null; } }, stop = onMouseLost(() => { lost += 1; }, page);
  const lock = () => { page.pointerLockElement = {}; hear(); }, lose = () => { page.pointerLockElement = null; hear(); hear(); };
  lock(); lose(); assert.equal(lost, 1); lock(); freeMouse(page); hear(); hear(); assert.equal(lost, 1);
  // (Taken and given back before the page hears of either.)
  page.pointerLockElement = {}; freeMouse(page); hear(); hear(); assert.equal(lost, 1); lock(); front = false; lose(); assert.equal(lost, 1); front = true; lock(); lose(); assert.equal(lost, 2); stop(); assert.equal(hear, null);
});
test("Escape never takes him out of what he plays: whoever takes the seat says only what it shuts first", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8"), seat = read("./useSeat.js"); assert.match(seat, /else if \(!shuts\?\.\(\) && may\) setMode\("pause"\)/);
  for (const file of ["../fly/Flight.jsx", "../fly/FleetFlight.jsx", "../stations/StationWalk.jsx", "../cities/CityWalk.jsx", "../walk/Walk.jsx", "../aboard/Aboard.jsx", "../made/join/InCity.jsx"]) { const text = read(file); assert.doesNotMatch(text, /onEsc|exitPointerLock/, file); assert.match(text, /setMode\("pause"\)|FootScreen/, file); }
});
test("a point round a world is where the maps have it", () => {
  const { lng, lat, high } = overWorld({ x: 0, y: 1100, z: 0 }, 1000); assert.equal(Math.round(lat), 90); assert.ok(Number.isFinite(lng)); assert.ok(Math.abs(high - 1.1) < 1e-9);
  assert.equal(Math.round(overWorld({ x: 5, y: 0, z: 0 }, 1).lng), 90);
});
