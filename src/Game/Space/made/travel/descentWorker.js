/*! Open Historia — the way down from space (descent.js), drawn beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Told: { start: { canvas, w, h, ratio, … } }, { size: [w, h, ratio] }, { held }, { goes } once it is to be seen, { ends } when the place below is ready, { opens } once that lies under it, { stop }. It tells: "ready", "closed", "white", "over", { wrong }, and with { counts } how long each of its pictures took.
import { createDescent } from "./descent.js";

let it = null, held = {}, last = 0, goes = false, times = null;
const turn = (now) => { if (!it) return; self.requestAnimationFrame(turn); const took = now - last, dt = Math.min(0.1, Math.max(0, took / 1000)); last = now; if (!goes) return; if (times && times.length < 40000) times.push(Math.round(took * 10) / 10); const told = it.step(dt, held); it.draw(); if (told) self.postMessage(told); };
self.onmessage = async ({ data }) => {
  if (data.start) { const { w, h, ratio, ...how } = data.start; try { it = createDescent(how); it.size(w, h, ratio); await it.ready(); last = performance.now(); self.requestAnimationFrame(turn); self.postMessage("ready"); } catch (error) { self.postMessage({ wrong: String(error?.stack || error) }); } }
  if (data.size) it?.size(...data.size); if (data.held) held = data.held; if (data.goes) { goes = true; last = performance.now(); } if (data.ends) it?.ends(); if (data.opens) it?.opens(); if (data.counts === true) times = []; else if (data.counts === "tell") self.postMessage({ times: times || [] }); if (data.stop) { it?.dispose(); it = null; self.close(); }
};
