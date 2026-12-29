/*! Open Historia — makes the page that draws the sketches of new superweapons © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/superweapon-looks/build.mjs [folder]   Not part of the game: only pictures to choose from.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-superweapon-looks"));
fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js"), bundle: true, format: "esm", target: "es2022", legalComments: "inline", define: { "import.meta.env": JSON.stringify({ BASE_URL: "./" }), "process.env.NODE_ENV": '"production"' }, logLevel: "warning", nodePaths: [path.join(root, "node_modules")] });
fs.writeFileSync(path.join(out, "index.html"), "<!doctype html><meta charset=utf-8><title>Superweapon looks</title><style>body{margin:0;background:#000}canvas{display:block}</style><canvas id=space></canvas><script type=module src=page.js></script>\n");
