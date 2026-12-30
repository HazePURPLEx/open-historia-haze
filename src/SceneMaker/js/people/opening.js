// The opening of bodies, skins and heads (opened.js) beside the page: unpacking them, going over their pictures' points and working out hands and faces took the page more than a second each time somebody was wanted. Here it goes to a
// worker; where there is none (the tests, an old browser) or it can't, the page does it itself, as it always did. Either way the same work and the same numbers.
import { JOBS } from "./opened.js";

let worker = null, broken = false, last = 0; const waiting = new Map();
const failed = (e) => { broken = true; worker?.terminate(); worker = null; const all = [...waiting.values()]; waiting.clear(); for (const w of all) w.no(e); };
const ready = () => {
  if (worker || broken || typeof Worker === "undefined" || !globalThis.document) return worker;
  try { worker = new Worker(new URL("./opening-worker.js", import.meta.url), { type: "module", name: "openhistoria-people" }); worker.onmessage = ({ data }) => { const w = waiting.get(data.id); if (!w) return; waiting.delete(data.id); if (data.error) w.no(new Error(data.error)); else w.yes(data); }; worker.onerror = worker.onmessageerror = (e) => failed(new Error(e?.message || "the worker for people")); } catch (e) { failed(e); }
  return worker;
};
/** `opened(at, onBytes)(job, ...with)`: one of JOBS, from the folder `at`. `beside()`: whether there is a worker to do it. */
export const opened = (at, onBytes) => {
  const away = globalThis.document ? new URL(at, document.baseURI).href : at, here = (job, ...rest) => JOBS[job](at, onBytes, ...rest);
  return Object.assign((job, ...rest) => { if (!ready()) return here(job, ...rest); const id = ++last; return new Promise((yes, no) => { waiting.set(id, { yes, no }); worker.postMessage({ id, job, at: away, with: rest }); }).then(({ made, bytes }) => { onBytes?.(bytes); return made; }, (e) => { console.warn("people: opened on the page instead:", job, e.message); return here(job, ...rest); }); }, { beside: () => Boolean(ready()) });
};
