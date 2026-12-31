/*! Open Historia — made worlds in the game: under which station a people's city lies that he can be beamed down to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only in a game that is built with VITE_MADE_WORLDS=1 (which.js). A people's city lies under their own station at their home, and nowhere else. Pure; the city itself is fetched as he goes down.
import { GREAT_HOMES } from "../../../../runtime/space/age/homes.js";
import { partyRead } from "../../../../runtime/space/age/parties.js";
import { stationsOn } from "../../../../runtime/space/age/stations.js";

const ON = import.meta.env?.VITE_MADE_WORLDS === "1";
/** `name`: as the button and the picture say it. `from`: where he comes down, before the port that takes him up again, looking into the city. `load`: { city: its key on its planet, from which he sails to the other places (boat/Sea.jsx), crowd: its people, town(key, { file, residents }): what cityWalk.js is told besides for another place there, dressed }. */
const CITIES = Object.freeze({ liss: Object.freeze({ name: "The city of the Liss", from: Object.freeze({ x: 0, z: 93, turn: 0, up: 0.02 }), load: () => Promise.all([import("../doings/liss/city.js"), import("../doings/liss/folk.js"), import("../planet/list.js")]).then(([{ lissCrowd }, { FOLK, townCrowd }, { fetchPlace }]) => ({
  city: "capital", crowd: lissCrowd, dressed: () => import("../crowd/peoples/liss.js").then((it) => it.default.dressed), /* (Nobody lives on the wild islands.) */ town: (key, more) => (FOLK[key] ? { many: FOLK[key].many, crowd: async (own) => townCrowd({ city: (await fetchPlace(key)).default, ...more })(own) } : {}) })) }) });
/** The city under a station (age/stations.js), or null. */
export const cityUnder = (station, on = ON) => { const read = on && station ? partyRead(station.owner) : null; return read?.kind === "other" && GREAT_HOMES[station.place]?.people === read.id ? CITIES[read.id] || null : null; };
// (Asked for with every picture of a flight.)
let asked = null;
/** The cities one gets into from up there, on a world whose people are asked for by their station and whose ground nobody flies down to: as the ports of the Earth (port/list.js), [{ key: the station, name, under, dock }]. Empty for every other world. */
export const citiesAt = (world, place, date, on = ON) => {
  if (!on || place === "earth" || !GREAT_HOMES[place]) return []; if (asked?.world === world && asked.place === place && asked.date === date) return asked.rows;
  asked = { world, place, date, rows: stationsOn(world, date, { place }).flatMap((one) => { const city = cityUnder(one, on); return city ? [{ key: one.id, name: city.name, under: `By their station, ${one.name}`, dock: true }] : []; }) }; return asked.rows;
};
/** Which of its three hours a city has: day, dusk once the sun is down, night. */
export const lightAt = (hour) => (hour >= 6 && hour < 17 ? "day" : hour >= 17 && hour < 20 ? "dusk" : "night");
