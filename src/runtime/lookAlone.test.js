import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OWN_AGE_FIRST, aloneIn, canEditLook, canEditOwnLook, drawnAs, isAlone } from "./lookAlone.js";
import { hereNow } from "./sceneMoves.js";

const date = "2016-03-04";
const world = { person: { home: "London" }, character: { born: "1990-01-01" }, foundPeople: [], circle: { people: [
  { name: "Mara Finch", group: "friends", born: "1991-02-03" }, { name: "Teddy Finch", group: "friends", born: "2003-02-03" }, { name: "Olu Bright", group: "friends" },
  { name: "Joan Vale", title: "Mother", group: "family", stage: "family", born: "1962-02-03" },
] } };

test("whose look can be changed from their page: a grown-up by their records, his family too", () => {
  assert.deepEqual(canEditLook(world, "Mara Finch", date), { shown: true, ready: true, why: "" });
  assert.deepEqual([canEditLook(world, "Olu Bright", date).shown, canEditLook(world, "Olu Bright", date).ready], [true, false], "asked for an age first");
  assert.equal(canEditLook(world, "Teddy Finch", date).shown, false, "a child");
  assert.equal(canEditLook(world, "Joan Vale", date).ready, true, "his mother");
  assert.equal(canEditOwnLook("1990-01-01", date).ready, true);
  assert.equal(canEditOwnLook("2000-01-01", date).shown, false);
  // His own date of birth is on no record yet (Rise to Power begins so): the press is there and says what it waits for.
  assert.deepEqual([canEditOwnLook("", date).shown, canEditOwnLook("", date).ready, canEditOwnLook("", date).why], [true, false, OWN_AGE_FIRST]);
  const unknown = { ...world, character: {} };
  assert.deepEqual(canEditLook(unknown, "Mara Finch", date), { shown: true, ready: false, why: OWN_AGE_FIRST });
  assert.equal(canEditLook(unknown, "Teddy Finch", date).shown, false);
  assert.equal(canEditLook({ ...world, character: { born: "2003-01-01" } }, "Mara Finch", date).shown, false, "he is a child himself");
});
test("a woman or a man: as he made them, or as his records have her; else he is asked", () => {
  const made = [{ id: "a", what: JSON.stringify({ who: "him", npc: "Olu Bright" }) }, { id: "b", what: "{broken" }];
  assert.equal(drawnAs(made, "olu bright"), "him");
  assert.equal(drawnAs(made, "Olu Bright", { hers: true }), "him", "what he made stands");
  assert.equal(drawnAs(made, "Mara Finch", { hers: true }), "her");
  assert.equal(drawnAs(made, "Mara Finch"), "");
  assert.equal(drawnAs(null, "Mara Finch"), "");
});
test("only them: the other seat is empty", () => {
  const her = aloneIn(hereNow({ names: ["Mara Finch"] }), "her"), him = aloneIn(hereNow({ you: "Rory Vale" }), "him");
  assert.equal(her.him.away, true); assert.equal(her.her.length, 1); assert.equal(her.her[0].npc, "Mara Finch"); assert.ok(isAlone(her));
  assert.equal(him.him.npc, "Rory Vale"); assert.equal(him.her[0].away, true); assert.ok(isAlone(him));
  assert.equal(isAlone(hereNow({ you: "Rory Vale", names: ["Mara Finch"] })), false);
});
// ("the males cloths dont seem to change in the editor", HazePURPLEx, 2026-12-25: it opened on the woman who wasn't there, and dressed her.)
test("opened for a man alone, the page begins with him", () => {
  const page = readFileSync(new URL("../SceneMaker/js/page/page.js", import.meta.url), "utf8"), begins = page.match(/if \(only\) \{ begin_\(\); app\.openTool\("people", \{ who: (.+?) \}\);/)[1], who = (here) => new Function("here", `return ${begins};`)(here);
  assert.deepEqual([who(aloneIn(hereNow({ you: "Rory Vale" }), "him")), who(aloneIn(hereNow({ names: ["Mara Finch"] }), "her")), who(hereNow({ you: "Rory Vale", names: ["Mara Finch"] })), who(null)], ["him", "her", "her", "him"]);
});
