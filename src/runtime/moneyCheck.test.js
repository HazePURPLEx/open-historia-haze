import { test } from "node:test";
import assert from "node:assert/strict";

import { spendsWithoutFiling } from "./moneyCheck.js";

test("money told of but not filed is caught, whatever else the reply filed", () => {
  // The reply from HazePURPLEx's log (2026-12-13): the company filed, the fee only narrated.
  const reply = "\"Zandarian Limited,\" JAX says. \"Registered this afternoon. Fifteen pounds, taken from the student account.\"\n[CHARACTER] business add | name: Zandarian Limited | kind: company";
  assert.equal(spendsWithoutFiling(reply), true);
  assert.equal(spendsWithoutFiling("I paid £40 for the tickets."), true);
  assert.equal(spendsWithoutFiling("She lent me 200 quid till Friday."), true);
});

test("money that was filed, or no money at all, is left alone", () => {
  assert.equal(spendsWithoutFiling("Fifteen pounds, taken from the student account.\n[STATS] fortune | -15 | Companies House fee"), false);
  assert.equal(spendsWithoutFiling("I bought two books for £18.\n[CHARACTER] item add | name: Books | price: 18"), false);
  assert.equal(spendsWithoutFiling("I sold the watch for £300.\n[CHARACTER] item sell | name: Watch | price: 300"), false);
  assert.equal(spendsWithoutFiling("We talked about money for an hour and she laughed at my jokes."), false);
  assert.equal(spendsWithoutFiling("The pint was £4 on the board, but Callum got the round in."), false);
});
