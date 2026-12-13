import { test } from "node:test";
import assert from "node:assert/strict";
import { regionFinder, advisorInfluenceBlock, applyInfluenceOps, fadedInfluence, influenceByRegion, influenceWord, normalizeInfluence, readInfluenceLines, skipInfluenceBlock, structureFloors, withoutInfluenceLines } from "./influence.js";

test("the Advisor's and the skip's lines are read, a country or a region, a change or a level", () => {
  const advisor = readInfluenceLines("Done.\n[INFLUENCE] United States | in: Iraq | +15 | why: a new embassy\n[INFLUENCE] China | in: region Kashgar | 40");
  assert.deepEqual(advisor.map((o) => [o.influencer, o.target, o.region, o.change, o.set, o.why]), [["United States", "Iraq", false, 15, null, "a new embassy"], ["China", "Kashgar", true, null, 40, ""]]);
  const skip = readInfluenceLines("influence | Russia | in: Belarus | -5 | why: protests", { tagged: false });
  assert.deepEqual(skip.map((o) => [o.influencer, o.target, o.change]), [["Russia", "Belarus", -5]]);
  assert.equal(withoutInfluenceLines("Done.\n[INFLUENCE] United States | in: Iraq | +15"), "Done.");
  assert.equal(readInfluenceLines("[INFLUENCE] United States | in: Iraq | a lot").length, 0);
});

test("lines move influence within 0 to 100, never over a country's own land, and only by names the game knows", () => {
  const known = (name) => (["united states", "iraq", "france"].includes(name.toLowerCase()) ? name.replace(/\b\w/g, (c) => c.toUpperCase()) : "");
  let done = applyInfluenceOps({}, readInfluenceLines("[INFLUENCE] united states | in: iraq | +15\n[INFLUENCE] united states | in: iraq | +95\n[INFLUENCE] France | in: France | +20\n[INFLUENCE] Narnia | in: Iraq | +10"), { date: "2026-01-01", countryOf: known });
  assert.deepEqual(done.influence.countries, { Iraq: { "United States": 100 } });
  assert.equal(done.influence.notes.length, 2);
  done = applyInfluenceOps(done.influence, readInfluenceLines("[INFLUENCE] United States | in: Iraq | -100"), { countryOf: known });
  assert.deepEqual(done.influence.countries, {});
});

test("structures hold influence up where their owner does not rule, and each region shows its strongest foreign hand", () => {
  const controllerOf = (region) => ({ r1: "Iraq", r2: "Iraq", r3: "United States" })[region];
  const floors = structureFloors([{ owner: "United States", regionId: "r1", family: "military" }, { owner: "United States", regionId: "r3", family: "military" }, { owner: "Iran", regionId: "r2", family: "diplomatic" }], controllerOf);
  assert.deepEqual(floors, { r1: { "United States": 30 }, r2: { Iran: 20 } });
  const best = influenceByRegion({ countries: { Iraq: { Iran: 45, "United States": 25 } } }, { regionsOf: (c) => (c === "Iraq" ? ["r1", "r2"] : []), controllerOf, floors });
  assert.deepEqual(best, { r1: { by: "Iran", n: 45 }, r2: { by: "Iran", n: 45 } });
  assert.equal(influenceWord(45), "considerable");
});

test("each skip what was not renewed fades", () => {
  const faded = fadedInfluence({ countries: { Iraq: { Iran: 50, "United States": 30 } } }, new Set(["countries|Iraq|Iran"]));
  assert.deepEqual(faded.countries.Iraq, { Iran: 50, "United States": 27 });
  assert.deepEqual(normalizeInfluence(JSON.parse(JSON.stringify(faded))), faded);
});

test("the AI is told the influence there is and the lines to write", () => {
  const raw = { countries: { Iraq: { "United States": 40 }, "United States": { China: 10 } } };
  assert.match(advisorInfluenceBlock(raw, { player: "United States" }), /United States's influence abroad: Iraq 40 \(considerable\)/);
  assert.match(advisorInfluenceBlock(raw, { player: "United States" }), /Influence over United States: China 10/);
  assert.match(skipInfluenceBlock(raw), /United States in Iraq 40/);
  assert.match(skipInfluenceBlock(raw), /influence \| <country> \| in:/);
});

test("a structure is placed in the region it stands in", () => {
  const square = (id, x, y) => ({ id, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } });
  const find = regionFinder([square("a", 0, 0), square("b", 1, 0)]);
  assert.equal(find(0.5, 0.5), "a");
  assert.equal(find(1.5, 0.2), "b");
  assert.equal(find(5, 5), "");
  assert.deepEqual(structureFloors([{ ownerCode: "Iran", regionId: find(1.5, 0.5), family: "diplomatic" }], () => "Iraq"), { b: { Iran: 20 } });
});
