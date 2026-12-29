/*! Open Historia — where a ship first comes down on a people's home world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The land of a city (town.js) goes into the ground wherever he can land, whether one stands there or not. A home world with a land of its own must keep it there all the same.
import assert from "node:assert/strict";
import { test } from "node:test";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { placeAt } from "../../../runtime/space/places.js";
import { cityOf } from "../walk/plan.js";
import { homeBars } from "../world/worldTypes.js";
import { worldLook } from "../world/worldLook.js";
import { madeMaps } from "../zoom/madeMaps.js";
import { createHeights } from "./height.js";
import { townOn } from "./town.js";

const done = (work) => { let now; do now = work.next(); while (!now.done); return now.value; }, RAD = Math.PI / 180;
for (const [place, home] of [["p:r212-3:3", "hurn"], ["p:r416-7:3", "ouranth"], ["p:r258-3:3", "kessari"], ["p:r356-9:4", "velune"], ["p:r235-8:3", "kept"], ["p:r373-6:3", "naiun"], ["p:r110-1:4", "y1"], ["p:r166-1:6", "y2"]]) {
  const it = placeAt(place), bars = homeBars(home).near, maps = done(madeMaps({ key: it.key, kind: it.kind, home }, 256, 128)), radius = 6371e3 * Math.cbrt(it.heavy), look = worldLook(place, bars), [land] = landsOn(place);
  const a = land.lng * RAD, b = land.lat * RAD, up = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], east = [Math.cos(a), 0, -Math.sin(a)], south = [Math.sin(a) * Math.sin(b), -Math.cos(b), Math.cos(a) * Math.sin(b)];
  const at = (heights, x, z) => { const to = up.map((v, n) => v + (east[n] * x + south[n] * z) / radius), far = Math.hypot(...to); const { high, water } = heights.at(...to.map((v) => v / far), 2); return [high, water]; };
  const plain = createHeights({ maps, look, radius }), town = (plots) => done(townOn({ city: cityOf({ plots, bars }), place, lng: land.lng, lat: land.lat, radius, high: plain.level(...up), many: 60 }));
  test(`${home}: the ground where a ship comes down is the world's own`, () => {
    const with_ = createHeights({ maps, look, radius, towns: [town([])] });
    for (const [x, z] of [[0, 0], [300, -200], [-900, 700], [1500, -1500], [0, 3000]]) assert.deepEqual(at(with_, x, z), at(plain, x, z));
  });
  test(`${home}: a camp of his still stands on level land`, () => {
    const with_ = createHeights({ maps, look, radius, towns: [town([{ at: 5, what: "camp" }])] }), heights = [[0, 0], [60, 0], [0, 60], [-60, -60]].map(([x, z]) => at(with_, x, z)[0]);
    assert.ok(Math.max(...heights) - Math.min(...heights) < 6, heights.join());
  });
}
