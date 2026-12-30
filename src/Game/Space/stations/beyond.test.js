/*! Open Historia — what is seen of a world from a station over it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { clearAt } from "./beyond.js";

// Clouds from pole to pole, but for a fifth of the way round, which begins `from` of the way round the map.
const w = 200, h = 100, clouds = (from) => { const data = new Uint8Array(w * h * 4).fill(255); for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (((x / w - from + 1) % 1) < 0.2) data[(y * w + x) * 4] = 0; return { w, h, data }; };
const place = (from, more = {}) => ({ sun: [0, 0, 1], world: { maps: { clouds: clouds(from) }, look: { bars: { air: 0.8, water: 0.6 } }, odd: 0 }, ...more }), mark = { lng: 0, lat: 0 };

test("whoever looks out of a station sees the land under it, not only its clouds", () => {
  assert.equal(clearAt(place(0.4), mark), 0); // (Open as it is: nothing is changed.)
  const later = clearAt(place(0.9), mark) * 0.000012; assert.ok(later > 0.38 && later < 0.62, String(later));
});
test("by night, over the Earth and over a world whose clouds are no map's it stays as it is", () => {
  assert.equal(clearAt(place(0.9, { sun: [0, 0, -1] }), mark), 0); assert.equal(clearAt(place(0.9, { earth: {} }), mark), 0); const own = place(0.9); own.world.odd = 15; assert.equal(clearAt(own, mark), 0);
});
test("a station tells the picture whose home the world under it is", () => {
  const text = fs.readFileSync(new URL("./StationWalk.jsx", import.meta.url), "utf8"), [call] = text.match(/placeToFly\(\{.*?\}\)/); assert.match(call, /home: homeWorldOf\(/);
});
