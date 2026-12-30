/*! Open Historia — the card in space steps aside under a page of the game's © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Science, People and the like open over the map, and can be moved. Half a card looking out from under one had no name and no use, so a card that one of them touches is out of sight till
// the page is shut or moved off it. The phone and the events leave the cards alone.
import { useLayoutEffect } from "react";

// Whether two parts of the screen touch, each { left, top, right, bottom }.
export const touching = (one, other) => one.left < other.right && other.left < one.right && one.top < other.bottom && other.top < one.bottom;
/** `over`: whether one of the game's own pages is open. */
export function useStepsAside(card, over) {
  useLayoutEffect(() => {
    if (!over) return undefined; let frame = 0;
    const look = () => { frame = requestAnimationFrame(look); const its = card.current, page = document.querySelector(".oh-win[role=dialog]:not(.oh-space)"); its?.toggleAttribute("data-under", Boolean(page) && touching(its.getBoundingClientRect(), page.getBoundingClientRect())); };
    look(); return () => { cancelAnimationFrame(frame); card.current?.removeAttribute("data-under"); };
  }, [card, over]);
}
