// Run: node --test server/makerStore.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createMakerStore } from "./makerStore.js";

const inside = (run) => { const at = fs.mkdtempSync(path.join(os.tmpdir(), "maker-")); try { run(createMakerStore(at), at); } finally { fs.rmSync(at, { recursive: true, force: true }); } };
test("what he makes is kept, read back, changed and deleted, each list apart", () => inside((store) => {
  assert.deepEqual(store.all("scenes"), []); store.keep("scenes", "a1", { name: "Evening", at: 5, what: "{}", picture: "data:image/webp;base64,x", more: "no" });
  assert.deepEqual(store.all("scenes"), [{ id: "a1", name: "Evening", at: 5, picture: "data:image/webp;base64,x", what: "{}" }]); assert.deepEqual(store.all("people"), []);
  store.keep("photos", "n1", { name: "Valeria", what: "{}" }); assert.equal(store.all("photos")[0].name, "Valeria"); store.keep("parts", "k1", { name: "Horn", what: "{}" }); assert.equal(store.all("parts")[0].name, "Horn"); store.keep("races", "r1", { name: "Dragonkin", what: "{}" }); assert.equal(store.all("races")[0].name, "Dragonkin"); store.keep("moves", "m1", { name: "Wave", what: "{}" }); assert.equal(store.all("moves")[0].name, "Wave"); store.keep("scenes", "a1", { name: "Night", what: "{}" }); assert.equal(store.all("scenes")[0].name, "Night"); store.drop("scenes", "a1"); store.drop("scenes", "a1"); assert.deepEqual(store.all("scenes"), []);
}));
test("nothing can be kept outside its folder, and a broken file is passed over", () => inside((store, at) => {
  for (const id of ["../x", "a/b", "", "x".repeat(80), null]) assert.throws(() => store.keep("scenes", id, { what: "{}" })); assert.throws(() => store.keep("games", "a", { what: "{}" })); assert.throws(() => store.all("../games")); assert.throws(() => store.keep("scenes", "a", { name: "x" }));
  store.keep("people", "p", { what: "{}" }); fs.writeFileSync(path.join(at, "maker/people/broken.json"), "{"); assert.deepEqual(store.all("people").map((one) => one.id), ["p"]);
}));
