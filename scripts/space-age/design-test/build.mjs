/*! Open Historia — makes the test page for designing ships © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/design-test/build.mjs [folder]   (dist-design-test by default; serve the folder over http to open it)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-design-test"));
fs.mkdirSync(path.join(out, "earth"), { recursive: true });
await build({ entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js"), bundle: true, format: "esm", target: "es2022", legalComments: "inline", define: { "import.meta.env": "undefined" }, loader: { ".woff2": "file" }, external: ["/fonts/*"], logLevel: "warning" });
fs.copyFileSync(path.join(here, "index.html"), path.join(out, "index.html"));
for (const [from, to] of [["public/earth/heights.webp", "earth/heights.webp"], ["public/earth/base.webp", "earth/base.webp"], ["public/mars/clouds.webp", "earth/clouds.webp"], ["public/space-age/ships.bin", "ships.bin"]]) fs.copyFileSync(path.join(root, from), path.join(out, to));
console.log(out);
