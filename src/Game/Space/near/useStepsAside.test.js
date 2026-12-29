/*! Open Historia — the card in space steps aside under a page of the game's © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { touching } from "./useStepsAside.js";

const box = (left, top, wide, high) => ({ left, top, right: left + wide, bottom: top + high });
test("a card half under a page is touched, one beside it or edge to edge is not", () => {
  const page = box(310, 50, 980, 780);
  assert.equal(touching(box(1042, 338, 252, 230), page), true);
  assert.equal(touching(box(200, 700, 252, 230), page), true);
  assert.equal(touching(box(20, 48, 252, 200), page), false);
  assert.equal(touching(box(1290, 48, 252, 200), page), false);
});
