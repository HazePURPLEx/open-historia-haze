/*! Open Historia — the army that took one city goes on to the next: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/AI/storyMarch.test.js
//
// "it seems sometimes events to do with war aren't being represented on the
// map" (a player, 2026-11). Replayed offline, his 2003 skip took Basra with
// the three formations standing in Kuwait and then refused Baghdad, a month
// later, with "0 of the 1 a region that size needs": the formations that had
// just marched into Basra were still counted where they stood before the
// answer, and were spent. Read in order, they stand where they marched.

import test from "node:test";
import assert from "node:assert/strict";

import { createApplicationReceipt } from "../../runtime/applicationReceipt.js";
import { marchStoryCapturers } from "./storyMarch.js";

// Two squares of land half a degree wide, the second 3 degrees east of the first.
const square = (id, name, west) => {
  const ring = [[west, 30], [west + 0.5, 30], [west + 0.5, 30.5], [west, 30.5], [west, 30]];
  return { id, name, geometry: { type: "Polygon", coordinates: [ring] }, bbox: [west, 30, west + 0.5, 30.5], centroid: [west + 0.25, 30.25] };
};
const context = { rows: [square("r-port", "Port", 40), square("r-capital", "Capital", 43)], resolveOwner: (name) => name };
const formation = (id, lng) => ({ id, name: `Division ${id}`, ownerCode: "Aland", type: "infantry", lng, lat: 30.25 });
const capture = (regionId, title, date) => ({ event: { title, date }, path: title, impacts: { regionControlOps: [{ op: "control", regionId, fromCode: "Borduria", toCode: "Aland", basis: "occupation" }] } });

test("formations that took the port in one event are near the capital in the next, and take it", () => {
  // One formation, just west of the port: it takes the port, and then the capital, 300 km on.
  const world = { units: [formation("a", 39.6)] };
  const containers = [capture("r-port", "The port falls", "2003-03-21"), capture("r-capital", "The capital falls", "2003-04-09")];
  const receipt = createApplicationReceipt();
  marchStoryCapturers(containers, world, { receipt, context });
  assert.equal(containers[0].impacts.regionControlOps.length, 1, "the port is taken");
  assert.equal(containers[1].impacts.regionControlOps.length, 1, "the capital is taken too");
  const intoCapital = containers[1].impacts.unitOps.filter((op) => op.op === "move");
  assert.ok(intoCapital.length >= 1);
  assert.ok(intoCapital.every((op) => op.toLng >= 43 && op.toLng <= 43.5), "they march on into the capital");
  assert.ok(!(receipt.notes ?? []).some((note) => note.kind === "dropped"));
});

test("from where they marched, not from where they stood: a capital beyond reach of their old place is in reach of the port", () => {
  // Over 800 km from the capital where it stands, about 600 km once in the port.
  const far = { ...context, rows: [square("r-port", "Port", 40), square("r-capital", "Capital", 46)] };
  const world = { units: [formation("a", 37.6)] };
  const containers = [capture("r-port", "The port falls", "2003-03-21"), capture("r-capital", "The capital falls", "2003-04-09")];
  marchStoryCapturers(containers, world, { receipt: null, context: far });
  assert.equal(containers[0].impacts.regionControlOps.length, 1);
  assert.equal(containers[1].impacts.regionControlOps.length, 1, "the capital is within reach of the port");
});

test("within one event a formation still goes to one region only, and too few still take nothing", () => {
  const world = { units: [formation("a", 39.6)] };
  const both = { event: { title: "Both fall", date: "2003-03-21" }, path: "both", impacts: { regionControlOps: [
    { op: "control", regionId: "r-port", fromCode: "Borduria", toCode: "Aland" },
    { op: "control", regionId: "r-capital", fromCode: "Borduria", toCode: "Aland" },
  ] } };
  const receipt = createApplicationReceipt();
  marchStoryCapturers([both], world, { receipt, context });
  assert.deepEqual(both.impacts.regionControlOps.map((op) => op.regionId), ["r-port"]);
  assert.ok((receipt.notes ?? []).some((note) => note.kind === "dropped" && /could not take Capital/.test(note.text)));
});

// "do terroiroty fix" (HazePURPLEx, 2026-12-07): three formations on a whole map, and every capture refused. A big
// region asks for no more than the taker fields; a power with no army on the map takes by the story alone.
const big = (id, name, west) => {
  const ring = [[west, 30], [west + 3, 30], [west + 3, 33], [west, 33], [west, 30]];
  return { id, name, geometry: { type: "Polygon", coordinates: [ring] }, bbox: [west, 30, west + 3, 33], centroid: [west + 1.5, 31.5] };
};
test("a region asks for no more formations than the taker fields, and nothing of a power with none", () => {
  const wide = { ...context, rows: [big("r-plains", "Plains", 40)] };
  // About 90,000 km²: it would ask for 3 of a power with more. Aland fields one, beside it.
  const world = { units: [formation("a", 39.6), { id: "z", name: "Bordurian Guard", ownerCode: "Borduria", type: "infantry", lng: 60, lat: 30 }] };
  const one = capture("r-plains", "The plains fall", "2016-03-01");
  const receipt = createApplicationReceipt();
  marchStoryCapturers([one], world, { receipt, context: wide });
  assert.equal(one.impacts.regionControlOps.length, 1, "taken with all it has");
  assert.ok(one.impacts.unitOps.some((op) => op.op === "move" && op.unitId === "a"));
  // A second formation, 3,000 km off: it fields two, so the region asks for two, and one in reach is too few.
  const two = capture("r-plains", "The plains fall", "2016-03-01");
  const twoReceipt = createApplicationReceipt();
  marchStoryCapturers([two], { units: [...world.units, formation("b", 10)] }, { receipt: twoReceipt, context: wide });
  assert.equal(two.impacts.regionControlOps.length, 0, "the other is 3,000 km off");
  assert.ok((twoReceipt.notes ?? []).some((note) => /\(1 of the 2 a region that size needs\)/.test(note.text)));
  // A power that fields no formation on the map: the capture stands, and nobody marches.
  const story = { event: { title: "Borduria's militia takes the plains", date: "2016-03-01" }, path: "militia", impacts: { regionControlOps: [{ op: "control", regionId: "r-plains", fromCode: "Aland", toCode: "Freedonia" }] } };
  marchStoryCapturers([story], world, { receipt: createApplicationReceipt(), context: wide });
  assert.equal(story.impacts.regionControlOps.length, 1);
  assert.equal(story.impacts.unitOps, undefined);
});

// B-48 (Claude C, 2026-12-22): his Action took Warsaw, the event told it, and Warsaw stayed Poland's: "0 of the 1 a region
// that size needs". What he writes happens; the count is for what the story decides by itself.
test("what the player's own Action takes is taken, however far its troops; the same told by the story alone is not", () => {
  const world = { units: [formation("a", 20)] };
  const his = capture("r-capital", "The capital falls", "2003-04-09");
  his.impacts.actionIds = ["action-1"];
  const theirs = capture("r-capital", "The capital falls", "2003-04-09");
  const receipt = createApplicationReceipt();
  marchStoryCapturers([his], world, { receipt, context });
  assert.deepEqual(his.impacts.regionControlOps.map((op) => op.regionId), ["r-capital"]);
  assert.deepEqual(receipt.notes ?? [], [], "nobody marched, and nothing is said against it");
  marchStoryCapturers([theirs], world, { receipt, context });
  assert.deepEqual(theirs.impacts.regionControlOps, []);
  // Troops that do stand near still march in with it.
  const near = capture("r-port", "The port falls", "2003-03-21");
  near.impacts.actionIds = ["action-2"];
  marchStoryCapturers([near], { units: [formation("a", 39.6)] }, { receipt: null, context });
  assert.equal(near.impacts.unitOps.filter((op) => op.op === "move").length, 1);
});
