/*! Open Historia — builds the test app: its pages, and for Windows the whole folder © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/webgpu-trial/build.mjs <new folder for the app's own files>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), to = path.resolve(process.argv[2]), how = { bundle: true, minify: true, format: "iife", target: "es2023", define: { "import.meta.env": "undefined", "import.meta.url": "undefined" }, logLevel: "error" };
fs.cpSync(path.join(here, "app"), to, { recursive: true });
const page = async (name, entry) => { const dir = path.join(to, "pages", name); fs.mkdirSync(dir, { recursive: true }); await build({ ...how, entryPoints: [path.join(here, entry)], outfile: path.join(dir, "page.js") }); fs.copyFileSync(path.join(here, "index.html"), path.join(dir, "index.html")); return dir; };
const street = await page("street", "page.js"); const liss = await page("liss", "liss.js"); await build({ ...how, format: "esm", entryPoints: [path.join(root, "src/Game/Space/made/landWorker.js")], outfile: path.join(liss, "landWorker.js") });
fs.mkdirSync(path.join(liss, "space-age/made"), { recursive: true }); fs.mkdirSync(path.join(street, "space-age/made"), { recursive: true }); fs.copyFileSync(path.join(root, "public/space-age/made/crowd-liss.bin"), path.join(street, "space-age/made/crowd-liss.bin")); for (const file of ["skins.webp", "crowd-liss.bin"]) fs.copyFileSync(path.join(root, "public/space-age/made", file), path.join(liss, "space-age/made", file)); console.log(to);
