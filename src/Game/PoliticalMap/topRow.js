/*! Open Historia — where the Political map's colours stand: one small row at the top © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "they need to be at the top where the red line is and perhaps smaller" (HazePURPLEx, 2026-12-24 15:17): between the way out of the game and the
// date (each marked data-oh-top), in the middle. Where that leaves too little room for all of them (a narrow window, the Advisor open), a row of its
// own just under. Not on a phone, which has them above the map as before.
import { useLayoutEffect } from "react";

const GAP = 12;
// Where his phone ends when it is out, at the left (GameUI/phone.jsx).
const PHONE = 305;
// `need`: how wide the row is; `edge`: where the date's box ends. { left } between the two boxes, or { below: true, left } in the middle under
// them, clear of the phone when he has it out (null where it is too wide for that, and begins at the side).
export const topRowPlace = ({ need = 0, from = 0, to = 0, edge = 0 } = {}) => {
  if (need > 0 && to - from - 2 * GAP >= need) return { left: Math.round(from + (to - from - need) / 2) };
  if (!(need > 0 && edge - 2 * GAP >= need)) return { below: true, left: null };
  // (With the Advisor open the middle is further left, and the phone covered the first two: past the phone, wherever there is the room.)
  const middle = Math.round((edge - need) / 2), past = PHONE + GAP;
  return { below: true, left: middle < past && past + need + GAP <= edge ? past : middle };
};

export const useTopRow = (rowRef, { phone = false, key = "" } = {}) => {
  useLayoutEffect(() => {
    const one = rowRef.current;
    if (!one) return undefined;
    if (phone) { one.removeAttribute("data-place"); one.style.left = ""; return undefined; }
    let later = 0;
    // (With the Events or a country's card open beside it, it begins next to them, as the stylesheet has it.)
    // (Read off the map's own marks: `--beside` comes back as the words of its calc(), never a number, so the Events always covered the first two.)
    const beside = () => { const map = one.closest(".oh-flat"); return Boolean(map && (map.dataset.card !== undefined || map.dataset.events !== undefined)); };
    const place = () => {
      const [before, after] = ["left", "right"].map((side) => document.querySelector(`[data-oh-top="${side}"]`)?.getBoundingClientRect());
      const { left, below } = topRowPlace({ need: Math.ceil(one.scrollWidth) + 2, from: before?.right || 0, to: after?.left ?? window.innerWidth, edge: beside() ? 0 : after?.right || window.innerWidth });
      const now = below ? "below" : "top";
      if (one.dataset.place !== now) one.dataset.place = now;
      one.style.left = left === null ? "" : `${left}px`;
    };
    // (Once more when what is sliding has stopped: the Advisor's drawer takes the date along with it.)
    const again = () => { place(); window.clearTimeout(later); later = window.setTimeout(place, 420); };
    again();
    const sizes = new ResizeObserver(again), marks = new MutationObserver(again);
    // (And while the date is moved by the Advisor opening: the colours were left under it, B-91.)
    const boxes = [...document.querySelectorAll("[data-oh-top]")];
    boxes.forEach((box) => { sizes.observe(box); marks.observe(box, { attributes: true, attributeFilter: ["style", "class"] }); box.addEventListener("transitionend", place); });
    sizes.observe(one);
    marks.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
    window.addEventListener("resize", again);
    return () => { window.clearTimeout(later); boxes.forEach((box) => box.removeEventListener("transitionend", place)); sizes.disconnect(); marks.disconnect(); window.removeEventListener("resize", again); };
  }, [rowRef, phone, key]);
};
