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
  fs.mkdirSync(path.join(dir, "london"), { recursive: true }); for (const name of MADE) fs.copyFileSync(path.join(made, name), path.join(dir, "london", name));
  const how = { outdir: dir, bundle: true, format: "esm", minify: true, target: "es2022", nodePaths: [path.join(root, "node_modules")], define: { "import.meta.env": "undefined" }, logLevel: "error" };
  const first = (file) => ({ stdin: { contents: `import "./packed.js";\nimport ${JSON.stringify(file)};`, resolveDir: here } });
  await build({ ...how, ...first("./play.js"), entryNames: "in" });
  for (const name of ["laying-worker", "mixing-worker", "opening-worker"]) await build({ ...how, ...first(path.join(root, "src/SceneMaker/js/people", `${name}.js`)), entryNames: name });
  const list = path.join(dir, "asked.json"), table = {}; if (fs.existsSync(list)) JSON.parse(fs.readFileSync(list, "utf8")).forEach((names, n) => { let part = 0, at = 0, rows = []; const ends = () => { if (rows.length) fs.writeFileSync(path.join(dir, `people-${n + 1}${"abcdef"[part]}.bin`), Buffer.concat(rows)); rows = []; part += 1; at = 0; }; for (const name of names) { const bytes = fs.readFileSync(path.join(root, "public", name)); if (at + bytes.length > 30e6) ends(); table[name] = [`people-${n + 1}${"abcdef"[part]}.bin`, at, bytes.length]; rows.push(bytes); at += bytes.length; } ends(); });
  fs.writeFileSync(path.join(dir, "packs.json"), JSON.stringify(table));
  fs.copyFileSync(path.join(here, "play.html"), path.join(dir, "index.html"));
};
if (process.argv[1] === fileURLToPath(import.meta.url)) await make(process.argv[2], process.argv[3]);
