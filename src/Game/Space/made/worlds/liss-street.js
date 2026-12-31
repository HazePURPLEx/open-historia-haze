/*! Open Historia — made worlds: one street of the Liss, with its light worked out beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A trial of how a street looks when the light has bounced before the game begins (made/street/, scripts/space-age/made-worlds/street/). Fifty metres of shell shops by a canal, at dusk; the city beside it isn't touched.
import { duskOf } from "../dusk.js";
import liss from "./liss.js";

export default {
  name: "A street of the Liss", seed: 61, base: -14, street: "space-age/made/street/liss/",
  sea: { ...liss.sea, at: -1.2 }, sky: { ...liss.sky, clouds: null }, dusk: duskOf({ way: 24, disc: false, far: 2400, sea: { drink: [0.5, 0.05, 0.04] } }),
  land: [{ shape: "rolling", high: 1.2, wide: 190 }], ground: [{ colours: ["#3f6f70", "#4f8482"], wide: 40 }], grows: [], dyes: liss.dyes,
};
