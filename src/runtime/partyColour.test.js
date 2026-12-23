/*! Open Historia — a party's colour where it can be seen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { seenColour } from "./partyColour.js";
import { coloursOf } from "./votes.js";

const light = (hex) => { const [r, g, b] = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255).map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const apart = (hex) => (light(hex) + 0.05) / (light("#171b20") + 0.05);

test("a colour too dark for the card is lightened until it stands out, and no other is touched", () => {
  for (const dark of ["#002B49", "#000055", "#000000", "#674EA7"]) { assert.ok(apart(dark) < 3); assert.ok(apart(seenColour(dark)) >= 3 && apart(seenColour(dark)) < 3.4, `${dark} ${seenColour(dark)}`); }
  for (const fine of ["#0066CC", "#DC241F", "#FF8080", "#3fc9b0"]) assert.equal(seenColour(fine), fine);
  assert.equal(seenColour(""), ""); assert.equal(seenColour(undefined), ""); assert.equal(seenColour("red"), "red");
});

test("the sides of a vote are drawn so", () => {
  const world = { politicalActors: { byPolity: { France: { parties: [{ id: "fn", name: "National Front", color: "#002B49" }, { id: "lr", name: "The Republicans", color: "#0066CC" }] } } } };
  const vote = { country: "France", race: { who: "Rowan Marsh" }, sides: [{ name: "Rowan Marsh" }, { name: "National Front" }, { name: "The Republicans" }] };
  const { colours } = coloursOf(vote, world);
  assert.ok(apart(colours[1]) >= 3); assert.equal(colours[2], "#0066CC");
});
