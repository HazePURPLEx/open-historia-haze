/*! Open Historia — makes the page to try a battle against a swarm on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/swarm-trial/build.mjs <folder> [tests]   The folder then holds index.html and what it fetches.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../..");
export const make = async (out, tests = false) => {
  fs.mkdirSync(path.join(out, "space-age/wild"), { recursive: true }); fs.mkdirSync(path.join(out, "space-age/made"), { recursive: true });
  const how = { bundle: true, minify: !tests, format: "iife", target: "es2022", define: { "import.meta.env": '{"BASE_URL":"./"}', "import.meta.url": "undefined", TESTS: String(tests) }, nodePaths: [path.join(root, "node_modules")], logLevel: "error" };
  await Promise.all([build({ ...how, entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js") }), build({ ...how, entryPoints: [path.join(root, "src/Game/Space/made/landWorker.js")], outfile: path.join(out, "landWorker.js") })]);
  fs.mkdirSync(path.join(out, "space-age/parts"), { recursive: true });
  for (const file of ["made/skins.webp", "parts/gun-gatling.bin", ...["skin", "rough", "bumps"].map((name) => `parts/gun-gatling-${name}.webp`), ...["beetle", "reaper"].flatMap((name) => [`wild/${name}.bin`, `wild/${name}.webp`, `wild/${name}-slopes.webp`])]) fs.copyFileSync(path.join(root, "public/space-age", file), path.join(out, "space-age", file));
  fs.writeFileSync(path.join(out, "index.html"), fs.readFileSync(path.join(here, "index.html"), "utf8").replace("<!--CODE-->", '<script src="./page.js"></script>'));
};
if (process.argv[1] === fileURLToPath(import.meta.url)) { const [, , out, tests] = process.argv; await make(out, tests === "tests"); console.log(out, fs.readdirSync(out, { recursive: true }).filter((file) => fs.statSync(path.join(out, file)).isFile()).map((file) => `${file} ${(fs.statSync(path.join(out, file)).size / 1e6).toFixed(2)} MB`).join(", ")); }
