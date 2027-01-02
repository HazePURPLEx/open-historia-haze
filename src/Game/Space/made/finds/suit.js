/*! Open Historia — what his suit has still to give on an empty planet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one place where a planet wears on somebody, whatever it is: a storm, cold, something that bites. Pure, and never in a save: it is whole again at every landing.
/** `mends`: seconds from nothing left to whole. `it.strain`: 0 whole, 1 given out. Whoever holds it says what giving out means: it is told once, and the suit is whole again. */
export const createSuit = ({ mends = 9 } = {}) => {
  const it = { strain: 0 }, wears = (by) => { it.strain = Math.max(0, Math.min(1, it.strain + by)); if (it.strain < 1) return false; it.strain = 0; return true; };
  return {
    it,
    /** One moment: `lasts` is how many seconds a whole suit holds out in what is round him now, 0 where nothing wears it, and then it mends. True when it has just given out. */
    step: (dt, lasts = 0) => wears(lasts > 0 ? dt / lasts : -dt / mends),
    /** A blow, all at once: `harm` from 0 to 100 of a whole suit. True when it has just given out. */
    struck: (harm) => wears(Math.max(0, harm) / 100),
  };
};
