/*! Open Historia — made worlds: Velisse, with what there is to find in it, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { feetOf } from "../feet.js";
import { FOLK } from "./folk.js";
import { ISLE_FEET } from "../../kitIsles.js";
import { COTTAGE_FEET } from "../../kitLissCottages.js";
import { VELISSE_FEET } from "../../kitLissVelisse.js";
import say, { BEAMS, LANDING, OPEN, SPOTS } from "../../worlds/liss-velisse.js";

const beam = ([id, name, x, z]) => ({ id: `beam-${id}`, kind: "beam", name, at: [x, z], turn: 0, reach: 2.2, says: "Step in, choose another one, and you are there. It costs nothing." });

export default {
  say, folk: FOLK.velisse, start: { x: 0, z: LANDING[1] - 1.6, turn: 0, up: 0.06 }, door: LANDING, box: [-170, 170, -160, 190], part: [-118, 104, -100, 146],
  // (One house stands open to look round in, the others are shut; nothing is sold here yet: what one might do in Velisse is the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: 0, reach: 3.2, says: "The round end of the jetty, under the hill. From here you are taken up again." },
    { id: "market", kind: "sight", name: "The fruit market", at: [5.6, 55.2], says: "Half-way up, round the middle basin. The golden fruit in the trays grows nowhere else." },
    { id: "spring", kind: "sight", name: "The house of the spring", at: [4.2, 7.2], says: "All the water of Velisse comes up here. Whoever has a field below has a share in it." },
    { id: "fields", kind: "sight", name: "The flooded fields", at: SPOTS.fields, says: "Young rice in still water. Each terrace drinks what the one above it lets go." },
    { id: "tower", kind: "sight", name: "The floating water", at: SPOTS.tower, says: "Light carries the stream through the air to this great pearl of water. What the fields don't need falls from it into the pool." },
    { id: "house", kind: "sight", name: "The round house on the shore", at: [OPEN.at[0] + Math.sin(OPEN.turn) * 1.7, OPEN.at[1] - Math.cos(OPEN.turn) * 1.7], says: "Its door stands open. The kitchen bends with the wall, and green hangs down from the ledge under the dome." },
    ...BEAMS.map(beam),
  ],
  houses: feetOf(say, { ...ISLE_FEET, ...VELISSE_FEET, ...COTTAGE_FEET }),
};
