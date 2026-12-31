/*! Open Historia — made worlds, crowds: Londoners in the street on the last night of the year © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One people as a crowd, as peoples/liss.js is another: who is seen, what they do, how they walk and stand. It rains and midnight is near: most hurry somewhere, some under an umbrella, some shelter in a doorway or wait for somebody. Nobody walks with the hands out or lifted.
import { dressed } from "./londonClothes.js";

export default {
  name: "london", pack: "street/london/people.bin", who: () => 1, once: {},
  body: ({ kind, nth, drawn }) => (kind === "london" ? { kind, nth, drawn, name: `Londoner ${nth}`, age: 32, lit: 1 } : null), dressed,
  /** How many of a hundred go about with somebody. */
  pairs: 0.45,
  day: [{ till: 24, does: { door: 9, shelter: 4, talk: 5, window: 2 } }],
  needs: {}, only: {},
  walks: { brolly: 4, hurries: 2.4, brisk: 2.6, easy: 1.2 }, carries: {},
  /** What somebody does instead of standing when they stop on the way: the umbrella stays up. And how whoever goes along walks: two share one. */
  rests: { brolly: "brollyStands" }, mates: { brolly: "easy" },
  inside: [4, 25],
  doing: { shelter: { clips: ["phones", "waits", "folds", "phones"], long: [40, 150] }, window: { clips: ["stand", "folds", "behind"], long: [10, 30] }, view: { clips: ["waits"], long: [20, 60] }, talk: { clips: ["listens"], long: [45, 150], alone: "phones" } },
  upright: [], instead: {}, /** They talk with their hands down or folded: nobody holds them out in the rain. */ always: { talkA: "listens", talkB: "folds", laughs: "listens" }, says: {},
};
