/*! Open Historia — made worlds: Seyara, with what there is to find in it, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { feetOf } from "../feet.js";
import { FOLK } from "./folk.js";
import { ISLE_FEET } from "../../kitIsles.js";
import { SEYARA_FEET } from "../../kitLissSeyara.js";
import say, { at_, BEAMS, HALL_AT, LANDING, SLIP, TOP } from "../../worlds/liss-seyara.js";

const beam = ([id, name, x, z]) => ({ id: `beam-${id}`, kind: "beam", name, at: [x, z], turn: 0, reach: 2.2, says: "Step in, choose another one, and you are there. It costs nothing." });

export default {
  say, folk: FOLK.seyara, start: { x: LANDING[0] - 1.6, z: 0, turn: -Math.PI / 2, up: 0.06 }, door: LANDING, box: [-175, 150, -150, 150], part: [-130, 60, -92, 92],
  // (Its houses are shut, and nothing is sold here yet: what one might do in Seyara is the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: -Math.PI / 2, reach: 3.2, says: "The round end of the jetty, in the middle of the lagoon. From here you are taken up again." },
    { id: "hall", kind: "sight", name: "The fishers' hall", at: [HALL_AT[0] + 5, 0], says: "One shell as large as a hall, open to the water. The catch lies on ice along both walls." },
    { id: "slip", kind: "sight", name: "The ship on the slip", at: at_(64.4, -0.29), says: "Keel and ribs of a new fishing boat. Her planks are bent to shape one at a time." },
    { id: "sails", kind: "sight", name: "The sails on the ridge", at: TOP, says: "Golden sails, hung out to dry above the roofs. The fishers can tell each boat by hers." },
    { id: "horn", kind: "sight", name: "The light on the horn", at: at_(66, 2.08), says: "One stands on each end of the crescent. Between the two lies the way in." },
    ...BEAMS.map(beam),
  ],
  houses: feetOf(say, { ...ISLE_FEET, ...SEYARA_FEET }),
};
