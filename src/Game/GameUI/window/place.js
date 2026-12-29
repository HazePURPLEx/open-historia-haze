/*! Open Historia — moving a window by its title © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "u should be able to move there postions" (the owner, 29 December 2026): on a computer a window is taken by the bar with its name, and each screen opens next time where it was left.
// What is kept is how far it stands from its usual place ({ x, y }, in pixels), for each screen by its name, on this device. (characterScreen.jsx and window.css add it to where a window is.)
import { useLayoutEffect } from "react";
import { drawerWidth, onWidth } from "../hudDock.js";

const KEPT = "oh:window-places", PHONE = 760, HELD = 160, LEAST = 260;
const read = () => { try { const all = JSON.parse(localStorage.getItem(KEPT)); return all && typeof all === "object" ? all : {}; } catch { return {}; } };
const keep = (key, at) => { try { localStorage.setItem(KEPT, JSON.stringify({ ...read(), [key]: at })); } catch { /* it opens in its usual place next time */ } };

// As far as it may go: some of its bar stays on the screen at either side, its bar never leaves the top, and it never gets lower than leaves room to read it (its foot stays where it is).
// `usual`: where it stands unmoved, { left, right, top, bottom }; `wide`: how wide the screen is, without the drawer at its right.
export const placeWithin = ({ x = 0, y = 0 }, usual, wide) => ({
  x: Math.round(Math.max(HELD - usual.right, Math.min(wide - HELD - usual.left, Number(x) || 0))),
  y: Math.round(Math.max(-usual.top, Math.min(Math.max(0, usual.bottom - usual.top - LEAST), Number(y) || 0))),
});

/** `box`: the window's own ref; `key`: the screen it is, by which its place is kept. Its bar is its `.ohc-header`. */
export function useWindowPlace(box, key) {
  useLayoutEffect(() => {
    const its = box.current, bar = its?.querySelector(".ohc-header"); if (!bar) return undefined;
    let at = { x: 0, y: 0 }, from = null, frame = 0;
    const put = (to) => { at = to; its.style.setProperty("--moved-x", `${to.x}px`); its.style.setProperty("--moved-y", `${to.y}px`); };
    const usual = () => { const { left, right, top, bottom } = its.getBoundingClientRect(); return { left: left - at.x, right: right - at.x, top: top - at.y, bottom }; };
    const phone = () => window.innerWidth <= PHONE, settle = () => { put({ x: 0, y: 0 }); if (!phone()) put(placeWithin(read()[key] || {}, usual(), window.innerWidth - drawerWidth())); };
    const onDown = (event) => {
      if (event.button !== 0 || phone() || event.target.closest("button, a, input, select, textarea, label")) return;
      event.preventDefault(); from = { x: event.clientX - at.x, y: event.clientY - at.y, usual: usual(), id: event.pointerId }; bar.setPointerCapture(event.pointerId); its.dataset.moving = "";
    };
    const onMove = (event) => { if (from && event.pointerId === from.id) put(placeWithin({ x: event.clientX - from.x, y: event.clientY - from.y }, from.usual, window.innerWidth - drawerWidth())); };
    const onUp = (event) => { if (!from || event.pointerId !== from.id) return; from = null; delete its.dataset.moving; keep(key, at); };
    settle(); bar.addEventListener("pointerdown", onDown); bar.addEventListener("pointermove", onMove); bar.addEventListener("pointerup", onUp); bar.addEventListener("pointercancel", onUp); const off = onWidth(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(settle); });
    return () => { off(); cancelAnimationFrame(frame); bar.removeEventListener("pointerdown", onDown); bar.removeEventListener("pointermove", onMove); bar.removeEventListener("pointerup", onUp); bar.removeEventListener("pointercancel", onUp); };
  }, [box, key]);
}
