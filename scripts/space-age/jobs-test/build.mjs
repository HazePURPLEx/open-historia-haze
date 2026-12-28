/*! Open Historia — makes the test page for flying jobs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/jobs-test/build.mjs [folder]   (dist-jobs-test by default; serve the folder over http to open it)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { boards } from "./example.mjs";

// ("./": a published page lies in a folder of its own, not at the top of its address, and an empty one is read as "/".)
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-jobs-test"));
fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [path.join(here, "page.js")], outfile: path.join(out, "page.js"), bundle: true, format: "esm", target: "es2022", legalComments: "inline", define: { "import.meta.env": '{"BASE_URL":"./"}' }, logLevel: "warning" });
fs.copyFileSync(path.join(here, "index.html"), path.join(out, "index.html")); fs.cpSync(path.join(root, "public/mars"), path.join(out, "mars"), { recursive: true });
fs.writeFileSync(path.join(out, "boards.json"), JSON.stringify(boards()));
console.log(out);
