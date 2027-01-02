/*! Open Historia — made worlds: one street of the Liss, with its light worked out beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A trial of how a street looks when the light has bounced before the game begins (made/street/, scripts/space-age/made-worlds/street/). Fifty metres of shell shops by a canal, at dusk; the city beside it isn't touched.
import { duskOf } from "../dusk.js";
import liss from "./liss.js";

// (What falls on people comes from the lamps over them, not from a low sun: the houses stand before it. So their shadows are short.)
const dusk = duskOf({ way: 24, disc: false, far: 2400, sea: { drink: [0.5, 0.05, 0.04] } });

// What flies here (ships.js): rays that come in from the sea through the great ring and glide low over the water past the other bank, others the same way out, higher in the ring; pearls and ferries over the towers, a carrier far behind.
// (The ring's middle lies at [187, 46, -420], open for 37 metres to each side; no tower stands right of x = 50, none is higher than 130; the rocks behind the ring end at 125.)
const ship = (shape, along, more) => ({ ship: true, shape, along, ...more }), RAYS = { every: 130, speed: 24, size: [1.3, 1.9], loose: 9, tall: 5, flock: 3, empty: 0.25, trail: [52, 0.34, 0.9], half: 6 }, PEARLS = { every: 210, speed: 36, size: [1.4, 2.0], loose: 10, tall: 8, flock: 2, empty: 0.25, trail: [84, 0.5, 1.0], half: 4 }, SHIPS = [
  ship("ray", [[1100, 330, -2600], [420, 190, -1250], [236, 74, -640], [187, 34, -420], [140, 20, -250], [92, 11, -120], [74, 9.5, -40], [84, 13, 70], [190, 60, 300], [700, 210, 1100]], RAYS),
  ship("ray", [[900, 190, 1000], [300, 60, 330], [128, 20, 90], [108, 13, -40], [126, 20, -190], [168, 50, -340], [187, 64, -420], [214, 92, -560], [200, 180, -1000], [-300, 380, -2700]], { ...RAYS, every: 150, first: 40 }),
  ship("pearl", [[-1500, 330, 900], [-300, 185, 180], [-20, 158, -90], [62, 150, -300], [240, 190, -900], [900, 430, -3000]], PEARLS),
  ship("pearl", [[2400, 420, -1700], [760, 200, -560], [330, 150, -250], [120, 142, 20], [-260, 190, 360], [-1700, 360, 1300]], { ...PEARLS, first: 90 }),
  ship("ferry", [[-2600, 460, -1900], [-560, 240, -820], [40, 205, -520], [360, 190, -400], [1200, 260, 100], [2700, 430, 900]], { every: 430, speed: 21, size: [0.95, 1.1], loose: 4, tall: 6, empty: 0.12, heavy: 0.55, trail: [150, 1.1, 0.8], back: 27, ends: 500, half: 10 }),
  ship("carrier", [[2900, 520, -2900], [1000, 330, -1650], [120, 285, -1350], [-900, 340, -1500], [-2900, 560, -2300]], { every: 1250, speed: 11, size: [0.95, 1.05], loose: 3, heavy: 0.9, trail: [120, 1.6, 0.6], back: 50, ends: 900, half: 14 }),
];

export default {
  name: "A street of the Liss", seed: 61, base: -14, street: "space-age/made/street/liss/", kit: "street", lanes: SHIPS,
  sea: { ...liss.sea, at: -1.2 }, sky: { ...liss.sky, clouds: null }, dusk: { ...dusk, light: { ...dusk.light, from: [62, 24] } },
  land: [{ shape: "rolling", high: 1.2, wide: 190 }], ground: [{ colours: ["#3f6f70", "#4f8482"], wide: 40 }], grows: [], dyes: liss.dyes,
};
