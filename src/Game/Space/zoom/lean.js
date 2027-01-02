/*! Open Historia — how far back he wants the map of space leant © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It opens straight down. A drag with the middle button of the mouse leans it as far as he likes, and one button over the steps of the map (GameUI/main/Strip.jsx)
// leans it all the way, or lays it flat again. Here is only what he asks for: zoomView.js follows it a picture at a time, with leanTo (levels.js).
import { STEEPEST } from "./levels.js";

let wanted = 0; const heard = new Set();
export const wantedLean = () => wanted, isLeant = () => wanted > 0;
export const onLean = (told) => { heard.add(told); return () => heard.delete(told); };
// (Nearly flat is flat, or the button would say that it is leant while nobody can see it.)
export const askLean = (angle) => { const next = Math.min(STEEPEST, Math.max(0, Number(angle) || 0)), is = next < 0.02 ? 0 : next; if (is === wanted) return; wanted = is; for (const told of heard) told(); };
/** All the way back, or flat: whichever it isn't. */
export const switchLean = () => askLean(wanted > 0 ? 0 : STEEPEST);
/** A drag of the middle button, so many points up the window: most of the window's height is all the way. */
export const LEAN_A_POINT = STEEPEST / 260;
/** How far it is by now on its way from `is` to where he wants it, `ms` later. */
export const leanAfter = (is, ms) => { const left = wanted - is; return Math.abs(left) < 0.0008 ? wanted : is + left * (1 - Math.exp(-ms / 110)); };
