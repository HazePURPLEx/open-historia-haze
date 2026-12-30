/*! Open Historia — asks for the weather's patches © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The outlines of every zone's weather (weatherPatches.js) take a third of a second, after every skip: a worker does them, so that the page goes on. Where
// there is no worker, or it fails, the page works them out itself.
import { weatherPatchFeatures } from "./weatherPatches.js";

let worker, asked = 0; const waiting = new Map();
const giveUp = () => { worker?.terminate(); worker = null; const all = [...waiting.values()]; waiting.clear(); for (const { fail } of all) fail(); };
const hire = () => {
  if (worker !== undefined) return worker; if (typeof Worker === "undefined") return (worker = null);
  try { worker = new Worker(new URL("./weatherWorker.js", import.meta.url), { type: "module", name: "openhistoria-weather" }); } catch { return (worker = null); }
  worker.onmessage = ({ data }) => { const its = waiting.get(data.id); waiting.delete(data.id); if (data.areas) its?.done(data.areas); else { console.warn("weather", data.problem); its?.fail(); } };
  worker.onerror = (event) => { event.preventDefault?.(); console.warn("weather", event.message); giveUp(); };
  return worker;
};
/** weatherPatchFeatures' own `areas`, in a while. */
export const weatherDrawn = async (what) => {
  const its = hire(), here = () => weatherPatchFeatures(what).areas; if (!its) return here();
  return new Promise((done, fail) => { const id = (asked += 1); waiting.set(id, { done, fail }); its.postMessage({ id, what }); }).catch(here);
};
