/*! Open Historia — what the story has put in space, as the globe shows it: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Map/spaceScene.test.js
//
// Runs without node_modules: spaceScene.js imports only the game's own pure
// modules. The drawing is checked on a canvas that records what is asked of it.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import {
  SPACE,
  drawSpaceScene,
  hiddenByEarth,
  moonFacePlace,
  moonLitShare,
  orbitOf,
  orbitPointAt,
  projectPoint,
  spaceHitAt,
  spaceObjectsOf,
  earthBesideMoon,
  capCellsOf,
  CAP_EDGE,
  sublunarPoint,
  subMarsPoint,
} from "./spaceScene.js";
import { isSpaceMarker, isSpaceStation, spaceBodyOf, structureKindFamily, KIND_FAMILIES } from "../../runtime/markerFamily.js";
import { STRUCTURE_KINDS } from "../AI/gameplaySchemas.js";
import { buildMarkerFeatureCollection } from "./markerFeatures.js";

const marker = (id, kind, extra = {}) => ({ id, name: id, kind, family: "space", ownerCode: "New Republica", lng: -118.2, lat: 34, status: "active", ...extra });

test("the space family: where each kind is, by id, and one of its own words is in orbit", () => {
  assert.equal(spaceBodyOf(marker("a", "satellite")), "orbit");
  assert.equal(spaceBodyOf(marker("b", "space station")), "orbit");
  assert.equal(spaceBodyOf(marker("c", "moon_base")), "moon", "an id, its spacing written any way");
  assert.equal(spaceBodyOf(marker("d", "mars base")), "mars");
  assert.equal(spaceBodyOf(marker("e", "спутник")), "orbit", "a kind in other words is in orbit, never read");
  assert.equal(spaceBodyOf({ kind: "satellite", family: "military" }), "", "a structure given another family is on the ground");
  assert.equal(spaceBodyOf({ kind: "radar station" }), "", "and so is one of another kind");
  assert.equal(isSpaceMarker({ kind: "moon base" }), true, "the game's own kind is in space by its id, as every kind's family is");
  assert.equal(isSpaceStation(marker("s", "space station")), true);
  assert.equal(isSpaceStation(marker("t", "satellite")), false);
  for (const kind of ["satellite", "space station", "moon base", "mars base"]) {
    assert.ok(STRUCTURE_KINDS.includes(kind), `the structure director may build a ${kind}`);
    assert.equal(structureKindFamily(kind), "space");
    assert.equal(KIND_FAMILIES[kind], "space", `the Workshop and the Game Master offer a ${kind}`);
  }
});

test("only what is up there is drawn: nothing planned or abandoned, nothing on the ground; what was destroyed in orbit is debris", () => {
  const objects = spaceObjectsOf([
    marker("Sat", "satellite"),
    marker("Station", "space station", { status: "under_construction" }),
    marker("Selene", "moon base"),
    marker("Ares", "mars base", { ownerCode: "" }),
    marker("Plan", "satellite", { status: "planned" }),
    marker("Gone", "satellite", { status: "destroyed" }),
    marker("Ruin", "moon base", { status: "destroyed" }),
    { id: "base", name: "Base", kind: "military base", family: "military", lng: 0, lat: 0 },
  ]);
  assert.deepEqual(objects.map((object) => [object.name, object.body, object.station, object.debris]), [["Sat", "orbit", false, false], ["Station", "orbit", true, false], ["Selene", "moon", false, false], ["Ares", "mars", false, false], ["Gone", "orbit", false, true]]);
  assert.ok(objects[1].alpha < objects[0].alpha, "one still being built is fainter");
});

test("the ground map leaves space out", () => {
  const collection = buildMarkerFeatureCollection([marker("Sat", "satellite"), { id: "b", name: "Base", kind: "military base", lng: 1, lat: 1 }]);
  assert.deepEqual(collection.features.map((feature) => feature.properties.name), ["Base"]);
});

test("an orbit is a circle round the Earth through the launch site, above the ground, stations higher and slower", () => {
  const sat = spaceObjectsOf([marker("Sat", "satellite")])[0];
  const station = spaceObjectsOf([marker("Station", "space station")])[0];
  const orbit = orbitOf(sat);
  const high = orbitOf(station);
  for (const seconds of [0, 13, 40, 77]) {
    const point = orbitPointAt(orbit, seconds);
    assert.ok(Math.abs(Math.hypot(...point) - orbit.radius) < 1e-9);
  }
  assert.ok(orbit.radius > 1 && orbit.radius < high.radius);
  assert.ok(high.period > orbit.period);
  // At its phase's start it is over the launch site.
  const over = orbitPointAt(orbit, (-orbit.phase * orbit.period) / (Math.PI * 2)).map((value) => value / orbit.radius);
  over.forEach((value, index) => assert.ok(Math.abs(value - orbit.u[index]) < 1e-9));
  // The same thing has the same orbit each time.
  assert.deepEqual(orbitOf(sat), orbit);
  // It comes round again after its period.
  const a = orbitPointAt(orbit, 5);
  const b = orbitPointAt(orbit, 5 + orbit.period);
  a.forEach((value, index) => assert.ok(Math.abs(value - b[index]) < 1e-9));
});

test("the Earth hides what is behind it from the camera, and nothing else", () => {
  const camera = [0, 0, 3];
  assert.equal(hiddenByEarth([0, 0, -1.2], camera), true);
  assert.equal(hiddenByEarth([0, 0, 1.2], camera), false);
  assert.equal(hiddenByEarth([1.3, 0, 0], camera), false, "off to the side, seen past the limb");
  assert.equal(hiddenByEarth([0, 0, -64], camera), true, "the Moon behind the planet");
  assert.equal(hiddenByEarth([0, 0, -1.2], null), false, "with no camera, nothing is hidden");
});

test("the Moon and Mars are placed where they are, as the Sun is", () => {
  for (const date of [new Date("2016-01-01T00:00:00Z"), new Date("2026-12-07T04:00:00Z"), new Date("2031-06-15T12:00:00Z")]) {
    const moon = sublunarPoint(date);
    const mars = subMarsPoint(date);
    assert.ok(Math.abs(moon.lat) <= 29, "the Moon never stands over a place beyond 29°");
    assert.ok(Math.abs(mars.lat) <= 26, "Mars, on the ecliptic, never beyond the tropics' reach and a little");
    assert.ok(moon.lng >= -180 && moon.lng <= 180 && mars.lng >= -180 && mars.lng <= 180);
  }
  // The Moon goes round in about a month: a week later it is a quarter of the sky away.
  const now = sublunarPoint(new Date("2026-12-07T00:00:00Z"));
  const later = sublunarPoint(new Date("2026-12-14T00:00:00Z"));
  assert.notDeepEqual(now, later);
  assert.equal(moonLitShare([0, 0, 1], [0, 0, 1]), 0, "new, between us and the Sun");
  assert.equal(moonLitShare([0, 0, 1], [0, 0, -1]), 1, "full, opposite it");
  assert.ok(Math.abs(moonLitShare([0, 0, 1], [1, 0, 0]) - 0.5) < 1e-9, "a quarter, at right angles");
  const [x, y] = moonFacePlace({ id: "Selene" });
  assert.ok(Math.hypot(x, y) <= 0.75 + 1e-9, "a base is on the Moon's face");
  // Where it stands on the Moon decides where it is on the face: the south pole is at the bottom.
  const [sx, sy, near] = moonFacePlace({ id: "S", surface: { lng: 0, lat: -80 } });
  assert.ok(Math.abs(sx) < 1e-9 && sy > 0.85 && near === true);
  const [, , far] = moonFacePlace({ id: "F", surface: { lng: 180, lat: 0 } });
  assert.equal(far, false, "the far side is not the near side");
});

// A canvas that records what is drawn on it.
const recordingCanvas = () => {
  const calls = [];
  const context = new Proxy({}, {
    get: (target, key) => {
      if (key in target) return target[key];
      return (...args) => calls.push([key, ...args]);
    },
    set: (target, key, value) => {
      target[key] = value;
      calls.push([`set ${String(key)}`, value]);
      return true;
    },
  });
  return { width: 0, height: 0, calls, getContext: () => context };
};
// A camera at z = 3 looking at the Earth's centre: a simple perspective matrix (column-major), so a point
// at z = 0 on the axis is in the middle of the screen.
const CAMERA = [0, 0, 3];
const MATRIX = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, -1, 0, 0, 0, 3];

test("projecting: a point before the camera is on the screen, one behind it is not", () => {
  const middle = projectPoint([0, 0, 0], MATRIX, 800, 600);
  assert.deepEqual(middle, { x: 400, y: 300 });
  assert.equal(projectPoint([0, 0, 5], MATRIX, 800, 600), null);
});

test("drawn: orbits and what is on them, nothing at all without anything up there, and nothing off the globe", () => {
  // Launched from under the camera, so they are on the near side.
  const near = { lng: 0, lat: 0 };
  const objects = spaceObjectsOf([marker("Sat", "satellite", near), marker("Haven", "space station", near), marker("Selene", "moon base"), marker("Ares", "mars base")]);
  const canvas = recordingCanvas();
  drawSpaceScene({ canvas, matrix: MATRIX, cameraPosition: CAMERA, width: 800, height: 600, objects, colourOf: () => "rgb(200, 40, 40)", seconds: 0, date: new Date("2026-12-07T04:00:00Z"), sun: { lng: 0, lat: 0 } });
  assert.equal(canvas.width, 800);
  assert.ok(canvas.calls.some(([name]) => name === "clearRect"), "cleared first");
  assert.ok(canvas.calls.filter(([name]) => name === "arc").length >= 4, "points drawn");
  assert.ok(canvas.calls.some(([name]) => name === "stroke"), "orbits drawn");
  // Names: the station's (when it is on the near side) and the bases'. Never a gradient.
  assert.ok(canvas.calls.every(([name]) => !/Gradient/.test(String(name))));
  const empty = recordingCanvas();
  drawSpaceScene({ canvas: empty, matrix: MATRIX, cameraPosition: CAMERA, width: 800, height: 600, objects: [] });
  assert.deepEqual(empty.calls.filter(([name]) => name !== "setTransform" && name !== "clearRect"), []);
  const flat = recordingCanvas();
  drawSpaceScene({ canvas: flat, matrix: MATRIX, cameraPosition: CAMERA, width: 800, height: 600, objects, opacity: 0 });
  assert.equal(flat.calls.some(([name]) => name === "arc"), false, "the flat map has no space round it");
});

test("it is drawn over the globe only, takes no pointer, and holds still under Reduce motion", () => {
  const read = (relative) => fs.readFileSync(new URL(relative, import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const scene = read("./MapScene.jsx");
  assert.match(scene, /<SpaceLayer active=\{isGlobe\} \/>/);
  assert.match(scene, /<SpaceLayer active=\{isGlobe\} body=\{body\} \/>/, "and on the Moon's and Mars's globe");
  const world = read("./World.jsx");
  const layer = read("./SpaceLayer.jsx");
  assert.match(world, /id="oh-globe-orbits"[\s\S]{0,260}pointerEvents: "none"/);
  // Its id is no other element's: getElementById found the view's own box, which has no canvas to draw on.
  assert.equal(world.match(/id="oh-globe-orbits"/g).length, 1);
  assert.match(layer, /document\.getElementById\("oh-globe-orbits"\)/);
  assert.match(layer, /typeof found\?\.getContext === "function"/, "only a canvas is drawn on");
  assert.match(layer, /const still = reduceMotionEnabled\(\);/);
  assert.match(layer, /seconds: still \? 0 : now \/ 1000,/);
  assert.match(layer, /if \(!still\) \{/, "no arrival pulses under Reduce motion");
  assert.match(layer, /if \(document\.visibilityState === "hidden" \|\| reduceMotionEnabled\(\)\) return;/);
  assert.ok(SPACE.namesMost > 0);
});

test("what is drawn can be clicked where it was drawn: a satellite or station by its id, the Moon and Mars by name", () => {
  const near = { lng: 0, lat: 0 };
  const objects = spaceObjectsOf([marker("Sat", "satellite", near), marker("Haven", "space station", near), marker("Selene", "moon base")]);
  const hits = drawSpaceScene({ canvas: recordingCanvas(), matrix: MATRIX, cameraPosition: CAMERA, width: 800, height: 600, objects, seconds: 0, date: new Date("2026-12-07T04:00:00Z"), sun: { lng: 0, lat: 0 } });
  const ids = hits.map((hit) => hit.id ?? hit.body);
  for (const hit of hits) {
    assert.equal(spaceHitAt(hits, hit.x + 1, hit.y)?.id ?? spaceHitAt(hits, hit.x + 1, hit.y)?.body, hit.id ?? hit.body);
  }
  assert.ok(ids.includes("Sat") || ids.includes("Haven"), "something in orbit on the near side");
  assert.equal(spaceHitAt(hits, -500, -500), null);
  assert.deepEqual(drawSpaceScene({ canvas: recordingCanvas(), matrix: MATRIX, cameraPosition: CAMERA, width: 800, height: 600, objects: [] }), []);
  const layer = fs.readFileSync(new URL("./SpaceLayer.jsx", import.meta.url), "utf8");
  assert.match(layer, /addEventListener\("click", click, true\)/, "caught before the map has it");
  assert.match(layer, /if \(hit\.body\) \{\s*setMapBody\(hit\.body\);/);
  assert.match(layer, /onFeatureSelected\(\{\s*source: "marker"/);
});

test("debris is grey pieces along the orbit; an arrival is ringed, and not when it is old", () => {
  const near = { lng: 0, lat: 0 };
  let seconds = 0;
  const draw = (objects, arrivals = {}) => {
    const canvas = recordingCanvas();
    const hits = drawSpaceScene({ canvas, matrix: MATRIX, cameraPosition: CAMERA, width: 800, height: 600, objects, seconds, arrivals, sun: { lng: 0, lat: 0 } });
    canvas.calls.hits = hits;
    return canvas.calls;
  };
  // A moment when the new one is on the near side, where it is seen.
  while (seconds < 200 && !draw(spaceObjectsOf([marker("New", "satellite", near)])).hits.some((hit) => hit.id === "New")) seconds += 1;
  const debris = draw(spaceObjectsOf([marker("Gone", "satellite", { ...near, status: "destroyed" })]));
  assert.ok(debris.filter(([name]) => name === "fillRect").length > 0, "its pieces");
  assert.ok(debris.some(([name]) => name === "setLineDash"), "its belt");
  const sat = spaceObjectsOf([marker("New", "satellite", near)]);
  const rings = (calls) => calls.filter(([name]) => name === "arc").length;
  assert.ok(rings(draw(sat, { New: 0.5 })) > rings(draw(sat)), "a new arrival is ringed");
  assert.equal(rings(draw(sat, { New: SPACE.arrivalSeconds + 1 })), rings(draw(sat)));
});

test("on the Moon's view the Earth is beside it toward the near side, and never seen from straight over the far side", () => {
  const overNear = earthBesideMoon([0.3, 0.2, 3]);
  assert.ok(overNear && overNear.point[2] > 0, "toward the near side");
  assert.equal(earthBesideMoon([0, 0, -3]), null);
  assert.ok(earthBesideMoon([0, 0, 3]).point[1] > 0, "straight over the near side: above the Moon");
  const canvas = recordingCanvas();
  drawSpaceScene({ canvas, matrix: MATRIX, cameraPosition: CAMERA, width: 800, height: 600, body: "moon", objects: spaceObjectsOf([marker("Sat", "satellite")]), sun: { lng: 90, lat: 0 } });
  assert.ok(canvas.calls.some(([name, text]) => name === "fillText" && text === "Earth"));
  const mars = recordingCanvas();
  drawSpaceScene({ canvas: mars, matrix: MATRIX, cameraPosition: CAMERA, width: 800, height: 600, body: "mars", objects: [] });
  assert.equal(mars.calls.some(([name, text]) => name === "fillText" && text === "Earth"), false);
});

test("the poles of the Moon and Mars are cells from the map's edge to the pole, laid from the body's own picture", () => {
  for (const north of [true, false]) {
    const cells = capCellsOf(north);
    const lats = cells.flatMap((cell) => cell.corners.map(([, lat]) => Math.abs(lat)));
    assert.equal(Math.min(...lats), CAP_EDGE);
    assert.equal(Math.max(...lats), 90);
    assert.ok(CAP_EDGE < 85.0511, "over the map's own edge");
  }
  const picture = { naturalWidth: 512, naturalHeight: 96 };
  const canvas = recordingCanvas();
  drawSpaceScene({ canvas, matrix: MATRIX, cameraPosition: [0, 2.6, 1.5], width: 800, height: 600, body: "mars", caps: picture, objects: [] });
  assert.ok(canvas.calls.some(([name, image]) => name === "drawImage" && image === picture));
  const layer = fs.readFileSync(new URL("./SpaceLayer.jsx", import.meta.url), "utf8");
  assert.match(layer, /moon: "\/moon\/caps\.jpg", mars: "\/mars\/caps\.jpg"/);
  for (const body of ["moon", "mars"]) assert.ok(fs.existsSync(new URL(`../../../public/${body}/caps.jpg`, import.meta.url)), body);
});
