/*! Open Historia — the crossing of the open sea (crossing.js), drawn beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Told: { start: { canvas, w, h, ratio, … }, land: where the worker for the land lies, or none }, { size: [w, h, ratio] }, { held }, { goes } once it is to be seen, { ends }, { stop }. It tells: "ready", "over", or { wrong }.
import { createCrossing } from "./crossing.js";

let sea = null, held = {}, last = 0, goes = false, told = false;
const turn = (now) => { if (!sea) return; self.requestAnimationFrame(turn); const dt = Math.min(0.25, Math.max(0, (now - last) / 1000)); last = now; if (!goes) return; sea.step(dt, held); sea.draw(dt); if (sea.over && !told) { told = true; self.postMessage("over"); } };
self.onmessage = async ({ data }) => {
  if (data.start) { const { w, h, ratio, ...how } = data.start; try { sea = createCrossing({ ...how, ...(data.land ? { worker: () => new Worker(data.land, { type: "module" }) } : {}) }); sea.size(w, h, ratio); await sea.ready(); last = performance.now(); self.requestAnimationFrame(turn); self.postMessage("ready"); } catch (error) { self.postMessage({ wrong: String(error?.stack || error) }); } }
  if (data.size) sea?.size(...data.size); if (data.held) held = data.held; if (data.goes) goes = true; if (data.ends) sea?.ends(); if (data.stop) { sea?.dispose(); sea = null; self.close(); }
};
