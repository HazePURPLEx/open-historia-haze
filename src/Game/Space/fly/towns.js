/*! Open Historia — the Earth's towns, for its lights at night © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { JSON_URLS, readJson } from "../../../runtime/assets.js";

// Only where each is and how many live there is kept, of a large file.
let towns = null;
export const townsOf = () => (towns ||= readJson(JSON_URLS.citiesGeojson, { defaultValue: null, clone: false }).then((all) => (all?.features || []).filter((one) => one?.geometry?.type === "Point").map(({ geometry: { coordinates: [lng, lat] }, properties }) => [Number(lng), Number(lat), Number(properties?.population) || 0])).catch(() => { towns = null; return []; }));
