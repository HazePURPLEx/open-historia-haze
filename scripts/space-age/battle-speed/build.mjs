/*! Open Historia — makes the page that measures battles in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/battle-speed/build.mjs <folder> [root of the game to measure]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(process.argv[2] || "dist-battle-speed"), root = path.resolve(process.argv[3] || path.join(here, "../../.."));
fs.mkdirSync(out, { recursive: true });
// (Another root: the same page, but every file of the game from there.)
await build({ entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js"), bundle: true, format: "esm", target: "es2022", minify: false, define: { "import.meta.env": '{"BASE_URL":"./"}' }, logLevel: "warning", plugins: [{ name: "root", setup: (it) => it.onResolve({ filter: /^\.\.\/\.\.\/\.\.\/src\// }, (one) => ({ path: path.join(root, one.path.replace("../../../", "")) })) }] });
fs.writeFileSync(path.join(out, "index.html"), '<!DOCTYPE html><html><body style="margin:0;background:#000"><canvas></canvas><script type="module" src="page.js"></script></body></html>');
for (const name of fs.readdirSync(path.join(root, "public"))) { const to = path.join(out, name); if (name === "index.html") continue; fs.rmSync(to, { recursive: true, force: true }); fs.symlinkSync(path.join(root, "public", name), to); }
