/*! Open Historia — what the Earth pays for what comes down from space: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { monthOn } from "../program.js";
import { MARKET, shareSold, sold } from "./market.js";

const DAY = "2030-03-01";
test("the first sells at its full price; more always brings more, and never as much each", () => {
  for (const kind of Object.keys(MARKET)) {
    assert.equal(sold(MARKET[kind], kind), MARKET[kind]); assert.equal(sold(0, kind), 0); assert.equal(shareSold(0, kind), 1);
    let was = 0, share = 1; for (let full = MARKET[kind]; full < 1e18; full *= 3) { const now = sold(full, kind); assert.ok(now > was && now <= full && shareSold(full, kind) <= share); was = now; share = shareSold(full, kind); }
    assert.ok(Math.abs(sold(MARKET[kind] * 100, kind) / MARKET[kind] - 19) < 1e-9);
  }
});
const fleet = (id, many) => ({ id, name: id, ships: { freighter: many }, at: "earth", order: { do: "trade", from: "earth", to: "mars" }, round: 15, trips: 1, leg: { from: "earth", to: "mars", left: DAY, due: addGameDays(DAY, 4), engine: "torch" } });
const world = (fleets) => ({ hisSpace: { on: DAY, age: { on: DAY, fleets, colonies: [{ id: "colony-1", name: "Ares", place: "mars", since: DAY, people: 6, plots: [] }] } }, science: {} });
const brings = (fleets) => monthOn(world(fleets), DAY).filter((row) => row.fleet && row.amount > 0).reduce((sum, row) => sum + row.amount, 0);
test("all his Freighters sell to the same Earth: two fleets bring what one of both would, and a thousand ships are not a thousand times one", () => {
  const one = brings([fleet("a", 1)]); assert.ok(one > 0);
  assert.ok(Math.abs(brings([fleet("a", 300), fleet("b", 700)]) - brings([fleet("a", 1000)])) < 1);
  assert.ok(brings([fleet("a", 1000)]) > brings([fleet("a", 500)]) && brings([fleet("a", 1000)]) < 200 * one);
});
