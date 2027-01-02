/*! Open Historia — making something large beside a game that goes on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whatever is made in many small pieces breathes between them. Behind a loading picture it does so as shortly as it can; while he still plays and something is made for later, one short piece goes with each picture, so that nobody sees it.
import { nextTask } from "./nextTask.js";

let many = 0;
/** From now on what is made goes quietly, until the function it gives is called. */
export const quietly = () => { let on = true; many += 1; return () => { if (on) { on = false; many -= 1; } }; };
export const isQuiet = () => many > 0;
/** How long one piece may take, in milliseconds, where it may be `most` otherwise. */
export const piece = (most) => (many > 0 ? Math.min(most, 4) : most);
// (In a window nobody sees no picture is drawn: then it goes on after a moment all the same.)
const nextPicture = () => new Promise((go) => { const late = setTimeout(go, 60); requestAnimationFrame(() => { clearTimeout(late); go(); }); });
// (Much may be made at the same time. One after the other they have their turn, and with each picture no more than fits into one piece.)
const waits = []; let goes = false;
const turns = async () => { goes = true; while (waits.length) { if (many > 0) await nextPicture(); const from = performance.now(); do { waits.shift()(); await nextTask(); } while (waits.length && (!many || performance.now() - from < piece(4))); } goes = false; };
/** A breath between two pieces: with one of the next pictures, once that has been drawn, where it goes quietly. */
export const breathe = () => { if (!many || typeof requestAnimationFrame !== "function") return nextTask(); return new Promise((go) => { waits.push(go); if (!goes) void turns(); }); };
/** Does `work`, an iterator, piece by piece, each as long as `most` at most. Gives what it returns. */
export const inBreaths = async (work, most = 12) => { let from = performance.now(), got = work.next(); while (!got.done) { if (performance.now() - from >= piece(most)) { await breathe(); from = performance.now(); } got = work.next(); } return got.value; };
/** Does all of it at once. */
export const atOnce = (work) => { let got = work.next(); while (!got.done) got = work.next(); return got.value; };
/** Something that is worked out once and lies ready for whoever asks for it next: `early(key, work)` beforehand, `taken(key)` gives it away, or undefined. */
const store = new Map();
export const early = async (key, work) => { if (!store.has(key)) store.set(key, await inBreaths(work)); };
export const taken = (key) => { const got = store.get(key); store.delete(key); return got; };
/** Nobody asks for it any more: each goes through `drop`. */
export const letsGoOf = (drop = (one) => one?.dispose?.()) => { for (const one of store.values()) drop(one); store.clear(); };
