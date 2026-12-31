/*! Open Historia — made worlds: Vaelor's Heart, with what there is to find on it, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import say, { LANDING, SHELF } from "../../worlds/liss-vaelors-heart.js";

export default {
  say, start: { x: LANDING[0], z: LANDING[1] + 1.5, turn: -0.35, up: 0.12 }, door: LANDING, box: [-720, 700, -1250, 110], part: [-420, 420, -760, 60],
  // (Nobody lives here. Its places are only to be looked at; what one might do there is the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: 0, reach: 3.4, says: "A white floor on the black sand. From here you are taken up again." },
    { id: "heat-garden", kind: "sight", name: "The crystals", at: SHELF, says: "Crystals that only grow in great heat, on a shelf beside the river of fire. They still glow at the foot." },
    { id: "mouth", kind: "sight", name: "The edge of the mouth", at: [22, -512], says: "The end of the way up. Below you lies the lake of fire." },
  ],
  houses: [],
};
