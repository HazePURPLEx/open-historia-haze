// "notices people that are a 8/9/10 on the attractiveness scale automatically" (HazePURPLEx, 2026-12-21).
import test from "node:test";
import assert from "node:assert/strict";
import { strikingBlock, strikingPeople, strikingSkipText } from "./strikingPeople.js";

const date = "2016-03-01";
const world = (profiles, voices = [{ name: "Dick", when: "always" }]) => ({
  character: { born: "1990-03-19" },
  household: { bedroom: { voices }, profiles },
});

test("the striking ones are rated 8 to 10, by their profiles, most striking first, adults whose age is known only", () => {
  const w = world([
    { name: "Ava Klein", age: "31", attraction: 8 },
    { name: "Daisy Holt", age: "27", attraction: 10 },
    { name: "Mia Chen", age: "24", attraction: 7 },
    { name: "Gia Rossi", age: "17", attraction: 9 },
    { name: "Nell Price", attraction: 9 },
  ]);
  assert.deepEqual(strikingPeople(w, { date }), [{ name: "Daisy Holt", attraction: 10 }, { name: "Ava Klein", attraction: 8 }]);
  const block = strikingBlock(w, { date });
  assert.match(block, /\[Who Catches His Eye\]/);
  assert.match(block, /Daisy Holt \(10\), Ava Klein \(8\)/);
  assert.match(block, /and Dick, heard in every reply, says so out loud/);
  assert.match(block, /an 8 to 10 is striking, and he notices her on sight, and so does Dick/);
  assert.match(block, /Only someone whose age is known to be 18 or over/);
  assert.doesNotMatch(block, /Gia|Nell|Mia/);
  assert.match(block, /The numbers are for you alone: never say or show one\. Say what catches his eye in words/);
  assert.equal(strikingSkipText(w, { date }), "Who catches his eye (out of 10): Daisy Holt (10), Ava Klein (8). An event that has him with one of them lets him notice her, in words, never by the number.");
});

test("with no voice the narration alone notices; with nothing on record there is nothing to say", () => {
  const block = strikingBlock(world([{ name: "Daisy Holt", age: "27", attraction: 9 }], []), { date });
  assert.doesNotMatch(block, /Dick/);
  assert.match(block, /the narration lets him notice her/);
  assert.equal(strikingBlock({ household: {} }, { date }), "");
  assert.equal(strikingSkipText(world([]), { date }), "");
});
