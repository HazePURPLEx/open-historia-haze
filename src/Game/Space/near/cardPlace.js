/*! Open Historia — moving, stretching and folding the card on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The card stands beside what it is about (useBeside.js) till he takes it by its name or by a corner: from then on every card on this map opens where he left it, as large as he made it, on this
// device, till he presses "Put it back". On a phone it lies along the bottom as before.
import { useLayoutEffect, useRef, useState } from "react";
import { sized } from "../../../runtime/interfaceSize.js";

const KEPT = "oh:space-card", EDGE = 14, TOP = 46, LEAST = { w: 300, h: 180 }, STILL = 4;
const number = (value) => (Number.isFinite(value) ? Math.round(value) : null);
export const soundPlace = (raw) => { const x = number(raw?.x), y = number(raw?.y), w = number(raw?.w), h = number(raw?.h); return x === null || y === null ? null : { x, y, ...(w === null || h === null ? {} : { w, h }) }; };
const read = () => { try { return soundPlace(JSON.parse(localStorage.getItem(KEPT))); } catch { return null; } };
const keep = (at) => { try { if (at) localStorage.setItem(KEPT, JSON.stringify(at)); else localStorage.removeItem(KEPT); } catch { /* it stands beside what it is about again next time */ } };

// Where it goes, so that all of it is on the screen: `at` { x, y } as he left it, how large it is now, and the part of the screen it has [left, top, right, bottom].
export const cardWithin = ({ x, y }, { wide, high }, [left, top, right, bottom]) => ({ x: Math.max(left, Math.min(right - wide, x)), y: Math.max(top, Math.min(bottom - high, y)) });
// How large it becomes, taken by a corner: `from` { x, y, w, h } as it was, `side` -1 for the corner at the left and 1 for the one at the right, and how far the corner went.
export const cardStretched = ({ x, y, w, h }, side, [dx, dy], [left, top, right, bottom], least = LEAST) => {
  const wide = Math.max(least.w, Math.min(side > 0 ? right - x : x + w - left, w + side * dx)), high = Math.max(least.h, Math.min(bottom - Math.max(top, y), h + dy));
  return { x: side > 0 ? x : x + w - wide, y, w: wide, h: high };
};

// The part of the screen it has: under the date and the path, and over the bars along the bottom, the second of them only where it is.
const room = (right, x, wide) => { const own = document.querySelector(".oh-along-own")?.getBoundingClientRect(), under = own?.width > 0 && x < own.right && x + wide > own.left; return [sized(EDGE), sized(TOP), window.innerWidth - right - sized(EDGE), under ? own.top - sized(8) : window.innerHeight - sized(64)]; };
const put = (its, to, right) => {
  if (!its || !to) return; const wide = its.offsetWidth, x = cardWithin(to, { wide, high: 0 }, room(right, to.x, wide)).x, has = room(right, x, wide); its.style.setProperty("--card-room", `${Math.round(has[3] - has[1])}px`);
  const { y } = cardWithin(to, { wide, high: its.offsetHeight }, has); its.style.setProperty("--card-x", `${Math.round(x)}px`); its.style.setProperty("--card-y", `${Math.round(y)}px`);
};
const size = (its, to) => { for (const [name, value] of [["--card-w", to?.w], ["--card-h", to?.h]]) { if (value) its?.style.setProperty(name, `${value}px`); else its?.style.removeProperty(name); } };

/** `on`: whether he can move it at all; `right`: how much of the window a drawer at the right has. Gives { moved, at, back(), grips }: `grips` goes on the card itself. */
export function useCardPlace({ card, on, right = 0 }) {
  const [at, setAt] = useState(read), moved = on && Boolean(at), live = useRef(null), taken = useRef(false);
  useLayoutEffect(() => {
    const its = card.current; if (!on) { size(its, null); return undefined; }
    if (!taken.current) { live.current = at; size(its, at); } if (!at) { its?.style.removeProperty("--card-room"); return undefined; }
    const again = () => put(its, live.current, right); again(); const watch = new ResizeObserver(again); if (its) watch.observe(its); window.addEventListener("resize", again); return () => { watch.disconnect(); window.removeEventListener("resize", again); };
  }, [on, at, card, right]);

  const onPointerDown = (event) => {
    const its = card.current, corner = event.target.closest?.("[data-corner]"), name = event.target.closest?.("h2, .oh-card-tools, .oh-near-says, .oh-near-brings, .oh-fold-strip");
    if (!on || !its || event.button !== 0 || !(corner || (name && !event.target.closest(".oh-card-tools button, .oh-rows, .oh-fleet-in")))) return;
    const { left: x, top: y, width: w, height: h } = its.getBoundingClientRect(), id = event.pointerId, by = [event.clientX, event.clientY], side = corner ? Number(corner.dataset.corner) : 0; let goes = false;
    const onMove = (now) => {
      if (now.pointerId !== id) return; const dx = now.clientX - by[0], dy = now.clientY - by[1], had = live.current;
      if (!goes && Math.hypot(dx, dy) < STILL) return;
      const to = side ? cardStretched({ x, y, w, h }, side, [dx, dy], room(right, x, w), { w: sized(LEAST.w), h: sized(LEAST.h) }) : { ...cardWithin({ x: x + dx, y: y + dy }, { wide: w, high: h }, room(right, x + dx, w)), ...(had?.w ? { w: had.w, h: had.h } : {}) };
      live.current = soundPlace(to); if (!goes) { goes = true; taken.current = true; its.setPointerCapture?.(id); its.dataset.taken = ""; setAt(live.current); } size(its, live.current); put(its, live.current, right);
    };
    // (A press that moved it is no press on what it was taken by.)
    const onUp = (now) => {
      if (now.pointerId !== id) return; for (const [what, does] of [["pointermove", onMove], ["pointerup", onUp], ["pointercancel", onUp]]) window.removeEventListener(what, does); if (!goes) return;
      taken.current = false; delete its.dataset.taken; const stop = (press) => { press.stopPropagation(); press.preventDefault(); }; its.addEventListener("click", stop, { capture: true, once: true }); window.setTimeout(() => its.removeEventListener("click", stop, { capture: true }), 0);
      setAt(live.current); keep(live.current);
    };
    for (const [what, does] of [["pointermove", onMove], ["pointerup", onUp], ["pointercancel", onUp]]) window.addEventListener(what, does);
  };
  return { moved, back: () => { live.current = null; keep(null); setAt(null); }, grips: { onPointerDown } };
}
