import test from "node:test";
import assert from "node:assert/strict";
import { headlineOf, validateGameplayPayload } from "./gameplaySchemas.js";

test("a headline is the description's first sentence, cut on a word near 80 characters", () => {
  assert.equal(headlineOf("Riyadh executes 47 prisoners. Iran's crowds storm the Saudi embassy."), "Riyadh executes 47 prisoners");
  assert.equal(headlineOf("Mr. Hale opens the lab to the press and the queue runs round the block."), "Mr. Hale opens the lab to the press and the queue runs round the block");
  const long = headlineOf("Governments, churches and scientists argue for a third day over what killed four men through a window without touching the hostages, and nobody agrees.");
  assert.ok(long.length <= 81 && long.endsWith("…"), long);
  assert.equal(headlineOf("  "), "");
});

const skip = (events) => ({ stopDate: "2016-01-04", events });
test("a skip event with no title takes one from its description instead of failing the answer", async () => {
  const value = skip([{ date: "2016-01-04", title: "", description: "Pilgrims gather at Waterloo Bridge. Police close the south side." }]);
  const { withEventTitles } = await import("./gameplaySchemas.js");
  withEventTitles(value);
  assert.equal(value.events[0].title, "Pilgrims gather at Waterloo Bridge");
  const missing = skip([{ date: "2016-01-04", description: "Pilgrims gather at Waterloo Bridge." }]);
  withEventTitles(missing);
  assert.equal(missing.events[0].title, "Pilgrims gather at Waterloo Bridge");
});

test("a title the model wrote is never changed, and an event with neither stays refused", async () => {
  const { withEventTitles } = await import("./gameplaySchemas.js");
  const kept = skip([{ title: "Thor's congregations", description: "First services held." }]);
  withEventTitles(kept);
  assert.equal(kept.events[0].title, "Thor's congregations");
  const verdict = validateGameplayPayload("jumpForward", skip([{ date: "2016-01-04", title: "", description: "" }]));
  assert.equal(verdict.valid, false);
});
