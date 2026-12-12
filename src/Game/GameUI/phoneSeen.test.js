import test from "node:test";
import assert from "node:assert/strict";
import { markOf, newSince, seenOf } from "./phoneSeen.js";

test("the phone counts what came after the last thing he saw, even once old ones are put away or trimmed", () => {
  const marks = ["a", "b", "c"].map((word, at) => markOf(`2016-01-0${at + 1}`, word));
  const seen = seenOf(marks);
  assert.equal(newSince(marks, seen), 0);
  // Two more arrive.
  const more = [...marks, markOf("2016-01-04", "d"), markOf("2016-01-05", "e")];
  assert.equal(newSince(more, seen), 2);
  // The list is full and drops its oldest as new ones come: a count alone would say nothing is new.
  const trimmed = more.slice(2);
  assert.equal(trimmed.length, marks.length);
  assert.equal(newSince(trimmed, seen), 2);
  // Nothing seen yet: all of it; a bare count from before still works.
  assert.equal(newSince(more, undefined), 5);
  assert.equal(newSince(more, 3), 2);
});
