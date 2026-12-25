// "Make my figure match" (R-1, step 3; figureMatch.js).
import test from "node:test";
import assert from "node:assert/strict";
import { figureOf, matchedFigure } from "./figureMatch.js";

const him = { appearance: { height: 210, build: "muscular", defined: "very", face: "classic", eyes: "green", hair: "none", hairColour: "raven", beard: "stubble", skin: "olive" } };

test("what he has set goes on the figure, and nothing else of it moves", () => {
  const was = { shape: { height: 180, jaw: 0.4, arms: 0.2 }, look: { face: "square", hair: "short", wear: { top: "tee" }, colours: { top: "navy" } } }, { shape, look } = figureOf(him, was);
  assert.deepEqual(shape, { height: 205, jaw: 0.4, arms: 0.2, muscle: 0.6, weight: 0.05, abs: 1 });
  assert.deepEqual([look.face, look.hair, look.eyes, look.hairColour, look.skin, look.beard], ["", "none", "green", "raven", "olive", 0.45]);
  assert.deepEqual([look.wear, look.colours], [was.look.wear, was.look.colours]);
  assert.deepEqual(figureOf({ appearance: { hair: "dyed silver" } }, was), figureOf({}, was));
});
test("his own card is the one that changes; a woman's never", () => {
  const card = (id, who, npc, more = {}) => ({ id, name: npc, at: 1, picture: "data:image/a", what: JSON.stringify({ who, npc, name: npc, shape: {}, look: {}, ...more }) });
  const made = [card("a", "her", "Rowan Vale"), card("b", "him", "Rowan Vale"), card("c", "him", "Somebody Else")];
  const { id, value } = matchedFigure(him, { made, you: "Rowan Vale", at: 5 });
  assert.equal(id, "b"); assert.equal(value.picture, ""); assert.equal(JSON.parse(value.what).shape.height, 205);
  const own = matchedFigure(him, { made: [card("b", "him", "Rowan Vale", { own: "data:image/b" })], you: "Rowan Vale", at: 5 });
  assert.equal(own.value.picture, "data:image/a"); assert.equal(JSON.parse(own.value.what).own, "data:image/b");
  assert.equal(matchedFigure(him, { made: made.slice(0, 1), you: "Rowan Vale", at: 5 }).id, "p5");
});
