import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { canKeepGameDate } from "./gameDates.js";

test("an editor keeps only a day that is on the calendar (report 327)", () => {
  for (const day of ["2016-02-29", "2023-07-17", "-0218-03-01", "2016-2-9"]) assert.equal(canKeepGameDate(day, "2016-01-01"), true, day);
  for (const day of ["2016-02-31", "2016-04-31", "2015-02-29", "2016-13-01", "soon", ""]) assert.equal(canKeepGameDate(day, "2016-01-01"), false, day);
  assert.equal(canKeepGameDate("2016-02-31", "2016-02-31"), true, "one kept before never holds up another change");
});

test("Save in the Game Editor asks for it before anything is written", () => {
  const save = readFileSync(new URL("../Game/GameUI/libraryBar.jsx", import.meta.url), "utf8").split("const handleSave = async () => {")[1];
  const at = save.indexOf("canKeepGameDate(editorState.gameDate, editorDetails.data?.game?.gameDate)");
  assert.ok(at > 0 && at < save.indexOf("await saveScenario(") && at < save.indexOf("await saveGame("));
});
