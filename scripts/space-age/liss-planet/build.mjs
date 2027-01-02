/*! Open Historia — makes the page to choose a place on the Liss' world and walk there, as a folder of files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/liss-planet/build.mjs <folder>      what else it loads out of public/ is copied by play.mjs, which sees what is asked for
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../..");
const STYLE = `:root{color-scheme:dark}*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:#04060a;color:#f4f1ea;font:16px/1.45 Figtree,"Segoe UI",system-ui,sans-serif}button{font:inherit;color:inherit;cursor:pointer}
.chooser{height:100%;overflow:hidden;display:grid;grid-template-columns:minmax(0,1fr) 23rem;gap:2vw;align-items:center;padding:2vh 2vw}.planet{position:relative;width:min(100%,94vh);aspect-ratio:1;margin:auto}.planet canvas{position:absolute;left:-15%;top:-15%;width:130%;height:130%;display:block;touch-action:none;cursor:grab}
.planet button{position:absolute;transform:translate(-7px,-50%);display:flex;align-items:center;gap:.4rem;background:none;border:0;padding:.2rem 0;font-weight:600;font-size:.86rem;text-shadow:0 0 4px #000,0 1px 3px #000;white-space:nowrap}.planet i{width:14px;height:14px;border-radius:50%;border:2px solid #fff;background:rgba(4,10,16,.55)}.planet button[data-built] i{background:#4ff0df}.planet button[data-on] i{outline:3px solid #f2c96b}
aside{position:relative;max-height:94vh;overflow:auto}aside h1{font-size:1.5rem;margin:0 0 .8rem}aside h2{font-size:1.2rem;margin:0 0 .3rem;color:#8ff3e6}aside p{margin:0 0 .8rem;color:#d3dbd9}.not{color:#c9b98e}.hours{display:flex;gap:.4rem}.hours button,li button{background:#0f1a20;border:1px solid #2c444d;border-radius:9px;padding:.45rem .8rem}.hours button[data-on],li button[data-on]{border-color:#4ff0df}.go{background:#8ff3e6;color:#06231f;border:0;border-radius:10px;font-weight:700;padding:.7rem 1.3rem;margin-bottom:1rem}ul{list-style:none;margin:.6rem 0 0;padding:0;display:grid;gap:.35rem}li button{width:100%;text-align:left;display:flex;justify-content:space-between}small{color:#93a5a6}
@media(max-width:800px){.chooser{grid-template-columns:1fr;overflow:auto;align-items:start}}`;
export const make = async (dir) => {
  fs.mkdirSync(dir, { recursive: true }); for (const old of fs.readdirSync(dir)) if (/^(page|part)-?.*\.(js|css)$/.test(old)) fs.rmSync(path.join(dir, old));
  const how = { outdir: dir, bundle: true, format: "esm", minify: true, target: "es2022", nodePaths: [path.join(root, "node_modules")], logLevel: "error" };
  await build({ ...how, /* (in one piece: few files to publish; a place is still only made when he goes there) */ entryPoints: [path.join(here, "try.jsx")], entryNames: "page", jsx: "transform", external: ["/fonts/*"], loader: { ".woff2": "dataurl", ".png": "dataurl", ".webp": "dataurl", ".svg": "dataurl" }, define: { "import.meta.env.BASE_URL": '"./"', "import.meta.env": "{}", "process.env.NODE_ENV": '"production"', "process.argv": "[]" } });
  await build({ ...how, entryNames: "[name]", entryPoints: [path.join(root, "src/Game/Space/made/landWorker.js"), path.join(root, "src/Game/Space/boat/crossingWorker.js"), path.join(root, "src/Game/Space/world/mapsWorker.js")], define: { "import.meta.env": "undefined" } });
  const css = path.join(dir, "page.css"); fs.writeFileSync(css, fs.readFileSync(css, "utf8").replaceAll("/fonts/", "fonts/"));
  fs.writeFileSync(path.join(dir, "index.html"), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fate: the home world of the Liss</title><meta name="claude:search" content="A sea planet from a space game that can be turned with the mouse, with twelve places pinned all over it. Picking one lets you walk there in 3D with W A S D."><link rel="stylesheet" href="page.css"><style>${STYLE}</style></head><body><div id="root"></div><script type="module" src="page.js"></script></body></html>`);
};
if (process.argv[1] === fileURLToPath(import.meta.url)) await make(process.argv[2]);
