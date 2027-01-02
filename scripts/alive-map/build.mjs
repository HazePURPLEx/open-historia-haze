/*! Open Historia — makes the trial map's page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/alive-map/build.mjs [folder]   (serve the folder over http to open it)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-alive-map"));
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, "maps"), { recursive: true });
await build({ bundle: true, format: "esm", target: "es2022", define: { "import.meta.env": JSON.stringify({ BASE_URL: "./" }) }, entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js"), loader: { ".js": "jsx" }, jsx: "automatic", logLevel: "warning" });
for (const name of ["index.html", "page.css", "faces.webp"]) fs.copyFileSync(path.join(here, name), path.join(out, name));
for (const name of ["fate-provinces.json", "towns.json"]) fs.copyFileSync(path.join(root, "public/maps", name), path.join(out, "maps", name));
fs.copyFileSync(path.join(root, "public/earth/lights.webp"), path.join(out, "lights.webp"));
console.log(out);
