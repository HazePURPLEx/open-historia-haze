/*! Open Historia — builds the night street's page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/webgpu-trial/build.mjs <folder>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
const here = path.dirname(fileURLToPath(import.meta.url)), to = path.resolve(process.argv[2]); fs.mkdirSync(to, { recursive: true });
await build({ entryPoints: [path.join(here, "page.js")], outfile: path.join(to, "street.js"), bundle: true, minify: true, format: "iife", target: "es2023", define: { "import.meta.env": "undefined", "import.meta.url": "undefined" }, logLevel: "error" });
fs.copyFileSync(path.join(here, "index.html"), path.join(to, "index.html")); console.log(to, `${(fs.statSync(path.join(to, "street.js")).size / 1e6).toFixed(2)} MB`);
