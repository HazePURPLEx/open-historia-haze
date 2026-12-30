/*! Open Historia — makes the page to try a made world on, as one file © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/tryBuild.mjs <file.html> <a picture seen from the station, webp or jpg>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), [, , out, picture] = process.argv, how = { bundle: true, write: false, minify: true, format: "iife", target: "es2022", define: { "import.meta.env": "undefined", "import.meta.url": "undefined" }, nodePaths: [path.join(root, "node_modules")], logLevel: "error" };
const text = async (file) => (await build({ ...how, entryPoints: [file] })).outputFiles[0].text.replaceAll("</script", "<\\/script"), page = await text(path.join(here, "try.js")), worker = await text(path.join(root, "src/Game/Space/made/landWorker.js")), seen = `data:image/${picture.endsWith("webp") ? "webp" : "jpeg"};base64,${fs.readFileSync(picture).toString("base64")}`;
fs.writeFileSync(out, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Fate: beam down to the Liss</title><meta name="claude:search" content="A playable trial of one small game world. Beam down from a space station to a city on the sea, walk its bridges, square and gardens, or look at it from the air. Bright, simple 3D shapes, blue sky, turquoise sea."><style>
:root{color-scheme:dark}*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:#05080c;color:#f3f1ea;font:16px/1.45 "Segoe UI",system-ui,sans-serif}[hidden]{display:none!important}
#station,#play,#beam,#c{position:fixed;inset:0;width:100%;height:100%}#station{background:#05080c center/cover no-repeat}#beam{pointer-events:none;z-index:5}#play{touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
#talk{position:fixed;left:max(24px,4vw);bottom:max(28px,6vh);max-width:min(420px,calc(100vw - 48px));z-index:2;background:#0b1319;border:1px solid #35505a;padding:20px 22px}h1{font-size:22px;line-height:1.2;margin:0 0 8px;font-weight:600}p{margin:0 0 14px;color:#cfd6d4}
button{font:inherit;font-weight:600;color:#06231f;background:#8fe6d2;border:0;padding:10px 18px;min-height:44px;cursor:pointer}button:hover{background:#b3f3e4}button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#bar{position:fixed;right:16px;top:16px;display:flex;gap:8px;z-index:2}#bar button{background:#0b1319;color:#f3f1ea;border:1px solid #35505a;padding:8px 14px}#bar button:hover{background:#1b2c35}
#how{position:fixed;left:16px;top:16px;z-index:2;background:#0b1319;border:1px solid #35505a;padding:8px 12px;font-size:13px;color:#cfd6d4;font-variant-numeric:tabular-nums;pointer-events:none}#how div+div{margin-top:2px}@media(max-width:640px){#bar{top:auto;bottom:calc(16px + env(safe-area-inset-bottom))}#keys{display:none}}
</style></head><body><div id="station" style="background-image:url(${seen})"></div>
<section id="talk"><h1>The Celestial Ring, over the home of the Liss</h1><p>Beam down to their city. Walk with W A S D or the arrow keys, run with Shift, jump with Space, turn with the mouse. On a phone: left side walks, right side turns.</p><button id="down">Beam down</button></section>
<div id="play" hidden><canvas id="c"></canvas><div id="how"><div id="loaded"></div><div id="told"></div><div id="keys">F: look from the air, then W to fly and Shift for faster</div></div><div id="bar"><button id="fly">Look from the air</button><button id="up">Back to the station</button></div></div>
<canvas id="beam" hidden></canvas><script>window.WORKER=${JSON.stringify(worker)}</script><script>${page}</script></body></html>`); console.log(out, `${(fs.statSync(out).size / 1e6).toFixed(2)} MB`);
