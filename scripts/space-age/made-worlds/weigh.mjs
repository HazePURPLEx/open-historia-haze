/*! Open Historia — made worlds: weighs a world: what stops the page while it opens, and what a flight through it costs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/weigh.mjs <kind> <world>   (kind: "made", or "big" for the trial of a huge city)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { browse, serve, watched } from "./shoot.mjs";

const [, , kind = "made", world = "liss"] = process.argv, tmp = fs.mkdtempSync(path.join(os.tmpdir(), "weigh-")), { server, url } = await serve(tmp), browser = await browse(), page = await watched(browser, url), cdp = await page.context().newCDPSession(page);
await cdp.send("Profiler.enable"); await cdp.send("Profiler.start"); const opened = await page.evaluate(({ kind: k, world: w }) => window.open_({ kind: k, world: w, w: 960, h: 540, at: [0, 20] }), { kind, world }), { profile } = await cdp.send("Profiler.stop");
const own = new Map(), name = new Map(profile.nodes.map((one) => [one.id, `${one.callFrame.functionName || "(no name)"}:${one.callFrame.lineNumber}`])); profile.samples.forEach((id, n) => own.set(name.get(id), (own.get(name.get(id)) || 0) + profile.timeDeltas[n] / 1000));
console.log("opened", JSON.stringify(opened)); console.log("busiest", [...own].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([who, ms]) => `${who} ${Math.round(ms)} ms`).join(", "));
// A flight of 1.5 kilometres at 50 metres a second, 30 pictures a second; only the page's own work is timed (there is no graphics card here), and how much was not there yet when it was wanted.
const flight = await page.evaluate(async () => { const made = window.it(), times = [], late = []; for (let n = 0; n < 900; n += 1) { const z = 20 - n * (50 / 30), t0 = performance.now(); made.all.seconds.value = 12 + n / 30; made.camera.position.set(Math.sin(n / 90) * 60, 70, z); made.camera.lookAt(Math.sin(n / 90) * 60, 60, z - 100); made.follow(made.camera.position.x, z); times.push(performance.now() - t0); late.push(made.waits?.() ?? 0); await new Promise((go) => { setTimeout(go, Math.max(0, 33 - (performance.now() - t0))); }); } times.sort((a, b) => a - b); return { usual: times[450].toFixed(1), slow: times[855].toFixed(1), worst: times[899].toFixed(1), late: Math.max(...late) }; });
console.log("flight, ms for a picture", JSON.stringify(flight)); await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
