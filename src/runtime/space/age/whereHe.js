/*! Open Historia — which world he himself is on, on a day © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For anything that only wants to know whether he is there: it reads, writes nothing, and asks no file that asks it back. Going, staying and coming
// home are him.js's.
import { normalizeSpace } from "../atWork.js";
import { fleetAt, fleetsOf } from "./aloft.js";
import { ageOf } from "./record.js";
import { placeOf } from "./roads.js";

const list = (value) => (Array.isArray(value) ? value : []);
export const flagshipOf = (world) => fleetsOf(world).find((one) => one.ships.flagship || list(one.joining).some((each) => each.ships?.flagship)) || null;
export const baseBy = (world, id) => normalizeSpace(world?.hisSpace).bases.find((one) => one.id === id) || null;
// The world a place of his is on, on a day (`key`: a colony's, a base's or a station's id, a key of places.js, or "flagship"): a key of places.js, or "earth".
export const worldOf = (world, key, date) => {
  if (key === "flagship") { const ship = flagshipOf(world), now = ship && fleetAt(world, ship.id, date); return now ? (now.state === "flying" ? now.to : now.from) : ""; }
  const base = baseBy(world, key), station = key && ageOf(world).stations.find((one) => one.id === key); if (station) return station.place;
  return base ? (base.place === "orbit" ? "earth" : base.place) : key ? placeOf(world, key) : "earth";
};
// The world he stands on, on a day: "moon", "mars", a world round another star; "earth" where he is at home (or over it), and "" while he is on his way.
// Aboard his flagship he is on none but where it stands: "moon" while it is at the Moon.
export const heIsOn = (world, date) => {
  const { him } = ageOf(world);
  if (!him || (him.back && him.back.due <= date) || (him.left > date && !him.from)) return "earth";
  if (him.left > date) return worldOf(world, him.from, date);
  if (him.due > date || (him.back && him.back.left <= date)) return "";
  if (him.at === "flagship") { const ship = flagshipOf(world), now = ship && fleetAt(world, ship.id, date); return now && now.state !== "flying" ? now.from : ""; }
  return worldOf(world, him.at, date);
};
