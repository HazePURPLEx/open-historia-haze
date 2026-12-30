/*! Open Historia — Tab stays inside the window that lies over everything © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A window that says it has the whole page (aria-modal) keeps the focus: from its last button Tab goes to its first, and with Shift the other way.
// Without this the focus went on to the buttons of the game under Settings, and pressed them (GitHub report 347).
import { useEffect } from "react";

const REACHED = "a[href], button, input, select, textarea, summary, [tabindex], [contenteditable=true]";
const reachedIn = (box) => [...box.querySelectorAll(REACHED)].filter((one) => one.tabIndex >= 0 && !one.matches(":disabled") && one.getClientRects().length > 0 && getComputedStyle(one).visibility !== "hidden");

/** Where Tab must be sent from `now` among `all` in the window, or null where it finds its own way. */
export const sentTo = (all, now, back = false) => {
  const at = all.indexOf(now), end = back ? 0 : all.length - 1;
  return all.length && (at < 0 || at === end) ? all[back ? all.length - 1 : 0] : null;
};
/** Whether a window lies over the whole page now, so that a key of the game under it isn't meant. */
export const underWindow = () => Boolean(document.querySelector("[aria-modal=true]"));

/** `ref`: the window, or what is in it. Another one opened over it has the key while it is there. */
export const useTabInside = (ref) => {
  useEffect(() => {
    const onKey = (event) => {
      const box = ref.current; if (event.key !== "Tab" || event.ctrlKey || event.altKey || event.metaKey || event.defaultPrevented || !box) return;
      const top = [...document.querySelectorAll("[aria-modal=true]")].at(-1); if (top && !top.contains(box)) return;
      // (On something in it that Tab only leaves, such as a text he pressed, it goes on from there by itself.)
      const now = document.activeElement, all = reachedIn(box), to = box.contains(now) && !all.includes(now) ? null : sentTo(all, now, event.shiftKey); if (!to) return;
      event.preventDefault(); to.focus();
    };
    window.addEventListener("keydown", onKey, true); return () => window.removeEventListener("keydown", onKey, true);
  }, [ref]);
};
