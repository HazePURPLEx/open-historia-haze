/*! Open Historia — asks for a colony's ground to be worked out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The numbers of a ground (numbers.js) from a worker, so that nothing he sees stops for them; where there is no worker, or it fails, from here, a few
// thousandths of a second at a time between two pictures.
import { breathe, piece } from "../../../runtime/quiet.js";
import { workOf } from "./numbers.js";

// (As short as can be; and where it is made while he plays, a little with each picture: runtime/quiet.js.)
export { breathe };
/** What such a work gives, all of it in one go. */
export const atOnce = (work) => { let now; do now = work.next(); while (!now.done); return now.value; };
export const between = async (work, ms = 8) => { let last = performance.now(); for (;;) { const now = work.next(); if (now.done) return now.value; if (performance.now() - last > piece(ms)) { await breathe(); last = performance.now(); } } };

let worker, asked = 0, last = Promise.resolve(); const waiting = new Map();
const giveUp = () => { worker?.terminate(); worker = null; for (const [id, { fail }] of [...waiting]) { waiting.delete(id); fail(); } };
const hire = () => {
  if (worker !== undefined) return worker; if (typeof Worker === "undefined") return (worker = null);
  try { worker = new Worker(new URL("./numbersWorker.js", import.meta.url), { type: "module", name: "openhistoria-ground" }); } catch { return (worker = null); }
  worker.onmessage = ({ data }) => { const its = waiting.get(data.id); waiting.delete(data.id); if (data.numbers) its?.done(data.numbers); else { console.warn("ground", data.problem); its?.fail(); } };
  worker.onerror = (event) => { event.preventDefault?.(); console.warn("ground", event.message); giveUp(); };
  return worker;
};
const inWorker = (what) => { const here = () => between(workOf(what)), its = hire(); return its ? new Promise((done, fail) => { const id = (asked += 1); waiting.set(id, { done, fail }); its.postMessage({ id, what }); }).catch(here) : here(); };
/** The picture of a ground from straight above: flatRows' own { net, bars, place, w, h, near, seed, home } → { w, h, data }. */
export const flatDrawn = (flat) => inWorker({ flat });
/** `what`: groundNumbers' own. One at a time: whoever has gone on by the time it is their turn (`wanted()` says no) gets null, and nobody waits for them. */
export const laidOut = (what, wanted = () => true) => { const mine = last.then(() => (wanted() ? inWorker(what) : null)); last = mine.catch(() => {}); return mine; };
