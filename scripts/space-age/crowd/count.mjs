/*! Open Historia — made worlds, crowd draw counts and same-camera comparisons, AGPL-3.0-or-later (see LICENSE). */
// Run from the repository root: node scripts/space-age/crowd/count.mjs <output folder> [day|night] [maximum|medium|low]
// CROWD_ONLY=poses isolates just the pose comparisons. CROWD_ONLY=1 also skips the city for the street views.
// Set CROWD_GPU=1 to leave the graphics backend to Chromium, COUNTS_ONLY=1 to omit the posed pictures.
// Set PLAYWRIGHT and CHROMIUM for external installations. The game itself does not import this harness.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { build, stop } from "esbuild";
import { serve, watched } from "../made-worlds/shoot.mjs";

const [, , out, hour, graphics = "maximum"] = process.argv;
fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "crowd-"));
const { server, url } = await serve(tmp, "../crowd/page.js");
await build({ entryPoints: ["src/SceneMaker/js/people/opening-worker.js"], outdir: tmp, bundle: true, format: "esm", define: { "import.meta.env": "undefined" } });
await stop(); // Release the bundler before the city and full models load.
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: process.env.CROWD_GPU === "1" ? [] : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
try {
  for (const light of hour ? [hour] : ["day", "night"]) {
    const page = await watched(browser, url);
    page.on("crash", () => { console.error("Crowd capture crashed", light); void browser.close(); });
    page.on("response", r => { if (!r.ok()) console.warn(r.status(), r.url()); });
    const at = [30, -190];
    console.log("loading", light);
    await page.evaluate(options => window.open_(options), { light, graphics, hour: light === "day" ? 13 : 21, w: 800, h: 450, whole: 4, kept: 6, at, r: 760 });
    const capabilities = await page.evaluate(isolate => {
      const made = window.made_(), crowd = window.crowd_(), renderer = made.renderer;
      const whole = new Set();
      for (const body of crowd.near.bodies) body.one.view.group.traverse(o => whole.add(o));
      const direct = renderer.renderBufferDirect;
      renderer.renderBufferDirect = function (camera, scene, g, material, obj, group) {
        const what = whole.has(obj) ? "whole" : g.attributes.aAt || obj.userData.crowdBatch ?
          obj.material.isShadowMaterial ? "shadows" : g.attributes.heady?.isInterleavedBufferAttribute || obj.userData.crowdBatch ? "bodies" : "held" : null;
        if ((isolate === "1" || (isolate === "poses" && window.poses)) && !what && scene === made.scene) return;
        const before = renderer.info.render.calls;
        direct.call(this, camera, scene, g, material, obj, group);
        const draws = renderer.info.render.calls - before;
        if (!window.calls || !draws || !what) return;
        window.ranges += obj.isBatchedMesh ? obj._multiDrawCount : draws;
        const pass = camera === made.camera ? "main" : camera.isOrthographicCamera ? "shadowMap" : "mirror";
        const key = pass + "." + what;
        window.calls[key] = (window.calls[key] || 0) + draws;
      };
      return { multi: renderer.extensions.has("WEBGL_multi_draw"), sheets: [...new Set(crowd.pack.looks.map(l => l.sheet.image.width + "x" + l.sheet.image.height))] };
    }, process.env.CROWD_ONLY);
    console.log(light, graphics, capabilities);
    async function save(name, fn, arg) {
      const { url: png, ...result } = await page.evaluate(fn, arg);
      const file = path.join(out, [graphics, light, name].join("-"));
      fs.writeFileSync(file + ".png", Buffer.from(png.split(",")[1], "base64"));
      fs.writeFileSync(file + ".json", JSON.stringify(result, null, 2));
      console.log(name, JSON.stringify(result));
    }
    for (const shot of [false, true]) {
      await save(shot ? "shot" : "calm", async ({ at, shot }) => {
        const made = window.made_(), c = window.crowd_();
        const [x,z] = at;
        await window.shoot({ many: 500, run: shot ? 0 : 12, eye: [x, 1.68, z], to: [x-4, 1.5, z-50],
          then: shot ? [{ scare: "shot", at, again: true, guards: 6, down: 2, wait: 1.5 }] : [] });
        window.calls = {};
        window.ranges = 0;
        made.shadows();
        const { calls, triangles } = made.render();
        const parts = window.calls;
        window.calls = null;
        return { url: made.renderer.domElement.toDataURL(), calls, triangles, ranges: window.ranges, crowd: Object.values(parts).reduce((a,b) => a+b,0), parts,
          lod: c.figures.drawn, fleeing: c.mind.list.filter(p => !p.away && p.name === "flees").length, whole: c.near.bodies.filter(b => b.who).length };
      }, { at, shot });
    }
    if (process.env.COUNTS_ONLY) { await page.close(); continue; }
    // Fixed pose checks on the same stretch of pavement. The near pool covers looks 0..5.
    // Stand at the 5 m boundary as well as inside it, and include the swap itself.
    for (const d of [40, 15, 5, 1]) {
      const clips = ["stroll", "sits", "carries", "flees"];
      for (const focus of d === 1 ? [0, 1, 2, 3] : [null]) {
        await save(focus === null ? String(d) : "1-" + clips[focus], ({ at, clips, d, focus }) => {
          window.poses = true;
          const made = window.made_(), c = window.crowd_(), camera = made.camera;
          const [x, z] = at;
          camera.position.set(x, 1.5, z);
          camera.lookAt(x, d === 1 ? (focus === 1 ? 1.05 : 1.35) : 1, z - d);
          camera.updateMatrixWorld();
          // Clear the previous near assignments without advancing the simulation.
          for (const b of c.near.bodies) if (b.who) b.who.away = true;
          c.near.step(0, c.near.bodies.filter(b => b.who).map(b => b.who), camera, 0);
          const list = clips.map((name, i) => {
            const which = i, look = c.pack.looks[which], clip = look.moves.clips[name];
            const dx = focus === null ? (i - 1.5) * 1.45 : 0, phase = 0.32;
            return { n: i, which, name, clip, phase, turn: Math.PI + 0.25, tall: look.tall,
              x: x + dx, y: 0, z: z - Math.sqrt(d*d - dx*dx), look: 0, rowA: clip.from + phase * clip.many,
              rowB: 0, mix: 0, own: 0, fade: 1, near: 0, away: false, off: d, seesTo: 0 };
          }).filter(p => focus === null || focus === p.n);
          for (let i = 0; i < (d === 5 ? 5 : 12); i++) {
            c.near.step(1/30, list, camera, 10);
            for (const p of list) p.own = p.near;
            c.figures.show(list, 1/30, made.tier === "low" ? 0.7 : made.tier === "medium" ? 0.8 : 1);
          }
          made.render();
          return { url: made.renderer.domElement.toDataURL(), poses: list.map(p => [p.name, p.net, +p.own.toFixed(2)]) };
        }, { at, clips, d, focus });
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
