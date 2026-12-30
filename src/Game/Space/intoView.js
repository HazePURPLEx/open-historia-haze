/*! Open Historia — what a press opens on a card, brought into view © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { useEffect, useRef } from "react";

/** For the part of a card a press unfolds: `ref={useIntoView(open)}`. `open` may be the key of what is picked instead, and then each new pick is brought into view. Where it reaches past the card's lower edge the card rolls up, no further than its own top. (One that stands open from the first is rolled to by whoever opened it: SpaceMap.jsx.) */
export const useIntoView = (open) => {
  const box = useRef(null), was = useRef(open);
  useEffect(() => { if (open && open !== was.current) box.current?.scrollIntoView({ block: "nearest" }); was.current = open; }, [open]);
  return box;
};
