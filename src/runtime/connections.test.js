import { test } from "node:test";
import assert from "node:assert/strict";
import { advisorConnectionsBlock, applyConnectionOps, bowedLine, connectionEnds, normalizeConnections, readConnectionLines, skipConnectionsBlock, withoutConnectionLines } from "./connections.js";

const places = { berlin: "Berlin", warsaw: "Warsaw", "nord stream": "Nord Stream" };
const placeOf = (name) => places[String(name).toLowerCase()] ?? "";

test("lines add, change and remove connections between places the game knows", () => {
  const reply = "Done.\n[CONNECTION] railway | from: berlin | to: Warsaw | owner: Germany | status: building | note: high-speed";
  assert.equal(withoutConnectionLines(reply), "Done.");
  let done = applyConnectionOps([], [...readConnectionLines(reply), ...readConnectionLines("[CONNECTION] road | from: Berlin | to: Atlantis")], { date: "2026-01-01", placeOf });
  assert.deepEqual(done.connections.map((c) => [c.kind, c.from, c.to, c.status, c.owner, c.built]), [["rail", "Berlin", "Warsaw", "building", "Germany", "2026-01-01"]]);
  // The same line either way round is the same connection.
  done = applyConnectionOps(done.connections, readConnectionLines("connection | rail | from: Warsaw | to: Berlin | status: built", { tagged: false }), { placeOf });
  assert.equal(done.connections.length, 1);
  assert.equal(done.connections[0].status, "built");
  assert.equal(done.connections[0].owner, "Germany");
  done = applyConnectionOps(done.connections, readConnectionLines("[CONNECTION] remove | rail | from: Berlin | to: Warsaw"), { placeOf });
  assert.equal(done.connections.length, 0);
});

test("on the map: only connections whose ends are found, drawn as a gentle bow", () => {
  const list = normalizeConnections([{ kind: "rail", from: "Berlin", to: "Warsaw" }, { kind: "road", from: "Berlin", to: "Nowhere" }]);
  const ends = connectionEnds(list, (name) => ({ Berlin: [13.4, 52.5], Warsaw: [21, 52.2] })[name] ?? null);
  assert.equal(ends.length, 1);
  const line = bowedLine(ends[0].a, ends[0].b);
  assert.deepEqual(line[0], [13.4, 52.5]);
  assert.deepEqual(line.at(-1), [21, 52.2]);
  assert.ok(line[8][1] > 52.5, "bowed to one side");
});

test("the AI is told what is kept and the lines to write", () => {
  const kept = [{ kind: "pipeline", from: "Russia", to: "Germany", status: "damaged", owner: "Russia" }];
  assert.match(advisorConnectionsBlock(kept), /Pipeline Russia to Germany \(damaged, Russia\)/);
  assert.match(skipConnectionsBlock([]), /None are kept yet/);
  assert.match(skipConnectionsBlock([]), /connection \| <road, rail/);
});

import { placeResolver } from "./connectionsFiling.js";

test("places are found by exact name: a structure, the biggest city of a name, or a region", () => {
  const cities = [{ name: "Paris", lng: 2.35, lat: 48.86, population: 2100000 }, { name: "Paris", lng: -95.5, lat: 33.66, population: 25000 }];
  const world = { markers: [{ name: "Fort Alpha", lng: 10, lat: 50 }], regionOwnershipOverrides: {} };
  const catalog = [{ id: "by", name: "Bavaria", bakedOwner: "Germany", lng: 11, lat: 48.5 }];
  const { placeOf, pointOf } = placeResolver(world, { cities, catalog });
  assert.deepEqual(pointOf("paris"), [2.35, 48.86]);
  assert.equal(placeOf("fort alpha"), "Fort Alpha");
  assert.deepEqual(pointOf("Bavaria"), [11, 48.5]);
  assert.equal(placeOf("Atlantis"), "");
});

test("a country's name is its capital as the map marks it", () => {
  const cities = [{ name: "Warszawa", lng: 21, lat: 52.2, population: 3000000, capital: true }];
  const catalog = [{ id: "maz", name: "Mazowieckie", bakedOwner: "Poland", bounds: [[19, 51], [23, 53.5]], lng: 21, lat: 52.3 }];
  const world = { polityOverrides: { Poland: { code: "Poland", name: "Poland" } }, regionOwnershipOverrides: { maz: "Poland" } };
  const { placeOf, pointOf } = placeResolver(world, { cities, catalog });
  assert.equal(placeOf("Poland"), "Poland");
  assert.deepEqual(pointOf("poland"), [21, 52.2]);
  assert.equal(placeOf("Warsaw"), "");
});
