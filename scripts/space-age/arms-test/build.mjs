/*! Open Historia — makes the test page for weapons on foot © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/arms-test/build.mjs [folder]   (dist-arms-test by default; serve the folder over http to open it)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-arms-test")); fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [path.join(here, "arms.js")], outfile: path.join(out, "page.js"), bundle: true, minify: true, format: "esm", target: "es2022", legalComments: "inline", define: { "import.meta.env": "undefined" }, nodePaths: [path.join(root, "node_modules")], logLevel: "warning" });
fs.copyFileSync(path.join(here, "index.html"), path.join(out, "index.html")); console.log(out, `${Math.round(fs.statSync(path.join(out, "page.js")).size / 1024)} KB`);
