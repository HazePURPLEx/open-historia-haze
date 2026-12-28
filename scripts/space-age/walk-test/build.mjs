/*! Open Historia — makes the test page for walking in a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/walk-test/build.mjs [folder] [mars|liss]   (dist-walk-test and mars by default; serve the folder over http to open it)
// SHIPS: src/Game/Space/fly/ships.js of the flying branch, for the ship on the pad. people-mars.json and people-liss.json: which of the scene maker's files the people of that page need; try.mjs writes it. ALL=1 copies all of them.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-walk-test")), from = path.join(root, "public/scene-maker/assets"), world = process.argv[3] || "mars", list = path.join(here, `people-${world}.json`);
fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [path.join(here, "walk.js")], outfile: path.join(out, "page.js"), bundle: true, format: "esm", target: "es2022", legalComments: "inline", define: { "import.meta.env": "undefined" }, alias: { worlds: path.join(here, `worlds-${world}.js`), ship: process.env.SHIPS ? path.resolve(process.env.SHIPS) : path.join(here, "no-ship.js") }, nodePaths: [path.join(root, "node_modules")], logLevel: "warning" });
// (The scene maker works two things out beside the page, each in a file of its own.)
await build({ entryPoints: ["laying-worker", "mixing-worker"].map((name) => path.join(root, "src/SceneMaker/js/people", `${name}.js`)), outdir: out, bundle: true, format: "esm", target: "es2022", legalComments: "inline", define: { "import.meta.env": "undefined" }, logLevel: "warning" });
const WORDS = { mars: {}, liss: { "Walk through Mars Base": "Walk through a Liss city", "A trial of walking through a city on Mars in 3D, seen through your own eyes. Pick the year 2022, 2028 or 2066, then walk with the keyboard and mouse under glass domes or between towers and parks.": "A trial of walking through a tide city of the Liss in 3D, seen through your own eyes: shell houses on stilts over a shallow clear sea. Pick where you start, then walk with the keyboard and mouse." } }[world];
fs.writeFileSync(path.join(out, "index.html"), Object.entries(WORDS).reduce((page, [from_, to]) => page.replaceAll(from_, to), fs.readFileSync(path.join(here, "index.html"), "utf8"))); fs.rmSync(path.join(out, "assets"), { recursive: true, force: true });
if (process.env.ALL || !fs.existsSync(list)) fs.cpSync(from, path.join(out, "assets"), { recursive: true }); else for (const file of JSON.parse(fs.readFileSync(list, "utf8"))) { fs.mkdirSync(path.dirname(path.join(out, "assets", file)), { recursive: true }); fs.copyFileSync(path.join(from, file), path.join(out, "assets", file)); }
console.log(out);
