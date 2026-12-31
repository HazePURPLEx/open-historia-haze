/*! Open Historia — London: puts the page together on which the opening is walked © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/london/make-page.mjs <folder with the made files> <folder for the page>
// The first time, `play.mjs <folder> <pictures> asks` then writes down what else it loads out of public/; make it once more, and that lies in three files (packed.js).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../..");
const MADE = ["bridge.bin", "flat.bin", "street.bin", "people-room.bin", "people-walk.bin", "people-frozen.bin", "skins.webp", "relief.webp", "prints.webp", "prints.json", "signs.webp", "signs.json"];
export const make = async (made, dir) => {
  fs.mkdirSync(path.join(dir, "london"), { recursive: true }); const MOST = 30e6, table = {}; for (const name of MADE) { const bytes = fs.readFileSync(path.join(made, name)), to = path.join(dir, "london", name); fs.rmSync(to, { force: true }); if (bytes.length <= MOST) { fs.writeFileSync(to, bytes); continue; } table[`london/${name}`] = []; for (let n = 0; n * MOST < bytes.length; n += 1) { const one = bytes.subarray(n * MOST, (n + 1) * MOST); fs.writeFileSync(`${to}.${n}.bin`, one); table[`london/${name}`].push([`london/${name}.${n}.bin`, 0, one.length]); } }
  const how = { outdir: dir, bundle: true, format: "esm", minify: true, target: "es2022", nodePaths: [path.join(root, "node_modules")], define: { "import.meta.env": "undefined" }, logLevel: "error" };
  const first = (file) => ({ stdin: { contents: `import "./packed.js";\nimport ${JSON.stringify(file)};`, resolveDir: here } });
  await build({ ...how, ...first("./play.js"), entryNames: "in" });
  for (const name of ["laying-worker", "mixing-worker", "opening-worker"]) await build({ ...how, ...first(path.join(root, "src/SceneMaker/js/people", `${name}.js`)), entryNames: name });
  const list = path.join(dir, "asked.json"); if (fs.existsSync(list)) JSON.parse(fs.readFileSync(list, "utf8")).forEach((names, n) => { /* (Each begins with its own name, so that nobody takes it for the first picture in it.) */ const HEAD = Buffer.from("London: a pack  "); let part = 0, at = HEAD.length, rows = []; const ends = () => { if (rows.length) fs.writeFileSync(path.join(dir, `people-${n + 1}${"abcdef"[part]}.bin`), Buffer.concat([HEAD, ...rows])); rows = []; part += 1; at = HEAD.length; }; for (const name of names) { const bytes = fs.readFileSync(path.join(root, "public", name)); if (at + bytes.length > MOST) ends(); table[name] = [[`people-${n + 1}${"abcdef"[part]}.bin`, at, bytes.length]]; rows.push(bytes); at += bytes.length; } ends(); });
  fs.writeFileSync(path.join(dir, "packs.json"), JSON.stringify(table));
  fs.copyFileSync(path.join(here, "play.html"), path.join(dir, "index.html"));
};
if (process.argv[1] === fileURLToPath(import.meta.url)) await make(process.argv[2], process.argv[3]);
