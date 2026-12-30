/*! Open Historia — asks for the maps of a world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// To read the points of a large picture, and to make the maps of a world out of its skin, takes a tenth of a second each, and a sky full of worlds needs dozens:
// a worker does them, so that the page goes on. Where there is no worker, or it fails, the page does them itself (worldMaps.js).
let worker, asked = 0; const waiting = new Map();
const giveUp = () => { worker?.terminate(); worker = null; const all = [...waiting.values()]; waiting.clear(); for (const { fail } of all) fail(); };
const hire = () => {
  if (worker !== undefined) return worker; if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return (worker = null);
  try { worker = new Worker(new URL("./mapsWorker.js", import.meta.url), { type: "module", name: "openhistoria-maps" }); } catch { return (worker = null); }
  worker.onmessage = ({ data }) => { const its = waiting.get(data.id); waiting.delete(data.id); if (data.made) its?.done(data.made); else { console.warn("maps", data.problem); its?.fail(); } };
  worker.onerror = (event) => { event.preventDefault?.(); console.warn("maps", event.message); giveUp(); };
  return worker;
};
// (An address counts from the page's own, not from the worker's.)
/** `what`: { points: the address of a picture } or { rough: a skin's name }. `here`: does the same on the page. */
export const mapsBeside = async (what, here) => {
  const its = hire(); if (!its) return here();
  return new Promise((done, fail) => { const id = (asked += 1); waiting.set(id, { done, fail }); its.postMessage({ id, what: what.points ? { points: new URL(what.points, window.location.href).href } : what }); }).catch(here);
};
