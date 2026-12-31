/*! Open Historia — made worlds: Oravel, with what there is to find in it, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { feetOf } from "../feet.js";
import { CARGO_FEET } from "../../kitCargo.js";
import { ISLE_FEET } from "../../kitIsles.js";
import say, { CRANES, LANDING, SHIP, STORES, TOWER } from "../../worlds/liss-oravel.js";

export default {
  say, start: { x: LANDING[0], z: LANDING[1] - 1.6, turn: 0.35, up: 0.06 }, door: LANDING, box: [-170, 170, -170, 190], part: [-100, 100, -85, 110],
  // (Its warehouses and houses are shut, and no work is given out here yet: cargo contracts and the smuggling are the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: 0, reach: 3.2, says: "The round end of the jetty. From here you are taken up again." },
    { id: "tower", kind: "sight", name: "The harbour tower", at: [TOWER[0] + 4, TOWER[1] + 4], says: "From the round room on top they tell every ship where to lie." },
    { id: "cranes", kind: "sight", name: "The golden cranes", at: [CRANES[0][0] - 5, CRANES[0][1] - 4.6], says: "They bend over the ships like birds that drink." },
    { id: "ship", kind: "sight", name: "The freighter", at: [SHIP[0] - 2, SHIP[1] - 8.6], says: "Laden to the rail. What it carries comes down from the docks overhead, or goes up to them." },
    { id: "stores", kind: "sight", name: "The open warehouse", at: [STORES[1][0], STORES[1][1] + 14.4], says: "Five vaults of ribbed shell. One stands open, and its lamps burn day and night." },
  ],
  houses: feetOf(say, { ...ISLE_FEET, ...CARGO_FEET }),
};
