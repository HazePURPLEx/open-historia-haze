/*! Open Historia — tests for who is answering a text of his just now © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { isAnswering, whileAnswering } from "./phoneAnswering.js";

test("somebody is answering from the moment they are asked until their answer comes, or fails", async () => {
  let done, broke;
  const one = whileAnswering("Ana Ruiz", () => new Promise((yes) => { done = yes; })), two = whileAnswering("ana ruiz ", () => new Promise((_yes, no) => { broke = no; }));
  assert.equal(isAnswering("Ana Ruiz"), true);
  assert.equal(isAnswering("Tom Hale"), false);
  done("Yes."); assert.equal(await one, "Yes.");
  assert.equal(isAnswering("Ana Ruiz"), true, "the other is still to come");
  broke(new Error("cut off")); await assert.rejects(two, /cut off/);
  assert.equal(isAnswering("Ana Ruiz"), false);
});
