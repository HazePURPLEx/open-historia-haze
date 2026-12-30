import test from "node:test"; import assert from "node:assert/strict";
import { createQuiet, keepMakerReady, makerOpened, sceneOpened, usesMaker } from "./makerReady.js";
const tick = (ms = 5) => new Promise((done) => setTimeout(done, ms)), store = (kept = {}) => ({ getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } });
const maker = () => { const did = []; return { did, bring: async () => ({ getReady: async (o) => { did.push(["ready", o.base]); await o.breathe(); return true; }, letGo: () => did.push(["let go"]) }) }; };
const still = () => ({ quiet: async () => {}, stop: () => {} }), usual = { uses: async () => true, poor: () => false, first: 1, watch: still };

test("only for somebody who uses the maker", async () => {
  const none = { now: () => null, load: async () => [] }; assert.equal(await usesMaker({ storage: store(), lists: none }), false); assert.equal(await usesMaker({ storage: store({ oh_maker_used: "1" }), lists: none }), true);
  assert.equal(await usesMaker({ storage: store(), lists: { now: () => null, load: async (list) => (list === "scenes" ? [{ id: "a" }] : []) } }), true);
  assert.equal(await usesMaker({ storage: { getItem() { throw new Error("blocked"); } }, lists: { now: () => null, load: async () => { throw new Error("no server"); } } }), false);
  const m = maker(), stop = keepMakerReady({ ...usual, ...m, uses: async () => false }); await tick(20); assert.deepEqual(m.did, []); stop();
});
test("never on a weak machine", async () => { const m = maker(); keepMakerReady({ ...usual, ...m, poor: () => true })(); await tick(20); assert.deepEqual(m.did, []); });
test("got ready once in his game, and given back when he leaves it", async () => { const m = maker(), stop = keepMakerReady({ ...usual, ...m }); await tick(20); assert.deepEqual(m.did, [["ready", "/scene-maker/assets/"]]); stop(); assert.deepEqual(m.did.at(-1), ["let go"]); });
test("not beside an open one, and not after he has left", async () => {
  const m = maker(), close = makerOpened(), stop = keepMakerReady({ ...usual, ...m }); await tick(20); assert.deepEqual(m.did, []); close(); stop();
  const n = maker(); keepMakerReady({ ...usual, ...n })(); await tick(20); assert.deepEqual(n.did, []);
});
test("not beside a scene that is on the screen: neither begun, nor gone on with till it is shut", async () => {
  const m = maker(), shut = sceneOpened(), stop = keepMakerReady({ ...usual, ...m }); await tick(20); assert.deepEqual(m.did, []); shut(); stop();
  let breathe = null, there = false; const go = keepMakerReady({ ...usual, wait: 5, bring: async () => ({ getReady: async (o) => { breathe = o.breathe; }, letGo() {} }) }); await tick(20); const both = [sceneOpened(), sceneOpened()]; void breathe().then(() => { there = true; }); await tick(20); assert.equal(there, false); both[0](); await tick(20); assert.equal(there, false); both[1](); await tick(20); assert.equal(there, true); go();
});
test("it waits until he has left the mouse and the keys alone, and the page is in sight", async () => {
  let at = 0; const target = new EventTarget(), page = { visibilityState: "visible" }, waits = [], { quiet, stop } = createQuiet({ target, page, now: () => at, wait: (f) => waits.push(f), idle: (f) => f(), still: 100 }); let done = false; void quiet().then(() => { done = true; });
  const later = async (ms) => { at += ms; for (const f of waits.splice(0)) f(); await tick(1); }; await later(60); assert.equal(done, false); target.dispatchEvent(new Event("pointermove")); await later(60); assert.equal(done, false); page.visibilityState = "hidden"; await later(60); assert.equal(done, false); page.visibilityState = "visible"; await later(10); assert.equal(done, true); stop();
});

test("whoever was dressed while the maker waited isn't seen under somebody else's name", async () => {
  const { unseen } = await import("../../SceneMaker/js/main.js"); const one = () => ({ root: { visible: true } }), crew = [{ people: { him: one(), her: one() } }];
  unseen({ all: () => crew }); assert.deepEqual(Object.values(crew[0].people).map((p) => p.root.visible), [false, false]);
  assert.deepEqual(Object.values(crew[0].people).map((p) => p.standsIn), [true, true]);   // (and the page shows nobody who stands in)
});
