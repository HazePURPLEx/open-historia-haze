/*! Open Historia — made worlds: the Liss as they are seen in their shopping street © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The people of made/crowd/peoples/liss.js in the street's own clothes (clothes.js); scripts/space-age/made-worlds/street/bakePeople.mjs makes their light doubles. Nothing else about them is other: how they walk, what they do and say.
import liss from "../crowd/peoples/liss.js";
import { robed } from "./clothes.js";

export default {
  ...liss, pack: "street/liss/people.bin", who: () => 1, once: {}, pairs: 0.62, dressed: async (row) => (row.kind === "found" ? null : robed(row)),
  day: [{ till: 24, does: { door: 3, counter: 5, talk: 5, seat: 4, cafe: 6, view: 3, stall: 2, stroll: 4 } }],
  /** Long skirts: nobody strides, runs for a tram or sits with a pane of light. */
  walks: { easy: 3.5, amble: 3, light: 2, stroll: 2, clasped: 1 }, carries: {},
};
