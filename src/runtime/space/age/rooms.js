/*! Open Historia — which rooms he is in when he is away from the Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A scene on Mars played in a city flat. Which of the scene maker's rooms (SceneMaker/js/stage/places.js) are home where he is, by where he is and nothing
// else, and what is outside their windows: a home under a dome on any ground, a cabin aboard a ship or a station. Only for what is drawn: no room's name, nor
// what is seen from it, is told to anybody. Pure.
import { diffGameDays } from "../../gameDates.js";
import { greenOn } from "./green.js";
import { ageOf } from "./record.js";
import { placeAt } from "../places.js";
import { baseBy, flagshipOf, heIsOn, worldOf } from "./whereHe.js";
import { coloniesOf } from "./standing.js";

// A row is one kind of room, where each stands on the Earth, on the ground of another world and aboard: they are furnished alike, so whoever sits in one sits in the others.
export const ROOMS = Object.freeze([["living", "dome", "lounge"], ["bedroom", "domebed", "cabin"], ["cafe", "domebar", ""]].map((row) => Object.freeze(row)));
const COLUMN = Object.freeze({ earth: 0, ground: 1, ship: 2 });
/** The room that is this one where he is: "living" is "dome" on Mars and "lounge" aboard. A room of no such kind is itself. */
export const roomThere = (kind, id) => { const row = ROOMS.find((one) => one.includes(id)); return row?.[COLUMN[kind] ?? 0] || id; };

const earth = Object.freeze({ kind: "earth", over: "earth", far: false });
// Venus is lived on high in its clouds, aboard (him.js spotSaid says the same).
const grounded = (place) => Boolean(placeAt(place)) && place !== "orbit" && place !== "venus";
// { kind: "earth" | "ground" | "ship", place: the world whose ground is outside, colony: the one of his he is in, or null, over: the world a ship is over, far: true on the way }.
export const roomsOn = (world, date) => {
  const { him } = ageOf(world); if (!him || !date || (him.back && him.back.due <= date)) return earth;
  if (him.left > date && !him.from) return earth;
  const at = him.left > date ? him.from : him.at, on = heIsOn(world, date);
  // On his way he sees the world he comes from till he is half way there, and then the one he is going to.
  const way = (from, to, left, due) => ({ kind: "ship", over: diffGameDays(left, date) * 2 < diffGameDays(left, due) ? from : to, far: true });
  if (him.left <= date && him.due > date) return way(him.from ? worldOf(world, him.from, date) : "earth", worldOf(world, him.at, him.due), him.left, him.due);
  if (him.back && him.back.left <= date) return way(worldOf(world, him.at, date), "earth", him.back.left, him.back.due);
  if (at === "flagship") { const leg = flagshipOf(world)?.leg; return on || !leg ? { kind: "ship", over: on || worldOf(world, "flagship", date) || "earth", far: false } : way(leg.from || "earth", leg.to, leg.left, leg.due); }
  if (ageOf(world).stations.some((one) => one.id === at)) return { kind: "ship", over: on || "earth", far: false };
  if (!grounded(on) || baseBy(world, at)?.place === "orbit") return { kind: "ship", over: on || "earth", far: false };
  // (On a world where nothing of his stands he sleeps aboard the ship he came in, not in a home nobody built.)
  if (placeAt(at) && !baseBy(world, at) && !coloniesOf(world, date).some((one) => one.id === at || one.base === at)) return { kind: "ship", over: on, far: false };
  return { kind: "ground", place: on, colony: coloniesOf(world, date).find((one) => one.id === at || one.base === at) || null, over: on, far: false };
};
/** Whose ground a window under a dome looks out on, wherever he is himself: where he stands, else over the largest colony he has, else Mars. */
export const groundSeen = (world, date) => {
  const now = roomsOn(world, date); if (now.kind === "ground") return { place: now.place, colony: now.colony };
  const all = coloniesOf(world, date).filter((one) => grounded(one.place)), one = all.reduce((most, each) => (!most || each.plots.length > most.plots.length ? each : most), null);
  return { place: one?.place || "mars", colony: one };
};
/** How green a world is, as its four bars from 0 to 100. */
export const greenSeen = (world, place, date) => (place === "earth" ? null : greenOn(world, place, date)?.bars || placeAt(place)?.bars || null);
