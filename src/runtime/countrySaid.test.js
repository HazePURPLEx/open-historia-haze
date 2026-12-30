/*! Open Historia — a party by the name somebody says © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { oneSaid } from "./countrySaid.js";

const canada = [["Liberal Party of Canada", "Liberals"], ["Conservative Party of Canada", "Conservatives"], ["New Democratic Party", "NDP"]];
const said = (rows, name, country) => oneSaid(rows, (row) => row, name, country)?.[0] || "";

test("a party is known without its country behind it, and by its short name with or without an s", () => {
  for (const name of ["Liberal Party of Canada", "the Liberal Party", "liberal party", "Liberals", "the Liberal"]) assert.equal(said(canada, name, "Canada"), "Liberal Party of Canada", name);
  assert.equal(said([["Party of the Regions of the Gambia"]], "Party of the Regions", "Gambia"), "Party of the Regions of the Gambia");
  assert.equal(said(canada, "Liberal Party", "France"), "", "another country's name is part of its own");
  for (const name of ["", " ", "s", "the", "Party", "Democratic Party", "Liberal Party of Quebec"]) assert.equal(said(canada, name, "Canada"), "", name);
});
test("the very name goes before one that is only like it, and of two that would fit neither is taken", () => {
  assert.equal(said([["Green Party of Canada"], ["Green Party"]], "Green Party", "Canada"), "Green Party");
  assert.equal(said([["Green Party of Canada"], ["Greens", "Green Party of Canada"]], "Green", "Canada"), "Greens");
  assert.equal(said([["Unity of Canada"], ["Unitys"]], "Unity", "Canada"), "");
});
