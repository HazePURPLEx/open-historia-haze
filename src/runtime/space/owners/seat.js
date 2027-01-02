/*! Open Historia — his seat at the Long Table of the Liss, and their closed door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What came of doing what the Liss want, or not (wants.js), as everybody else asks it: whether he sits at their table (then ships of theirs stand beside his, quarrels.js), and until when they have shut their door
// (then they don't trade with him, age/liss.js). Kept in their row of what he knows of the others (age/others.js):
//
//   age.others.liss.wants   { n, last, seat, shut, ask, word }
//      n, last     how many times they have asked, and the day the last of it was over          seat     the day he got it, or ""          shut     the day their door opens again, or ""
//      ask         what they ask now: { id, what: "young" | "peace", about, since, due }          word     what he has promised: { id, what, about, since, till }
//
// Nothing here is told to the AI. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { otherBy } from "../age/others.js";
import { partShips, withPartShips } from "../age/powers.js";

export const LISS = "liss";
/** What they think of him for his answers (age/others.js marks). His page says them; no AI is told them (age/lissTold.js). */
export const LISS_WISHES = Object.freeze(["wish", "wish-no", "wish-broken"]);
const NONE = Object.freeze({ n: 0, last: "", seat: "", shut: "", ask: null, word: null });
export const wantsOf = (world) => ({ ...NONE, ...otherBy(world, LISS)?.wants });
/** The day their door opens again, or "" while it is open. */
export const lissShut = (world, date) => { const { shut } = wantsOf(world); return shut > date ? shut : ""; };
export const hasSeat = (world) => Boolean(wantsOf(world).seat);
/** How many warships of theirs stand beside his. */
export const lissBeside = (world, date) => (hasSeat(world) ? Math.floor((partShips(world, LISS, LISS, date) * ruleNumber(world, "w-help")) / 100) : 0);
/** Their part of what his side has lost, which is theirs to lose: { world, his, liss }. Each side of it loses by how many of the Cruisers were its own. */
export const withLissLost = (world, { ships, beside = 0 }, downed, date) => {
  const lost = downed?.cruiser || 0, liss = beside && lost ? Math.min(beside, Math.round((lost * beside) / ships.cruiser)) : 0, his = { ...downed, cruiser: lost - liss }; if (!his.cruiser) delete his.cruiser;
  return { world: liss ? withPartShips(world, LISS, LISS, -liss, date) : world, his, liss };
};
