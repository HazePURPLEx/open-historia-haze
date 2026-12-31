/*! Open Historia — made worlds: Auralis, with what there is to find in it, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { feetOf } from "../feet.js";
import { FOLK } from "./folk.js";
import { ISLE_FEET } from "../../kitIsles.js";
import say, { HARBOUR, LANDING, TOWER } from "../../worlds/liss-auralis.js";

export default {
  say, folk: FOLK.auralis, start: { x: LANDING[0], z: LANDING[1] - 1.6, turn: 0, up: 0.06 }, door: LANDING, box: [-170, 170, -170, 190], part: [-105, 105, -100, 100],
  // (Its houses are shut, and nothing is sold here yet: what one might do in Auralis is the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: 0, reach: 3.2, says: "The round end of the jetty. From here you are taken up again." },
    { id: "harbour", kind: "sight", name: "The harbour", at: [HARBOUR[0] - 24, HARBOUR[1] - 2], says: "A round harbour with golden sails in it. The buoys outside show the way in." },
    { id: "light", kind: "sight", name: "The great light", at: [TOWER[0], TOWER[1] + 12], says: "Fifty metres of white and gold. All the ships of the eastern sea steer by it." },
    { id: "hall", kind: "sight", name: "The hall of sea roads", at: [TOWER[0], TOWER[1] + 3.6], says: "Under the light: the clockwork that turned it, and the old charts on the wall." },
    { id: "upper", kind: "sight", name: "The upper houses", at: [-39.5, 16], says: "White houses under shell roofs, with a view over the harbour." },
  ],
  // (Who comes over the sea comes in between the buoys. Where his boat lies is found by the walk itself.)
  boats: { port: { at: [4, 262], turn: 0 } },
  houses: feetOf(say, ISLE_FEET),
};
