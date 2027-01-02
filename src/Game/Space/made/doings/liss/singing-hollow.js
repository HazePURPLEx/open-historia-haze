/*! Open Historia — made worlds: the Singing Hollow, with what there is to find in it, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import say, { LANDING } from "../../worlds/liss-singing-hollow.js";
import { wayAt } from "../../kitHollow.js";
import { POOL } from "../../landHollow.js";

const DOOR = wayAt(0.44);
export default {
  say, start: { x: LANDING[0], z: LANDING[1], turn: 0.1, up: 0.05 }, door: LANDING, box: [-120, 150, -120, 150], part: [-60, 90, -60, 90],
  // (Said by hand: by itself the boat was laid out on the shore behind the rock, where no way leads from the cave.)
  boats: { berths: [{ at: [-7, 0.8], turn: 1 }], port: { at: [0, -72], turn: Math.PI } },
  // (Nobody lives here, and nothing can be taken: whether the pearls may be harvested is the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: 0, reach: 3.2, says: "The stone ledge by the water. From here you are taken up again." },
    { id: "fans", kind: "sight", name: "The shining fans", at: [17.4, 8.2], says: "Corals taller than a grown Liss. They shine by day and by night." },
    { id: "passage", kind: "sight", name: "The passage", at: [DOOR.x, DOOR.z], says: "Old stepping stones lead into the rock. Small lights on the walls show the way." },
    { id: "pool", kind: "sight", name: "The inner pool", at: [POOL[0] + 4.6, POOL[1] - 7.2], says: "Crystals hang over the water. The Liss say that they ring when the air moves them. By day the sun reaches them through a shaft in the roof, and living pearls lie among the oldest corals." },
    { id: "boats", kind: "boat", name: "The boats", at: [-4.6, 6.6], reach: 3.4, says: "A boat of the Liss lies here. It costs nothing, and it goes wherever there is water." },
  ],
  houses: [],
};
