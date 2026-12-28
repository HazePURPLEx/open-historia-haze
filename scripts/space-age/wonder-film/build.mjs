/*! Open Historia — makes the page of the film © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/wonder-film/build.mjs <folder>   (then shoot.mjs)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2]); fs.mkdirSync(path.join(out, "earth"), { recursive: true });
await build({ entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js"), bundle: true, format: "esm", target: "es2022", define: { "import.meta.env": "undefined" }, logLevel: "warning" });
fs.writeFileSync(path.join(out, "index.html"), '<!doctype html><meta charset="utf-8"><title>…</title><style>body{margin:0;background:#000}canvas{display:block}</style><canvas id="space"></canvas><script type="module" src="page.js"></script>');
for (const world of ["earth", "mars", "moon", "nova", "space/giants", "space-age/found-ships"]) fs.cpSync(path.join(root, "public", world), path.join(out, world), { recursive: true });
const { features } = JSON.parse(fs.readFileSync(path.join(root, "server/seed/default/cities.geojson"), "utf8")); fs.writeFileSync(path.join(out, "earth", "towns.json"), JSON.stringify(features.map(({ geometry, properties }) => [Number(geometry.coordinates[0].toFixed(2)), Number(geometry.coordinates[1].toFixed(2)), properties.population || 0])));
// (The light models are with the project's files, not here: a folder in LIGHT.)
if (process.env.LIGHT) for (const [name, file] of [["drone", "repair-drone"], ["maw", "maw"], ["weaver", "stormweaver"], ["jelly", "jellyfish"]]) fs.copyFileSync(path.join(process.env.LIGHT, `${file}-light.glb`), path.join(out, `${name}.glb`));
