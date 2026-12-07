import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SPACE_SITES, spaceSiteNamed, spaceSiteNames } from "./spaceSites.js";
import { surfacePlaceOf } from "./spaceSurface.js";
import { moonBaseFeatures, DRAWN_LAT_LIMIT } from "../Game/Map/moonFeatures.js";

test("a site is found by its name exactly, with or without its body named", () => {
  assert.equal(spaceSiteNamed("moon", "Shackleton Crater")?.lat, -89.9);
  assert.equal(spaceSiteNamed("moon", "moon: shackleton  crater")?.name, "Shackleton Crater");
  assert.equal(spaceSiteNamed("moon", "Shackleton Crater, the Moon")?.name, "Shackleton Crater");
  assert.equal(spaceSiteNamed("mars", "Jezero Crater (Mars)")?.lng, 77.58);
  assert.equal(spaceSiteNamed("moon", "South Pole–Aitken Basin")?.name, "South Pole-Aitken Basin");
});

test("never by likeness, and never another body's site", () => {
  assert.equal(spaceSiteNamed("moon", "near Shackleton"), null);
  assert.equal(spaceSiteNamed("moon", "Shackleton"), null);
  assert.equal(spaceSiteNamed("moon", "Jezero Crater"), null);
  assert.equal(spaceSiteNamed("earth", "Shackleton Crater"), null);
});

test("every site is a real place within range, and named once", () => {
  for (const [body, sites] of Object.entries(SPACE_SITES)) {
    assert.ok(sites.length >= 10, body);
    assert.equal(new Set(sites.map((site) => site.name.toLowerCase())).size, sites.length);
    for (const site of sites) {
      assert.ok(Math.abs(site.lat) <= 90 && Math.abs(site.lng) <= 180, site.name);
    }
  }
});

test("the time skip and the structure director are told the sites", () => {
  const director = JSON.parse(readFileSync(new URL("../Game/AI/defaultPrompts.json", import.meta.url), "utf8")).tasks.structureDirector;
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  for (const body of ["moon", "mars"]) {
    assert.ok(director.includes(spaceSiteNames(body)), body);
    assert.ok(gameplay.includes(`spaceSiteNames("${body}")`), body);
  }
  assert.match(gameplay, /spaceSiteNamed\(body, entry\.phrase\)/);
});

test("a base at a site stands there, and one beyond the map's edge is drawn at it", () => {
  const site = spaceSiteNamed("moon", "Shackleton Crater");
  const base = { id: "m1", name: "Artemis Base", kind: "moon base", family: "space", status: "active", surface: { lng: site.lng, lat: site.lat } };
  assert.deepEqual(surfacePlaceOf(base), { lng: 0, lat: -89.9 });
  const [drawn] = moonBaseFeatures([base]).features;
  assert.deepEqual(drawn.geometry.coordinates, [0, -DRAWN_LAT_LIMIT]);
});
