/*! Open Historia — made worlds: Oravel, with what there is to find in it, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { feetOf } from "../feet.js";
import { FOLK } from "./folk.js";
import { CARGO_FEET } from "../../kitCargo.js";
import { ISLE_FEET } from "../../kitIsles.js";
import say, { CRANES, HALLS, LANDING, SHIP, WALKS_AT } from "../../worlds/liss-oravel.js";

const P = (r, a) => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r];
export default {
  say, folk: FOLK.oravel, start: { x: LANDING[0], z: LANDING[1] - 1.6, turn: 1.12, up: 0.10 }, door: LANDING, box: [-190, 190, -230, 190], part: [-150, 150, -165, 110],
  // (Its houses are shut, and no work is given out here yet: cargo contracts and the smuggling are the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: 0, reach: 3.2, says: "The western horn of the harbour. From here you are taken up again." },
    { id: "lift", kind: "sight", name: "The lift of light", at: P(9.4, -76), says: "Three horns hold it. What it takes up comes out in the ring of docks, straight overhead." },
    { id: "cranes", kind: "sight", name: "The herons", at: P(69.4, CRANES[1][0] - 6), says: "They bend over the ships like birds that fish, and never drop a pearl." },
    { id: "ship", kind: "sight", name: "The freighter", at: P(61.6, SHIP.a - 9), says: "Half of it lies under water. Its lids stand open, and its holds are full of light." },
    { id: "hall", kind: "sight", name: "The great hall", at: P(82, HALLS[3][0]), says: "Ribs as of a whale, and skin so thin that the lamps show through it." },
    { id: "lane", kind: "sight", name: "The lane behind the halls", at: P(107.6, -20), says: "Round doors, low lamps, and nobody who asks what you carry." },
    { id: "walk", kind: "sight", name: "The high walk", at: P(81.5, WALKS_AT[0]), says: "From here one sees every ship that comes and goes." },
  ],
  houses: feetOf(say, { ...ISLE_FEET, ...CARGO_FEET }),
};
