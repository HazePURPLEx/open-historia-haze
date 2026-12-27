// The putting together of a face (mixed.js) beside the page: opening its pictures and going over their four million points took the page a third of a second and more. Here it goes to a worker; where there is none (the tests,
// an old browser) or it can't, the page does it itself, as it always did. Either way the same work and the same numbers.
import { Mixer } from "./mixed.js";

let worker = null, broken = false, last = 0; const waiting = new Map();
const failed = (e) => { broken = true; worker?.terminate(); worker = null; const all = [...waiting.values()]; waiting.clear(); for (const w of all) w.no(e); };
const ready = () => {
  if (worker || broken || typeof Worker === "undefined" || !globalThis.document) return worker;
  try { worker = new Worker(new URL("./mixing-worker.js", import.meta.url), { type: "module", name: "openhistoria-faces" }); worker.onmessage = ({ data }) => { const w = waiting.get(data.id); if (!w) return; waiting.delete(data.id); if (data.error) w.no(new Error(data.error)); else w.yes(data); }; worker.onerror = worker.onmessageerror = (e) => failed(new Error(e?.message || "the worker for faces")); } catch (e) { failed(e); }
  return worker;
};
/** Like a Mixer: `open(who, key, mix)` gives { data, colour, slopes }, the two pictures as something createImageBitmap takes, or ImageBitmaps already. */
export const createMixing = (at, onBytes) => {
  let page = null; const here = (...a) => (page ??= new Mixer(at, onBytes)).open(...a), away = globalThis.document ? new URL(at, document.baseURI).href : at;
  return { open: (who, key, mix) => { if (!ready()) return here(who, key, mix); const id = ++last; return new Promise((yes, no) => { waiting.set(id, { yes, no }); worker.postMessage({ id, at: away, who, key, mix }); }).then(({ made, bytes }) => { onBytes?.(bytes); return made; }, (e) => { console.warn("people: faces, on the page instead:", e.message); return here(who, key, mix); }); } };
};
