/*! Open Historia — makes the test page for a ship and its crew © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/crew-test/build.mjs [folder]   (dist-crew-test by default; serve the folder over http to open it)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.resolve(process.argv[2] || path.join(root, "dist-crew-test")), shared = { bundle: true, minify: !process.env.PLAIN, format: "esm", target: "es2022", legalComments: "inline", define: { "import.meta.env": '{"BASE_URL":"./"}', "process.env.NODE_ENV": '"production"' }, logLevel: "warning" };
fs.mkdirSync(out, { recursive: true });
await build({ ...shared, entryPoints: { page: path.join(here, "crew.jsx") }, outdir: out, jsx: "automatic", nodePaths: [path.join(root, "node_modules")] });
await build({ ...shared, entryPoints: ["laying-worker", "mixing-worker"].map((name) => path.join(root, "src/SceneMaker/js/people", `${name}.js`)), inject: [path.join(here, "packed.js")], outdir: out });
fs.copyFileSync(path.join(here, "index.html"), path.join(out, "index.html"));
// What people are made of: pictures as they are, shapes laid together (packed.js).
const assets = path.join(root, "public/scene-maker/assets/people"), people = path.join(out, "assets/people"), packs = new Map(), index = {}; fs.mkdirSync(path.join(out, "packs"), { recursive: true }); fs.mkdirSync(people, { recursive: true });
for (const file of JSON.parse(fs.readFileSync(path.join(here, "../walk-test/people.json"), "utf8"))) { const name = path.basename(file); if (!name.endsWith(".bin")) { fs.copyFileSync(path.join(assets, name), path.join(people, name)); continue; } const first = name.split(".")[0], pack = ["her", "him"].includes(first) ? first : /^(man|woman)-|^hazel$/.test(first) ? "heads" : "shared", data = fs.readFileSync(path.join(assets, name)), now = packs.get(pack) || { size: 0, parts: [] }; index[name] = [pack, now.size, now.size + data.length]; now.size += data.length; now.parts.push(data); packs.set(pack, now); }
for (const [pack, { parts }] of packs) fs.writeFileSync(path.join(out, "packs", `${pack}.bin`), Buffer.concat(parts)); fs.writeFileSync(path.join(out, "packs.json"), JSON.stringify(index));
fs.cpSync(path.join(root, "public/mars"), path.join(out, "mars"), { recursive: true });
console.log(out, `${Math.round(fs.statSync(path.join(out, "page.js")).size / 1024)} KB`);
