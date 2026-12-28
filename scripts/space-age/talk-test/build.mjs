/*! Open Historia — makes the test page for talking in a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/talk-test/build.mjs [folder]   (dist-talk-test by default; serve the folder over http to open it)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-talk-test")), shared = { bundle: true, format: "esm", target: "es2022", legalComments: "inline", define: { "import.meta.env": "undefined", "process.env.NODE_ENV": '"production"' }, logLevel: "warning" };
fs.mkdirSync(out, { recursive: true });
await build({ ...shared, entryPoints: { page: path.join(here, "talk.jsx") }, outdir: out, jsx: "automatic", alias: { ship: path.join(root, "scripts/space-age/walk-test/no-ship.js") }, nodePaths: [path.join(root, "node_modules")] });
await build({ ...shared, entryPoints: ["laying-worker", "mixing-worker"].map((name) => path.join(root, "src/SceneMaker/js/people", `${name}.js`)), outdir: out });
fs.copyFileSync(path.join(here, "index.html"), path.join(out, "index.html")); fs.cpSync(path.join(root, "public/scene-maker/assets"), path.join(out, "assets"), { recursive: true });
console.log(out);
