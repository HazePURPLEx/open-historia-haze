/*! Open Historia — a thing of his picked up with the mouse or a finger and put down somewhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For his Things page (wornPanel.jsx): `carry(id, name)` goes on what can be picked up, `data-oh-drop="<key>"` on where it can be put. With a mouse it
// is picked up as soon as it moves; with a finger, held for a moment, so that a finger still scrolls the page. Pressing does what it always did.
import { useCallback, useEffect, useRef, useState } from "react";

const MOVED = 6, HELD_MS = 280, EDGE = 72;
// What scrolls the places it can be put, not only the list it was picked up from.
const scrollerOf = (node) => { for (let at = node?.parentElement; at; at = at.parentElement) if (/(auto|scroll)/.test(getComputedStyle(at).overflowY) && at.scrollHeight > at.clientHeight && at.querySelector("[data-oh-drop]")) return at; return null; };
const dropAt = (x, y) => document.elementFromPoint(x, y)?.closest?.("[data-oh-drop]")?.dataset.ohDrop || "";

export const useCarry = ({ onDrop, disabled = false }) => {
  const [held, setHeld] = useState(null);   // { id, name, over }
  const ghost = useRef(null), now = useRef(null), put = useRef(onDrop);
  useEffect(() => { put.current = onDrop; });
  const stop = useCallback((key = "") => {
    const was = now.current;
    if (!was) return;
    now.current = null;
    clearTimeout(was.wait); cancelAnimationFrame(was.frame);
    for (const [name, fn, how] of was.on) window.removeEventListener(name, fn, how);
    if (!was.up) return;
    setHeld(null);
    // (The press that a drop ends with is not one.)
    const swallow = (event) => { event.stopPropagation(); event.preventDefault(); };
    window.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 60);
    if (key) put.current(was.id, key);
  }, []);
  useEffect(() => () => stop(), [stop]);
  const carry = useCallback((id, name) => (disabled ? {} : {
    "data-oh-carry": id,
    onPointerDown: (event) => {
      if (event.button || now.current || event.target.closest("select, input")) return;
      const touch = event.pointerType !== "mouse", one = { id, up: false, x: event.clientX, y: event.clientY, scroller: scrollerOf(event.currentTarget), on: [], frame: 0, wait: 0 };
      const place = () => { if (ghost.current) ghost.current.style.transform = `translate(${one.x + 12}px, ${one.y + 10}px)`; };
      const lift = () => { one.up = true; setHeld({ id, name, over: "" }); step(); };
      // While it is held: the page goes on under it near its edges.
      const step = () => {
        if (now.current !== one) return;
        const box = one.scroller?.getBoundingClientRect();
        if (box && one.y < box.top + EDGE) one.scroller.scrollTop -= 9; else if (box && one.y > box.bottom - EDGE) one.scroller.scrollTop += 9;
        place();
        const over = dropAt(one.x, one.y);
        setHeld((was) => (was && was.over !== over ? { ...was, over } : was));
        one.frame = requestAnimationFrame(step);
      };
      const listen = (type, fn, how) => { window.addEventListener(type, fn, how); one.on.push([type, fn, how]); };
      now.current = one;
      if (touch) one.wait = setTimeout(lift, HELD_MS);
      listen("pointermove", (move) => {
        const far = Math.hypot(move.clientX - one.x, move.clientY - one.y) > MOVED;
        if (one.up) { one.x = move.clientX; one.y = move.clientY; } else if (far) { if (touch) stop(); else { one.x = move.clientX; one.y = move.clientY; lift(); } }
      });
      listen("touchmove", (move) => { if (one.up) move.preventDefault(); }, { passive: false });
      listen("contextmenu", (menu) => { if (touch) menu.preventDefault(); });
      listen("pointerup", (end) => stop(one.up ? dropAt(end.clientX, end.clientY) : ""));
      listen("pointercancel", () => stop());
      listen("keydown", (key) => { if (one.up && key.key === "Escape") { key.preventDefault(); key.stopImmediatePropagation(); stop(); } }, { capture: true });
    },
  }), [disabled, stop]);
  return { carry, held, ghost };
};
