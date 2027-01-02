/*! Open Historia — made worlds: Neritha, with what there is to find in it, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { feetOf } from "../feet.js";
import { FOLK } from "./folk.js";
import { ISLE_FEET } from "../../kitIsles.js";
import { SALT_FEET } from "../../kitSalt.js";
import say, { HALL, LANDING, WHEELS, YARD } from "../../worlds/liss-neritha.js";

export default {
  say, folk: FOLK.neritha, start: { x: LANDING[0], z: LANDING[1] - 1.6, turn: 0, up: 0.06 }, door: LANDING, box: [-170, 170, -170, 190], part: [-95, 95, -80, 130],
  // (Its houses are shut, and nothing is sold here yet: buying salts and the workers' dispute are the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: 0, reach: 3.2, says: "The round end of the jetty. From here you are taken up again." },
    { id: "fields", kind: "sight", name: "The salt fields", at: [11.2, 0], says: "Six fields of brine, a hand deep. In still weather the whole sky lies in them." },
    { id: "wheels", kind: "sight", name: "The three wheels", at: [WHEELS[1][0], WHEELS[1][1] - 5], says: "Sails of woven shell. They lift the sea into the fields, one bucket after another." },
    { id: "hall", kind: "sight", name: "The drying hall", at: [HALL[0] - 4.6, HALL[1] - 3.4], says: "Open to every wind. Here the salt lies until it is dry enough to travel." },
    { id: "yard", kind: "sight", name: "The salt yard", at: [YARD[0] + 1, YARD[1] - 6], says: "Heaps taller than a house, white by day and blue in the evening." },
  ],
  houses: feetOf(say, { ...ISLE_FEET, ...SALT_FEET }),
};
