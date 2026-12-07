/*! Open Historia — battlefields and fronts: formations sent in from the war room: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/fronts/sendIn.test.js
//
// "my custom units dont appear in warrooms, they appear as ordinary troops and you cant call them as formations"
// (a player, 2026-12-07). A formation of the map, kept far from the line, is sent in from the war room
// (warRoomOps.js op "send", sendIn.js) and is taken onto the battlefield when time next passes as a named troop,
// fighting by its unit type's figures and shown by its type's mark.

import test from "node:test";
import assert from "node:assert/strict";

import { decodeTroops } from "./codec.js";
import { runFronts } from "./engine.js";
import { sentOf } from "./sendIn.js";
import { applyWarRoomOp } from "./warRoomOps.js";
import { frontInput, syntheticMap } from "./syntheticMap.js";

const TITAN = { id: "titan", name: "Titan", base: "armor", attack: 10, toughness: 10, speed: 2, icon: "🦾", note: "", owners: ["Aland"] };
// Wide, so Aland's far west is more than NAMED_WITHIN_KM from the line.
const layout = Array.from({ length: 6 }, () => "AAAAAAAAAABBBB");
const sheet = () => syntheticMap({ layout, legend: { A: "Aland", B: "Borduria" }, west: 10, north: 53, step: 1, stepLat: 0.5, key: "send-in" });
const titan = { id: "Crimson", name: "Crimson", type: "armor", unitType: "titan", ownerCode: "Aland", strength: 100, lng: 10.5, lat: 51.5, regionId: "x" };

const run = (world, extra) => runFronts(frontInput(world, { arenas: new Map(), days: 3, unitTypes: [TITAN], ...extra }));

test("a titan kept far from the line is sent in from the war room and fights there as a titan", () => {
  const world = sheet();
  const first = run(world, { units: [titan] });
  const record = first.battlefields[0];
  const side = record.sides.findIndex((members) => members[0] === "Aland");
  assert.ok(!record.named.some((entry) => entry.unitId === "Crimson"), "far behind the line, it is not taken in by itself");

  // Sent in from the war room: the asker's own land formation, kept on the record until time passes.
  const units = [titan];
  assert.equal(applyWarRoomOp([record], { op: "send", battlefield: record.name, unit: "Crimson" }, { player: "Borduria", units }).error, "That is not one of your formations on the map.");
  const sent = applyWarRoomOp([record], { op: "send", battlefield: record.name, unit: "Crimson" }, { player: "Aland", units });
  assert.deepEqual(sentOf(sent.record, side), [{ country: "Aland", unitId: "Crimson" }]);

  const second = run(world, { units, battlefields: sent.battlefields, fromDate: record.asOf });
  const after = second.battlefields[0];
  const entry = after.named.find((one) => one.unitId === "Crimson");
  assert.ok(entry, "taken in as a named troop");
  assert.equal(entry.icon, "🦾", "shown by its type's mark");
  assert.equal(sentOf(after, side).length, 0, "the list is spent");
  assert.ok(second.unitChanges.some((change) => change.unitId === "Crimson" && change.committedTo), "the formation is marked as fighting there");
  assert.ok(decodeTroops(after.troops[entry.s])[entry.i]?.strength > 0);
  assert.ok(after.log.some((line) => line.k === "drafted" && line.at === "Crimson to the line"));
});

test("withdrawn from the list, nothing is sent", () => {
  const world = sheet();
  const record = run(world, { units: [titan] }).battlefields[0];
  const side = record.sides.findIndex((members) => members[0] === "Aland");
  const sent = applyWarRoomOp([record], { op: "send", battlefield: record.name, unit: "Crimson" }, { player: "Aland", units: [titan] });
  const off = applyWarRoomOp(sent.battlefields, { op: "send", battlefield: record.name, unit: "Crimson", off: true }, { player: "Aland", units: [titan] });
  assert.equal(sentOf(off.record, side).length, 0);
  const after = run(world, { units: [titan], battlefields: off.battlefields, fromDate: record.asOf }).battlefields[0];
  assert.ok(!after.named.some((one) => one.unitId === "Crimson"));
});

test("a formation sent in after its side was ordered forward by hand joins that attack, not the standing hold", async () => {
  const { joinMainOffensive } = await import("./battle.js");
  const troop = (serves, extra = {}) => ({ x: 1, y: 1, strength: 80, kind: 0, owner: 0, serves, order: null, ...extra });
  const battle = {
    served: true,
    sides: [["Aland"], ["Borduria"]],
    orders: [{ s: 0, sector: "all", order: "hold" }, { s: 0, sector: "all", order: "blitz", chosen: true, by: "Aland", objective: "city: Rome" }, { s: 0, sector: "all", order: "dig in", chosen: true, by: "Aland" }],
    troops: [[troop(1), troop(1), troop(1), troop(2), troop(-1)], []],
  };
  assert.equal(joinMainOffensive(battle, 0, 4, "Aland"), 1, "joins the blitz most are serving");
  assert.equal(battle.troops[0][4].serves, 1);
  // An order of another country's, or no attack under way: it stays under the standing order.
  battle.troops[0].push(troop(-1));
  assert.equal(joinMainOffensive(battle, 0, 5, "Borduria"), -1);
  const quiet = { served: true, sides: battle.sides, orders: [battle.orders[0], battle.orders[2]], troops: [[troop(1), troop(-1)], []] };
  assert.equal(joinMainOffensive(quiet, 0, 1, "Aland"), -1);
});
