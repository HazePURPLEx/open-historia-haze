import assert from "node:assert/strict";
import test from "node:test";
import { beam, beamAt, FALL, LEAST, RISE } from "./beam.js";

test("the light covers everything before the other place is seen, and stays until that is ready", () => {
  assert.equal(beamAt(0).full, 0); assert.equal(beamAt(RISE).full, 1); for (const s of [RISE, 5, 60]) assert.deepEqual(beamAt(s, null), { full: 1, down: false, done: false });
  assert.equal(beamAt(RISE + 0.1, 0.2).down, false); assert.equal(beamAt(RISE + LEAST + 0.01, 0.2).down, true); assert.equal(beamAt(9, 9).full, 1); assert.equal(beamAt(9 + FALL, 9).done, true);
});
const run = async ({ made }) => { let clock = 0; const said = [], canvas = { width: 8, height: 8, getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }; const it = beam({ canvas, made, onDark: () => said.push("dark"), onDown: (place) => said.push(place), now: () => clock, next: (go) => { clock += 0.05; setTimeout(go, 0); } }); return { it, said }; };
test("he is set down once, after the first place is out of sight", async () => { const { it, said } = await run({ made: Promise.resolve("city") }); assert.equal(await it.over, "city"); assert.deepEqual(said, ["dark", "city"]); });
test("a place that can't be made is told to whoever asked, and one can be called back", async () => { const { it } = await run({ made: () => Promise.reject(new Error("no")) }); await assert.rejects(it.over, /no/); const other = await run({ made: new Promise(() => {}) }); other.it.stop(); assert.equal(await other.it.over, null); });
