/*! Open Historia — makes the page to try the weapon that breaks worlds on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/breakerBuild.mjs <folder> [a picture for the first page]      writes index.html and models.js there
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { madeOf } from "../../../src/Game/Space/made/ofPlace.js";

const PLACE = "p:van-maanens-star:3", here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), [, , out, picture] = process.argv, how = { bundle: true, write: false, minify: true, format: "iife", target: "es2022", define: { "import.meta.env": "undefined", "import.meta.url": "globalThis.location.href" }, nodePaths: [path.join(root, "node_modules")], logLevel: "error" }; fs.mkdirSync(out, { recursive: true });
const [page, worker] = await Promise.all([path.join(here, "breakerTry.js"), path.join(root, "src/Game/Space/made/landWorker.js")].map(async (file) => (await build({ ...how, entryPoints: [file] })).outputFiles[0].text.replaceAll("</script", "<\\/script")));
const b64 = (file) => fs.readFileSync(path.join(root, file)).toString("base64"), files = fs.readdirSync(path.join(root, "public/audio/arms")).filter((name) => /\.mp3$/.test(name) && !/^(shot-(?!breaker)|beam-|sword|sweep|charge|burst|strike|arc)/.test(name)).map((name) => `audio/arms/${name}`);
fs.writeFileSync(path.join(out, "models.js"), `window.MODELS={${files.map((one) => `${JSON.stringify(one)}:"${b64(`public/${one}`)}"`).join(",\n")}};`);
const css = fs.readFileSync(path.join(root, "src/Game/Space/first/first.css"), "utf8"), shown = picture ? `<img alt="" src="data:image/jpeg;base64,${fs.readFileSync(picture).toString("base64")}">` : "";
fs.writeFileSync(path.join(out, "index.html"), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fate: the world breaker</title><meta name="claude:search" content="A trial of a weapon in a space game that destroys planets and moons from the ground, in first person: it charges, a shot goes up into the sky, and the world up there breaks apart and stays gone."><style>
@font-face{font-family:Figtree;font-weight:300 900;src:url(data:font/woff2;base64,${b64("src/assets/fonts/figtree-latin-wght-normal.woff2")}) format("woff2")}
:root{color-scheme:dark}*{box-sizing:border-box}html,body{margin:0;height:100%;background:#0d0a09;color:#f4f1ea;font:16px/1.5 Figtree,"Segoe UI",system-ui,sans-serif;overflow:hidden}[hidden]{display:none!important}h1{font-size:clamp(30px,4vw,46px);line-height:1.08;margin:0 0 12px;font-weight:700}p{margin:0 0 16px;color:#dfe2e6}
button.big,#bar button{font:inherit;font-weight:700;min-height:46px;padding:8px 22px;cursor:pointer;border:0;border-radius:5px;background:#f4f1ea;color:#0d1117}button.big:hover{background:#fff}button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#first,#wait,#play,#c{position:fixed;inset:0;width:100%;height:100%}#first{overflow:auto;display:grid;align-items:end;background:#0d0a09}#first img{position:fixed;inset:0;width:100%;height:100%;object-fit:cover}#first>div{position:relative;max-width:560px;margin:clamp(16px,4vw,56px);padding:24px 28px 28px;background:#0d1117}dl{display:grid;grid-template-columns:auto 1fr;gap:5px 16px;margin:0 0 20px}dt{font-weight:700}dd{margin:0;color:#dfe2e6}
#wait{display:grid;place-content:center;text-align:center;font-size:20px}#play{touch-action:none}
#bar{position:fixed;right:16px;top:16px;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;align-items:center;font-size:14px;z-index:4;text-shadow:0 1px 3px #000}#bar button{background:#0d1117;color:#f4f1ea;border:1px solid #3a424c;min-height:34px;padding:3px 12px;font-size:14px;font-weight:600}
</style><style>${css}</style></head><body><div id="first">${shown}<div><h1>The world breaker</h1><p>You stand on a planet with another one in its sky. Shoot it down.</p><dl><dt>Right button</dt><dd>aim</dd><dt>Left button</dt><dd>fire. It charges for four seconds first</dd><dt>W A S D</dt><dd>walk, Shift runs, Space jumps</dd><dt>Esc</dt><dd>lets the mouse go</dd></dl><button id="go" class="big">Land</button></div></div>
<div id="wait" hidden>Coming down</div>
<div id="play" hidden><canvas id="c"></canvas><div id="face"></div><div id="bar"><span id="fps"></span><button id="back" hidden>Bring it back</button><button id="graphics"></button></div></div>
<script src="models.js"></script><script>window.WORKER=${JSON.stringify(worker)};window.SAY=${JSON.stringify(madeOf(PLACE)).replaceAll("<", "\\u003c")}</script><script>window.SKINS="${b64("public/space-age/made/skins.webp")}"</script><script>${page}</script></body></html>`);
for (const one of ["index.html", "models.js"]) console.log(one, `${(fs.statSync(path.join(out, one)).size / 1e6).toFixed(2)} MB`);
