/*! Open Historia — the colours humans build in, wherever they are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Printed from the ground, finished from Earth: walls are cast from the ground of the place itself (ground/soils.js), so every world gives its own, and what came by ship is the same everywhere. Only what grows is green.
import { Color } from "three";

/** What came by ship: plates, marks, lines of light, metal, lamps outside and inside. */
export const SHIPPED = Object.freeze({ white: "#d4d1ca", grey: "#8e9498", dark: "#24282c", steel: "#8b9096", orange: "#c65a1c", blue: "#59b4ec", cool: "#e6f0f4", warm: "#ffdca8" });
const PLACE = Object.freeze({ dust: "#9c4a28", sand: "#c67a48" }), paler = (hex, much) => `#${new Color(hex).lerp(new Color("#d8cfc0"), much).getHexString()}`;
/** Four colours of cast walls: [dust, sand, washed sand, deep dust]. `soil`: soilOf(place), Mars if there is none. */
export const claysOf = (soil) => { const { dust, sand } = soil || PLACE; return [paler(dust, 0.25), paler(sand, 0.25), paler(sand, 0.72), paler(dust, 0.1)]; };
