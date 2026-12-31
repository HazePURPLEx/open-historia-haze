/*! Open Historia — made worlds: the Drowned Council, with what there is to find in it, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { RUIN_FEET } from "../../kitRuins.js";
import say, { LANDING } from "../../worlds/liss-drowned-council.js";

const RAD = Math.PI / 180;
export default {
  say, start: { x: 1, z: 181, turn: 0, up: 0.03 }, door: LANDING, box: [-190, 190, -160, 240], part: [-150, 150, -130, 226],
  // (Nobody lives here. Two of its places are only to be looked at; what one might do there is the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: 0, reach: 3.4, says: "A white floor on the sand. From here you are taken up again." },
    { id: "way-in", kind: "sight", name: "The drowned road", at: [0, 120], says: "Columns on both sides of a causeway. Not all of them stand." },
    { id: "court", kind: "sight", name: "The council's court", at: [0, 9], says: "Stone seats round a floor of small coloured stones, under a hand of water." },
    { id: "records", kind: "sight", name: "The records", at: [6.4, -20.6], says: "Tall stones with old writing in gold. On each of them one line is still alight." },
    { id: "long-arches", kind: "sight", name: "The long arches", at: [-46, -11], says: "The longest run of arches that still stands." },
  ],
  houses: say.finds.flatMap(({ shape, at: [x, z], turn = 0, size = 1 }) => (RUIN_FEET[shape] || []).map(([a, b, w, d]) => { const t = turn * RAD, c = Math.cos(t), s = Math.sin(t); return [x + (a * c - b * s) * size, z + (a * s + b * c) * size, w * size, ...(d ? [d * size, t] : [])]; })),
};
