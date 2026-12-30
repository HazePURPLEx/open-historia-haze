/*! Open Historia — tests of the ground he walks on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { placeAt } from "../../../runtime/space/places.js";
import { createHeights } from "../open/height.js";
import { withLand } from "../open/ordinary.js";
import { finestOf, longOf, makePiece, nameOf, netOf } from "../open/tiles.js";
import { worldLook } from "../world/worldLook.js";
import { madeMaps } from "../zoom/madeMaps.js";
import { lieOn } from "./lie.js";
import { siteOn } from "./way.js";

const done = (work) => { let now; do now = work.next(); while (!now.done); return now.value; };
// One with gullies in its ice, one with crevasses, one of sand, and hot springs, whose ground is drawn twice as finely.
test("he stands on the very ground that is drawn, in the narrowest gully too", () => {
  for (const place of ["p:lacaille-9352:5", "p:61-cygni:5", "p:40-eridani:2", "p:procyon:4"]) {
    const it = placeAt(place), bars = Object.fromEntries(["air", "warmth", "water", "life"].map((name, n) => [name, it.bars[n] / 100])), radius = 6371e3 * Math.cbrt(it.heavy || 0.3), theme = themeOf(place, bars), maps = done(madeMaps({ key: it.key, kind: it.kind }, 256, 128));
    const heights = createHeights({ maps, look: withLand(worldLook(place, bars), place), radius, airless: bars.air < 0.05 && bars.life < 0.05 }), [land] = landsOn(place), site = siteOn({ lng: land.lng, lat: land.lat, r: 1, km: radius / 1000, low: 0, high: 0 }), cut = finestOf(radius, theme), lie = lieOn({ site, heights, cuts: cut }), net = netOf(), back = site.turn.clone().invert(); let looked = 0;
    // (The pieces round the place he comes down at, found by the middle of the site.)
    const { x, y, z } = site.up, axes = [[z, x, y], [x, -z, y], [-z, -x, y], [-x, z, y], [y, x, -z], [-y, x, z]], face = axes.reduce((best, one, n) => (one[0] > axes[best][0] ? n : best), 0), [on, a, b] = axes[face], many = 2 ** cut, i0 = Math.floor(((Math.atan2(a, on) / (Math.PI / 4) + 1) / 2) * many), j0 = Math.floor(((Math.atan2(b, on) / (Math.PI / 4) + 1) / 2) * many);
    for (const [i, j] of [[i0, j0], [i0 + 2, j0 - 1]]) { const { middle, position } = makePiece(heights, nameOf(face, cut, i, j)), at = (n) => site.up.clone().set(middle[0] + position[n * 3], middle[1] + position[n * 3 + 1], middle[2] + position[n * 3 + 2]).applyQuaternion(back).setY(0).add({ x: 0, y: site.up.clone().set(middle[0] + position[n * 3], middle[1] + position[n * 3 + 1], middle[2] + position[n * 3 + 2]).applyQuaternion(back).y - radius, z: 0 });
      for (let n = 0; n < 2048 * 3; n += 3 * 7) { const [p, q, r] = [at(net[n]), at(net[n + 1]), at(net[n + 2])], mid = p.add(q).add(r).divideScalar(3); looked += 1; assert.ok(Math.abs(lie.ground(mid.x, mid.z) - mid.y) < 0.02, `${place}: ${lie.ground(mid.x, mid.z)} and ${mid.y}, ${longOf(cut, radius)}`); } }
    assert.ok(looked > 500);
  }
});
