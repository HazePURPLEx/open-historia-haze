/*! Open Historia — makes the trial page of a space battle seen from above © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/battle-above/build.mjs [folder]   (dist-battle-above by default; serve the folder over http to open it)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { FILES } from "./fight.js";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-battle-above"));
fs.mkdirSync(path.join(out, "audio/space"), { recursive: true });
await build({ entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js"), bundle: true, format: "esm", target: "es2022", minify: true, legalComments: "inline", define: { "import.meta.env": '{"BASE_URL":"./"}' }, logLevel: "warning" });
// (A world's pictures are worked out beside the page, in a worker of its own, and a giant's clouds are a picture.)
await build({ entryPoints: [path.join(root, "src/Game/Space/world/mapsWorker.js")], outfile: path.join(out, "mapsWorker.js"), bundle: true, format: "esm", target: "es2022", minify: true, legalComments: "inline", define: { "import.meta.env": '{"BASE_URL":"./"}' }, logLevel: "warning" });
fs.mkdirSync(path.join(out, "space", "giants"), { recursive: true }); for (const name of ["saturn.webp", "threads.webp", "whirls.webp", "CREDITS.txt"]) fs.copyFileSync(path.join(root, "public/space/giants", name), path.join(out, "space/giants", name));
fs.copyFileSync(path.join(here, "index.html"), path.join(out, "index.html"));
// (planet.js loads these for every world. BASE_URL: beside the page, wherever that is put.)
fs.mkdirSync(path.join(out, "space-age", "fleet-ships"), { recursive: true }); for (const name of FILES) for (const file of fs.readdirSync(path.join(root, "public/space-age/fleet-ships"))) if (file.replace(/(-(colour|face|make))?\.\w+$/, "") === name) fs.copyFileSync(path.join(root, "public/space-age/fleet-ships", file), path.join(out, "space-age/fleet-ships", file));
fs.cpSync(path.join(root, "public", "mars"), path.join(out, "mars"), { recursive: true });
// (Of the sounds, only those a battle has.)
for (const name of fs.readdirSync(path.join(root, "public/audio/space"))) if (!/^(techno|exploring|black-hole|way|ray|glint|hyperdrive|arms-(charge|spark))|-(full|flying)\./.test(name)) fs.copyFileSync(path.join(root, "public/audio/space", name), path.join(out, "audio/space", name));
console.log(out);
