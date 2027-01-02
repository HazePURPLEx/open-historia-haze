/*! Open Historia — made worlds in the game: under which station a people's city lies that he can be beamed down to, and which towns he lands at from his ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only in a game that is built with VITE_MADE_WORLDS=1 or VITE_MADE_WORLDS=liss (runtime/space/madeSwitch.js): then the Liss have theirs, and every other world stays as it always was. A people's city lies under their own station at their home, and nowhere else. Pure; the city itself is fetched as he goes down.
import { GREAT_HOMES, settledFrom } from "../../../../runtime/space/age/homes.js";
import { partyRead } from "../../../../runtime/space/age/parties.js";
import { homesOn } from "../../../../runtime/space/age/settled.js";
import { stationsOn } from "../../../../runtime/space/age/stations.js";
import { lissOpen } from "../../../../runtime/space/madeSwitch.js";
import { placeOf } from "../planet/liss.js";
import { WORLDS } from "../system/stands.js";

const ON = lissOpen();
/** Whether the worlds of the Liss are there to go to: then their portals take him from one to another too (fly/gate). */
export const lissThere = () => ON;
/** `people`: whose it is. `name`: as the button and the picture say it. `from`: where he comes down, before the port that takes him up again, looking into the city. `load`: { city: its key on its planet, from which he sails to the other places (boat/Sea.jsx), crowd: its people, town(key, { file, residents }): what cityWalk.js is told besides for another place there, dressed }. */
const CITIES = Object.freeze({ liss: Object.freeze({ people: "liss", name: "The city of the Liss", /* (Down there from space: which place it is, and where on the ball: planet/liss.js.) */ key: "capital", lies: placeOf("capital").at, from: Object.freeze({ x: 0, z: 93, turn: 0, up: 0.02 }), load: () => Promise.all([import("../doings/liss/city.js"), import("../doings/liss/folk.js"), import("../planet/list.js"), import("../doings/liss/prison.js")]).then(([{ lissCrowd }, { FOLK, townCrowd }, { fetchPlace, PRISONS }, { prisonCrowd }]) => ({
  city: "capital", crowd: lissCrowd, dressed: () => import("../crowd/peoples/liss.js").then((it) => it.default.dressed), /* (Nobody lives on the wild islands.) */ town: (key, more) => (key === PRISONS.liss ? { crowd: prisonCrowd(more) } : FOLK[key] ? { many: FOLK[key].many, crowd: async (own) => townCrowd({ city: (await fetchPlace(key)).default, ...more })(own) } : {}) })) }) });
/** Towns of a people on the other worlds of their star, for whoever knows them (age/homes.js settledFrom): he comes to one from his ship as it flies round that world, and goes back up to it. As CITIES, but one can't sail anywhere from there. `card`: what the world's card says instead of what is said of its kind, { near, says, is, lands }; only the card, what the AI hears of a world stays as it is. */
const TOWNS = Object.freeze({ [WORLDS.towns]: Object.freeze({ people: "liss", key: "ismere", name: "Ismere", says: "A town of the Liss, under glass on the ice", card: Object.freeze({ near: "The Liss live here, in Ismere under glass", says: "Ice over one deep sea, with towns of the Liss under glass on it.", is: "Sea under ice", lands: "Ismere" }), load: () => Promise.all([import("../doings/liss/ismere.js"), import("../crowd/peoples/liss.js")]).then(([{ default: one, ismereCrowd }, { default: people }]) => ({ city: "ismere", one, /* (as many as its streets were made for) */ many: 240, crowd: ismereCrowd, dressed: () => people.dressed })) }) });
/** The town on a world that he lands at from his ship, or null. */
export const townOn = (world, place, date, on = ON) => { const town = on ? TOWNS[place] : null; return town && settledFrom(world, place, date) === town.people ? town : null; };
/** The city under a station (age/stations.js), or null. */
export const cityUnder = (station, on = ON) => { const read = on && station ? partyRead(station.owner) : null; return read?.kind === "other" && GREAT_HOMES[station.place]?.people === read.id ? CITIES[read.id] || null : null; };
// (Asked for with every picture of a flight.)
let asked = null;
/** The cities one gets into from up there, on a world whose people are asked for by their station and whose ground nobody flies down to: as the ports of the Earth (port/list.js), [{ key: the station, name, under, dock, down: { place: its key on its planet, lng, lat } }]; and the town he lands at from his ship, { key, name, under, town, only }: `only` where nobody of his lives on that world, for then nobody flies down to its ground either. Empty for every other world. */
export const citiesAt = (world, place, date, on = ON) => {
  if (!on || !(GREAT_HOMES[place] || TOWNS[place])) return []; if (asked?.world === world && asked.place === place && asked.date === date) return asked.rows;
  const town = townOn(world, place, date, on);
  asked = { world, place, date, rows: town ? [{ key: town.key, name: town.name, under: town.says, town: true, only: !homesOn(world, place, date).some(({ left }) => !left) }] : stationsOn(world, date, { place }).flatMap((one) => { const city = cityUnder(one, on); return city ? [{ key: one.id, name: city.name, under: `By their station, ${one.name}`, dock: true, /* (He flies down to it himself: fly/Flight.jsx, travel/passage.js.) */ down: { place: city.key, lng: city.lies[0], lat: city.lies[1] } }] : []; }) }; return asked.rows;
};
/** Which of its three hours a city is nearest to, for what knows only those three (travel/descent.js): dusk, or the dawn that looks like it, while the sun is low, night once it is gone. In the city itself the light goes on with the clock (made/hours.js). */
export const lightAt = (hour) => (hour >= 7.5 && hour < 17.6 ? "day" : (hour >= 17.6 && hour < 20.3) || (hour >= 5.2 && hour < 7.5) ? "dusk" : "night");
