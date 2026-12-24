/*! Open Historia — where the Political map's colours stand: one small row at the top © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "they need to be at the top where the red line is and perhaps smaller" (HazePURPLEx, 2026-12-24 15:17): between the way out of the game and the
// date (each marked data-oh-top), in the middle. Where that leaves too little room for all of them (a narrow window, the Advisor open), a row of its
// own just under. Not on a phone, which has them above the map as before.
import { useLayoutEffect } from "react";

const GAP = 12;
// `need`: how wide the row is. { left } between the two boxes, or { below: true }.
export const topRowPlace = ({ need = 0, from = 0, to = 0 } = {}) => (need > 0 && to - from - 2 * GAP >= need ? { left: Math.round(from + (to - from - need) / 2) } : { below: true });

export const useTopRow = (rowRef, { phone = false, key = "" } = {}) => {
  useLayoutEffect(() => {
    const one = rowRef.current;
    if (!one) return undefined;
    if (phone) { one.removeAttribute("data-place"); one.style.left = ""; return undefined; }
    let later = 0;
    const place = () => {
      const [before, after] = ["left", "right"].map((side) => document.querySelector(`[data-oh-top="${side}"]`)?.getBoundingClientRect());
      const { left, below } = topRowPlace({ need: Math.ceil(one.scrollWidth) + 2, from: before?.right || 0, to: after?.left ?? window.innerWidth });
      const now = below ? "below" : "top";
      if (one.dataset.place !== now) one.dataset.place = now;
      one.style.left = below ? "" : `${left}px`;
    };
    // (Once more when what is sliding has stopped: the Advisor's drawer takes the date along with it.)
    const again = () => { place(); window.clearTimeout(later); later = window.setTimeout(place, 420); };
    again();
    const sizes = new ResizeObserver(again), marks = new MutationObserver(again);
    document.querySelectorAll("[data-oh-top]").forEach((box) => sizes.observe(box));
    sizes.observe(one);
    marks.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
    window.addEventListener("resize", again);
    return () => { window.clearTimeout(later); sizes.disconnect(); marks.disconnect(); window.removeEventListener("resize", again); };
  }, [rowRef, phone, key]);
};
