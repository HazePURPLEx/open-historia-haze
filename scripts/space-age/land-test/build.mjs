/*! Open Historia — makes the test page for flying down to the ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/land-test/build.mjs [folder]   (dist-land-test by default; serve the folder over http to open it)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

// (The page may lie anywhere, not only at the top of its address: it asks for its files from where it is itself.)
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-land-test")), from = path.join(root, "public/scene-maker/assets"), how = { bundle: true, format: "esm", target: "es2022", legalComments: "inline", define: { "import.meta.env": JSON.stringify({ BASE_URL: "./", VITE_MADE_WORLDS: process.env.VITE_MADE_WORLDS || "" }) }, logLevel: "warning" };
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
await build({ ...how, entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js"), alias: { ship: path.join(root, "src/Game/Space/fly/ships.js") }, nodePaths: [path.join(root, "node_modules")] });
await build({ ...how, entryPoints: ["laying-worker", "mixing-worker"].map((name) => path.join(root, "src/SceneMaker/js/people", `${name}.js`)), outdir: out });
await build({ ...how, entryPoints: [path.join(root, "src/Game/Space/open/worker.js")], outfile: path.join(out, "ground-worker.js") });
// (Where made/join/beastsIn.js looks for it from the page.)
await build({ ...how, entryPoints: [path.join(root, "src/Game/Space/made/beasts/growWorker.js")], outfile: path.join(out, "beasts/growWorker.js") });
fs.copyFileSync(path.join(here, "index.html"), path.join(out, "index.html")); for (const world of ["mars", "moon"]) fs.cpSync(path.join(root, "public", world), path.join(out, world), { recursive: true });
fs.cpSync(path.join(root, "public/earth"), path.join(out, "earth"), { recursive: true });
for (const own of ["space/giants", "venus"]) fs.cpSync(path.join(root, "public", own), path.join(out, own), { recursive: true });
for (const own of ["wild", "ground", "surfaces", "parts", "found-ships", "suits", "finds", "hold", "shell", "made", "vehicles"]) fs.cpSync(path.join(root, "public/space-age", own), path.join(out, "space-age", own), { recursive: true });
for (const file of JSON.parse(fs.readFileSync(path.join(here, "people.json"), "utf8"))) { fs.mkdirSync(path.dirname(path.join(out, "assets", file)), { recursive: true }); fs.copyFileSync(path.join(from, file), path.join(out, "assets", file)); }
console.log(out);
