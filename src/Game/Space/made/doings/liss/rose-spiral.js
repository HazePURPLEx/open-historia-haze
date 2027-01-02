/*! Open Historia — made worlds: the Rose Spiral, with what there is to find there, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import say, { BOWLS, JAW, LANDING } from "../../worlds/liss-rose-spiral.js";

export default {
  say, start: { ...say.start, up: 0.05 }, door: LANDING, box: [-260, 260, -260, 260], part: [-210, 210, -210, 210],
  // (Nobody lives here. Its places are only to be looked at; what hunts here, and what one may gather, is the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: 0, reach: 3.4, says: "An old stone landing at the edge of the reef. From here you are taken up again." },
    { id: "jaw", kind: "sight", name: "The jaw", at: JAW, says: "The jaw of something that hunted on this reef, set up over the way. It is wide enough to walk through." },
    { id: "rose", kind: "sight", name: "The Rose", at: BOWLS, says: "One coral, grown round itself plate by plate for longer than anybody has counted. Bowls of light stand about its pool." },
  ],
  houses: [],
};
