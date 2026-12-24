/*! Open Historia — what he has typed and not sent: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/GameUI/phoneUnsent.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { addUnsent, forgetUnsent, keepUnsent, unsentTo } from "./phoneUnsent.js";

test("his words stay with whom they are for, and words written for him never take their place", () => {
  keepUnsent("Hannah Cole", "About Thurs"); keepUnsent("Tom Ashby", "On my way");
  assert.deepEqual([unsentTo("hannah cole").text, unsentTo("Tom Ashby").text, unsentTo("Priya Nair").text], ["About Thurs", "On my way", ""]);
  addUnsent("Tom Ashby", "Two more engineers by June.", "draft-7");
  assert.deepEqual(unsentTo("Tom Ashby"), { text: "On my way\nTwo more engineers by June.", fromDraft: "draft-7" });
  addUnsent("Tom Ashby", "Two more engineers by June.", "draft-7");
  assert.equal(unsentTo("Tom Ashby").text.split("engineers").length, 2, "the same draft again adds nothing");
  keepUnsent("Tom Ashby", " "); assert.equal(unsentTo("Tom Ashby").text, "");
  addUnsent("Priya Nair", "Tonight?"); assert.equal(unsentTo("Priya Nair").text, "Tonight?");
  forgetUnsent(); assert.equal(unsentTo("Hannah Cole").text, "", "another game has none of it");
});
