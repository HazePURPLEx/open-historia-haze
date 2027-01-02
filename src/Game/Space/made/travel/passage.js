/*! Open Historia — what is drawn beside the page while one place gives way to another © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// While a place is made the page stops again and again, and nothing it draws itself can hide that. So the way between two places is drawn by a worker, on a canvas of its own: `beside` for any such canvas (boat/Sea.jsx has one for the sea),
// and `openDescent` for the way down from space (descent.js), whose canvas lies over everything, for the flight goes and the city comes under it. The worker is told and tells as descentWorker.js says.
import { LEAST } from "./phases.js";

const sizeNow = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 1.5)];
/** Whether this browser can draw beside the page. */
export const canBeside = () => typeof Worker !== "undefined" && typeof HTMLCanvasElement !== "undefined" && Boolean(HTMLCanvasElement.prototype.transferControlToOffscreen);
/** Hands `canvas` to `worker` for good. `start`: what its picture is made with; `more`: what goes along with that. `tell(what)`: whatever the worker tells, or "wrong". */
export const beside = (canvas, { worker, start, more = {}, name = "travel" }, tell) => {
  const off = canvas.transferControlToOffscreen(), own = worker(), [w, h, ratio] = sizeNow(); let gone = false; const wrong = (error) => { if (gone) return; console.error(`[${name}]`, error); tell("wrong"); };
  own.onmessage = ({ data }) => { if (gone) return; if (data?.wrong) wrong(data.wrong); else tell(data); }; own.onerror = (error) => wrong(error.message); own.postMessage({ start: { ...start, canvas: off, w, h, ratio }, ...more }, [off]);
  const say = (key) => (value = true) => { if (!gone) own.postMessage({ [key]: value }); };
  return { size: () => say("size")(sizeNow()), held: say("held"), goes: say("goes"), ends: say("ends"), opens: say("opens"), dispose() { say("stop")(); gone = true; } };
};

const SIDES = { KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right" }, STEPS = ["ready", "closed", "white", "over"], wait = (ms) => new Promise((go) => { window.setTimeout(go, ms); });
let open = null;
/** The way down that lies over everything just now, or null. */
export const descentNow = () => open;
/** `ship`: { key } or { design }; `hour`; `calm`. Gives null where nothing can be drawn beside the page. It begins once told `goes`; `closed` settles when nothing of what lies under it is seen any more; `ends()` once the place below is ready, and settles when it may be drawn; `opens()` shows it, and puts all this away at the end. Should it go wrong it is gone at once, and everything settles. */
export const openDescent = ({ ship, hour, calm = false }) => {
  if (!canBeside()) return null; open?.dispose(); const canvas = document.createElement("canvas"), held = {}, done = {}, when = {}; let closedAt = 0;
  canvas.setAttribute("aria-hidden", "true"); Object.assign(canvas.style, { height: "100%", inset: "0", pointerEvents: "none", position: "fixed", width: "100%", zIndex: "10040" }); document.body.append(canvas); for (const step of STEPS) when[step] = new Promise((go) => { done[step] = go; });
  const own = beside(canvas, { worker: () => new Worker(new URL("./descentWorker.js", import.meta.url), { type: "module" }), start: { ship, hour, calm }, name: "descent" }, (what) => { if (what === "wrong") { it.wrong = true; it.dispose(); return; } if (what === "ready") it.isReady = true; if (what === "closed") closedAt = performance.now(); done[what]?.(); if (what === "over") it.dispose(); });
  const size = () => own.size(), on = (e) => { const side = SIDES[e.code]; if (!side || Boolean(held[side]) === (e.type === "keydown")) return; held[side] = e.type === "keydown"; own.held({ ...held }); }; window.addEventListener("resize", size); for (const kind of ["keydown", "keyup"]) window.addEventListener(kind, on, true);
  const it = open = {
    isReady: false, /** It couldn't be drawn. */ wrong: false, goes: () => own.goes(), closed: when.closed, over: when.over,
    async ends() { await when.closed; await wait(Math.max(0, LEAST * 1000 - (performance.now() - closedAt))); own.ends(); await when.white; }, opens: () => own.opens(),
    dispose() { if (open === it) open = null; own.dispose(); canvas.remove(); window.removeEventListener("resize", size); for (const kind of ["keydown", "keyup"]) window.removeEventListener(kind, on, true); for (const step of STEPS) done[step](); },
  }; return it;
};
