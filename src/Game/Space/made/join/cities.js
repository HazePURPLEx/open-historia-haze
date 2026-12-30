/*! Open Historia — made worlds in the game: under which station a people's city lies that he can be beamed down to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only in a game that is built with VITE_MADE_WORLDS=1 (which.js). A people's city lies under their own station at their home, and nowhere else. Pure; the city itself is fetched as he goes down.
import { GREAT_HOMES } from "../../../../runtime/space/age/homes.js";
import { partyRead } from "../../../../runtime/space/age/parties.js";

const ON = import.meta.env?.VITE_MADE_WORLDS === "1";
/** `name`: as the button and the picture say it. `from`: where he comes down, before the port that takes him up again, looking into the city. `load`: { default: what doings/CityWalk.jsx takes, crowd: as cityWalk.js has it }. */
const CITIES = Object.freeze({ liss: Object.freeze({ name: "The city of the Liss", from: Object.freeze({ x: 0, z: 93, turn: 0, up: 0.02 }), load: () => import("../doings/liss/city.js").then((got) => ({ city: got.default, crowd: got.lissCrowd, dressed: () => import("../crowd/peoples/liss.js").then((it) => it.default.dressed) })) }) });
/** The city under a station (age/stations.js), or null. */
export const cityUnder = (station, on = ON) => { const read = on && station ? partyRead(station.owner) : null; return read?.kind === "other" && GREAT_HOMES[station.place]?.people === read.id ? CITIES[read.id] || null : null; };
/** From when to when it is light in a city that has a day and a night. */
export const lightAt = (hour) => (hour >= 6 && hour < 18 ? "day" : "night");
