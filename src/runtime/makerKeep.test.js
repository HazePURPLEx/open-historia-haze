import test from "node:test";
import assert from "node:assert/strict";
import { giveFile } from "../SceneMaker/js/page/keep.js";
import { makerReach } from "./makerKeep.js";

test("Save as a file goes by the game's own door for files (report 306)", async (t) => {
  const was = globalThis.document, given = []; t.after(() => { globalThis.document = was; });
  t.mock.method(URL, "createObjectURL", (blob) => { given.push(blob); return "blob:one"; }); t.mock.method(URL, "revokeObjectURL", () => {});
  const link = { click() { given.push(this.download); }, remove() {} };
  globalThis.document = { createElement: () => link, body: { appendChild() {} } };
  assert.equal(await giveFile("Alex North", '{"maker":"person"}', makerReach), true);
  assert.equal(given[1], "Alex North.json"); assert.equal(await given[0].text(), '{"maker":"person"}');
});
