/*! Open Historia — the plots between the Atlas's streets, tested © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { inside, scaleOfZoom, WORLD_KM } from "../geometry.js";
import { leftOf, pieceOf } from "./cut.js";
import { findPlots, layOut, TILE_KM } from "./findPlots.js";
import { createPlots, PLOTS_FROM, plotUnder, tilesFor } from "./plots.js";
import { readTile } from "./streetTile.js";

const NONE = { transportation: [], transportation_name: [], water: [], building: [], landuse: [], landcover: [] };
const street = (name, ...line) => [{ kind: 2, class: "minor", lines: [line] }, { kind: 2, class: "minor", name, lines: [line] }];
const town = (streets, more = {}) => ({ ...NONE, transportation: streets.map(([one]) => one), transportation_name: streets.map(([, one]) => one), ...more });
// On the Equator, where a metre on the map is a metre: a tile is 2,446 m across there.
const X = 9000, Y = 8192, km = (tile, part) => (tile + part) * TILE_KM - WORLD_KM / 2;
const square = (x, y, size) => [x, y, x + size, y, x + size, y + size, x, y + size, x, y];
const GRID = [street("West Road", 0.3, 0, 0.3, 1), street("East Road", 0.7, 0, 0.7, 1), street("North Road", 0, 0.3, 1, 0.3), street("South Road", 0, 0.7, 1, 0.7)];
const closed = (plots) => plots.filter(({ more }) => !more);
const found = (layers, wide = 1, high = 1) => { const tiles = new Map(Object.entries(layers).map(([key, one]) => [key, one && layOut(one, Number(key.split("/")[1]))])); return findPlots((x, y) => tiles.get(`${x}/${y}`) || null, [X, Y], wide, high); };

test("the land four streets go round is a plot, with its size and its streets; what runs off the edge is one only in open country", () => {
  const TOWN = { landuse: [{ kind: 3, class: "residential", lines: [square(0, 0, 1)] }] }, plots = found({ [`${X}/${Y}`]: town(GRID, TOWN) });
  assert.equal(plots.length, 1);
  const fields = found({ [`${X}/${Y}`]: town(GRID) });
  assert.deepEqual([fields.length, fields.filter(({ more }) => more).length, fields.every(({ open, m2 }) => open === m2)], [9, 8, true]);
  const [one] = plots, side = 0.4 * TILE_KM * 1000 - 9;
  assert.ok(Math.abs(one.m2 - side * side) / (side * side) < 0.02, String(one.m2));
  assert.deepEqual([...one.streets].sort(), ["East Road", "North Road", "South Road", "West Road"]);
  assert.equal(one.rings.length, 1);
  assert.equal(one.rings[0].length, 10);
  assert.ok(inside(one.rings, km(X, 0.5), km(Y, 0.5)) && !inside(one.rings, km(X, 0.3), km(Y, 0.5)));
  assert.equal(plotUnder(plots, km(X, 0.5), km(Y, 0.5)), one);
  assert.equal(plotUnder(plots, km(X, 0.1), km(Y, 0.5)), null);
});

test("streets on foot, railways and water cut a plot; footpaths, tunnels and the Underground don't", () => {
  const across = (fields) => found({ [`${X}/${Y}`]: town(GRID, { transportation: [...GRID.map(([one]) => one), { kind: 2, lines: [[0.3, 0.5, 0.7, 0.5]], ...fields }] }) }).filter(({ more }) => !more).length;
  assert.equal(across({ class: "path", subclass: "pedestrian" }), 2);
  assert.equal(across({ class: "rail" }), 2);
  for (const fields of [{ class: "path", subclass: "footway" }, { class: "service" }, { class: "track" }, { class: "transit" }, { class: "primary", brunnel: "tunnel" }, { class: "rail", brunnel: "tunnel" }]) assert.equal(across(fields), 1, JSON.stringify(fields));
  assert.equal(found({ [`${X}/${Y}`]: town(GRID, { water: [{ kind: 3, lines: [[0.25, 0.48, 0.75, 0.48, 0.75, 0.52, 0.25, 0.52, 0.25, 0.48]] }] }) }).filter(({ more }) => !more).length, 2);
});

test("a pond is cut out of a plot, and a puddle isn't", () => {
  const rings = (size) => { const [one] = closed(found({ [`${X}/${Y}`]: town(GRID, { water: [{ kind: 3, lines: [square(0.5, 0.5, size)] }] }) })); return one.rings.length; };
  assert.equal(rings(0.02), 2);
  assert.equal(rings(0.004), 1);
});

test("a plot across two tiles is one, the same whichever tiles are looked at, and none while a tile of it is missing", () => {
  const left = town([street("West Road", 0.6, -0.01, 0.6, 1.01), street("North Road", 0.5, 0.3, 1.01, 0.3), street("South Road", 0.5, 0.7, 1.01, 0.7)]), right = town([street("East Road", 0.4, -0.01, 0.4, 1.01), street("North Road", -0.01, 0.3, 0.5, 0.3), street("South Road", -0.01, 0.7, 0.5, 0.7)]);
  const two = closed(found({ [`${X}/${Y}`]: left, [`${X + 1}/${Y}`]: right }, 2)), wider = found({ [`${X}/${Y}`]: left, [`${X + 1}/${Y}`]: right, [`${X}/${Y + 1}`]: NONE, [`${X + 1}/${Y + 1}`]: NONE }, 2, 2);
  assert.equal(two.length, 1);
  assert.deepEqual(wider.find(({ id }) => id === two[0].id), two[0]);
  assert.equal(closed(found({ [`${X}/${Y}`]: left, [`${X + 1}/${Y}`]: null }, 2)).length, 0);
});

test("what is on it: buildings, a tower with its parts as one, the tallest, and what the land is mostly for", () => {
  const block = (x, height, more = {}) => ({ kind: 3, render_height: height, lines: [square(x, 0.5, 0.02)], ...more });
  const [one] = closed(found({ [`${X}/${Y}`]: town(GRID, { building: [block(0.35, 8), block(0.4, 12), block(0.5, 5, { hide_3d: true }), block(0.5, 60), block(0.1, 200)], landuse: [{ kind: 3, class: "residential", lines: [square(0.2, 0.2, 0.6)] }] }) }));
  assert.equal(one.buildings, 3);
  assert.equal(one.tallest, 60);
  assert.equal(one.use, "Homes");
  assert.ok(one.built > 0.006 && one.built < 0.01, String(one.built));
});

test("a tile's own bytes are read: names, numbers and lines", () => {
  const bytes = (field, body) => [(field << 3) | 2, body.length, ...body], text = (word) => [...new TextEncoder().encode(word)];
  const feature = [...bytes(2, [0, 0, 1, 1]), (3 << 3), 2, ...bytes(4, [9, 0, 0, 10, 0, 128, 32])];
  const layer = [...bytes(1, text("roads")), ...bytes(2, feature), ...bytes(3, text("class")), ...bytes(3, text("other")), ...bytes(4, bytes(1, text("minor"))), ...bytes(4, [(6 << 3), 3]), (5 << 3), 128, 32];
  assert.deepEqual(readTile(Uint8Array.from(bytes(3, layer)).buffer, { roads: ["class"], water: [] }), { roads: [{ kind: 2, class: "minor", lines: [[0, 0, 0, 0.5]] }], water: [] });
});

test("nothing is asked for till he is close, each view once, and a late answer to an old view is passed over", () => {
  const sent = [], worker = { postMessage: (one) => sent.push(one), terminate() {} };
  let made = 0, told = 0;
  const plots = createPlots({ address: () => "https://tiles/{z}/{x}/{y}", onFound: () => { told += 1; }, make: () => { made += 1; return worker; } }), view = { x: 0, y: 0, k: scaleOfZoom(12), width: 1600, height: 900 };
  plots.look(view);
  assert.equal(made, 0);
  view.k = PLOTS_FROM;
  plots.look(view); plots.look(view);
  assert.deepEqual([made, sent.length, sent[0].ask], [1, 1, 1]);
  const { from, wide, high } = tilesFor(view);
  assert.ok(from[0] < 8192 && from[0] + wide > 8192 && wide <= 6 && high <= 4, `${wide} ${high}`);
  view.x = 40;
  plots.look(view);
  const plot = { id: "a", box: [39, -1, 41, 1], rings: [[39, -1, 41, -1, 41, 1, 39, 1, 39, -1]] };
  worker.onmessage({ data: { ask: 1, plots: [plot], missing: 0 } });
  assert.deepEqual([told, plots.at(view, 40, 0)], [0, null]);
  worker.onmessage({ data: { ask: 2, plots: [plot], missing: 0 } });
  assert.deepEqual([told, plots.at(view, 40, 0)], [1, plot]);
  view.k = PLOTS_FROM / 2;
  assert.equal(plots.at(view, 40, 0), null);
  plots.destroy();
});

test("he takes as much of a plot as he says round where he pressed, and what is left beside it is a plot of its own", () => {
  const plot = { id: "a", box: [0, 0, 1, 1], rings: [[0, 0, 1, 0, 1, 1, 0, 1, 0, 0], [0.4, 0.4, 0.6, 0.4, 0.6, 0.6, 0.4, 0.6, 0.4, 0.4]], m2: 960_000, floor: 9600, buildings: 10 };
  assert.equal(pieceOf(plot, [0.1, 0.1], 2e6), plot);
  const piece = pieceOf(plot, [0.1, 0.1], 100_000);
  assert.ok(Math.abs(piece.m2 - 100_000) < 200 && Math.abs(piece.floor - 1000) < 3, String(piece.m2));
  assert.ok(inside(piece.rings, 0.1, 0.1) && !inside(piece.rings, 0.9, 0.9));
  const rest = leftOf(plot, [piece]);
  assert.ok(Math.abs(rest.m2 + piece.m2 - plot.m2) < 300);
  assert.ok(!inside(rest.rings, 0.1, 0.1) && inside(rest.rings, 0.9, 0.9) && !inside(rest.rings, 0.5, 0.5));
  const stands = [{ x: 0.1, y: 0.1, count: 1, m2: 200, floor: 600 }, { x: 0.9, y: 0.9, count: 1, m2: 500, floor: 9000 }], farm = pieceOf({ ...plot, stands }, [0.1, 0.1], 100_000);
  assert.deepEqual([farm.buildings, farm.floor, farm.stands.length], [1, 600, 1]);
  assert.equal(leftOf(plot, [plot]), null);
  assert.equal(leftOf(plot, [{ box: [5, 5, 6, 6], rings: [] }]), plot);
});
