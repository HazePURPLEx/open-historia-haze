/*! Open Historia — makes the page to walk through the Liss' city, as a folder of files, and serves it to be played by a script © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/city-life/build.mjs <folder>       the page; what else it loads out of public/ is copied by play.mjs, which sees what is asked for
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { TYPES } from "../made-worlds/shoot.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../..");
const STYLE = `:root{color-scheme:dark}*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:#04060a;color:#f4f1ea;font:16px/1.45 Figtree,"Segoe UI",system-ui,sans-serif}
.first{position:fixed;inset:0;z-index:10040;display:grid;place-items:center;background:#0a1115}.first[data-ready]{background:rgba(6,11,15,.55)}.first article{max-width:min(34rem,calc(100vw - 3rem));background:#0f1a20;border:1px solid #35505a;border-radius:16px;padding:1.6rem 1.9rem}.first h1{font-size:1.7rem;margin:0 0 .7rem}.first p{margin:0 0 .8rem;color:#d3dbd9}.first button{font:600 1.05rem inherit;font-family:inherit;color:#06231f;background:#8fe6d2;border:0;border-radius:10px;min-height:46px;padding:.6rem 1.3rem;cursor:pointer}.first button:disabled{background:#2a4350;color:#cfd6d4;cursor:default}`;
export const make = async (dir) => {
  fs.mkdirSync(dir, { recursive: true }); const how = { outdir: dir, bundle: true, format: "esm", minify: true, target: "es2022", nodePaths: [path.join(root, "node_modules")], logLevel: "error" };
  await build({ ...how, entryPoints: [path.join(here, "try.jsx")], entryNames: "page", /* (in one piece: fewer files to publish) */ jsx: "transform", external: ["/fonts/*"], loader: { ".woff2": "dataurl", ".png": "dataurl", ".webp": "dataurl", ".svg": "dataurl" }, define: { "import.meta.env.BASE_URL": '"./"', "import.meta.env": "{}", "process.env.NODE_ENV": '"production"', "process.argv": "[]" } });
  await build({ ...how, entryNames: "[name]", entryPoints: [...["laying-worker", "mixing-worker", "opening-worker"].map((name) => path.join(root, "src/SceneMaker/js/people", `${name}.js`)), path.join(root, "src/Game/Space/made/landWorker.js")], define: { "import.meta.env": "undefined" } });
  const css = path.join(dir, "page.css"); fs.writeFileSync(css, fs.readFileSync(css, "utf8").replaceAll("/fonts/", "fonts/"));
  fs.writeFileSync(path.join(dir, "index.html"), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fate: a night in the Liss' city</title><meta name="claude:search" content="A walkable 3D city at night from a space game: a canal street with glowing towers, crowds, a train, teleporters, a weapon shop, a restaurant and a dance club with music. You walk with W A S D, use things with E and open a city map with C. Turquoise light, dark glass, a round minimap in the corner. Everything bought is play money."><link rel="stylesheet" href="page.css"><style>${STYLE}</style></head><body><div id="root"></div><script type="module" src="page.js"></script></body></html>`);
};
/** Serves the folder; what is missing in it comes out of public/ and is copied into it. */
export const serve = async (dir) => { const missing = new Set(), server = http.createServer((ask, answer) => { const at = path.normalize(decodeURIComponent(ask.url.split("?")[0]).replace(/\/$/, "/index.html")), own = path.join(dir, at), shared = path.join(root, "public", at), there = (one) => fs.existsSync(one) && fs.statSync(one).isFile(); if (!there(own) && there(shared)) { fs.mkdirSync(path.dirname(own), { recursive: true }); fs.copyFileSync(shared, own); } if (!there(own)) { missing.add(at); answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", { ...TYPES, css: "text/css", woff2: "font/woff2" }[own.split(".").pop()] || "application/octet-stream"); return answer.end(fs.readFileSync(own)); }).listen(0); await new Promise((go) => { server.once("listening", go); }); return { server, missing, url: `http://127.0.0.1:${server.address().port}/` }; };
if (process.argv[1] === fileURLToPath(import.meta.url)) await make(process.argv[2]);
