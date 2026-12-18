/*! Open Historia © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { sceneHearingText } from "./sceneHearing.js";

const world = (setting) => ({
  household: { bedroom: { voices: [{ name: "Dick", is: "his cock", hears: "only him", when: "sex" }, { name: "Her pussy", hears: "only him", when: "sex" }] } },
  character: { powers: setting === undefined ? [] : [{ name: "Open Ears", does: "She hears them", settings: "Off, On", setting }] },
});

test("with Open Ears off, no woman hears the voices", () => {
  const text = sceneHearingText(world("Off"), ["Delphine"]);
  assert.match(text, /^Only he hears Dick and Her pussy\./);
  assert.match(text, /No woman in the scene hears, answers, reacts to or mentions/);
  assert.match(text, /Open Ears is off/);
});

test("with Open Ears on, the women in the scene hear them", () => {
  assert.match(sceneHearingText(world("On"), ["Delphine"]), /^Open Ears is on: Delphine hears Dick and Her pussy now/);
  assert.match(sceneHearingText(world("On"), ["Delphine", "Ava"]), /Delphine and Ava hear Dick and Her pussy now, and react as each is/);
});

test("with no Open Ears power the voices are his alone, and with no voices nothing is said", () => {
  const text = sceneHearingText(world(undefined), ["Delphine"]);
  assert.match(text, /^Only he hears/);
  assert.doesNotMatch(text, /Open Ears/);
  assert.equal(sceneHearingText({ household: { bedroom: {} } }, ["Delphine"]), "");
});
