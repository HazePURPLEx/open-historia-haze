/*! Open Historia — made worlds in the game: what a city is made with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same for whoever is down there (InCity.jsx) and for whoever makes it while he still flies (cityAhead.js).
import { hourExactly } from "../../../Live/clock.js";
import { MAKER_BASE } from "../../../GameUI/makerReady.js";

const BASE = import.meta.env?.BASE_URL || "/", GRAPHICS = import.meta.env?.VITE_MADE_GRAPHICS || "high";
const packOf = (name) => fetch(`${BASE}space-age/made/${name}`).then((got) => { if (!got.ok) throw new Error(`${name}: ${got.status}`); return got.arrayBuffer(); });
/** `under`: cities.js's. Gives { city: the key of the first place, one: the only one there, where that is so, options(key): doings/cityWalk.js's for a place }. */
export const cityOptions = async (under) => {
  const { city, one, many, crowd, town, dressed } = await under.load(), own = await dressed(), { peopleIn } = await import("./peopleIn.js"), folk = ({ made }) => peopleIn(made, { base: BASE, assets: MAKER_BASE, dressed: own });
  // (The same thing each time it is asked for the same place; the light goes on from the hour it is when he comes there.)
  const residents = (made, wears) => peopleIn(made, { base: BASE, assets: MAKER_BASE, dressed: wears }), had = new Map(), optionsOf = (key) => ({ base: BASE, moves: true, get clock() { return hourExactly(); }, graphics: GRAPHICS, ...(key === city ? { start: under.from, folk, crowd: crowd({ file: packOf, residents }), ...(many ? { many } : {}) } : town(key, { file: packOf, residents })) });
  return { city, one, options: (key) => { if (!had.has(key)) had.set(key, optionsOf(key)); return had.get(key); } };
};
