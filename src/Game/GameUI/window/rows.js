/*! Open Historia — a long card as a list of rows, one of them open © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every part of a card is an <article> with its name in a <small> at its head. Here each name is a row he presses, and what is under it shows only while it is open: so a card
// says what there is, and not all of it at once. A part with no name, and one that waits for his answer (`oh-lands-first`), always shows. The parts are drawn as they always were:
// this only marks them (`data-row`, rows.css), so a new part of a card is a row by itself.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const PARTS = "article, .oh-stars-send", ALWAYS = ".oh-lands-first, .oh-get";
export const headOf = (part) => (part.firstElementChild?.tagName === "SMALL" ? part.firstElementChild : null);
// A part he may open: one with a name, and not inside another.
export const partsOf = (box) => [...box.querySelectorAll(PARTS)].filter((part) => { const over = part.parentElement?.closest(PARTS); return !over || !box.contains(over); });
export const keyOf = (part) => part.dataset.form || headOf(part)?.textContent.trim() || "";

const mark = (box, open) => {
  for (const part of partsOf(box)) {
    const head = headOf(part), row = head && !part.matches(ALWAYS) ? (keyOf(part) === open ? "open" : "shut") : "";
    if (part.dataset.row !== row) part.dataset.row = row;
    if (!row) { if (head?.getAttribute("role") === "button") for (const one of ["role", "tabindex", "aria-expanded"]) head.removeAttribute(one); continue; }
    head.setAttribute("role", "button"); head.tabIndex = 0; head.setAttribute("aria-expanded", String(row === "open"));
  }
};

// Marks all of it, and gives the part that is open.
const drawn = (its, { on, mine, first }) => {
  if (!its) return ""; if (!on) { for (const part of its.querySelectorAll("[data-row]")) delete part.dataset.row; return ""; }
  const begins = first === true ? partsOf(its).find((part) => headOf(part) && !part.matches(ALWAYS)) : null, open = mine ?? (begins ? keyOf(begins) : first === true ? "" : first); mark(its, open); return open;
};

/** `box`: a ref to what holds the parts; `on`: whether they are rows at all; `about`: what the card is about, so that another one begins shut; `first`: one that begins open (true: whichever comes first). Gives [open, setOpen]: a part's `data-form`, or its name. */
export function useRows(box, { on = true, about = "", first = "" } = {}) {
  const [at, setAt] = useState({ about, open: null }), mine = at.about === about ? at.open : null, now = useRef("");
  const setOpen = useCallback((open) => setAt({ about, open }), [about]);
  // (Again each time it is drawn, and when a part comes or goes by itself further down.)
  useLayoutEffect(() => { now.current = drawn(box.current, { on, mine, first }); });
  useEffect(() => { const its = box.current; if (!its || !on) return undefined; const watch = new MutationObserver(() => { now.current = drawn(its, { on, mine, first }); }); watch.observe(its, { childList: true, subtree: true, characterData: true }); return () => watch.disconnect(); }, [box, on, mine, first]);
  useEffect(() => {
    const its = box.current; if (!its || !on) return undefined;
    const press = (event) => { if (event.type === "keydown" && event.key !== "Enter" && event.key !== " ") return; const head = event.target.closest?.("small[role=button]"), part = head?.parentElement; if (!part || !its.contains(part) || headOf(part) !== head) return; event.preventDefault(); const key = keyOf(part); setOpen(now.current === key ? "" : key); };
    its.addEventListener("click", press); its.addEventListener("keydown", press); return () => { its.removeEventListener("click", press); its.removeEventListener("keydown", press); };
  }, [box, on, setOpen]);
  return [mine, setOpen];
}
