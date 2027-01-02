import assert from "node:assert/strict";
import test from "node:test";
import { createKept } from "./kept.js";

const items = [{ id: "gun", sort: "weapon" }, { id: "scan", sort: "tool" }, { id: "bolt", sort: "power" }];
test("tools lie first, then weapons, then powers, with the empty hands at the top", () => { const k = createKept({ items }); assert.deepEqual(k.ring.map((one) => one?.id || ""), ["", "scan", "gun", "bolt"]); });
test("the wheel gives what the mouse points at when it is let go, and nothing when it has hardly moved", () => {
  const k = createKept({ items }); k.opens(); k.points(4, 4); assert.equal(k.at, -1); k.shuts(); assert.equal(k.now, null);
  k.opens(); k.points(60, 0); assert.equal(k.at, 1); k.shuts(); assert.equal(k.now.id, "scan"); k.opens(); k.points(0, 60); k.shuts(); assert.equal(k.now.id, "gun"); k.opens(); k.points(0, -400); k.points(0, 10); k.shuts(); assert.equal(k.now, null);
});
test("a wheel that is shut without picking changes nothing", () => { const k = createKept({ items }); k.opens(); k.points(60, 0); assert.equal(k.shuts(false), false); assert.equal(k.now, null); assert.equal(k.at, -1); });
test("the number puts it away again, back gives what he held before, and the mouse wheel goes round", () => {
  const k = createKept({ items }); k.nth(2); assert.equal(k.now.id, "gun"); k.nth(1); k.back(); assert.equal(k.now.id, "gun"); k.nth(2); assert.equal(k.now, null); k.step(-1); assert.equal(k.now.id, "bolt"); k.step(1); assert.equal(k.now.id, "scan");
});
test("what he can't take stays where it is, and what is no longer his leaves his hand", () => {
  let may = false; const took = [], k = createKept({ items, takes: (item) => { if (!may) return false; took.push(item?.id || ""); return true; } }); k.nth(1); assert.equal(k.now, null); may = true; k.nth(1); k.has(items.slice(0, 1)); assert.equal(k.now, null); assert.deepEqual(took, ["scan", ""]);
});
