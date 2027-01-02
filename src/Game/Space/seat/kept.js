/*! Open Historia — the place he played last in space, kept so that he comes back to it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The maps of the Earth lie under everything, so whatever shut space, or opened a game, left him there. Now each game remembers whether space was open and what he played in it:
//
//   { open, at, plays }
//     open    space was over the maps of the Earth
//     view    which map of the Earth he had under it: "world" the Atlas, "net", "globe", or "" for Political
//     at      where its map was, { level, star, place, region, spot, colony }
//     plays   what he played last and hasn't ended, or null: { as, id, kind, spot }
//       as    "ship" his own | "fleet", "weapon" one he steers | "station" | "city" of a great people | "walk" in a colony | "aboard" a ship of his      id   which (the world of a city)
//       kind  in which of its ships he sits (a fleet)      spot   where in it he stood: walk/walker.js where(), with the `room` of a station; for the ship { foot }, beside it
//
// It is this device's and no part of the save: where his ship and he himself are is in there (runtime/space/age/pilot.js, him.js), and what is kept here counts only while the save agrees (stillThere).
import { asColony } from "../../../runtime/space/age/colony.js";
import { cityBy } from "../../../runtime/space/age/greatCities.js";
import { fleetHelm } from "../../../runtime/space/age/helm.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { flownShip, ownShips } from "../../../runtime/space/age/pilot.js";
import { shipWithHim } from "../../../runtime/space/age/shipStays.js";
import { stationBy } from "../../../runtime/space/age/stations.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { weaponsIn } from "../../../runtime/space/age/weapons.js";
import { heIsOn } from "../../../runtime/space/age/whereHe.js";
import { findHim } from "../findHim.js";

const KEY = "oh_space_place:", AS = ["ship", "fleet", "weapon", "station", "city", "walk", "aboard"], VIEWS = ["world", "net", "globe"], NOTHING = Object.freeze({ open: false, view: "", at: null, plays: null });
const own = () => { try { return globalThis.localStorage || null; } catch { return null; } };
const text = (value) => (typeof value === "string" ? value.slice(0, 120) : "");
const read = (raw) => {
  const { open, view, at, plays } = raw && typeof raw === "object" ? raw : {};
  return { open: open === true, view: VIEWS.includes(view) ? view : "", at: at && Number.isInteger(at.level) && at.level >= 0 && at.level <= 4 ? { level: at.level, star: text(at.star) || "sun", place: text(at.place), region: Number(at.region) || 0, spot: text(at.spot), colony: text(at.colony) } : null,
    plays: plays && AS.includes(plays.as) ? { as: plays.as, id: text(plays.id), kind: text(plays.kind), spot: plays.spot && typeof plays.spot === "object" ? plays.spot : null } : null };
};
const all = new Map(), heard = new Set();
export const onKept = (take) => { heard.add(take); return () => heard.delete(take); };
/** What is kept for a game; the same object until it changes. */
export const keptFor = (game, storage = own()) => { if (!game) return NOTHING; if (!all.has(game)) { let raw = null; try { raw = JSON.parse(storage?.getItem(KEY + game) || "null"); } catch { /* (Nothing that can be read: nothing is kept.) */ } all.set(game, read(raw)); } return all.get(game); };
export const keepFor = (game, part, storage = own()) => {
  if (!game) return; const had = keptFor(game, storage), next = read({ ...had, ...part }); if (JSON.stringify(next) === JSON.stringify(had)) return; all.set(game, next);
  try { storage?.setItem(KEY + game, JSON.stringify(next)); } catch { /* (A full or closed store keeps it for this sitting.) */ } for (const one of [...heard]) one();
};

/** Whether he can still go back to what he played, by the save as it is now. */
export const stillThere = (world, date, plays) => {
  if (!world || !date || !plays) return false; const { as, id } = plays;
  if (as === "ship") return Boolean(flownShip(world)) && shipWithHim(world, date);
  if (as === "aboard") return ownShips(world).some((one) => one.id === id) && shipWithHim(world, date);
  if (as === "station") { const him = himOn(world, date); return Boolean(stationBy(world, id, date)) && him?.at === id && him.state === "there"; }
  if (as === "city") return Boolean(cityBy(world, id, date)) && heIsOn(world, date) === id;
  if (as === "walk") { const its = asColony(world, id, date), one = its.id ? colonyBy(its.world, its.id) : null; return Boolean(one) && heIsOn(world, date) === one.place; }
  if (as === "fleet") return Boolean(fleetHelm(id).road(world, date)); // (Only one on its way can be steered: near/TakeControl.jsx.)
  return weaponsIn(world).some((one) => one.id === id && one.on);
};
/** What openSpace is asked for as a game opens, or null where that is the Earth's own maps: the very place he was looking at; with space shut, where he himself is, should he be up there. */
export const whereHeWas = (world, date, { open, at, plays }) => {
  if (world && open && at) return at.place ? { place: at.colony && colonyBy(world, at.colony) ? { colony: at.colony } : at.spot ? { place: at.place, spot: at.spot } : at.place } : { level: at.level, star: at.star, region: at.region };
  const him = world?.hisSpace?.age?.him ? findHim(world, date) : null; if (him) return { place: him };
  return open || stillThere(world, date, plays) ? { place: "orbit" } : null;
};
