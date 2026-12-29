/*! Open Historia — makes the test page for watching a world blown up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/blast-test/build.mjs [folder]   (dist-blast-test by default; serve the folder over http to open it)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-blast-test"));
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js"), bundle: true, format: "esm", target: "es2022", minify: true, legalComments: "inline", define: { "import.meta.env": JSON.stringify({ BASE_URL: "./" }) }, logLevel: "warning", nodePaths: [path.join(root, "node_modules")] });
fs.copyFileSync(path.join(here, "index.html"), path.join(out, "index.html")); for (const world of ["mars", "moon"]) fs.cpSync(path.join(root, "public", world), path.join(out, world), { recursive: true });
console.log(out);
