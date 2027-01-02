/*! Open Historia — made worlds: the Twin Veils, with what there is to find there, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import say, { BEHIND, CAMP, LANDING } from "../../worlds/liss-twin-veils.js";

export default {
  say, start: { x: LANDING[0], z: LANDING[1] + 1.5, turn: -0.9, up: 0.12 }, door: LANDING, box: [-420, 430, -720, -60], part: [-330, 350, -640, -120],
  // (Nobody lives here. Its places are only to be looked at; what drove the others inland, and what one might do about it, is the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: 0, reach: 3.4, says: "An old stone landing on the sand. From here you are taken up again." },
    { id: "camp", kind: "sight", name: "The empty camp", at: [CAMP[0] - 1, CAMP[1] + 2.6], says: "An awning, two chests, a cold fire. Whoever slept here went inland and left most of it behind." },
    { id: "lagoon", kind: "sight", name: "The hidden lagoon", at: [-36, -344], says: "Two rivers fall into water that no ship can see. The path goes on along the wall, to the greater fall." },
    { id: "behind", kind: "sight", name: "Behind the veil", at: BEHIND, says: "Dry ground behind the falling water. Their lanterns still burn, in front of stones with signs far older than they were." },
  ],
  houses: [],
};
