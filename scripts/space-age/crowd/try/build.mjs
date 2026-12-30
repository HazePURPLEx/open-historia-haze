/*! Open Historia — makes the page to walk among a crowd on, as a folder of files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/crowd/try/build.mjs <folder>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../../.."), [, , out] = process.argv; fs.mkdirSync(path.join(out, "space-age/made"), { recursive: true });
const how = { bundle: true, minify: true, format: "iife", target: "es2022", define: { "import.meta.env": '{"BASE_URL":"./"}', "import.meta.url": "undefined" }, nodePaths: [path.join(root, "node_modules")], logLevel: "error" };
await Promise.all([build({ ...how, entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js") }), build({ ...how, entryPoints: [path.join(root, "src/Game/Space/made/landWorker.js")], outfile: path.join(out, "landWorker.js") })]);
for (const file of ["skins.webp", "crowd-liss.bin"]) fs.copyFileSync(path.join(root, "public/space-age/made", file), path.join(out, "space-age/made", file)); fs.copyFileSync(path.join(here, "index.html"), path.join(out, "index.html")); for (const file of fs.readdirSync(out, { recursive: true })) if (fs.statSync(path.join(out, file)).isFile()) console.log(file, `${(fs.statSync(path.join(out, file)).size / 1e6).toFixed(2)} MB`);
