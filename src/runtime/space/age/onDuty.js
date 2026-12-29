/*! Open Historia — the space police on their beat, and the hunter who works for whoever pays © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only who is seen where: two of the police by the lift of a station's harbour and two on their beat in its street, their ships round it, and Jiro Ash by the job board of one station, another one each month, with his
// ship beside theirs. They do nothing to the player and change nothing. Who goes through ships, and for what, is police.js. How they look: Game/Space/races/looks.js. Nothing is told to the AI. Pure.
import { otherBy } from "./others.js";
import { lawAt } from "./law.js";
import { partyOf, partyRead } from "./parties.js";
import { poundsSaid } from "./pirates.js";
import { policeAt } from "./police.js";
import { folkOf, shipOf } from "./races.js";
import { sizeOf, stationsOn } from "./stations.js";
import { pickOf } from "./waits.js";
import { pricesOn } from "./wanted.js";

export const POLICE_SHIP = "corvette", HUNTERS_SHIP = "sleek";
const NAMES = Object.freeze(["Officer Hale", "Officer Okoro", "Officer Lindqvist", "Officer Brandt", "Officer Tanaka", "Officer Moss", "Officer Adeyemi", "Officer Kowal", "Officer Reyes", "Officer Strand"]);
const SAYS = Object.freeze(["One force, the same badge on every station.", "A quiet shift. I like those.", "Lost something? Somebody always has.", "The visor? It keeps the light out. And the questions.", "We walk this street forty times a day."]);
const HUNTER = Object.freeze(["Jiro Ash. I find people who would rather not be found.", "I read every board there is. This one is too polite.", "The red light outside is my ship.", "People ask whether the sword is for show. Nobody asks twice."]);

/** Whether the police keep a station: everybody's but a pirate band's, and a people's who walk their own streets. */
export const isKept = (world, station) => { const read = partyRead(station?.owner); return Boolean(read) && !(read.kind === "other" && otherBy(world, read.id)?.kind === "band") && !folkOf(station.owner); };
/** Where Jiro Ash is this month: the id of a station, or "" where there is none one can walk in. */
export const hunterAt = (world, date) => { const all = stationsOn(world, date).filter((one) => sizeOf(one).walk && isKept(world, one)).map(({ id }) => id).sort(); return all.length ? all[pickOf(`ash ${date.slice(0, 7)}`, all.length)] : ""; };
const officer = (key, name, says) => ({ name, drawn: "him", race: "found", body: key, duty: "police", keeps: "", who: "of the space police", says });
/** Those on duty there: { door: the two by the lift of the harbour, beat: the two in the street, hunter: Jiro Ash or null }. `station`: its row (stations.js); each as stationFolk.js gives somebody, with `says` of their own. */
export const onDutyAt = (world, station, date) => {
  if (!isKept(world, station)) return { door: [], beat: [], hunter: null };
  const from = pickOf(`police ${station.id} ${date.slice(0, 4)}`, NAMES.length), law = lawAt(world, station.id, date), looks = policeAt(world, station.id, date), says = [...(law?.bans.length && looks ? [`Nobody brings ${looks.bans.join(" or ").toLowerCase()} in here.`] : []), ...SAYS], four = [0, 1, 2, 3].map((n) => officer(n % 2 ? "officer" : "enforcer", NAMES[(from + n * 3) % NAMES.length], says));
  const top = pricesOn(world, date)[0], price = top ? [`${poundsSaid(top.pays.money)} on your head, from ${partyOf(world, top.from)?.name || "somebody"}. I read that one twice.`] : [];
  return { door: four.slice(0, 2), beat: four.slice(2), hunter: hunterAt(world, date) === station.id ? { name: "Jiro Ash", drawn: "him", race: "found", body: "jiro", duty: "hunter", keeps: "", who: "a hunter for hire", says: [...price, ...HUNTER] } : null };
};
/** Which ships go round a station (Game/Space/ships/fleetShips.js), three at the most; [] where none do. */
export const shipsRound = (world, station, date) => { const own = shipOf(station.owner); return own ? [own] : isKept(world, station) ? [POLICE_SHIP, hunterAt(world, date) === station.id ? HUNTERS_SHIP : POLICE_SHIP] : []; };
