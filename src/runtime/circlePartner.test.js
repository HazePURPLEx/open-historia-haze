// Who someone on the Inner Circle's cards is with, other than him (circle.js partner).
import test from "node:test";
import assert from "node:assert/strict";
import { circleText, fileCircleReply, fileCircleSkipLines, speakerCircleBlock, withPerson } from "./circle.js";
import { cardLineOf } from "./phoneTexts.js";

const HUGO = "Hugo Carrington, on-off boyfriend";
test("who they are with is told to the AI everywhere their card is, and the story can end it", () => {
  const circle = withPerson(null, { name: "Saskia Lowther-Hale", group: "people", relationship: "flirting", partner: HUGO });
  assert.equal(circle.people[0].partner, HUGO);
  const said = `their own relationship: with ${HUGO}`;
  assert.ok(circleText(circle).includes(said));
  assert.ok(speakerCircleBlock(circle, "Saskia Lowther-Hale").includes(said));
  assert.ok(cardLineOf({ circle }, "Saskia Lowther-Hale").includes(HUGO));
  const ended = fileCircleSkipLines({ circle }, ["circle update | name: Saskia Lowther-Hale | partner: none"], { date: "2016-02-10" }).world.circle;
  assert.equal(ended.people[0].partner, "");
  assert.equal(ended.people[0].relationship, "flirting");
  const again = fileCircleReply({ circle: ended }, "[CIRCLE] update | name: Saskia Lowther-Hale | boyfriend: Tom Hale").world.circle;
  assert.equal(again.people[0].partner, "Tom Hale");
});
