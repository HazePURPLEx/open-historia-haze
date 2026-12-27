/*! Open Historia — making a world green, in words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { barSaid, worksSaid } from "./greenSaid.js";

const now = (over = {}) => ({ bars: [30, 40, 20, 5], pace: [3.2, 3.2, 3.2, 3.2], lacks: { world: "", bars: ["", "", "", ""] }, ...over });
test("each bar says what moves it, and by how much a year", () => {
  assert.deepEqual([0, 1, 2, 3].map((n) => barSaid(now(), n).text), ["Air works thicken it: 3.2 more a year.", "Mirrors in orbit warm it: 3.2 more a year.", "Builders bring down ice: 3.2 more a year.", "Moss, then grass, then forest: 3.2 more a year."]);
  assert.equal(barSaid(now({ bars: [30, 40, 20, 20] }), 3).text, "Moss, then grass, then forest. It goes as far as air and water do.");
  assert.equal(barSaid(now({ bars: [100, 40, 20, 5] }), 0).text, "As much as it needs.");
});
test("or what it waits for, with the technology to go to", () => {
  assert.deepEqual(barSaid(now({ lacks: { world: "", bars: ["Air Makers", "", "builder", "works"] } }), 0), { text: "Find Air Makers first.", tech: "Air Makers" });
  assert.match(barSaid(now({ lacks: { world: "", bars: ["", "", "builder", ""] } }), 2).text, /fleet with a Builder/);
  assert.match(barSaid(now({ lacks: { world: "", bars: ["people", "people", "people", "people"] } }), 1).text, /takes metal, and nobody of yours lives round this star/);
  assert.match(worksSaid(0, 0), /^Nothing yet/); assert.equal(worksSaid(2.25, 1), "2 Air works and 1 Builder.");
});
test("and what it takes a month, and how much of that it gets", () => {
  const of = (takes, shares) => barSaid(now({ takes: [takes, takes, takes, takes], shares: [shares, shares, shares, shares] }), 0).text;
  assert.equal(of(16.2, 1), "Air works thicken it: 3.2 more a year. It takes 16 loads of power a month."); assert.match(of(1, 0.4), /takes 1 load of power a month, and gets 40% of that\.$/); assert.match(of(1600, 0), /1,600 loads of power a month, and there is none to spare\.$/); assert.ok(!of(0, 1).includes("takes"));
});
