/*! Open Historia — makes the trial page for boarding ships © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/boarding-test/build.mjs <folder>     the page; what else it loads out of public/ is copied by play.mjs, which sees what is asked for
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../..");
/** `played`: with a handle for play.mjs. The page that goes online has none. */
export const make = async (dir, { played = false } = {}) => {
  fs.mkdirSync(dir, { recursive: true }); const how = { bundle: true, format: "esm", target: "es2022", minify: true, legalComments: "inline", logLevel: "error", nodePaths: [path.join(root, "node_modules")] };
  await build({ ...how, entryPoints: [path.join(here, "page.js")], outfile: path.join(dir, "page.js"), define: { "import.meta.env": '{"BASE_URL":"./"}', "process.env.NODE_ENV": '"production"', PLAYED: String(played) } });
  await build({ ...how, outdir: dir, entryNames: "[name]", entryPoints: [...["laying-worker", "mixing-worker", "opening-worker"].map((name) => path.join(root, "src/SceneMaker/js/people", `${name}.js`)), path.join(root, "src/Game/Space/made/landWorker.js"), path.join(root, "src/Game/Space/world/mapsWorker.js")], define: { "import.meta.env": '{"BASE_URL":"./"}' } });
  // (Every weapon's sounds, and those a battle has: they are asked for only once they are to be heard.)
  for (const [from, left] of [["audio/arms", /^$/], ["audio/space", /^(techno|exploring|black-hole|way)/]]) { fs.mkdirSync(path.join(dir, from), { recursive: true }); for (const name of fs.readdirSync(path.join(root, "public", from))) if (name.endsWith(".mp3") && !left.test(name)) fs.copyFileSync(path.join(root, "public", from, name), path.join(dir, from, name)); }
  fs.copyFileSync(path.join(here, "index.html"), path.join(dir, "index.html"));
};
if (process.argv[1] === fileURLToPath(import.meta.url)) await make(process.argv[2]);
