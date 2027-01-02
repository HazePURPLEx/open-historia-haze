import test from "node:test";
import assert from "node:assert/strict";
import { giveFile } from "../SceneMaker/js/page/keep.js";
import { refreshLibraryCatalog } from "./library.js";
import { madeLists, makerReach, whileChoosing } from "./makerKeep.js";

test("Save as a file goes by the game's own door for files (report 306)", async (t) => {
  const was = globalThis.document, given = []; t.after(() => { globalThis.document = was; });
  t.mock.method(URL, "createObjectURL", (blob) => { given.push(blob); return "blob:one"; }); t.mock.method(URL, "revokeObjectURL", () => {});
  const link = { click() { given.push(this.download); }, remove() {} };
  globalThis.document = { createElement: () => link, body: { appendChild() {} } };
  assert.equal(await giveFile("Alex North", '{"maker":"person"}', makerReach), true);
  assert.equal(given[1], "Alex North.json"); assert.equal(await given[0].text(), '{"maker":"person"}');
});

test("the Editor's people are shown as the game he is in finds them, and kept as they were", async (t) => {
  const what = (head, more) => JSON.stringify({ who: "him", look: { head }, ...more }), names = (list) => list.map(({ what: each }) => JSON.parse(each).npc), sent = [], told = [];
  const kept = [{ id: "a", name: "Sam, before", at: 1, picture: "", what: what("one", { npc: "", was: "Sam", until: Date.parse("2027-01-02") }) }, { id: "b", name: "Sam", at: 2, picture: "", what: what("two", { npc: "Sam" }) }]; let active = "old";
  t.mock.method(globalThis, "fetch", async (url, { method = "GET", body } = {}) => { if (method === "PUT") sent.push(JSON.parse(body)); return new Response(JSON.stringify(String(url).includes("/maker/") ? { kept } : { activeGameId: active, games: [{ id: "old", name: "x", createdAt: "2027-01-01" }, { id: "new", name: "y", createdAt: "2027-01-03" }], scenarios: [] }), { headers: { "Content-Type": "application/json" } }); });
  await refreshLibraryCatalog({ force: true }); assert.deepEqual(names(await madeLists.load("people")), ["Sam", ""]); t.after(madeLists.listen("people", (list) => told.push(names(list))));
  await madeLists.keep("people", "a", { name: "Sam", at: 3, picture: "", what: what("three", { npc: "Sam" }) }); assert.deepEqual([sent[0].name, JSON.parse(sent[0].what)], ["Sam, before", { who: "him", look: { head: "three" }, npc: "", was: "Sam", until: Date.parse("2027-01-02") }]);
  const begun = whileChoosing(); assert.deepEqual(names(madeLists.now("people")), ["", "Sam"]); begun(); assert.deepEqual(names(madeLists.now("people")), ["Sam", ""]);
  active = "new"; await refreshLibraryCatalog({ force: true }); assert.deepEqual(told.at(-1), ["", "Sam"]);
});
