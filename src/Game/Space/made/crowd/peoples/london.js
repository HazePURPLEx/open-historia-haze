/*! Open Historia — made worlds, crowds: Londoners in the street on the last night of the year © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One people as a crowd, as peoples/liss.js is another: who is seen, what they do, how they walk and stand. It rains and midnight is near: most hurry somewhere, some under an umbrella, some shelter in a doorway or wait for somebody. Nobody walks with the hands out or lifted.
import { covered, dressed } from "./londonClothes.js";

export default {
  name: "london", pack: "street/london/people.bin", who: () => 1, once: {},
  body: ({ kind, nth, drawn }) => (kind === "london" ? { kind, nth, drawn, name: `Londoner ${nth}`, age: 32, lit: 1 } : null), dressed,
  /** How many of a hundred go about with somebody. */
  pairs: 0.72, /** Nobody stands beside somebody who looks the same. */ twins: false,
  day: [{ till: 24, does: { door: 9, shelter: 3, talk: 6, window: 2 } }],
  needs: {}, only: {},
  walks: { brolly: 4, hurries: 2.4, brisk: 2.6, easy: 1.2 }, carries: {}, walksOf: (look) => (covered(look) ? null : { brolly: 5, hurries: 3 }),
  /** What somebody does instead of standing when they stop on the way: the umbrella stays up. And how whoever goes along walks: two share one. */
  rests: { brolly: "brollyStands" }, mates: { brolly: "easy" },
  inside: [4, 25],
  doing: { shelter: { clips: ["phones", "waits", "folds", "phones"], long: [40, 150] }, window: { clips: ["stand", "folds", "behind"], long: [10, 30] }, view: { clips: ["waits"], long: [20, 60] }, talk: { clips: ["listens"], long: [45, 150], alone: "phones" }, ride: { clips: ["sits", "sitsTalk", "sitsDrinks", "sitsDrinks"], long: [12, 40] } },
  upright: [], instead: {}, /** They talk with their hands down or folded: nobody holds them out in the rain. */ always: { talkA: "listens", talkB: "folds" }, says: {},
};
