/*! Open Historia — makes the test page for mining from the ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/mine-test/build.mjs <folder>   then shoot.mjs <folder> <pictures>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-mine-test"));
fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js"), bundle: true, format: "esm", target: "es2022", legalComments: "inline", define: { "import.meta.env": JSON.stringify({ BASE_URL: "./" }) }, logLevel: "warning", nodePaths: [path.join(root, "node_modules")] });
fs.writeFileSync(path.join(out, "index.html"), '<!DOCTYPE html><meta charset="utf-8"><title>Mining</title><style>body{margin:0;background:#000}canvas{position:fixed;inset:0;width:100%;height:100%}</style><canvas id="space"></canvas><script type="module" src="page.js"></script>');
for (const one of ["mars", "moon", "earth", "space-age/own-ships", "space-age/found-ships", "space-age/ground"]) if (fs.existsSync(path.join(root, "public", one))) fs.cpSync(path.join(root, "public", one), path.join(out, one), { recursive: true });
console.log(out);
