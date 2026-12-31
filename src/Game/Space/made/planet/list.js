/*! Open Historia — going to a place of the Liss' home world: what there is to choose from, and fetching the one he picks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only the place one is in is ever fetched and drawn: each is a file of its own under places/, and `load` asks for it as he goes there. A place without a row here isn't built yet and can't be picked.
import { apart, PLACES, placeOf } from "./liss.js";

const LOADS = Object.freeze({
  capital: () => import("../doings/liss/city.js"),
  seyara: () => import("../doings/liss/seyara.js"),
  velisse: () => import("../doings/liss/velisse.js"),
  auralis: () => import("../doings/liss/auralis.js"),
  "vaelors-heart": () => import("../doings/liss/vaelors-heart.js"),
  "twin-veils": () => import("../doings/liss/twin-veils.js"),
  "singing-hollow": () => import("../doings/liss/singing-hollow.js"),
  "ivory-teeth": () => import("../doings/liss/ivory-teeth.js"),
  "rose-spiral": () => import("../doings/liss/rose-spiral.js"),
  oravel: () => import("../doings/liss/oravel.js"),
  neritha: () => import("../doings/liss/neritha.js"),
  "drowned-council": () => import("../doings/liss/drowned-council.js"),
  "liss-prison": () => import("../doings/liss/prison.js"),
});
/** Where a people keeps those they caught (runtime/space/age/prison.js); nobody sails there. */
export const PRISONS = Object.freeze({ liss: "liss-prison" });
// (As wide round as the Earth: a degree is 111 km.)
const KM = 111;
export const built = (key) => Boolean(LOADS[key]);
/** What one walks on there, or null while it isn't built: a promise of what doings/CityWalk.jsx takes. */
export const fetchPlace = (key) => LOADS[key]?.() ?? null;
/** All places but the one he is in, the nearest first: [{ key, name, kind, says, km, built }]. */
export const placesFrom = (key = "capital") => { const here = placeOf(key); if (!here) return []; return PLACES.filter((one) => one !== here).map((one) => ({ key: one.key, name: one.name, kind: one.kind, says: one.says, km: Math.round((apart(here, one) * KM) / 50) * 50, built: built(one.key) })).sort((a, b) => a.km - b.km); };
