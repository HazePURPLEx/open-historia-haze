/*! Open Historia — the flat Political map's shapes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Makes public/maps/fate-provinces.json from a map's own areas: every border once, in kilometres on a flat map, rounded off, so
// that neighbours always fit. It holds areas, not provinces: which areas make a province is the game's to say
// (src/runtime/regions/), and an outline is worked out from them when it is needed (src/Game/PoliticalMap/geometry.js). So a
// province that is split, joined or renamed needs nothing made again.
//
//   npm install --no-save mapshaper@0.8
//   node scripts/maps/build-province-shapes.mjs [regions.geojson] [out.json]
//
// Written once for a map; run it again only for a new one.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { closeGaps } from "./close-gaps.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const from = process.argv[2] || path.join(root, "server/seed/bundled/rise-to-power/assets/regions.geojson");
const to = process.argv[3] || path.join(root, "public/maps/fate-provinces.json");
const shaper = process.env.MAPSHAPER || path.join(root, "node_modules/.bin/mapshaper");
// How much of the borders' detail is kept, and how fine the grid is they stand on. (All of it: at 55 % on a grid of 60000 the coast lay half as far out again as it need, B-483.)
const KEEP = "100%", GRID = 200000;

const dir = mkdtempSync(path.join(tmpdir(), "provinces-"));
const source = JSON.parse(readFileSync(from, "utf8"));
// (Antarctica belongs to nobody and would be a third of the picture.)
const southern = (feature) => JSON.stringify(feature.geometry.coordinates).match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/gi).every((value, index) => index % 2 === 0 || Number(value) < -55);
const features = source.features.filter((feature) => feature.properties.owner || !southern(feature))
  .map((feature) => ({ type: "Feature", geometry: feature.geometry, properties: { id: String(feature.properties.id) } }));
writeFileSync(path.join(dir, "areas.geojson"), JSON.stringify({ type: "FeatureCollection", features }));
execFileSync(shaper, ["-i", path.join(dir, "areas.geojson"), "snap", "-clean", "-proj", "webmercator", "-simplify", "weighted", KEEP, "keep-shapes",
  "-o", path.join(dir, "areas.topo.json"), "format=topojson", `quantization=${GRID}`], { stdio: "inherit" });
const topology = JSON.parse(readFileSync(path.join(dir, "areas.topo.json"), "utf8"));
const { scale: [sx, sy], translate: [tx, ty] } = topology.transform;

const areas = {};
for (const shape of Object.values(topology.objects)[0].geometries) if (shape.type) areas[shape.properties.id] = shape.type === "MultiPolygon" ? shape.arcs : [shape.arcs];
const lost = features.map((feature) => feature.properties.id).filter((id) => !areas[id]);
if (lost.length) console.log(`No shape is left of ${lost.join(", ")}: it lay wholly under others.`);
const round = (value) => Number(value.toPrecision(9));
// `arcs`: each border as x, y, then the steps to each next point, on the grid. A place is (x * scale[0] + move[0]) km east of
// Greenwich and (y * scale[1] + move[1]) km south of the Equator.
const out = { v: 1, scale: [round(sx / 1000), round(-sy / 1000)], move: [round(tx / 1000), round(-ty / 1000)], arcs: topology.arcs.map((arc) => arc.flat()), areas };
console.log(`${closeGaps(out).length} borders that were there twice are one (close-gaps.mjs).`);
writeFileSync(to, `${JSON.stringify(out)}\n`);
console.log(`${Object.keys(areas).length} areas, ${out.arcs.length} borders, ${out.arcs.reduce((sum, arc) => sum + arc.length / 2, 0)} points: ${to}`);
