/*! Open Historia — made worlds: the Ivory Teeth, with what there is to find there, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import say, { LANDING, SECOND } from "../../worlds/liss-ivory-teeth.js";

export default {
  say, start: { x: LANDING[0], z: LANDING[1], turn: -1.1, up: 0.2 }, door: LANDING, box: [-330, 330, -300, 300], part: [-130, 140, -130, 110],
  // (Nobody lives here. Its places are only to be looked at; whether one may take the charts, and what they show, is the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: 0, reach: 3.4, says: "An old stone landing under the greatest of the needles. From here you are taken up again." },
    { id: "second", kind: "sight", name: "The lower post", at: SECOND, says: "Whoever watched from here left in a hurry: the sheets still lie on the table, and the chest was never fetched." },
    { id: "top", kind: "sight", name: "The upper post", at: [0, 0], says: "A table with the sea set into it in gold and shell. Sheets and rolls still lie where somebody left them, and small lights burn on the chart." },
  ],
  houses: [],
};
