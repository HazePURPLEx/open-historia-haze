/*! Open Historia — makes the test page for flying your own ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/fly-test/build.mjs [folder]   (dist-fly-test by default; serve the folder over http to open it)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-fly-test"));
fs.mkdirSync(path.join(out, "earth"), { recursive: true });
await build({ entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js"), bundle: true, format: "esm", target: "es2022", legalComments: "inline", define: { "import.meta.env": "undefined" }, logLevel: "warning" });
fs.copyFileSync(path.join(here, "index.html"), path.join(out, "index.html"));
for (const [from, to] of [["public/earth/heights.webp", "heights.webp"], ["public/earth/base.webp", "base.webp"], ["public/mars/clouds.webp", "clouds.webp"]]) fs.copyFileSync(path.join(root, from), path.join(out, "earth", to));
// The towns of the game's own map: where each is and how many live there, for the lights at night.
const { features } = JSON.parse(fs.readFileSync(path.join(root, "server/seed/default/cities.geojson"), "utf8"));
fs.writeFileSync(path.join(out, "earth", "towns.json"), JSON.stringify(features.map(({ geometry, properties }) => [Number(geometry.coordinates[0].toFixed(2)), Number(geometry.coordinates[1].toFixed(2)), properties.population || 0])));
console.log(out);
