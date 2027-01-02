/*! Open Historia — makes the trial page for boarding ships © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/boarding-test/build.mjs <folder>     the page; what else it loads out of public/ is copied by play.mjs, which sees what is asked for; `pack` makes the one that goes online
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../..");
/** `played`: with a handle for play.mjs. The page that goes online has none. */
export const make = async (dir, { played = false, packed = false, sounds = true } = {}) => {
  fs.mkdirSync(dir, { recursive: true }); const how = { bundle: true, format: "esm", target: "es2022", minify: true, legalComments: "inline", logLevel: "error", nodePaths: [path.join(root, "node_modules")], ...(packed ? { inject: [path.join(here, "packed.js")] } : {}) };
  await build({ ...how, entryPoints: [path.join(here, "page.js")], outfile: path.join(dir, "page.js"), define: { "import.meta.env": '{"BASE_URL":"./"}', "process.env.NODE_ENV": '"production"', PLAYED: String(played) } });
  await build({ ...how, outdir: dir, entryNames: "[name]", entryPoints: [...["laying-worker", "mixing-worker", "opening-worker"].map((name) => path.join(root, "src/SceneMaker/js/people", `${name}.js`)), path.join(root, "src/Game/Space/made/landWorker.js"), path.join(root, "src/Game/Space/world/mapsWorker.js")], define: { "import.meta.env": '{"BASE_URL":"./"}' } });
  // (Every weapon's sounds, and those a battle has: they are asked for only once they are to be heard.)
  if (sounds) for (const [from, left] of [["audio/arms", /^$/], ["audio/space", /^(techno|exploring|black-hole|way)/]]) { fs.mkdirSync(path.join(dir, from), { recursive: true }); for (const name of fs.readdirSync(path.join(root, "public", from))) if (name.endsWith(".mp3") && !left.test(name)) fs.copyFileSync(path.join(root, "public", from, name), path.join(dir, from, name)); }
  fs.copyFileSync(path.join(here, "index.html"), path.join(dir, "index.html"));
};
/** The page as it goes online, out of a folder where everything it asks for already lies: into `to`, with its meshes and sounds in a few files. */
export const pack = async (from, to) => {
  /* (No file there may be larger than 32 MB.) */ const MOST = 28e6, rows = {}, lots = [[]]; let at = 0; for (const name of fs.readdirSync(from, { recursive: true }).sort()) { const file = path.join(from, name); if (!fs.statSync(file).isFile() || /\.(js|html)$/.test(name)) continue; if (/\.(bin|mp3)$/.test(name)) { const bytes = fs.readFileSync(file); if (at + bytes.length > MOST) { lots.push([]); at = 0; } rows[name] = [at, bytes.length, lots.length - 1]; lots.at(-1).push(bytes); at += bytes.length; } else { fs.mkdirSync(path.dirname(path.join(to, name)), { recursive: true }); fs.copyFileSync(file, path.join(to, name)); } }
  await make(to, { packed: true, sounds: false }); lots.forEach((parts, n) => fs.writeFileSync(path.join(to, `packed-${n}.bin`), Buffer.concat(parts))); fs.writeFileSync(path.join(to, "packed.json"), JSON.stringify(rows));
};
if (process.argv[1] === fileURLToPath(import.meta.url)) await make(process.argv[2]);
