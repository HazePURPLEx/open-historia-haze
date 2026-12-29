/*! Open Historia — makes the test page for weapons on foot © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/arms-test/build.mjs [folder]   (dist-arms-test by default; serve the folder over http to open it)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-arms-test")); fs.mkdirSync(out, { recursive: true });
// (The Things page can offer somebody a drink by text, which asks the AI. This page has no phone and no AI, and nothing to drink, so it goes without them.)
const noPhone = { name: "no-phone", setup(one) { one.onResolve({ filter: /\/phoneText\.js$/ }, () => ({ path: "phone", namespace: "none" })); one.onLoad({ filter: /.*/, namespace: "none" }, () => ({ contents: "export const answerPhoneText = async () => { throw new Error('There is no phone here.'); };" })); } };
await build({ plugins: [noPhone], entryPoints: [path.join(here, "arms.js")], outfile: path.join(out, "page.js"), bundle: true, minify: true, format: "esm", target: "es2022", legalComments: "inline", loader: { ".woff2": "file" }, assetNames: "[name]", define: { "import.meta.env": '{"BASE_URL":"./"}', "process.env.NODE_ENV": '"production"' }, nodePaths: [path.join(root, "node_modules")], logLevel: "warning" });
// The people: the scene maker's files that the walk's people need, and the two things it works out beside the page.
const assets = path.join(root, "public/scene-maker/assets"); await build({ entryPoints: ["laying-worker", "mixing-worker"].map((name) => path.join(root, "src/SceneMaker/js/people", `${name}.js`)), outdir: out, bundle: true, minify: true, format: "esm", target: "es2022", legalComments: "inline", define: { "import.meta.env": "undefined" }, logLevel: "warning" });
for (const file of JSON.parse(fs.readFileSync(path.join(here, "../walk-test/people.json"), "utf8"))) { const to = path.join(out, "assets", file); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(assets, file), to); }
fs.cpSync(path.join(root, "public/space-age/arms"), path.join(out, "space-age/arms"), { recursive: true });
fs.copyFileSync(path.join(here, "index.html"), path.join(out, "index.html")); console.log(out, `${Math.round(fs.statSync(path.join(out, "page.js")).size / 1024)} KB`);
