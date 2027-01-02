/*! Open Historia — where the Advisor's panel stands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "yes but allow it to be changing panels you can move it across" (jj, 2027-01-02). At the right side, as it always was, or off it: a window of its
// own, anywhere and as large as he makes it, which takes no room from the rest of the screen. Kept on this device. On a phone it is the whole screen
// and none of this is asked.
import { useSyncExternalStore } from "react";
import { sized } from "../../runtime/interfaceSize.js";

const KEPT = "oh-advisor-place", LEAST_WIDE = 280, LEAST_HIGH = 320, EDGE = 8;
// Let go with the pointer this near the right edge, it goes back to the side.
export const SIDE_NEAR = 28;
// Moved less than this, a press on the heading is a press and not a drag.
export const DRAG_FROM = 6;

const number = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);
export const soundPlace = (value) => {
  const [x, y, w, h] = ["x", "y", "w", "h"].map((key) => number(value?.[key]));
  return value?.off === true && [x, y, w, h].every((one) => one !== null) && w > 0 && h > 0 ? { off: true, x, y, w, h } : { off: false };
};

// All of it on the screen, and no smaller than can be read. (`size`: how large the interface is drawn.)
export const withinScreen = ({ x, y, w, h }, { width, height }, size = 1) => {
  const between = (value, least, most) => Math.round(Math.min(Math.max(value, Math.min(least, most)), most));
  const wide = between(w, LEAST_WIDE * size, width - EDGE * 2), high = between(h, LEAST_HIGH * size, height - EDGE * 2);
  return { x: between(x, EDGE, width - EDGE - wide), y: between(y, EDGE, height - EDGE - high), w: wide, h: high };
};

// Pulled by an edge or a corner ("e", "nw"): the side across from it stays where it is.
export const pulled = (from, edge, dx, dy, { width, height }, size = 1) => {
  const wide = LEAST_WIDE * size, high = LEAST_HIGH * size;
  let left = from.x, top = from.y, right = from.x + from.w, bottom = from.y + from.h;
  if (edge.includes("w")) left = Math.max(EDGE, Math.min(left + dx, right - wide));
  if (edge.includes("e")) right = Math.min(width - EDGE, Math.max(right + dx, left + wide));
  if (edge.includes("n")) top = Math.max(EDGE, Math.min(top + dy, bottom - high));
  if (edge.includes("s")) bottom = Math.min(height - EDGE, Math.max(bottom + dy, top + high));
  return withinScreen({ x: left, y: top, w: right - left, h: bottom - top }, { width, height }, size);
};

// Where it first stands off the side: clear of the clock at the top and of the writing box at the foot.
export const firstPlace = ({ width, height }, wide, size = 1) => withinScreen({ x: width - wide - 90 * size, y: 84 * size, w: wide, h: height - 264 * size }, { width, height }, size);

export const screenNow = () => ({ width: globalThis.innerWidth || 1280, height: globalThis.innerHeight || 720 });

const read = () => { try { return soundPlace(JSON.parse(localStorage.getItem(KEPT) || "null")); } catch { return { off: false }; } };
let place = null;
const told = new Set();
export const advisorPlace = () => (place ??= read());
export const putAdvisor = (next) => {
  place = soundPlace(next);
  try { localStorage.setItem(KEPT, JSON.stringify(place)); } catch { /* not kept, and it stands there all the same */ }
  told.forEach((tell) => tell());
};
const listen = (tell) => { told.add(tell); return () => told.delete(tell); };
export const useAdvisorPlace = () => useSyncExternalStore(listen, advisorPlace, advisorPlace);
// From the side to a window, or back (the button beside Close).
export const turnAdvisor = (wide) => putAdvisor(advisorPlace().off ? { off: false } : { off: true, ...firstPlace(screenNow(), wide, sized(1)) });
