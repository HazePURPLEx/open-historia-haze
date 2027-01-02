/*! Open Historia — made worlds: his suit, the one thing a planet can wear out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same words and measures as finds/suit.js of the empty planets (claude/project-thread-087n1t), so that one can stand in for the other: there is one way a planet can hurt him.
/** `mends`: seconds from given out to whole; `after`: how long nothing may have happened before it begins. */
export const createSuit = ({ mends = 9, after = 4 } = {}) => {
  let quiet = 99; const it = {
    /** 0 whole, 1 given out. */ strain: 0,
    /** `harm`: 0 to 100. True once, when it gives out. */
    struck(harm) { if (it.strain >= 1) return false; quiet = 0; it.strain = Math.min(1, it.strain + harm / 100); return it.strain >= 1; },
    step(dt) { quiet += dt; if (quiet > after && it.strain < 1) it.strain = Math.max(0, it.strain - dt / mends); return false; },
    whole() { it.strain = 0; quiet = 99; },
  }; return it;
};
