/*! Open Historia — what the flat map says it shows © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { WORLD_KM } from "./geometry.js";
import { seenOn } from "./seenOn.js";

// Two countries, each a square of 1,000 km: West in two halves, East whole.
const province = (id, holder, box) => ({ id, holder, shape: { box, near: [[box[0], box[1], box[2], box[1], box[2], box[3], box[0], box[3]]] } });
const provinces = [province("w1", "West", [0, 0, 500, 1000]), province("w2", "West", [500, 0, 1000, 1000]), province("e1", "East", [5000, 0, 6000, 1000])];
const country = new Map([["West", { main: [0, 0, 1000, 1000], provinces: provinces.slice(0, 2) }], ["East", { main: [5000, 0, 6000, 1000], provinces: provinces.slice(2) }]]);
const model = { provinces, province: new Map(provinces.map((one) => [one.id, one])), country, shapes: { east: WORLD_KM / 2 } };
const view = (x, y, k) => ({ x, y, k, width: 1000, height: 1000 });

test("the country in the middle is named once it is large enough, and its province once that fills the map", () => {
  assert.equal(seenOn(model, view(250, 500, 0.05)).land, "");
  assert.deepEqual(seenOn(model, view(250, 500, 0.6)), { land: "West", pick: "", away: false });
  assert.equal(seenOn(model, view(250, 500, 2)).pick, "w1");
  assert.equal(seenOn(model, view(5500, 500, 2)).pick, "", "a country of one province is named once");
  assert.equal(seenOn(model, view(3000, 500, 0.6)).land, "", "nothing at sea");
});

test("what he has open is away only where none of it is on the screen, on any turn of the world", () => {
  assert.equal(seenOn(model, view(5500, 500, 1), { land: "West" }).away, true);
  assert.equal(seenOn(model, view(1400, 500, 1), { land: "West" }).away, false);
  assert.equal(seenOn(model, view(250 + WORLD_KM, 500, 1), { land: "West" }).away, false);
  assert.equal(seenOn(model, view(1450, 500, 1), { land: "West", pick: "w1" }).away, true);
  assert.equal(seenOn(model, view(-400, 500, 1), { land: "West", room: [0, 300, 0, 0] }).away, true, "under a panel is not on the screen");
});

test("the country he has open is the one named while it is on the screen, and not a neighbour in the exact middle", () => {
  const near = { ...model, country: new Map([...country, ["Near", { main: [1000, 0, 2000, 1000], provinces: [province("n1", "Near", [1000, 0, 2000, 1000])] }]]) };
  near.provinces = [...provinces, near.country.get("Near").provinces[0]];
  assert.equal(seenOn(near, view(1100, 500, 0.6)).land, "Near", "with nothing open, the one in the middle");
  assert.deepEqual(seenOn(near, view(1100, 500, 0.6), { land: "West" }), { land: "West", pick: "", away: false });
  assert.equal(seenOn(near, view(1100, 500, 0.6), { land: "West", pick: "w1" }).pick, "w1", "and the province he has open");
  assert.equal(seenOn(near, view(1100, 500, 0.05), { land: "West" }).land, "West", "from far off as well");
  assert.deepEqual(seenOn(near, view(5500, 500, 0.6), { land: "West" }), { land: "East", pick: "", away: true }, "off the screen, the one in the middle again");
});
