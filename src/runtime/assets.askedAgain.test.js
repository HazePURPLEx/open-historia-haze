/*! Open Historia — the map's files read once for a skip, and the restore points sent once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/assets.askedAgain.test.js
import test from "node:test";
import assert from "node:assert/strict";

globalThis.window = Object.assign(new EventTarget(), { location: new URL("http://localhost/") });
globalThis.caches = { open: async () => ({ match: async () => undefined, put: async () => {}, keys: async () => [], delete: async () => false }) };
const { JSON_URLS, primeJson, readJson, setRuntimeAssetEndpoints, writeJson } = await import("./assets.js");

const asked = [];
let answer = () => new Response("{}");
globalThis.fetch = async (url, { method = "GET", body = "" } = {}) => { asked.push({ method, url: String(url), body: String(body) }); return answer({ method, body: String(body) }); };
const regions = (name) => () => new Response(JSON.stringify({ type: "FeatureCollection", features: [{ name }] }));

test("the regions asked for again within moments are not fetched again, and a caller's own copy is his own", async () => {
  setRuntimeAssetEndpoints({ token: "one" });
  answer = regions("first");
  asked.length = 0;
  const own = await readJson(JSON_URLS.regionsGeojson);
  own.features.push("mine");
  const again = await readJson(JSON_URLS.regionsGeojson);
  assert.equal(asked.length, 1);
  assert.equal(again.features.length, 1);
  answer = regions("second");
  assert.equal((await readJson(JSON_URLS.regionsGeojson, { force: true })).features[0].name, "second", "a forced read asks");
  assert.equal(asked.length, 2);
  assert.equal((await readJson(JSON_URLS.regionsGeojson)).features[0].name, "second", "and is what is kept from then on");
});

test("a write and a change of game drop them at once", async () => {
  answer = regions("before");
  await readJson(JSON_URLS.regionsGeojson, { force: true });
  answer = regions("after");
  primeJson(JSON_URLS.regionsGeojson, { type: "FeatureCollection", features: [] });
  assert.equal((await readJson(JSON_URLS.regionsGeojson)).features[0].name, "after");
  answer = regions("the next game's");
  setRuntimeAssetEndpoints({ token: "two" });
  assert.equal((await readJson(JSON_URLS.regionsGeojson)).features[0].name, "the next game's");
});

test("what is sent in place of a document goes alone, and the whole of it where the store can't use that", async () => {
  const whole = [{ id: "b", state: {} }, { id: "a", state: { much: true } }], short = [whole[0], { id: "a", stored: true }];
  asked.length = 0;
  answer = () => new Response("", { status: 200 });
  await writeJson(JSON_URLS.snapshots, whole, { wire: short, echo: false, emitEvents: false });
  assert.deepEqual(asked.map(({ body }) => JSON.parse(body)), [short]);
  asked.length = 0;
  answer = ({ body }) => new Response("", { status: body.includes("stored") ? 500 : 200 });
  await writeJson(JSON_URLS.snapshots, whole, { wire: short, echo: false, emitEvents: false });
  assert.deepEqual(asked.map(({ body }) => JSON.parse(body)), [short, whole]);
});
